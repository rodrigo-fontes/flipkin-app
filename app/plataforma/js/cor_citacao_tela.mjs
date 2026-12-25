// Seletor da cor da citação (#1441, #1470): 4 fitas de atalho (44 px, com nome) e o 5º botão "Outra cor", que abre o painel próprio
// (cor_painel.mjs) no lugar da fileira. Usado na folha da citação (acao "cit_cor") e no passo Conferir da foto (acao "cf_cor").
import { t } from './textos.js?v=6c50730';
import { esc } from './ui.js?v=6c50730';
import { CORES_NOMES, normalizarCor } from './cor_citacao.mjs?v=6c50730';
import { painelHtml, pintarFitas } from './cor_painel.mjs?v=6c50730';

const GIRO = 'conic-gradient(#ff5555,#ffff55,#55ff55,#55ffff,#5555ff,#ff55ff,#ff5555)';

export function seletorCorHtml(cor, acao) {
  const n = normalizarCor(cor), livre = !n.nome;
  const fitas = CORES_NOMES.map((k) => { const h = normalizarCor(k).hex, on = n.nome === k;
    return `<button class="cit-cor" aria-pressed="${on}" data-acao="${acao}" data-arg="${esc(k)}"><i class="cit-sw" style="background:${esc(h)}" aria-hidden="true">${on ? '<b>✓</b>' : ''}</i><span>${esc(t('app.mural.cor_nome.' + k))}</span></button>`; }).join('');
  const nome = livre ? t('app.mural.outra_cor_hex', { hex: n.cor }) : t('app.mural.outra_cor');
  return `<div data-cor-seletor="${acao}" data-cor-atual="${esc(n.cor)}"><div data-cor-fileira><div class="cit-grade" role="group" aria-label="${esc(t('app.mural.cor_titulo'))}" data-seletor="${acao}">${fitas}
    <button class="cit-cor cit-outra" aria-pressed="${esc(livre)}" aria-label="${esc(nome)}" data-acao="cit_outra" data-arg="${acao}"><i class="cit-sw" style="background:${esc(livre ? n.hex : GIRO)}" aria-hidden="true">${livre ? '<b>✓</b>' : ''}</i><span>${esc(livre ? n.cor : t('app.mural.outra_cor'))}</span></button></div>
    <p class="fraco cit-dica">${esc(t('app.mural.cor_dica'))}</p></div>${painelHtml()}
    <div class="cit-st" data-cor-st role="status" aria-live="polite"></div></div>`;
}
// Atualiza a seleção sem redesenhar a folha (o foco fica onde está). Guarda a cor mostrada em data-cor-atual.
export function pintarSeletor(raiz, cor) {
  const n = normalizarCor(cor), livre = !n.nome, sel = raiz.querySelector('[data-cor-seletor]');
  if (sel) sel.dataset.corAtual = n.cor;
  for (const b of raiz.querySelectorAll('.cit-cor[data-acao]:not(.cit-outra)')) {
    const on = b.dataset.arg === n.nome; b.setAttribute('aria-pressed', String(on));
    const sw = b.querySelector('.cit-sw'); if (sw) sw.innerHTML = on ? '<b>✓</b>' : '';
  }
  const o = raiz.querySelector('.cit-outra'); if (!o) return;
  o.setAttribute('aria-pressed', String(livre)); o.setAttribute('aria-label', livre ? t('app.mural.outra_cor_hex', { hex: n.cor }) : t('app.mural.outra_cor'));
  const sw = o.querySelector('.cit-sw'), tx = o.querySelector('span');
  if (sw) { sw.style.background = livre ? n.hex : GIRO; sw.innerHTML = livre ? '<b>✓</b>' : ''; }
  if (tx) tx.textContent = livre ? n.cor : t('app.mural.outra_cor');
  pintarFitas(raiz, n.hex);
}
