// FlipKin · diálogo do Painel (Issue #2223): o padrão .cv-fundo/.cv-dlg com foco preso, Esc e volta do foco a quem abriu.
// Um diálogo por vez, em #dialogo-raiz (fora das seções, que se redesenham sozinhas a cada 60 s e não podem fechá-lo).
// `fazer` devolve { erro } (o diálogo fica aberto, com a mensagem e o botão "Tentar de novo") ou { foco } (fecha e leva o foco ao resultado).
import { esc } from './admin_vis.mjs?v=44c659a';
import { t } from './textos.js?v=44c659a';
import { ico } from './admin_moderacao_vis.mjs?v=44c659a';

let atual = null;
const $ = (s) => document.querySelector(s);
const FUNDO = ['.topo', '#ajuda-box', '#principal'];   // fora do alcance do teclado e do leitor de tela enquanto o diálogo está aberto

// ok ausente = diálogo só de aviso (um botão Fechar). perigo = a ação principal tira algo de alguém (Ocultar, Pausar).
export const htmlDialogo = ({ titulo, corpo, ok, perigo }) => `<div class="cv-fundo mod-fundo"><div class="cv-dlg mod-dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-t"><header><h3 id="dlg-t">${esc(titulo)}</h3><button type="button" class="mod-fechar" data-dlg-fechar="1" aria-label="${esc(t('app.adm.mod.fechar'))}">${ico('x')}</button></header><div class="mod-dc">${corpo}</div>
  <p id="dlg-erro" class="erro" role="alert" hidden></p>
  <footer><button type="button" class="btn discreto" data-dlg-cancelar="1">${esc(t(ok ? 'app.adm.env.cancelar' : 'app.adm.mod.fechar'))}</button>${ok ? `<button type="button" class="btn${perigo ? ' destrutivo' : ''}" data-dlg-ok="1">${esc(ok)}</button>` : ''}</footer></div></div>`;

// Quem recebe o Tab: os controles ligados, com cada grupo de rádio valendo uma parada só (o marcado, ou o primeiro).
function paradas(dlg) {
  const vistos = new Set();
  return [...dlg.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),a[href]')].filter((e) => {
    if (e.offsetParent === null) return false;
    if (e.type !== 'radio') return true;
    if (vistos.has(e.name)) return false;
    vistos.add(e.name); return true;
  }).map((e) => (e.type === 'radio' ? dlg.querySelector(`input[name="${e.name}"]:checked`) || e : e));
}
const mesma = (a, b) => a === b || (a && b && a.type === 'radio' && b.type === 'radio' && a.name === b.name);

export function fecharDialogo(foco) {
  if (!atual) return;
  const { volta, raiz } = atual; atual = null; raiz.innerHTML = ''; document.onkeydown = null;
  for (const s of FUNDO) { const e = $(s); if (e) e.inert = false; }
  document.body.style.overflow = '';
  const alvo = (foco && $(foco)) || (volta && $(volta)) || $('.btn-subaba.ativa') || $('.btn-aba.ativa');
  if (alvo) alvo.focus();
}

// { titulo, corpo (html já escapado), ok, perigo?, foco?, volta (seletor de quem abriu), ligar?(dlg, mudarOk: troca o texto do botão e apaga o erro), valido?(dlg) → '' ou erro, fazer(dlg) }
export function abrirDialogo(op) {
  const raiz = $('#dialogo-raiz'); if (!raiz) return;
  fecharDialogo();
  const meu = atual = { volta: op.volta, raiz };
  raiz.innerHTML = htmlDialogo(op);
  for (const s of FUNDO) { const e = $(s); if (e) e.inert = true; }
  document.body.style.overflow = 'hidden';
  const dlg = raiz.querySelector('.cv-dlg'), ok = dlg.querySelector('[data-dlg-ok]'), cancelar = dlg.querySelector('[data-dlg-cancelar]'), erro = dlg.querySelector('#dlg-erro');
  let fazendo = false;
  const dizer = (texto) => { erro.hidden = !texto; erro.textContent = texto || ''; if (texto) erro.scrollIntoView({ block: 'nearest' }); };
  const mudarOk = (texto) => { if (ok) ok.textContent = texto; dizer(''); };
  cancelar.onclick = dlg.querySelector('[data-dlg-fechar]').onclick = () => { if (!fazendo) fecharDialogo(); };
  // No documento, não no diálogo: um toque no fundo tira o foco daqui, e Esc e Tab têm de continuar valendo.
  document.onkeydown = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); if (!fazendo) fecharDialogo(); return; }
    if (e.key !== 'Tab') return;
    const p = paradas(dlg), um = p[0], fim = p[p.length - 1], ativo = document.activeElement;
    if (e.shiftKey ? mesma(ativo, um) || !dlg.contains(ativo) : mesma(ativo, fim) || !dlg.contains(ativo)) { e.preventDefault(); (e.shiftKey ? fim : um)?.focus(); }
  };
  if (ok) ok.onclick = async () => {
    if (fazendo) return;
    const falta = op.valido ? op.valido(dlg) : '';
    if (falta) { dizer(falta); return; }
    // aria-disabled em vez de disabled: o foco não cai para fora do diálogo durante a espera.
    fazendo = true; dizer(''); ok.setAttribute('aria-busy', 'true'); ok.setAttribute('aria-disabled', 'true'); cancelar.setAttribute('aria-disabled', 'true'); ok.textContent = t('app.adm.mod.fazendo');
    let r; try { r = await op.fazer(dlg); } catch { r = { erro: t('app.adm.env.erro') }; }
    fazendo = false; if (atual !== meu) return;
    if (r && r.erro) { ok.removeAttribute('aria-busy'); ok.removeAttribute('aria-disabled'); cancelar.removeAttribute('aria-disabled'); ok.textContent = t('app.adm.p_tentar'); dizer(r.erro); ok.focus(); return; }
    fecharDialogo(r && r.foco);
    if (r && r.depois) r.depois();
  };
  if (op.ligar) op.ligar(dlg, (x) => { if (!fazendo) mudarOk(x); });
  ((op.foco && dlg.querySelector(op.foco)) || cancelar).focus();
}
