// Seletor da cor da citação (#1441): 4 fitas de atalho (44 px, com nome) e o 5º botão "Outra cor", que abre o seletor de cores do
// aparelho (input type=color). Usado na folha da citação (acao "cit_cor") e no passo Conferir da foto (acao "cf_cor").
import { t } from './textos.js?v=e996191';
import { esc } from './ui.js?v=e996191';
import { CORES_NOMES, normalizarCor } from './cor_citacao.mjs?v=e996191';

const GIRO = 'conic-gradient(#ff5555,#ffff55,#55ff55,#55ffff,#5555ff,#ff55ff,#ff5555)';

export function seletorCorHtml(cor, acao) {
  const n = normalizarCor(cor), livre = !n.nome, hexEscolhido = livre ? n.cor : '#7a5cff';
  const fitas = CORES_NOMES.map((k) => { const h = normalizarCor(k).hex, on = n.nome === k;
    return `<button class="cit-cor" aria-pressed="${on}" data-acao="${acao}" data-arg="${k}"><i class="cit-sw" style="background:${h}" aria-hidden="true">${on ? '<b>✓</b>' : ''}</i><span>${esc(t('app.mural.cor_nome.' + k))}</span></button>`; }).join('');
  const nome = livre ? t('app.mural.outra_cor_hex', { hex: n.cor }) : t('app.mural.outra_cor');
  return `<div class="cit-grade" role="group" aria-label="${esc(t('app.mural.cor_titulo'))}" data-seletor="${acao}">${fitas}
    <button class="cit-cor cit-outra" aria-pressed="${livre}" aria-label="${esc(nome)}" data-acao="cit_outra" data-arg="${acao}"><i class="cit-sw" style="background:${livre ? n.hex : GIRO}" aria-hidden="true">${livre ? '<b>✓</b>' : ''}</i><span>${esc(livre ? n.cor : t('app.mural.outra_cor'))}</span></button>
    <input type="color" class="cit-input" data-cor-in="${acao}" value="${esc(hexEscolhido)}" tabindex="-1" aria-hidden="true"></div>
    <p class="fraco cit-dica">${esc(t('app.mural.cor_dica'))}</p>`;
}
// Atualiza a seleção sem redesenhar a folha (o foco e o seletor do aparelho ficam onde estão).
export function pintarSeletor(raiz, cor) {
  const n = normalizarCor(cor), livre = !n.nome;
  for (const b of raiz.querySelectorAll('.cit-cor[data-acao]:not(.cit-outra)')) {
    const on = b.dataset.arg === n.nome; b.setAttribute('aria-pressed', String(on));
    const sw = b.querySelector('.cit-sw'); if (sw) sw.innerHTML = on ? '<b>✓</b>' : '';
  }
  const o = raiz.querySelector('.cit-outra'); if (!o) return;
  o.setAttribute('aria-pressed', String(livre)); o.setAttribute('aria-label', livre ? t('app.mural.outra_cor_hex', { hex: n.cor }) : t('app.mural.outra_cor'));
  const sw = o.querySelector('.cit-sw'), tx = o.querySelector('span');
  if (sw) { sw.style.background = livre ? n.hex : GIRO; sw.innerHTML = livre ? '<b>✓</b>' : ''; }
  if (tx) tx.textContent = livre ? n.cor : t('app.mural.outra_cor');
  for (const f of raiz.querySelectorAll('.cit-previa .fita, .cf-mural .fita')) f.style.background = n.hex;
}
