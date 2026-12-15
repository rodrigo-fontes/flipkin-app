// FlipKin · Estante no celular (#1631): busca com "+", seletor de filtro de uma linha e legenda das capas. No computador a tela não muda.
import { t, num } from './textos.js?v=1787a75';
import { esc } from './ui.js?v=1787a75';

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

// Seletor nativo (teclado, leitor de tela e roda do celular) no lugar dos seis chips.
export function seletorFiltro(filtro, contagem) {
  return `<label class="est-filtro"><span class="so-leitor">${esc(t('app.estante.filtrar'))}</span><select data-campo="filtro_est" aria-label="${esc(t('app.estante.filtrar'))}">`
    + FILTROS_ESTANTE.map((k) => `<option value="${k}"${filtro === k ? ' selected' : ''}>${esc(t('app.estante.filtro.' + k))} · ${num(contagem[k])}</option>`).join('') + '</select></label>';
}

// Capa com título e situação embaixo (a legenda é texto de verdade, com 11 px ou mais).
export function legendaCapa(l, seloHtml) {
  return `<span class="capa-leg"><b>${esc(l.titulo)}</b>${seloHtml}</span>`;
}
