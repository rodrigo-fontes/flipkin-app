// #1696: faixa do Pixel no Painel com os estados do console que não são "ligado": hibernando, guardado (no estojo) e sem pilhas.
// Prévia aprovada em 14/12; o sem pilhas é laranja (#ff8a4c). O ícone é decoração (aria-hidden): o texto e o botão dão a informação.
import { iconePilha } from './aviso_pilhas.mjs?v=319ac94';

const px = (d) => `<svg viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="${d}"/></svg>`;
const LUA = px('M3 0h2v1H3zM2 1h1v1H2zM1 2h1v4H1zM2 6h1v1H2zM3 7h3V6H4V5H3v1H2V2h1V1H3zM5 5h2v1H5z');
const ESTOJO = px('M1 1h6v6H1zM2 2v1h4V2zM3 4v1h2V4z');
export const estadoPixel = (E) => {
  const c = E && E.console;
  if (!c || !c.usar) return c ? 'guardado' : '';
  if (!c.pilhas) return 'sem_pilhas';
  return c.ligado ? 'ligado' : 'hibernando';
};
const BOTAO = {
  hibernando: { acao: 'acordar_pixel', arg: '', icone: () => LUA },
  guardado: { acao: 'tirar_console', arg: '', icone: () => ESTOJO },
  sem_pilhas: { acao: 'ir', arg: 'console', icone: iconePilha },
};
// Devolve '' no estado ligado (o painel segue como antes).
// Regra do nome (#2230, decisão do Rodrigo 22/12): nome dado pela pessoa → espécie → "Seu pet".
export function faixaPixel(E, { esc, t, nomePet } = {}) {
  const est = estadoPixel(E), b = BOTAO[est];
  if (!b) return '';
  const pet = (nomePet && String(nomePet).trim()) || t('app.painel.pixel.nome');
  return `<section class="pixel-faixa pf-${esc(est)}" aria-label="${esc(pet)}"><span class="pf-ico">${b.icone()}</span>
    <p class="pf-txt">${esc(t('app.painel.pixel.' + est, { pet }))}</p>
    <button type="button" class="pf-botao" data-acao="${esc(b.acao)}" data-arg="${esc(b.arg)}">${esc(t('app.painel.pixel.' + est + '_botao', { pet }))}</button></section>`;
}
