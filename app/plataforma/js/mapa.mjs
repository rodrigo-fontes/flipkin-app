// FlipKin · o mapa-múndi de pontos da aba Mapa (Issue #550). Um SVG só, com um ponto por quadradinho: lidos acesos, no roteiro em lilás,
// o resto apagado. Os pontos vêm de mundo.mjs (gerado por ferramentas/gerar_mapa.mjs; Natural Earth, domínio público).
import { MUNDO } from './mundo.mjs?v=a53949b';
import { FUSOS } from './fusos.mjs?v=a53949b';
import { esc } from './ui.js?v=a53949b';

const PONTO = 0.78;   // o quadradinho ocupa 78% da célula: sobra um fio entre os pontos, como um painel de LED
const cod = (c) => String(c || '').toUpperCase(), LETRAS = 'ghijklmnopqrstuvwxyz';
// Lê o ponto x da linha: 0 é mar; senão, o número (a partir de 1) do país em MUNDO.paises.
export const pontoDe = (linha, x) => { const a = linha[x * 2]; if (a === '.') return 0; return LETRAS.indexOf(a) * LETRAS.length + LETRAS.indexOf(linha[x * 2 + 1]) + 1; };

// Devolve os pontos de cada situação, já como o "d" de um caminho (um quadradinho por ponto), e quantos países do mundo têm ponto.
export function pontosDoMundo(vistos = [], planejados = [], casa = null) {
  const v = new Set(vistos.map(cod)), p = new Set(planejados.map(cod)), h = cod(casa);
  const caminho = { lido: '', roteiro: '', outro: '', casa: '' }, lado = +PONTO.toFixed(2), folga = +((1 - PONTO) / 2).toFixed(3);
  MUNDO.grade.forEach((linha, y) => {
    for (let x = 0; x < MUNDO.colunas; x++) {
      const n = pontoDe(linha, x); if (!n) continue;
      const pais = MUNDO.paises[n - 1], q = `M${+(x + folga).toFixed(3)} ${+(y + folga).toFixed(3)}h${lado}v${lado}h-${lado}z`;
      if (pais === h) caminho.casa += q;
      if (v.has(pais)) caminho.lido += q; else if (p.has(pais)) caminho.roteiro += q; else caminho.outro += q;
    }
  });
  return caminho;
}

// O país da pessoa, pelo fuso horário dela (o app não guarda país). Fuso desconhecido: sem pino.
export const paisDoFuso = (fuso) => FUSOS[String(fuso || '')] || null;

// O ponto do país mais perto do meio dos pontos dele: onde o pino fica. Sem ponto no mapa: null.
export function centroDoPais(c) {
  const alvo = cod(c), pts = [];
  MUNDO.grade.forEach((linha, y) => { for (let x = 0; x < MUNDO.colunas; x++) { const n = pontoDe(linha, x); if (n && MUNDO.paises[n - 1] === alvo) pts.push([x, y]); } });
  if (!pts.length) return null;
  const mx = pts.reduce((a, q) => a + q[0], 0) / pts.length, my = pts.reduce((a, q) => a + q[1], 0) / pts.length;
  const [x, y] = pts.reduce((m, q) => ((q[0] - mx) ** 2 + (q[1] - my) ** 2 < (m[0] - mx) ** 2 + (m[1] - my) ** 2 ? q : m));
  return [x + 0.5, y + 0.5];
}

export function mundoSvg(vistos, planejados, casa, rotulo) {
  const c = pontosDoMundo(vistos, planejados, casa), centro = casa ? centroDoPais(casa) : null;
  const pino = centro ? `<circle class="anel" cx="${esc(centro[0])}" cy="${esc(centro[1])}" r="2.6"/><circle class="pino" cx="${esc(centro[0])}" cy="${esc(centro[1])}" r="1.1"/>` : '';
  return `<svg class="mundo" viewBox="0 0 ${esc(MUNDO.colunas)} ${esc(MUNDO.linhas)}" role="img" aria-label="${esc(rotulo)}" shape-rendering="crispEdges">
    <path class="o" d="${c.outro}"/><path class="r" d="${c.roteiro}"/><path class="l" d="${c.lido}"/>${pino}</svg>`;
}

// Quais países do mundo existem no mapa (para o teste e para saber se um código tem ponto).
export const paisesDoMapa = () => new Set(MUNDO.paises);
export const temPonto = (c) => MUNDO.grade.some((l) => { for (let x = 0; x < MUNDO.colunas; x++) { const n = pontoDe(l, x); if (n && MUNDO.paises[n - 1] === cod(c)) return true; } return false; });
