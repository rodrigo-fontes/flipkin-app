// FlipKin · o passeio do app (primeira entrada, e de novo pelo botão ?). Cada passo acende uma parte do app, escurece o
// resto e explica em uma dica retrô (a caixa amarela com seta de pixel, o padrão de toda ajuda do app).
// Os passos são uma lista de { alvo: () => elemento, titulo, texto, lado }; um alvo que não está na tela é pulado.
import { $, esc, dica, tirarDica, som } from './ui.js?v=3ec067a';
import { t } from './textos.js?v=3ec067a';

const VISTO = 'flipkin.tutorial';
export const jaViu = () => { try { return localStorage.getItem(VISTO) === '1'; } catch (e) { return true; } };
const marcarVisto = () => { try { localStorage.setItem(VISTO, '1'); } catch (e) { /* sem armazenamento: a escolha vale só desta vez */ } };

let estado0x = null;
let estado = null;   // { passos, i, holofote, veu, aoFim }
const visivel = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };

// opcoes: { marcar (padrão true: marca o passeio geral como visto), rotuloFim (texto do botão do último passo), extra: { rotulo, fn } (botão no último passo) }.
export function iniciarTutorial(passos, aoFim, opcoes = {}) {
  fecharTutorial(false);
  const veu = document.createElement('div'); veu.className = 'tut-veu';            // segura os cliques no app durante o passeio
  const holofote = document.createElement('div'); holofote.className = 'tut-holofote'; holofote.setAttribute('aria-hidden', 'true');
  veu.addEventListener('click', () => fecharTutorial(true));                       // saída sempre possível: toque no escuro, Esc ou o X fixo (#1465)
  const x = document.createElement('button'); x.className = 'tut-x'; x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', t('app.ajuda.sair')); x.addEventListener('click', () => fecharTutorial(true));
  $('#app').append(veu, holofote, x); estado0x = x;
  estado = { passos: passos.filter((p) => visivel(p.alvo())), i: 0, holofote, veu, aoFim, marcar: opcoes.marcar !== false, rotuloFim: opcoes.rotuloFim, extra: opcoes.extra };
  if (!estado.passos.length) return fecharTutorial(true);
  addEventListener('resize', mostrar); document.addEventListener('keydown', teclas, true);
  mostrar();
}
function mostrar() {
  if (!estado) return;
  const p = estado.passos[estado.i], alvo = p.alvo(); alvo.scrollIntoView({ block: 'nearest', inline: 'nearest' });   // páginas compridas: o alvo entra na tela antes de acender
  const app = $('#app').getBoundingClientRect();
  const r = alvo.getBoundingClientRect(), f = alvo.ownerDocument !== document ? [...document.querySelectorAll('iframe')].find((x) => x.contentDocument === alvo.ownerDocument) : null;
  const ox = f ? f.getBoundingClientRect().left : 0, oy = f ? f.getBoundingClientRect().top : 0, folga = 6;
  Object.assign(estado.holofote.style, { left: r.left + ox - app.left - folga + 'px', top: r.top + oy - app.top - folga + 'px', width: r.width + folga * 2 + 'px', height: r.height + folga * 2 + 'px' });
  const n = estado.passos.length, ultimo = estado.i === n - 1;
  const el = dica(alvo, `<span class="tut-corpo"><b>${esc(p.titulo)}</b>${esc(p.texto)}</span><span class="tut-nav"><span class="tut-topo"><span class="tut-n">${esc(estado.i + 1)}/${n}</span>
    <button data-tut="pular">${esc(t('app.tutorial.pular'))}</button></span>
    <span class="tut-bts">${estado.i ? `<button data-tut="voltar" aria-label="${esc(t('app.tutorial.voltar'))}">◀</button>` : ''}
    ${ultimo && estado.extra ? `<button data-tut="extra">${esc(estado.extra.rotulo)}</button>` : ''}
    <button data-tut="proximo" class="tut-prox">${esc(ultimo ? estado.rotuloFim || t('app.tutorial.comecar') : t('app.tutorial.proximo'))}</button></span></span>`, p.lado);
  const ap = $('#app').getBoundingClientRect(); el.querySelector('.caixa').style.maxHeight = Math.max(120, ap.height - 44) + 'px'; const alt = el.offsetHeight, topo = parseFloat(el.style.top) || 0;   // texto longo: o balão nunca sai da tela (o miolo rola, o rodapé fica)
  if (topo < 10 || topo + alt > ap.height - 10) el.style.top = Math.max(10, Math.min(topo, ap.height - alt - 10)) + 'px';
  el.classList.add('tut-dica'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', p.titulo);
  el.addEventListener('click', clique); el.querySelector('.tut-prox').focus({ preventScroll: true });
}
function clique(e) {
  const b = e.target.closest('[data-tut]'); if (!b) return; e.stopPropagation();
  ({ proximo: () => andar(1), voltar: () => andar(-1), pular: () => fecharTutorial(true), extra: () => { const x = estado.extra; fecharTutorial(false); if (x && x.fn) x.fn(); } })[b.dataset.tut]();
}
function andar(d) {
  if (!estado) return; som('chave');
  const i = estado.i + d;
  if (i >= estado.passos.length) return fecharTutorial(true);
  estado.i = Math.max(0, i); mostrar();
}
function teclas(e) {
  if (!estado) return;
  if (e.key === 'Escape') { e.stopPropagation(); fecharTutorial(true); }
  else if (e.key === 'ArrowRight') andar(1);
  else if (e.key === 'ArrowLeft') andar(-1);
}
export function fecharTutorial(visto = true) {
  if (!estado) return;
  const fim = estado.aoFim, marcar = estado.marcar;
  estado.holofote.remove(); estado.veu.remove(); if (estado0x) estado0x.remove(); estado0x = null; tirarDica(); estado = null;
  removeEventListener('resize', mostrar); document.removeEventListener('keydown', teclas, true);
  if (visto) { if (marcar) marcarVisto(); if (fim) fim(); }
}
export const emTutorial = () => !!estado;
