// Conversão HSV <-> #rrggbb e a grade de 24 cores prontas do seletor próprio (#1470). Sem DOM: dá para testar solto.
import { ajustarContraste, razaoContraste, luminancia, PAPEL_CLARO, FUNDO_ESCURO, CONTRASTE_MIN } from './cor_citacao.mjs?v=009d581';

export const limitar = (x, a, b) => Math.max(a, Math.min(b, x));
// h em graus (0 a 360), s e v em % (0 a 100).
export function hsvParaHex(h, s, v) {
  const S = limitar(s, 0, 100) / 100, V = limitar(v, 0, 100) / 100, H = ((h % 360) + 360) % 360;
  const f = (n) => { const k = (n + H / 60) % 6; return V - V * S * Math.max(0, Math.min(k, 4 - k, 1)); };
  return '#' + [f(5), f(3), f(1)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
}
export function hexParaHsv(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0; if (d) { h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [Math.round(h) % 360, Math.round(mx ? (d / mx) * 100 : 0), Math.round(mx * 100)];
}
// Os 12 matizes (chave do texto app.mural.cor_painel.matiz.<chave>) e os 2 tons (claro, escuro).
export const MATIZES = [['vermelho', 0], ['laranja', 25], ['ambar', 45], ['lima', 75], ['verde', 125], ['turquesa', 165], ['ciano', 190], ['azul', 215], ['indigo', 240], ['roxo', 270], ['magenta', 305], ['rosa', 335]];
// Os dois tons ficam na faixa que dá contraste 3:1 com o papel claro e com o fundo escuro (luminância relativa entre 0,15 e 0,287).
// Cada cor é achada por bisseção do brilho (e, se o matiz não alcança, da saturação) até a luminância alvo: sem "ajuste" ao escolher.
export const TONS = [['claro', 75, 0.26], ['escuro', 90, 0.175]];
const Y = (hex) => luminancia(hex);
function corNoAlvo(h, s0, alvo) {
  if (Y(hsvParaHex(h, s0, 100)) < alvo) {   // matiz escuro por natureza (azul, índigo): clareia tirando saturação
    let a = 0, b = s0; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (Y(hsvParaHex(h, m, 100)) >= alvo) a = m; else b = m; }
    return hsvParaHex(h, a, 100);
  }
  let a = 0, b = 100; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (Y(hsvParaHex(h, s0, m)) <= alvo) a = m; else b = m; }
  return hsvParaHex(h, s0, a);
}
export const GRADE = MATIZES.flatMap(([matiz, h]) => TONS.map(([tom, s, alvo]) => ({ matiz, tom, hex: corNoAlvo(h, s, alvo) })));
// Cada cor da grade deve ser legível sem ajuste (senão o aviso "ajustada" apareceria ao escolher uma cor pronta).
export const legivel = (hex) => razaoContraste(hex, PAPEL_CLARO) >= CONTRASTE_MIN && razaoContraste(hex, FUNDO_ESCURO) >= CONTRASTE_MIN;
export const semAjuste = (hex) => ajustarContraste(hex) === hex;

// Teclado dos dois controles. Devolve o novo [h, s, v] ou null se a tecla não é do controle.
export function teclaQuadrado([h, s, v], tecla, shift) {
  const p = shift ? 10 : 1;
  const m = { ArrowRight: [p, 0], ArrowLeft: [-p, 0], ArrowUp: [0, p], ArrowDown: [0, -p], PageUp: [0, 10], PageDown: [0, -10] }[tecla];
  if (tecla === 'Home') return [h, 0, v];
  if (tecla === 'End') return [h, 100, v];
  return m ? [h, limitar(s + m[0], 0, 100), limitar(v + m[1], 0, 100)] : null;
}
export function teclaMatiz([h, s, v], tecla, shift) {
  const p = shift ? 10 : 1;
  const d = { ArrowRight: p, ArrowUp: p, ArrowLeft: -p, ArrowDown: -p, PageUp: 10, PageDown: -10 }[tecla];
  if (tecla === 'Home') return [0, s, v];
  if (tecla === 'End') return [360, s, v];
  return d === undefined ? null : [limitar(h + d, 0, 360), s, v];
}
// Ponteiro: posição (px) dentro do retângulo -> valores. Quadrado: x = saturação, y de cima para baixo = brilho de 100 a 0.
export function pontoQuadrado(r, x, y, h) {
  return [h, Math.round(limitar((x - r.left) / (r.width || 1), 0, 1) * 100), Math.round(100 - limitar((y - r.top) / (r.height || 1), 0, 1) * 100)];
}
export function pontoMatiz(r, x, [, s, v]) { return [Math.round(limitar((x - r.left) / (r.width || 1), 0, 1) * 360), s, v]; }
