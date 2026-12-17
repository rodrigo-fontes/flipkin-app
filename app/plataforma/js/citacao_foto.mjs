// FlipKin · citação por foto, as telas em passos (Issue #812, etapa 2a). Lógica pura (sem navegador), testada em node:
// app/plataforma/citacao_foto.test.mjs. O motor (leitura, qualidade, texto do trecho, arrasto, Aumentar/Diminuir) mora em
// leitura_foto.mjs; aqui fica só o que as telas precisam por cima dele: os passos, o gesto de arrastar, a lista sem arrasto,
// o trecho que a foto já traz marcado (grifo ou seleção do Kindle) e as palavras em dúvida no texto conferido.
//
// A FOTO NÃO É GUARDADA: nada aqui escreve em cache, service worker, IndexedDB ou localStorage, nem em log.
import { aplicarArrasto, intervalo, moverPonta, palavrasEmOrdem, textoDoTrecho, TETO } from './leitura_foto.mjs?v=8fab0d0';

// ---------- Passos ----------
export const PASSOS = Object.freeze(['foto', 'marcar', 'conferir']);
export const novoEstado = (livro) => ({ passo: 'foto', livro, lendo: false, progresso: 0, erro: null, linhas: null, largura: 0, altura: 0, marcadas: new Set(), ancora: null, achado: false, modo: 'sem', lista: false, pagina: '' });

// O que a pessoa pode fazer em cada passo: avançar para conferir só com algo marcado; concluir só sem erro e dentro do teto.
// Símbolo solto numa ponta do texto (a alça "]" ou "[" da seleção do Kindle, um "|" de borda) sai; o "[…]" do corte fica.
// Não inventa nada: a aspa ou a pontuação que a leitura não pegou continua faltando.
export function limparPontas(texto) {
  return String(texto || '')
    .replace(/^((?:\[…\]\s+)?)(?!\[…\])[\[\]|]+\s*/u, '$1')
    .replace(/([^\s\[…])[\[\]|]+((?:\s+\[…\])?)$/u, '$1$2')
    .replace(/\s+[\[\]|]+((?:\s+\[…\])?)$/u, '$1')
    .replace(/([.!?…]["”»)]?)\s+\[…\]$/u, '$1')   // sem a alça, a frase já fecha: o corte do fim não faz sentido
    .trim();
}

export function resumo(estado) {
  const bruto = estado.linhas ? textoDoTrecho(estado.linhas, estado.marcadas) : textoDoTrecho([], []);
  const r = { ...bruto, texto: limparPontas(bruto.texto) };
  r.longo = r.texto.length > TETO;
  const n = r.palavras.filter((p) => !p.versiculo).length;
  return { ...r, n, podeConferir: n > 0, podeConcluir: n > 0 && !r.qualidade.erro && !r.longo && !!r.texto.trim(), caracteres: r.texto.length, teto: TETO };
}

// Ir para um passo: "conferir" só com palavra marcada; leitura ruim (regra do motor) vira erro em vez de mostrar texto ruim.
export function irPara(estado, passo) {
  if (!PASSOS.includes(passo)) return estado;
  if (passo === 'foto') return { ...novoEstado(estado.livro), pagina: estado.pagina };
  if (!estado.linhas) return estado;
  if (passo === 'conferir') {
    const r = resumo(estado);
    if (!r.podeConferir) return estado;
    if (r.qualidade.erro) return { ...estado, passo: 'marcar', erro: 'ruim' };
  }
  return { ...estado, passo, erro: null };
}

// A leitura terminou: as palavras chegam; se a foto já trazia um trecho marcado, ele vem marcado.
export function comLeitura(estado, { linhas, largura, altura, achadas }) {
  const palavras = palavrasEmOrdem(linhas || []);
  if (!palavras.length) return { ...estado, lendo: false, erro: 'vazia', linhas: null };
  const marcadas = new Set(achadas || []);
  const e = { ...estado, lendo: false, progresso: 1, erro: null, linhas, largura, altura, marcadas, ancora: null, achado: marcadas.size > 0, modo: marcadas.size ? 'com' : 'sem', passo: 'marcar' };
  if (marcadas.size && resumo(e).qualidade.erro) { e.erro = 'ruim'; e.achado = false; e.modo = 'sem'; }   // o erro manda: nada de "achei um trecho marcado"
  return e;
}

// Trocar de modo na tela de marcar (#1424): "Não é isso" ('sem') limpa o que foi achado; "Já tem grifo" ('com') sem achado
// começa com todas as palavras lidas, para a pessoa ajustar as pontas.
export function trocarModo(estado, modo) {
  if (!estado.linhas || (modo !== 'com' && modo !== 'sem')) return estado;
  const marcadas = modo === 'sem' ? new Set() : estado.marcadas.size ? estado.marcadas : new Set(palavrasEmOrdem(estado.linhas).map((p) => p.id));
  const e = { ...estado, modo, marcadas, ancora: null, achado: modo === 'com' && estado.achado, lista: false, erro: null };
  if (marcadas.size && resumo(e).qualidade.erro) e.erro = 'ruim';
  return e;
}

// ---------- O gesto de arrastar ----------
// Palavra sob o ponto (coordenadas da imagem). Fora de toda caixa: a mais perto, se estiver a menos de `folga` pixels.
export function palavraNoPonto(linhas, x, y, folga = 0) {
  let melhor = null, dist = Infinity;
  for (const p of palavrasEmOrdem(linhas || [])) {
    const c = p.caixa; if (!c) continue;
    const dx = x < c.x ? c.x - x : x > c.x + c.w ? x - c.x - c.w : 0, dy = y < c.y ? c.y - y : y > c.y + c.h ? y - c.y - c.h : 0;
    const d = Math.hypot(dx, dy);
    if (d < dist) { dist = d; melhor = p; }
  }
  return melhor && dist <= folga ? melhor.id : null;
}

// Clicar e segurar numa palavra e arrastar até outra: todas as palavras entre as duas, na ordem de leitura, mudam juntas.
// Começar numa palavra marcada tira; começar numa sem marca marca (aplicarArrasto do motor decide pela primeira).
export function arrastoAte(linhas, base, inicioId, atualId) {
  if (inicioId == null) return new Set(base);
  const faixa = [...intervalo(linhas, inicioId, atualId ?? inicioId)];
  return aplicarArrasto(base, [inicioId, ...faixa.filter((id) => id !== inicioId)]);
}

// ---------- A alternativa sem arrastar (lista, teclado e leitor de tela) ----------
// Tocar na primeira palavra e depois na última marca tudo entre elas. Tocar de novo na única palavra marcada desmarca.
export function tocar(linhas, marcadas, ancora, id) {
  if (ancora == null) {
    if (marcadas.size === 1 && marcadas.has(id)) return { marcadas: new Set(), ancora: null };
    return { marcadas: new Set([id]), ancora: id };
  }
  return { marcadas: intervalo(linhas, ancora, id), ancora: null };
}

// Teclas da lista: setas andam de palavra em palavra (cima e baixo, de linha em linha); Shift+→/← aumenta ou diminui o fim;
// Shift+↑/↓ aumenta ou diminui o começo. Devolve { foco, marcadas } (marcadas só muda com Shift).
export function tecla(linhas, marcadas, focoId, { key, shiftKey }) {
  const ordem = palavrasEmOrdem(linhas || []);
  const i = Math.max(0, ordem.findIndex((p) => p.id === focoId));
  const atual = ordem[i];
  if (!atual) return { foco: focoId, marcadas };
  if (shiftKey && marcadas.size) {
    const passo = { ArrowRight: ['fim', 1], ArrowLeft: ['fim', -1], ArrowUp: ['inicio', 1], ArrowDown: ['inicio', -1] }[key];
    if (passo) {
      const nova = moverPonta(linhas, marcadas, passo[0], passo[1]);
      const pos = ordem.filter((p) => nova.has(p.id));
      return { foco: (passo[0] === 'fim' ? pos.at(-1) : pos[0])?.id ?? focoId, marcadas: nova };
    }
  }
  let j = i;
  if (key === 'ArrowRight') j = Math.min(ordem.length - 1, i + 1);
  else if (key === 'ArrowLeft') j = Math.max(0, i - 1);
  else if (key === 'Home') j = 0;
  else if (key === 'End') j = ordem.length - 1;
  else if (key === 'ArrowDown' || key === 'ArrowUp') {
    const linha = atual.linha + (key === 'ArrowDown' ? 1 : -1), l = (linhas || []).find((x) => x.indice === linha);
    const meio = (p) => (p.caixa ? p.caixa.x + p.caixa.w / 2 : 0);   // a palavra da outra linha mais perto na horizontal
    if (l && l.palavras.length) j = ordem.indexOf(l.palavras.reduce((a, b) => (Math.abs(meio(b) - meio(atual)) < Math.abs(meio(a) - meio(atual)) ? b : a)));
  }
  return { foco: ordem[j].id, marcadas };
}

// ---------- O trecho que a foto já traz marcado ----------
// Grifo de marca-texto (amarelo, verde, rosa…) ou a seleção cinza do Kindle: o fundo da palavra é colorido, ou bem mais escuro
// que o papel do resto da página (e ainda claro o bastante para não ser tinta). Pega o maior trecho seguido (um buraco de uma
// palavra é tolerado, a leitura às vezes falha num pedaço). Página toda "marcada" é foto amarelada, não grifo: nada vem marcado.
export const GRIFO = Object.freeze({ saturacao: 0.22, maisEscuro: 28, minimo: 2, maxFracao: 0.85, confMedia: 60 });

function fundoDaCaixa(rgba, largura, altura, c) {
  const x0 = Math.max(0, Math.floor(c.x)), y0 = Math.max(0, Math.floor(c.y)), x1 = Math.min(largura, Math.ceil(c.x + c.w)), y1 = Math.min(altura, Math.ceil(c.y + c.h));
  if (x1 <= x0 || y1 <= y0) return null;
  const passo = Math.max(1, Math.floor(Math.sqrt(((x1 - x0) * (y1 - y0)) / 400))), px = [];
  for (let y = y0; y < y1; y += passo) for (let x = x0; x < x1; x += passo) {
    const k = (y * largura + x) * 4, r = rgba[k], g = rgba[k + 1], b = rgba[k + 2];
    px.push([r, g, b, (r * 299 + g * 587 + b * 114) / 1000]);
  }
  if (!px.length) return null;
  px.sort((a, b) => b[3] - a[3]);
  const claros = px.slice(0, Math.max(1, Math.ceil(px.length * 0.5)));   // a metade mais clara é o fundo; a escura é a letra
  const m = [0, 1, 2, 3].map((i) => claros.reduce((s, p) => s + p[i], 0) / claros.length);
  const mx = Math.max(m[0], m[1], m[2]), mn = Math.min(m[0], m[1], m[2]);
  return { lum: m[3], sat: mx ? (mx - mn) / mx : 0, px };
}

// Marca-texto fino (roxo, rosa) cobre só parte da caixa da palavra e some na "metade mais clara": mede a fração de pixels da
// caixa cuja cor (R-G, B-G) se afasta da cor do papel. Tinta (escura) não conta.
const CROMA = Object.freeze({ distancia: 20, minLum: 110, fracao: 0.15 });
const croma = (p) => [p[0] - p[1], p[2] - p[1]];
function fracaoColorida(px, papel) {
  let n = 0, c = 0;
  for (const p of px) { if (p[3] < CROMA.minLum) continue; n++; const k = croma(p); if (Math.hypot(k[0] - papel[0], k[1] - papel[1]) >= CROMA.distancia) c++; }
  return n >= 6 ? c / n : 0;
}
function cromaDoPapel(fundos) {   // mediana da cor dos pixels claros de todas as palavras (o papel domina)
  const r = [], b = [];
  for (const f of fundos) if (f) for (const p of f.px) if (p[3] >= CROMA.minLum) { const k = croma(p); r.push(k[0]); b.push(k[1]); }
  const med = (v) => (v.length ? v.sort((x, y) => x - y)[v.length >> 1] : 0);
  return [med(r), med(b)];
}

export function trechoJaMarcado(rgba, largura, altura, linhas) {
  const ordem = palavrasEmOrdem(linhas || []);
  if (!rgba || ordem.length < GRIFO.minimo) return new Set();
  const fundos = ordem.map((p) => (p.caixa ? fundoDaCaixa(rgba, largura, altura, p.caixa) : null));
  const lums = fundos.filter(Boolean).map((f) => f.lum).sort((a, b) => a - b), sats = fundos.filter(Boolean).map((f) => f.sat).sort((a, b) => a - b);
  if (!lums.length) return new Set();
  const papel = lums[Math.floor(lums.length * 0.75)], satPapel = sats[Math.floor(sats.length * 0.25)];
  const papelCor = cromaDoPapel(fundos);
  const marcada = fundos.map((f) => !!f && (fracaoColorida(f.px, papelCor) >= CROMA.fracao || (f.sat >= GRIFO.saturacao && f.sat - satPapel >= GRIFO.saturacao * 0.7) || (papel - f.lum >= GRIFO.maisEscuro && f.lum >= 90)));
  if (marcada.filter(Boolean).length > ordem.length * GRIFO.maxFracao) return new Set();
  const trechos = []; let ini = -1, ultimo = -1;
  const fechar = () => { if (ini >= 0) trechos.push([ini, ultimo]); ini = -1; };
  for (let i = 0; i < ordem.length; i++) {
    if (marcada[i]) { if (ini < 0) ini = i; ultimo = i; }
    else if (ini >= 0 && i - ultimo > 1) fechar();   // dois buracos seguidos: o trecho acabou
  }
  fechar();
  // Dois trechos compridos separados por só duas palavras são o mesmo: o reflexo na tela apaga o grifo num canto (#1437).
  const comprido = (t) => t[1] - t[0] + 1 >= 4;
  for (let i = trechos.length - 1; i > 0; i--) if (trechos[i][0] - trechos[i - 1][1] <= 3 && comprido(trechos[i]) && comprido(trechos[i - 1])) trechos.splice(i - 1, 2, [trechos[i - 1][0], trechos[i][1]]);
  const melhor = trechos.reduce((m, t) => (t[1] - t[0] > m[1] - m[0] ? t : m), [0, -1]);
  if (melhor[1] - melhor[0] + 1 < GRIFO.minimo) return new Set();
  const trecho = ordem.slice(melhor[0], melhor[1] + 1);
  if (trecho.reduce((t, p) => t + (Number(p.conf) || 0), 0) / trecho.length < GRIFO.confMedia) return new Set();   // lixo da leitura (número de página, sombra), não grifo
  return new Set(trecho.map((p) => p.id));
}

// ---------- Conferir: o texto com as palavras em dúvida destacadas ----------
// Parte o texto em pedaços { t, duvida }, achando cada palavra em dúvida na ordem em que aparece. O texto não muda.
export function pedacosComDuvidas(texto, palavras, duvidas) {
  const dv = new Set(duvidas || []), saida = [];
  let pos = 0, corte = 0;   // pos: onde procurar a próxima palavra; corte: até onde o texto já foi para a saída
  for (const p of palavras || []) {
    const alvo = p.semVersiculo ?? p.texto;
    if (p.versiculo || !alvo) continue;
    const k = texto.indexOf(alvo, pos);
    if (k < 0) continue;
    pos = k + alvo.length;
    if (!dv.has(p.id)) continue;
    if (k > corte) saida.push({ t: texto.slice(corte, k), duvida: false });
    saida.push({ t: alvo, duvida: true }); corte = pos;
  }
  if (corte < texto.length) saida.push({ t: texto.slice(corte), duvida: false });
  const juntos = [];
  for (const s of saida) { const u = juntos.at(-1); if (u && !u.duvida && !s.duvida) u.t += s.t; else juntos.push({ ...s }); }
  return juntos;
}

// Os ajustes automáticos, um de cada tipo, para a conferência listar (palavra juntada, versículo tirado, corte "[…]").
export function ajustesParaMostrar(ajustes) {
  const hifen = (ajustes || []).filter((a) => a.tipo === 'hifen').map((a) => a.para);
  const versiculos = (ajustes || []).filter((a) => a.tipo === 'versiculo').length;
  const corte = (ajustes || []).some((a) => a.tipo === 'corte');
  return [...(hifen.length ? [{ tipo: 'hifen', palavras: hifen }] : []), ...(versiculos ? [{ tipo: 'versiculo', n: versiculos }] : []), ...(corte ? [{ tipo: 'corte' }] : [])];
}

// ---------- A foto na tela ----------
// Recorte da foto em volta do texto lido (com margem), para a página aparecer grande na tela pequena. A foto não muda: só o
// que se mostra dela. Sem palavras, a foto inteira.
export function recorteDoTexto(linhas, largura, altura, margem = 0.04) {
  const cs = palavrasEmOrdem(linhas || []).map((p) => p.caixa).filter(Boolean);
  if (!cs.length) return { x: 0, y: 0, w: largura, h: altura };
  const x0 = Math.min(...cs.map((c) => c.x)), y0 = Math.min(...cs.map((c) => c.y)), x1 = Math.max(...cs.map((c) => c.x + c.w)), y1 = Math.max(...cs.map((c) => c.y + c.h));
  const m = Math.round(Math.max(largura, altura) * margem);
  const x = Math.max(0, x0 - m), y = Math.max(0, y0 - m);
  return { x, y, w: Math.min(largura, x1 + m) - x, h: Math.min(altura, y1 + m) - y };
}

// ---------- A IA lê só o recorte (#812, etapa 2b) ----------
// O que vai à IA é o recorte da foto em volta do trecho marcado (com uma linha de margem), nunca a página inteira; sem marcação,
// o texto lido; sem texto lido, a foto toda. Lado maior limitado, para o recorte ser leve (JPEG de poucas centenas de KB).
export const IA_LADO_MAX = 1600;
export const IA_ERROS = Object.freeze(['desligada', 'menor', 'declaracao', 'consentimento', 'limite', 'teto', 'vazio', 'longa', 'leitura', 'rede', 'sessao']);
export function recorteParaIA(linhas, marcadas, largura, altura) {
  const todas = palavrasEmOrdem(linhas || []).filter((p) => p.caixa);
  const alvo = todas.filter((p) => marcadas && marcadas.has(p.id));
  const usar = alvo.length ? alvo : todas;
  if (!usar.length) return { x: 0, y: 0, w: largura, h: altura, k: Math.min(1, IA_LADO_MAX / Math.max(largura, altura, 1)) };
  const hs = usar.map((p) => p.caixa.h).sort((a, b) => a - b), m = Math.round(hs[Math.floor(hs.length / 2)] || 20);
  const x0 = Math.min(...usar.map((p) => p.caixa.x)), y0 = Math.min(...usar.map((p) => p.caixa.y));
  const x1 = Math.max(...usar.map((p) => p.caixa.x + p.caixa.w)), y1 = Math.max(...usar.map((p) => p.caixa.y + p.caixa.h));
  const x = Math.max(0, Math.floor(x0 - m)), y = Math.max(0, Math.floor(y0 - m));
  const w = Math.min(largura, Math.ceil(x1 + m)) - x, h = Math.min(altura, Math.ceil(y1 + m)) - y;
  return { x, y, w, h, k: Math.min(1, IA_LADO_MAX / Math.max(w, h, 1)) };
}
// O erro do servidor (ou da rede) que a tela sabe explicar; qualquer outro vira "leitura".
export function erroDaIA(r, e) {
  if (e) return e.codigo === 'sessao' ? 'sessao' : 'rede';
  const c = r && r.erro;
  return IA_ERROS.includes(c) ? c : 'leitura';
}

// ---------- As pontas do trecho marcado (#1443) ----------
// A primeira e a última palavra marcadas, na ordem de leitura: o texto das duas e os ids. null sem marcação.
export function pontasDoTrecho(linhas, marcadas) {
  const ps = palavrasEmOrdem(linhas || []).filter((p) => marcadas && marcadas.has(p.id));
  if (!ps.length) return null;
  const ini = ps[0], fim = ps[ps.length - 1];
  return { inicio: ini.id, fim: fim.id, textoInicio: ini.texto, textoFim: fim.texto, caixaInicio: ini.caixa, caixaFim: fim.caixa };
}
