// FlipKin · Estante no celular (#1631): busca com "+", seletor de filtro de uma linha e legenda das capas. No computador a tela não muda.
import { t, num } from './textos.js?v=ae95df7';
import { esc } from './ui.js?v=ae95df7';

// #1690: o contorno amarelo da busca só aparece quando a pessoa usa o teclado (Tab/setas); clique ou toque o desligam.
if (typeof document !== 'undefined') {
  const raiz = document.documentElement;
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Tab' || ev.key.startsWith('Arrow')) raiz.setAttribute('data-teclado', ''); }, true);
  document.addEventListener('pointerdown', () => raiz.removeAttribute('data-teclado'), true);
}

export const FILTROS_ESTANTE = ['todos', 'lido', 'lendo', 'a_ler', 'pausado', 'abandonado', 'desejo'];

// Busca e "+" na mesma linha; o "+" só existe com conta (é o que abre "Adicionar livro").
export function buscaComMais({ busca, iconeBusca, iconeMais, comConta }) {
  return `<div class="est-busca-linha"><label class="busca">${iconeBusca}<input data-campo="busca" aria-label="${esc(t('app.estante.buscar'))}" placeholder="${esc(t('app.estante.buscar'))}" value="${esc(busca)}" autocomplete="off"></label>`
    + (comConta ? `<button type="button" class="est-mais" data-acao="bib_abrir" aria-label="${esc(t('app.biblioteca.adicionar'))}">${iconeMais}<span>${esc(t('app.novo.add_adicionar'))}</span></button>` : '') + '</div>';
}

// Chips de situação (#1699, #2018): 7 filtros (TODOS + 6 situações), grade de 2 colunas no celular e, no computador, uma linha só (ou grade de 3 colunas se a coluna for estreita).
// #1775 (web): chip inativo só com borda, ativo preenchido, número mais fraco com 0, rótulo e número na mesma linha.
export function chipsSituacao(filtro, contagem, web = false) {
  const lista = `<div class="est-chips${web ? ' est-chips-web' : ''}" role="group" aria-label="${esc(t('app.estante.filtrar'))}">`
    + FILTROS_ESTANTE.map((k) => { const n = contagem[k] ?? 0; return `<button type="button" class="est-chip${n ? '' : ' zero'}" aria-pressed="${filtro === k}" data-acao="filtro" data-arg="${esc(k)}" aria-label="${esc(t('app.estante.chip_aria.' + k, { n: num(n) }, n))}"><span class="est-chip-rot" aria-hidden="true">${esc(t('app.estante.chip.' + k))}</span><span class="est-chip-n" aria-hidden="true">${num(n)}</span></button>`; }).join('') + '</div>';
  return web ? `<div class="est-chips-cx">${lista}</div>` : lista;
}

// Alternador Capas/Tabela (#1775, só web): um grupo de 2 botões de ícone pixel (grade e linhas) ao lado da busca.
const ICONE_VISTA = {
  capas: '<path fill="currentColor" d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z"/>',
  tabela: '<path fill="currentColor" d="M2 3h12v2H2zM2 7h12v2H2zM2 11h12v2H2z"/>',
};
export function alternadorVista(vista) {
  return `<div class="vista-alt" role="radiogroup" aria-label="${esc(t('app.estante.vista_modo'))}">${['capas', 'tabela'].map((k) => `<button type="button" role="radio" aria-checked="${vista === k}" tabindex="${vista === k ? 0 : -1}" aria-label="${esc(t('app.estante.vista_' + k + '_aria'))}" title="${esc(t('app.estante.vista_' + k + '_aria'))}" data-acao="vista" data-arg="${esc(k)}"><svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges">${ICONE_VISTA[k]}</svg></button>`).join('')}</div>`;
}

// Capa com título e situação embaixo (a legenda é texto de verdade, com 11 px ou mais).
export function legendaCapa(l, seloHtml) {
  return `<span class="capa-leg"><b>${esc(l.titulo)}</b>${seloHtml}</span>`;
}

// Setas dentro do alternador (#1775): movem e marcam; Tab entra no marcado e sai do grupo (tabindex só no marcado).
if (typeof document !== 'undefined') {
  document.addEventListener('keydown', (ev) => {
    const atual = ev.target && ev.target.closest && ev.target.closest('.vista-alt button');
    if (!atual || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const bs = [...atual.parentElement.querySelectorAll('button')];
    const i = bs.indexOf(atual);
    const alvo = { ArrowRight: bs[(i + 1) % bs.length], ArrowDown: bs[(i + 1) % bs.length], ArrowLeft: bs[(i + bs.length - 1) % bs.length], ArrowUp: bs[(i + bs.length - 1) % bs.length], Home: bs[0], End: bs[bs.length - 1] }[ev.key];
    if (!alvo) return;
    ev.preventDefault();
    const arg = alvo.dataset.arg;
    alvo.click();
    let vezes = 0;
    const foco = () => { const n = document.querySelector(`.vista-alt button[data-arg="${arg}"]`); if (n && n !== document.activeElement) n.focus(); if (++vezes < 5) setTimeout(foco, 30); };
    setTimeout(foco, 0);
  });
}
