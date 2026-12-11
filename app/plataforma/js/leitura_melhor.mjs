// FlipKin · a leitura da foto em partes e com segunda chance (Issue #1437). Lógica pura (sem navegador): quem lê de verdade
// (tesseract) é passado em `reconhecer(cinza) => Promise<dados com blocks>`, o que deixa o teste trocar o leitor.
//   1. Livro aberto: a calha do meio separa as duas páginas; cada uma é lida à parte (senão as linhas das duas se misturam).
//   2. Foto pequena é ampliada até a letra ficar legível (o leitor erra letra de 8 px).
//   3. Se a foto já traz um trecho marcado (Kindle, marca-texto) e a leitura dele ficou ruim, lê de novo com o fundo
//      uniformizado (seleção cinza vira branco) e fica com a melhor das duas, medida só nas palavras marcadas.
// A foto não é guardada: tudo fica na memória desta chamada.
import { linhasDoResultado, palavrasEmOrdem } from './leitura_foto.mjs?v=f1fc69b';
import { trechoJaMarcado } from './citacao_foto.mjs?v=f1fc69b';
import { acharCalha, ampliar, prepararParaLeitura } from './preparo_foto.mjs?v=f1fc69b';

// Regra: ampliar até o maior lado chegar a 2400 px, mas no máximo 3x. Foto de 600 px sobe 3x e chega a 1800 (o teto vence o alvo).
export const LADO_ALVO = 2400, AMPLIACAO_MAX = 3;
export const fatorDeAmpliacao = (largura, altura) => Math.min(AMPLIACAO_MAX, Math.max(1, LADO_ALVO / Math.max(largura, altura, 1)));

export function recortar(img, x0, x1) {
  const { dados, largura, altura } = img, w = x1 - x0, saida = new Uint8Array(w * altura);
  for (let y = 0; y < altura; y++) saida.set(dados.subarray(y * largura + x0, y * largura + x1), y * w);
  return { dados: saida, largura: w, altura };
}

// Põe as caixas de volta nas coordenadas da foto (desfaz a ampliação e o recorte) e junta as partes na ordem de leitura.
export function uniaoDosBlocos(partes) {
  const blocks = [];
  for (const { dados, dx, k } of partes) for (const b of dados?.blocks || []) blocks.push({ paragraphs: (b.paragraphs || []).map((p) => ({ lines: (p.lines || []).map((l) => ({ words: (l.words || []).map((w) => ({ ...w, bbox: { x0: w.bbox.x0 / k + dx, y0: w.bbox.y0 / k, x1: w.bbox.x1 / k + dx, y1: w.bbox.y1 / k } })) })) })) });
  return { blocks };
}

const letras = (t) => (String(t).match(/\p{L}/gu) || []).length;
// Nota da leitura das palavras marcadas: palavra de 3+ letras com confiança alta soma, baixa tira.
export function notaDoTrecho(linhas, marcadas) {
  const ps = palavrasEmOrdem(linhas).filter((p) => marcadas.has(p.id) && letras(p.texto) >= 3);
  let nota = 0, ruins = 0;
  for (const p of ps) { if (p.conf >= 85) nota += 1; else if (p.conf < 75) { nota -= 1.5; ruins++; } }
  return { nota, ruins, n: ps.length };
}

async function lerPartes(cinza, calha, reconhecer, preparar) {
  const fatias = calha ? [[0, calha], [calha, cinza.largura]] : [[0, cinza.largura]], partes = [];
  for (const [x0, x1] of fatias) {
    const fatia = recortar(cinza, x0, x1), k = fatorDeAmpliacao(fatia.largura, fatia.altura);
    let img = k > 1 ? ampliar(fatia, k) : fatia;
    if (preparar) img = prepararParaLeitura(img);
    partes.push({ dados: await reconhecer(img), dx: x0, k });
  }
  return linhasDoResultado(uniaoDosBlocos(partes));
}

const notaDaLinha = (l) => l.palavras.filter((p) => letras(p.texto) >= 3).reduce((t, p) => t + (p.conf >= 75 ? 1 : -1), 0);
const centroY = (l) => { const cs = l.palavras.map((p) => p.caixa); return (Math.min(...cs.map((c) => c.y)) + Math.max(...cs.map((c) => c.y + c.h))) / 2; };
const faixaX = (l) => [Math.min(...l.palavras.map((p) => p.caixa.x)), Math.max(...l.palavras.map((p) => p.caixa.x + p.caixa.w))];
const sobrepoe = (a, b) => { const [a0, a1] = faixaX(a), [b0, b1] = faixaX(b); return Math.min(a1, b1) - Math.max(a0, b0) > 0.5 * Math.min(a1 - a0, b1 - b0); };
const comoResultado = (linhas) => ({ blocks: [{ paragraphs: [{ lines: linhas.map((l) => ({ words: l.palavras.map((p) => ({ text: p.texto, confidence: p.conf, bbox: { x0: p.caixa.x, y0: p.caixa.y, x1: p.caixa.x + p.caixa.w, y1: p.caixa.y + p.caixa.h } })) })) }] }] });

// Para cada linha lida na primeira vez que tem palavra marcada, troca pela linha da segunda leitura (mesma altura e mesmo
// lugar) quando esta tem mais palavras firmes. As demais linhas ficam como estavam.
export function mesclarLinhas(a, b, marcadas) {
  const altura = (l) => Math.max(...l.palavras.map((p) => p.caixa.h));
  const saida = a.map((l) => {
    if (!l.palavras.some((p) => marcadas.has(p.id))) return l;
    const cands = b.filter((m) => Math.abs(centroY(m) - centroY(l)) < altura(l) * 0.6 && sobrepoe(l, m));
    const melhor = cands.sort((x, y) => notaDaLinha(y) - notaDaLinha(x))[0];
    return melhor && notaDaLinha(melhor) > notaDaLinha(l) ? melhor : l;
  });
  return linhasDoResultado(comoResultado(saida));
}

// `cinza`: imagem já endireitada; `rgba`: as mesmas dimensões, em cor (para achar o grifo). Devolve { linhas, calha, preparada }.
export async function lerMelhor({ cinza, rgba, reconhecer }) {
  const calha = acharCalha(cinza);
  let linhas = await lerPartes(cinza, calha, reconhecer, false), preparada = false;
  const achadas = trechoJaMarcado(rgba, cinza.largura, cinza.altura, linhas);
  if (achadas.size && notaDoTrecho(linhas, achadas).ruins > 0) {
    const outras = await lerPartes(cinza, calha, reconhecer, true);
    linhas = mesclarLinhas(linhas, outras, achadas);
    preparada = true;
  }
  return { linhas, calha, preparada };
}
