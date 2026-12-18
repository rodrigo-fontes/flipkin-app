// Bloco "GitHub Actions" do painel do administrador (#1644): mesma forma do bloco de IA. `dados` vem de { secao: 'gasto_actions' }:
// [{ mes, minutos, liquido_usd, armazenamento_usd, por_sku: [{ sku, usd, qtd }], atualizado_em }], mês atual primeiro.
import { icoSecao } from './admin_icones.mjs?v=4011be9';
import { esc, num, hbarras } from './admin_vis.mjs?v=4011be9';

const usd = (x) => Number(x || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function usoActions(dados, t, kpi, agora = new Date(), erro = false) {
  const lista = Array.isArray(dados) ? dados : [];
  const mesAtual = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit' }).format(agora) + '-01';
  const a = lista.find((x) => x.mes === mesAtual), ant = lista.find((x) => x.mes !== mesAtual);
  const titulo = `<h2>${icoSecao('actions')}${esc(t('app.adm.a_titulo'))}</h2>`;
  if (erro && !a) return `<section id="actions">${titulo}<p class="aviso">${esc(t('app.adm.a_erro'))}</p></section>`;
  if (!a) return `<section id="actions">${titulo}<p class="fraco">${esc(t('app.adm.a_vazio'))}</p></section>`;
  const hora = a.atualizado_em ? new Intl.DateTimeFormat(undefined, { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(new Date(a.atualizado_em)) : '—';
  const skus = (a.por_sku || []).filter((s) => s.usd > 0).map((s) => ({ rotulo: s.sku, valor: s.usd * 100, texto: `US$ ${usd(s.usd)}` }));
  return `<section id="actions">${titulo}<div class="grade larga"><div class="grade">${kpi(t('app.adm.a_custo'), 'US$ ' + usd(a.liquido_usd), ant ? t('app.adm.a_ant', { valor: usd(ant.liquido_usd) }) : t('app.adm.a_custo_sub', { hora }))}${kpi(t('app.adm.a_minutos'), num(Math.round(a.minutos)))}${kpi(t('app.adm.a_armaz'), 'US$ ' + usd(a.armazenamento_usd), t('app.adm.a_armaz_sub'))}</div>
    ${skus.length ? `<div class="cartao"><p class="fraco" style="margin:0 0 6px">${esc(t('app.adm.a_sku'))}</p>${hbarras(skus, { cor: 'var(--coral)' })}</div>` : ''}</div></section>`;
}
