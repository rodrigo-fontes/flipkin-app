// FlipKin · peças de desenho da aba Moderação do Painel (#2223): cartucho, ícones, medidor, faixa de resultado e listas vazias. Sem DOM, para testar.
import { esc } from './admin_vis.mjs?v=44c659a';
import { t } from './textos.js?v=44c659a';

export const CART = '<svg class="mod-cart" viewBox="0 0 12 12" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M1 0h10v12H1zM3 1v1h6V1zM2 4v6h8V4zM3 5h6v1H3zM3 7h4v1H3z"/></svg>';
// Contorno tracejado: a cópia do cartucho já foi removida.
export const CART_OFF = '<svg class="mod-cart off" viewBox="0 0 12 12" aria-hidden="true"><path fill="currentColor" d="M1 0h2v1H2v1H1zM5 0h2v1H5zM9 0h2v2h-1V1H9zM1 4h1v2H1zM10 4h1v2h-1zM1 8h1v2H1zM10 8h1v2h-1zM1 11h2v1H1zM5 11h2v1H5zM9 11h2v1H9z"/></svg>';
const TRACO = {
  volta: '<path d="M15 6l-6 6 6 6"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  alerta: '<path d="M12 7v6M12 17h.01"/><circle cx="12" cy="12" r="10"/>', pausa: '<path d="M9 6v12M15 6v12"/>',
  pais: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  capa: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M8.5 3v18M12 8h4"/>',
};
export const ico = (nome) => (TRACO[nome] ? `<svg class="mod-ico" viewBox="0 0 24 24" aria-hidden="true">${TRACO[nome]}</svg>` : '');
// Os três passos do item 5a como carga de pilha: n cheios e, na fila, o próximo listrado. Decorativo: o texto ao lado diz o mesmo.
export const medidor = (n, vai = false) => `<span class="passos" aria-hidden="true">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : vai && i === n + 1 ? 'vai' : ''}"></i>`).join('')}</span>`;
export const passo = (n, titulo, texto, vai = false) => `<div class="mod-passo">${medidor(n, vai)}<p><b>${esc(titulo)}</b>${esc(texto)}</p></div>`;

// O resultado da última ação, no alto da lista. botoes é html já escapado.
export const faixa = ({ erro = false, titulo = '', texto = '', botoes = '' }) => `<div class="mod-faixa${erro ? ' erro-f' : ''}" role="${erro ? 'alert' : 'status'}" tabindex="-1">${ico(erro ? 'alerta' : 'ok')}<p>${titulo ? `<b>${esc(titulo)}.</b> ` : ''}${esc(texto)}</p>${botoes ? `<div>${botoes}</div>` : ''}</div>`;

const SINAL = {
  denuncias: ['#4fae32', 'M25 11h2v2h-2zM23 13h2v2h-2zM21 15h2v2h-2zM19 17h2v2h-2zM17 15h2v2h-2z'],
  ocultos: ['#8f82ff', 'M16 14h12v2H16zM18 12h8v1h-8zM18 17h8v1h-8z'],
  revisoes: ['#3aa6e8', 'M19 11h1v-1h4v1h1v3h-1v1h-1v1h-2v-2h1v-1h1v-1h-2v1h-2zM21 17h2v2h-2z'],
  erro: ['#c62f2f', 'M21 10h2v6h-2zM21 17h2v2h-2z'],
};
// O cartucho no encaixe, com um sinal na etiqueta.
const arte = (k) => `<svg class="mod-arte" viewBox="0 0 44 32" shape-rendering="crispEdges" aria-hidden="true"><path fill="#2e2b6e" d="M4 24h36v6H4z"/><path fill="#0f0e22" d="M10 24h24v2H10z"/><path fill="#8f82ff" d="M12 2h20v22H12zM11 4h1v20h-1zM32 4h1v20h-1z"/><path fill="#c9c2ff" d="M12 2h20v1H12z"/><path fill="#1d1b3a" d="M16 4h12v1H16zM16 6h12v1H16z"/><path fill="#fdfaf0" d="M14 9h16v12H14z"/><path fill="${SINAL[k][0]}" d="${SINAL[k][1]}"/><path fill="#ffd23f" d="M6 27h2v1H6z"/><path fill="#7ddc5f" d="M36 27h2v1h-2z"/></svg>`;
export const vazio = (k, titulo, texto, botao = '') => `<div class="mod-vazio">${arte(k)}<div><h3>${esc(titulo)}</h3><p>${esc(texto)}</p>${botao}</div></div>`;
export const erroLista = (titulo, texto, acao) => `<div class="mod-vazio" role="alert">${arte('erro')}<div><h3>${esc(titulo)}</h3><p>${esc(texto)}</p><button type="button" class="btn sec" ${acao}>${esc(t('app.adm.p_tentar'))}</button></div></div>`;
export const carregando = () => `<p class="mod-espera" role="status">${esc(t('app.adm.carregando'))}</p>`;
