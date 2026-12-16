// FlipKin · Estante no celular (#1631): busca com "+", seletor de filtro de uma linha e legenda das capas. No computador a tela não muda.
import { t, num } from './textos.js?v=b693993';
import { esc } from './ui.js?v=b693993';

// #1690: o contorno amarelo da busca só aparece quando a pessoa usa o teclado (Tab/setas); clique ou toque o desligam.
if (typeof document !== 'undefined') {
  const raiz = document.documentElement;
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Tab' || ev.key.startsWith('Arrow')) raiz.setAttribute('data-teclado', ''); }, true);
  document.addEventListener('pointerdown', () => raiz.removeAttribute('data-teclado'), true);
}

export const FILTROS_ESTANTE = ['todos', 'lido', 'lendo', 'a_ler', 'abandonado', 'desejo'];

// Busca e "+" na mesma linha; o "+" só existe com conta (é o que abre "Adicionar livro").
export function buscaComMais({ busca, iconeBusca, iconeMais, comConta }) {
  return `<div class="est-busca-linha"><label class="busca">${iconeBusca}<input data-campo="busca" aria-label="${esc(t('app.estante.buscar'))}" placeholder="${esc(t('app.estante.buscar'))}" value="${esc(busca)}" autocomplete="off"></label>`
    + (comConta ? `<button type="button" class="est-mais" data-acao="bib_abrir" aria-label="${esc(t('app.biblioteca.adicionar'))}">${iconeMais}</button>` : '') + '</div>';
}

// Chips de situação (#1699): grade de 3 por 2 no celular e uma linha de 6 na web; rótulo completo, contagem embaixo e aria com a contagem.
export function chipsSituacao(filtro, contagem) {
  return `<div class="est-chips" role="group" aria-label="${esc(t('app.estante.filtrar'))}">`
    + FILTROS_ESTANTE.map((k) => `<button type="button" class="est-chip" aria-pressed="${filtro === k}" data-acao="filtro" data-arg="${k}" aria-label="${esc(t('app.estante.chip_aria.' + k, { n: num(contagem[k]) }, contagem[k]))}"><span class="est-chip-rot" aria-hidden="true">${esc(t('app.estante.chip.' + k))}</span><span class="est-chip-n" aria-hidden="true">${num(contagem[k])}</span></button>`).join('') + '</div>';
}

// Capa com título e situação embaixo (a legenda é texto de verdade, com 11 px ou mais).
export function legendaCapa(l, seloHtml) {
  return `<span class="capa-leg"><b>${esc(l.titulo)}</b>${seloHtml}</span>`;
}
