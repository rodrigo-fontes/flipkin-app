// Peças da capinha em 3D (#778, #802-#805), puras e sem DOM: o matiz do plástico de cada arte e a lombada, que a estante de cartuchos
// (#443) pode usar em qualquer tamanho (a CSS escala tudo por --u: 1px é o tamanho da capinha; --u:.4px é uma prateleira).

// Matiz (0-360) do plástico translúcido de cada arte do encarte; sem arte (ou arte desconhecida) fica o roxo de sempre.
export const MATIZ_PADRAO = 258;
export const MATIZ_PLASTICO = { plataforma: 212, rpg: 282, corrida: 355, nave: 236, oceano: 190, floresta: 140, cidade: 250, deserto: 32, neve: 200, vulcao: 8, biblioteca: 24, fazenda: 88, fliperama: 318, jardim: 162 };
export const matizDoPlastico = (estilo) => (Object.prototype.hasOwnProperty.call(MATIZ_PLASTICO, estilo) ? MATIZ_PLASTICO[estilo] : MATIZ_PADRAO);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** A lombada do cartucho: marca no alto (faixa coral), o nome do roteiro e o número de série, na vertical. */
export const lombadaHtml = ({ nome, serie, marca = 'FLIPKIN' }) =>
  `<div class="lombada" role="img" aria-label="${esc(nome)}"><i class="lb-m">${esc(marca)}</i><b class="lb-t">${esc(nome)}</b><i class="lb-n">${esc(serie)}</i></div>`;
