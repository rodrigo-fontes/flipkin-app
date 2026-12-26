// FlipKin · aba Moderação do Painel (Issue #2223): as subabas Denúncias, Ocultos e País e capa, com a conta de cada uma, e o número da aba
// (o que espera decisão: denúncias abertas e pedidos de revisão). O conteúdo mora em admin_denuncias.js e admin_revisao.js.
import { esc } from './admin_vis.mjs?v=44c659a';
import { t } from './textos.js?v=44c659a';
import { icoSecao } from './admin_icones.mjs?v=44c659a';
import { D, META_DIAS, carregarDenuncias, desenharDenuncias } from './admin_denuncias.js?v=44c659a';
import { R, carregarRevisoes, desenharRevisoes } from './admin_revisao.js?v=44c659a';

export const SUBS = ['denuncias', 'ocultos', 'revisoes'];
const DESC = { denuncias: 'app.adm.den.intro', ocultos: 'app.adm.den.ocultos_intro', revisoes: 'app.adm.r_desc' };
const RAIZ = { denuncias: 'denuncias-raiz', ocultos: 'ocultos-raiz', revisoes: 'revisao-raiz' };
export const M = { sub: 'denuncias' };

// Quantos em cada subaba; null = não leu ou a leitura falhou (aparece "–").
export const contas = () => ({ denuncias: D.erro || !D.itens ? null : D.itens.length, ocultos: D.ocultosErro || !D.ocultos ? null : D.ocultos.length, revisoes: R.erro || !R.itens ? null : R.itens.length });
export const paraDecidir = (c = contas()) => (c.denuncias || 0) + (c.revisoes || 0);
export function htmlSubabas() {
  const c = contas();
  return SUBS.map((k) => `<button type="button" role="tab" id="mod-aba-${k}" class="btn-subaba${M.sub === k ? ' ativa' : ''}" data-mod-sub="${k}" aria-selected="${M.sub === k}" aria-controls="${RAIZ[k]}" tabindex="${M.sub === k ? 0 : -1}">${esc(t('app.adm.mod.sub_' + k))} <b>${esc(c[k] === null ? '–' : c[k])}</b></button>`).join('');
}
export const htmlConta = (n) => (n ? `<span class="conta" aria-label="${esc(t('app.adm.mod.para_decidir', { n }))}">${esc(n)}</span>` : '');

let antes = '';
export function desenharSubabas() {
  const nav = document.getElementById('mod-nav'), conta = document.getElementById('mod-conta');
  if (conta) conta.innerHTML = htmlConta(paraDecidir());
  if (!nav) return;
  document.getElementById('mod-desc').textContent = t(DESC[M.sub], { dias: META_DIAS });
  document.getElementById('mod-raiz').classList.toggle('ver-det', M.sub === 'denuncias' && D.aberta && !D.erro);   // só muda algo até 1100 px
  nav.setAttribute('aria-label', t('app.adm.aba_moderacao'));
  const h = htmlSubabas();
  if (h !== antes || !nav.innerHTML) {
    const foco = nav.contains(document.activeElement); antes = h; nav.innerHTML = h;
    for (const b of nav.querySelectorAll('[data-mod-sub]')) b.onclick = () => irSub(b.dataset.modSub);
    if (foco) nav.querySelector('.ativa').focus();
  }
  for (const k of SUBS) { const r = document.getElementById(RAIZ[k]); if (r) r.hidden = M.sub !== k; }
  for (const b of document.querySelectorAll('#mod-raiz [data-mod-ir]')) b.onclick = () => { irSub(b.dataset.modIr); document.querySelector('#mod-nav .ativa').focus(); };
}
export function irSub(k) {
  if (!SUBS.includes(k) || k === M.sub) return;
  M.sub = k; D.aviso = R.aviso = null; D.aberta = false; desenharRevisoes(); desenharDenuncias();   // o resultado da ação anterior não fica para trás
}
export function ligarModeracao() {
  D.aoMudar = R.aoMudar = desenharSubabas;
  const nav = document.getElementById('mod-nav'); if (!nav) return;
  nav.onkeydown = (e) => {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!passo) return;
    e.preventDefault(); irSub(SUBS[(SUBS.indexOf(M.sub) + passo + SUBS.length) % SUBS.length]);
  };
  document.getElementById('mod-ico').innerHTML = icoSecao('denuncias');
  desenharDenuncias();
}
// true só quando as três listas foram lidas: é o que deixa o Painel marcar "Atualizado".
export const leituraOk = () => !(D.erro || D.ocultosErro || R.erro);
export async function carregarModeracao(acesso, naoDono) {
  await Promise.all([carregarDenuncias(acesso, naoDono), carregarRevisoes(acesso, naoDono)]);
  return leituraOk();
}
