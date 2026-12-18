// FlipKin · a logo oficial, num só lugar (#1103). Tudo que mostra a marca no app chama estas funções.
// Variantes: 'completa' (livro, nome e lema; o lema só em português), 'sem_lema' e 'icone' (só o emblema).
// O nome é texto vivo na Russo One (fonte embarcada; sem ela cai na do sistema, ainda legível). Os SVGs desta pasta são a mesma arte.
import { esc } from '../js/ui.js?v=dcf97aa';

const R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const LINHAS = [[3, 6, 6], [3, 8, 5], [3, 10, 6], [15, 6, 6], [15, 8, 6], [15, 10, 4]];
const linha = (x, y, w) => R(x, y, w, 1, '#2e2b6e');

// O emblema (viewBox 24 x 16): livro aberto com a estrela. `animado` põe a página da direita num grupo .fl (o CSS a folheia sem prefers-reduced-motion).
export function emblema({ largura = 24, animado = false, classe = '' } = {}) {
  const dir = R(13, 3, 10, 11, '#fdfaf0') + LINHAS.filter((l) => l[0] === 15).map((l) => linha(...l)).join('');
  return `<svg class="emblema ${animado ? 'livro-anim ' : ''}${classe}" viewBox="0 0 24 16" width="${largura}" height="${largura * 2 / 3}" aria-hidden="true" focusable="false" shape-rendering="crispEdges" style="filter:drop-shadow(2px 2px 0 #e85a3c)">`
    + R(0, 13, 24, 3, '#3aa6e8') + R(1, 3, 10, 11, '#fdfaf0') + LINHAS.filter((l) => l[0] === 3).map((l) => linha(...l)).join('')
    + (animado ? `<g class="fl">${dir}</g>` : dir)
    + R(11, 2, 2, 13, '#e85a3c') + R(20, 0, 1, 3, '#ffd23f') + R(19, 1, 3, 1, '#ffd23f') + '</svg>';
}

// Arte editorial aprovada no flipkin-ereader em 6aebf52. Os textos estão convertidos em curvas no SVG.
export const assinaturaReader = () => '<img class="marca-reader" src="./marca/flipkin-reader-horizontal.svg" width="528" height="80" alt="FlipKin Reader">';

// logoHtml('completa' | 'sem_lema' | 'icone', { lingua, lema, lado })
// lado: o formato da barra lateral (livro e nome em linha, sem o recipiente .logo).
export function variante(v, lingua = 'pt') { return v === 'completa' && lingua !== 'pt' ? 'sem_lema' : v; }
export function logoHtml(v, { lingua = 'pt', lema = '', lado = false, animado = false } = {}) {
  v = variante(v, lingua);
  const rot = 'role="img" aria-label="FlipKin"';
  if (v === 'icone') return `<span class="marca-icone" ${rot}>${emblema({ largura: 48 })}</span>`;
  if (lado) return `<div class="marca" ${rot}>${emblema({ largura: 32 })}<p class="palavra" aria-hidden="true">FlipKin</p></div>`;
  return `<div class="marca-logo" ${rot}><div class="logo">${emblema({ largura: 52, animado })}<p class="word" aria-hidden="true">FlipKin</p></div>${v === 'completa' && lema ? `<p class="lema" aria-hidden="true">${esc(lema)}</p>` : ''}</div>`;
}
