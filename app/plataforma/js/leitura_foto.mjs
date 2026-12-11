// FlipKin · motor da citação por foto (Issue #812, etapa 1). Lê a foto NO APARELHO, sem IA e sem mandar nada a terceiros:
// endireita a foto torta, reconhece o texto linha a linha (tesseract.js servido do nosso próprio domínio, em ../ocr/),
// devolve as palavras com caixa e confiança e monta o texto do trecho marcado com os ajustes automáticos (palavra partida
// no fim da linha, números de versículo, corte "[…]"). A regra de qualidade (erro ou palavra em dúvida) mora aqui, num só lugar.
//
// A FOTO NÃO É GUARDADA: nada aqui escreve em cache, service worker, IndexedDB ou localStorage. Os dados de idioma também
// não (cacheMethod 'none': o tesseract.js, por padrão, guardaria no IndexedDB). O leitor só existe enquanto a tela está aberta.
//
// Tudo o que é lógica pura (sem navegador) é exportado e testado em node: app/plataforma/leitura_foto.test.mjs.
import { tortoDasLinhas, desentortar } from './preparo_foto.mjs?v=cd21bc6';

// ---------- Regra de qualidade (compartilhada com a tela e com os testes) ----------
export const LIMIAR = Object.freeze({
  baixa: 75,        // confiança abaixo disto conta como palavra de baixa confiança (#1425: era 85 e rejeitava foto nítida)
  fracaoErro: 0.25, // mais do que esta fração de palavras baixas no trecho marcado: erro (não mostra texto ruim)
  duvida: 80,       // confiança abaixo disto: a palavra aparece "em dúvida" (sublinhada) na conferência
});
export const TETO = 1000;   // o banco recusa citação com mais de 1.000 caracteres (#810)

export const emDuvida = (p) => Number(p?.conf) < LIMIAR.duvida;

// Palavra curta ("e", "a", "de", "o") ou só pontuação: o leitor dá confiança baixa a elas mesmo em foto nítida, e são
// metade do texto em português. Não entram na conta do erro (#1425); a palavra de 3+ letras e o número entram.
const entraNaQualidade = (p) => (String(p.texto ?? '').match(/[\p{L}\p{N}]/gu) || []).length >= 3 || /\d/.test(String(p.texto ?? ''));

// Avalia as palavras marcadas (os versículos tirados e as palavras curtas não contam). erro=true quando mais de 25% têm confiança < 75.
export function qualidade(palavras) {
  const todas = (palavras || []).filter((p) => p && !p.versiculo);
  const contam = todas.filter((p) => p.texto === undefined || entraNaQualidade(p));   // só estas decidem o erro
  const baixas = contam.filter((p) => Number(p.conf) < LIMIAR.baixa).length;
  const fracao = contam.length ? baixas / contam.length : 0;
  return { total: todas.length, baixas, fracao, erro: contam.length > 0 && fracao > LIMIAR.fracaoErro, duvidas: todas.filter(emDuvida).map((p) => p.id) };
}

// ---------- Endireitar (deskew) ----------
// Imagem em tons de cinza: { dados: Uint8Array(largura*altura), largura, altura }, 0 = preto, 255 = branco.

export function paraCinza(rgba, largura, altura) {
  const dados = new Uint8Array(largura * altura);
  for (let i = 0, j = 0; i < dados.length; i++, j += 4) dados[i] = (rgba[j] * 299 + rgba[j + 1] * 587 + rgba[j + 2] * 114) / 1000;
  return { dados, largura, altura };
}

// Limiar de Otsu: separa tinta de papel sem número fixo (foto escura ou clara).
export function limiarOtsu(dados) {
  const h = new Array(256).fill(0);
  for (const v of dados) h[v]++;
  const n = dados.length; let soma = 0;
  for (let i = 0; i < 256; i++) soma += i * h[i];
  let sB = 0, wB = 0, melhor = 0, limiar = 127;
  for (let t = 0; t < 256; t++) {
    wB += h[t]; if (!wB) continue;
    const wF = n - wB; if (!wF) break;
    sB += t * h[t];
    const mB = sB / wB, mF = (soma - sB) / wF, entre = wB * wF * (mB - mF) ** 2;
    if (entre > melhor) { melhor = entre; limiar = t; }
  }
  return limiar;
}

// Pontos de tinta (amostrados para no máximo ~40 mil), em coordenadas centradas.
function pontosDeTinta(img, maxPontos = 40000) {
  const { dados, largura, altura } = img, t = limiarOtsu(dados), xs = [], ys = [];
  let escuros = 0;
  for (const v of dados) if (v <= t) escuros++;
  if (!escuros || escuros > dados.length * 0.6) return { xs, ys };   // página vazia ou foto toda escura: nada a medir
  const passo = Math.max(1, Math.ceil(Math.sqrt(escuros / maxPontos)));
  const cx = largura / 2, cy = altura / 2;
  for (let y = 0; y < altura; y += passo) for (let x = 0; x < largura; x += passo) if (dados[y * largura + x] <= t) { xs.push(x - cx); ys.push(y - cy); }
  return { xs, ys };
}

function nitidez(xs, ys, graus) {
  const a = (graus * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a), bins = new Map();
  for (let i = 0; i < xs.length; i++) { const b = Math.round(-xs[i] * s + ys[i] * c); bins.set(b, (bins.get(b) || 0) + 1); }
  const chaves = [...bins.keys()].sort((p, q) => p - q);
  let soma = 0;
  for (let i = 1; i < chaves.length; i++) { const d = (bins.get(chaves[i]) || 0) - (chaves[i] - chaves[i - 1] === 1 ? bins.get(chaves[i - 1]) : 0); soma += d * d; }
  return soma;
}

// Ângulo das linhas de texto, em graus (positivo: a linha desce para a direita). Perfil de projeção: o ângulo em que as
// linhas, projetadas na vertical, ficam mais "nítidas" (picos e vales). Busca grossa de 1 em 1 grau e fina de 0,1.
export function estimarInclinacao(img, { maxGraus = 15 } = {}) {
  const { xs, ys } = pontosDeTinta(img);
  if (xs.length < 50) return 0;
  let melhor = 0, nota = -1;
  for (let g = -maxGraus; g <= maxGraus; g += 1) { const v = nitidez(xs, ys, g); if (v > nota) { nota = v; melhor = g; } }
  const grosso = melhor;
  for (let g = grosso - 1; g <= grosso + 1 + 1e-9; g += 0.1) { const v = nitidez(xs, ys, g); if (v > nota) { nota = v; melhor = g; } }
  return Math.round(melhor * 10) / 10;
}

// Gira a imagem em `graus` no sentido horário (o mesmo sentido do ctx.rotate do canvas), em volta do centro, mesmo tamanho,
// fundo branco. Para endireitar, gire por -estimarInclinacao(img).
export function girar(img, graus) {
  const { dados, largura, altura } = img, saida = new Uint8Array(largura * altura).fill(255);
  const a = (graus * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a), cx = largura / 2, cy = altura / 2;
  for (let y = 0; y < altura; y++) for (let x = 0; x < largura; x++) {
    const dx = x - cx, dy = y - cy, sx = Math.round(c * dx + s * dy + cx), sy = Math.round(-s * dx + c * dy + cy);
    if (sx >= 0 && sy >= 0 && sx < largura && sy < altura) saida[y * largura + x] = dados[sy * largura + sx];
  }
  return { dados: saida, largura, altura };
}

// Ângulo pequeno não vale o giro (borra a letra à toa).
export const precisaEndireitar = (graus) => Math.abs(graus) >= 0.3;

// ---------- Resultado do reconhecimento → linhas e palavras ----------
// Aceita o resultado do tesseract.js (recognize com { blocks: true }): blocks → paragraphs → lines → words.
// Devolve linhas na ordem de leitura; cada palavra: { id, texto, conf, caixa: {x, y, w, h}, linha }.
export function linhasDoResultado(dados) {
  const linhas = [];
  let id = 0;
  for (const b of dados?.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) {
    const palavras = [];
    for (const w of l.words || []) {
      const texto = String(w.text ?? '').trim();
      if (!texto) continue;
      const { x0, y0, x1, y1 } = w.bbox || {};
      palavras.push({ id: id++, texto, conf: Math.round(Number(w.confidence) || 0), caixa: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, linha: linhas.length });
    }
    if (palavras.length) linhas.push({ indice: linhas.length, palavras });
  }
  return marcarVersiculos(marcarHifenizacao(linhas));
}

export const palavrasEmOrdem = (linhas) => linhas.flatMap((l) => l.palavras);

// ---------- Palavra partida no fim da linha ----------
// "pode-" no fim de uma linha + "mos" no começo da seguinte = "podemos". Hífen de verdade fica: no meio da linha
// ("guarda-chuva") e, no fim da linha, antes de maiúscula ("Norte-/Americano" → "Norte-Americano") ou de pronome oblíquo
// ("disse-/lhe" → "disse-lhe"): aí a linha é colada mantendo o hífen, sem entrar na lista de ajustes.
const CLITICOS = new Set(['me', 'te', 'se', 'lhe', 'lhes', 'nos', 'vos', 'o', 'a', 'os', 'as', 'lo', 'la', 'los', 'las', 'no', 'na', 'nas', 'mo', 'ma', 'to', 'ta', 'lho', 'lha', 'lhos', 'lhas']);
const HIFEN_FIM = /^(.*\p{L})[-‐‑¬­]$/u;

export function marcarHifenizacao(linhas) {
  for (let i = 0; i + 1 < linhas.length; i++) {
    const ult = linhas[i].palavras.at(-1), prox = linhas[i + 1].palavras[0];
    if (!ult || !prox) continue;
    const m = HIFEN_FIM.exec(ult.texto);
    if (!m) continue;
    if (/^\p{Lu}/u.test(prox.texto)) { ult.junta = ult.texto; ult.hifenReal = true; continue; }
    const resto = /^(\p{Ll}+)/u.exec(prox.texto);
    if (!resto) continue;
    if (CLITICOS.has(resto[1])) { ult.junta = ult.texto; ult.hifenReal = true; continue; }
    ult.junta = m[1];   // texto sem o hífen, a juntar com a próxima palavra
  }
  return linhas;
}

// ---------- Números de versículo ----------
// Tira número de versículo: número sobrescrito; número sozinho (1 a 3 algarismos, ou capítulo:versículo) no começo da linha
// ou depois de fim de frase, seguido de palavra com maiúscula; número grudado na palavra ("2E a terra"). Um número no meio
// da frase ("tinha 3 dias") fica.
const SOBRESCRITO = /^[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/;
const SOBRESCRITO_INICIO = /^[⁰¹²³⁴⁵⁶⁷⁸⁹]+(?=\p{L})/u;
const NUMERO = /^\d{1,3}(?::\d{1,3})?$/;
const GRUDADO = /^(\d{1,3})(?=\p{Lu})/u;
const FIM_DE_FRASE = /[.!?;:…"”»)]$/;

export function marcarVersiculos(linhas) {
  const todas = palavrasEmOrdem(linhas);
  todas.forEach((p, i) => {
    const ant = todas[i - 1], prox = todas[i + 1];
    const inicioDeFrase = !ant || ant.linha !== p.linha || FIM_DE_FRASE.test(ant.texto);
    if (SOBRESCRITO.test(p.texto)) { p.versiculo = true; return; }
    if (SOBRESCRITO_INICIO.test(p.texto)) { p.semVersiculo = p.texto.replace(SOBRESCRITO_INICIO, ''); return; }
    if (NUMERO.test(p.texto) && inicioDeFrase && prox && /^["“«(]?\p{Lu}/u.test(prox.texto)) { p.versiculo = true; return; }
    const g = GRUDADO.exec(p.texto);
    if (g && inicioDeFrase && !/^\d+(º|ª|°)/.test(p.texto)) p.semVersiculo = p.texto.slice(g[1].length);
  });
  return linhas;
}

// ---------- Texto do trecho marcado ----------
// `marcadas`: Set (ou lista) de ids. Junta na ordem de leitura; buraco na marcação ou trecho que começa/termina no meio
// da frase vira "[…]". Devolve { texto, ajustes, palavras, qualidade, longo }; `ajustes` é o que a conferência lista.
const TERMINA_FRASE = /[.!?…]["”»)]?$/;

export function textoDoTrecho(linhas, marcadas) {
  const sel = marcadas instanceof Set ? marcadas : new Set(marcadas || []);
  const todas = palavrasEmOrdem(linhas);
  const idx = todas.map((p, i) => (sel.has(p.id) ? i : -1)).filter((i) => i >= 0);
  const vazio = { texto: '', ajustes: [], palavras: [], qualidade: qualidade([]), longo: false };
  if (!idx.length) return vazio;
  const ajustes = [], partes = [];
  const primeiro = idx[0], ultimo = idx.at(-1);

  // Começa no meio da frase? (a palavra anterior, ignorando versículos, não fecha frase)
  let a = primeiro - 1;
  while (a >= 0 && todas[a].versiculo) a--;
  if (a >= 0 && !TERMINA_FRASE.test(todas[a].texto)) { partes.push('[…]'); ajustes.push({ tipo: 'corte', onde: 'inicio' }); }

  let anterior = -1, juntarCom = null, real = false;
  const sobra = () => (real ? juntarCom : juntarCom + '-');   // metade marcada sem a outra: fica como estava
  for (const i of idx) {
    const p = todas[i];
    if (p.versiculo) { ajustes.push({ tipo: 'versiculo', texto: p.texto }); continue; }
    if (anterior >= 0) {
      let buraco = false;
      for (let k = anterior + 1; k < i; k++) if (!todas[k].versiculo) { buraco = true; break; }
      if (buraco) { if (juntarCom !== null) { partes.push(sobra()); juntarCom = null; } partes.push('[…]'); ajustes.push({ tipo: 'corte', onde: 'meio' }); }
    }
    let t = p.semVersiculo ?? p.texto;
    if (p.semVersiculo !== undefined) ajustes.push({ tipo: 'versiculo', texto: p.texto.slice(0, p.texto.length - p.semVersiculo.length) });
    if (juntarCom !== null) { if (!real) ajustes.push({ tipo: 'hifen', de: juntarCom + '- ' + t, para: juntarCom + t }); t = juntarCom + t; juntarCom = null; }
    if (p.junta !== undefined && i !== ultimo) { juntarCom = t.slice(0, t.length - p.texto.length) + p.junta; real = !!p.hifenReal; anterior = i; continue; }
    partes.push(t);
    anterior = i;
  }
  if (juntarCom !== null) partes.push(sobra());

  // Termina no meio da frase? (há palavra depois e a última marcada não fecha frase)
  let d = ultimo + 1;
  while (d < todas.length && todas[d].versiculo) d++;
  const ultimaTexto = partes.at(-1) || '';
  if (d < todas.length && !TERMINA_FRASE.test(ultimaTexto)) { partes.push('[…]'); ajustes.push({ tipo: 'corte', onde: 'fim' }); }

  const texto = partes.join(' ').replace(/\s+([,.;:!?…)\]»”])/g, '$1').replace(/\[…\]\s+\[…\]/g, '[…]').trim();
  const palavras = idx.map((i) => todas[i]);
  return { texto, ajustes, palavras, qualidade: qualidade(palavras), longo: texto.length > TETO };
}

// ---------- Marcação por palavra (o gesto da tela) ----------
// Arrastar marca; começar o arrasto numa palavra já marcada tira. `ids` são as palavras que o dedo cobriu, na ordem.
export function aplicarArrasto(marcadas, ids) {
  const nova = new Set(marcadas);
  if (!ids?.length) return nova;
  const tirar = nova.has(ids[0]);
  for (const id of ids) tirar ? nova.delete(id) : nova.add(id);
  return nova;
}

// Alternativa sem arrastar (acessibilidade): primeira e última palavra tocadas → todas entre elas, na ordem de leitura.
export function intervalo(linhas, deId, ateId) {
  const ordem = palavrasEmOrdem(linhas).map((p) => p.id);
  let i = ordem.indexOf(deId), j = ordem.indexOf(ateId);
  if (i < 0 || j < 0) return new Set();
  if (i > j) [i, j] = [j, i];
  return new Set(ordem.slice(i, j + 1));
}

// Aumentar/Diminuir numa ponta do intervalo ('inicio' ou 'fim'), em `passo` palavras (negativo diminui).
export function moverPonta(linhas, marcadas, ponta, passo) {
  const ordem = palavrasEmOrdem(linhas).map((p) => p.id);
  const pos = ordem.map((id, i) => (marcadas.has(id) ? i : -1)).filter((i) => i >= 0);
  if (!pos.length) return new Set(marcadas);
  let i = pos[0], j = pos.at(-1);
  if (ponta === 'inicio') i = Math.min(j, Math.max(0, i - passo));
  else j = Math.max(i, Math.min(ordem.length - 1, j + passo));
  return new Set(ordem.slice(i, j + 1));
}

// ---------- Leitor no navegador (tesseract.js servido por nós) ----------
export const IDIOMAS = Object.freeze({ pt: 'por', en: 'eng', es: 'spa' });
export const idiomasDaLeitura = (lingua, extras = []) => [...new Set([IDIOMAS[lingua] || 'por', ...extras.map((l) => IDIOMAS[l] || l)])].filter((l) => Object.values(IDIOMAS).includes(l));

// Pequeno módulo WebAssembly com uma instrução SIMD (o mesmo teste do wasm-feature-detect): diz qual núcleo carregar.
const WASM_SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);
export function temSimd(W = globalThis.WebAssembly) { try { return !!W && W.validate(WASM_SIMD); } catch { return false; } }

// Endereços do leitor, todos no nosso domínio (base = pasta ocr/ ao lado de js/). Nada de CDN.
export function opcoesDoLeitor(base = new URL('../ocr/', import.meta.url).href, simd = temSimd()) {
  const b = base.endsWith('/') ? base : base + '/';
  return {
    workerPath: b + 'worker.min.js',
    corePath: b + (simd ? 'tesseract-core-simd-lstm.wasm.js' : 'tesseract-core-lstm.wasm.js'),
    langPath: b + 'lang',
    cacheMethod: 'none',     // não guardar os dados de idioma no IndexedDB (nem nada mais)
    workerBlobURL: false,    // o worker sai do nosso endereço (CSP worker-src 'self'), não de um blob:
    gzip: true,
  };
}

// Endireita a imagem num canvas: mede a inclinação numa cópia pequena e gira a foto inteira. Devolve { canvas, graus }.
// Fica só na memória; quem chama solta a referência ao sair da tela.
// `ajuste` vem da própria leitura (tortoDasLinhas), quando a medida pela tinta errou (fundo escuro, moldura do leitor):
// { graus } soma ao giro; { leque } desentorta a perspectiva. O canvas cresce para o giro não cortar o fim das linhas.
export function endireitarCanvas(fonte, doc = globalThis.document, ajuste = {}) {
  const lw = fonte.naturalWidth || fonte.videoWidth || fonte.width, lh = fonte.naturalHeight || fonte.videoHeight || fonte.height;
  const novo = (w, h) => { const c = doc.createElement('canvas'); c.width = w; c.height = h; return c; };
  const esc = Math.min(1, 600 / Math.max(lw, lh)), pw = Math.max(1, Math.round(lw * esc)), ph = Math.max(1, Math.round(lh * esc));
  const peq = novo(pw, ph), cp = peq.getContext('2d', { willReadFrequently: true });
  cp.drawImage(fonte, 0, 0, pw, ph);
  const medido = estimarInclinacao(paraCinza(cp.getImageData(0, 0, pw, ph).data, pw, ph));
  const graus = (precisaEndireitar(medido) ? medido : 0) + (ajuste.graus || 0), rad = (-graus * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad)), sen = Math.abs(Math.sin(rad));
  const w = Math.round(lw * cos + lh * sen), h = Math.round(lw * sen + lh * cos);
  const saida = novo(w, h), c = saida.getContext('2d', { willReadFrequently: true });
  c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
  c.translate(w / 2, h / 2); if (graus) c.rotate(rad); c.translate(-lw / 2, -lh / 2);
  c.drawImage(fonte, 0, 0, lw, lh);
  if (ajuste.leque) {
    const img = c.getImageData(0, 0, w, h);
    img.data.set(desentortar(img.data, w, h, ajuste.leque));
    c.putImageData(img, 0, 0);
  }
  return { canvas: saida, graus };
}

// Quantas palavras de 3+ letras saíram com confiança: compara duas leituras da mesma foto.
const firmes = (linhas) => palavrasEmOrdem(linhas).filter((p) => p.conf >= 75 && /\p{L}{3}/u.test(p.texto)).length;

// Cria o leitor (carrega o tesseract.js só agora, quando a pessoa abre a foto de citação).
// `carregar` e `endireitar` existem para o teste trocar; na tela, use os padrões.
export async function criarLeitor(lingua, { extras = [], carregar = () => import('../ocr/tesseract.esm.min.js'), endireitar = endireitarCanvas, aoProgresso } = {}) {
  const mod = await carregar();
  const T = mod.default || mod;
  const opcoes = { ...opcoesDoLeitor(), ...(aoProgresso ? { logger: (m) => aoProgresso(m) } : {}) };
  const worker = await T.createWorker(idiomasDaLeitura(lingua, extras), 1 /* OEM LSTM_ONLY */, opcoes);
  return {
    async ler(imagem) {
      const { canvas, graus } = endireitar(imagem);
      if (typeof canvas?.getContext !== 'function') {   // sem canvas de verdade (teste): leitura direta
        const r = await worker.recognize(canvas, {}, { blocks: true, text: false });
        return { imagem: canvas, graus, linhas: linhasDoResultado(r.data) };
      }
      const { lerNoCanvas } = await import('./leitura_canvas.mjs');   // partes, ampliação e segunda chance (#1437)
      const lerEm = (alvo) => lerNoCanvas(alvo, (c) => worker.recognize(c, {}, { blocks: true, text: false }).then((r) => r.data));
      let atual = { canvas, graus }, linhas = await lerEm(canvas);
      // As linhas lidas dizem se a foto ainda está torta (outro ângulo): corrige e lê de novo, no máximo 3 vezes.
      const ajuste = { graus: 0, leque: null };
      for (let volta = 0; volta < 3; volta++) {
        const torto = tortoDasLinhas(linhas);
        const antes = { ...ajuste };
        const abre = Math.abs(torto.perspectiva) * atual.canvas.height > 0.035;   // ~2° de diferença entre o alto e o pé
        if (abre && !ajuste.leque) ajuste.leque = torto;
        else if (Math.abs(torto.graus) > 0.4 && !ajuste.leque) ajuste.graus += torto.graus;
        else break;
        const nova = endireitar(imagem, ajuste);
        const lidas = await lerEm(nova.canvas);
        if (firmes(lidas) < firmes(linhas)) {   // piorou: volta ao que estava (refaz também a cópia em cor de quem chamou)
          nova.canvas.width = 0; atual.canvas.width = 0; atual = endireitar(imagem, antes); break;
        }
        atual.canvas.width = 0; atual = nova; linhas = lidas;
      }
      return { imagem: atual.canvas, graus: atual.graus, linhas };
    },
    encerrar: () => worker.terminate(),
  };
}
