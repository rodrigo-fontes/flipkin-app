// Bloco "GitHub Actions" do painel do administrador (#1644): mesma forma do bloco de IA. `dados` vem de { secao: 'gasto_actions' }:
// [{ mes, minutos, liquido_usd, armazenamento_usd, por_sku: [{ sku, usd, qtd }], atualizado_em }], mês atual primeiro.
import { icoSecao } from './admin_icones.mjs?v=1b74bfb';
import { esc, num, hbarras, listaBarras, vazio } from './admin_vis.mjs?v=1b74bfb';

const usd = (x) => Number(x || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function usoActions(dados, t, kpi, agora = new Date(), erro = false) {
  const lista = Array.isArray(dados) ? dados : [];
  const mesAtual = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit' }).format(agora) + '-01';
  const a = lista.find((x) => x.mes === mesAtual), ant = lista.find((x) => x.mes !== mesAtual);
  const titulo = `<h2>${icoSecao('actions')}${esc(t('app.adm.a_titulo'))}</h2>`;
  if (erro && !a) return `<section id="actions">${titulo}${vazio(t('app.adm.a_erro'))}</section>`;
  if (!a) return `<section id="actions">${titulo}${vazio(t('app.adm.a_vazio'))}</section>`;
  const hora = a.atualizado_em ? new Intl.DateTimeFormat(undefined, { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(new Date(a.atualizado_em)) : '—';
  const skus = (a.por_sku || []).filter((s) => s.usd > 0).map((s) => ({ rotulo: s.sku, valor: s.usd * 100, texto: `US$ ${usd(s.usd)}` }));
  return `<section id="actions">${titulo}<div class="malha faixas">${kpi(t('app.adm.a_custo'), 'US$ ' + usd(a.liquido_usd), ant ? t('app.adm.a_ant', { valor: usd(ant.liquido_usd) }) : t('app.adm.a_custo_sub', { hora }), 'k3 largo-cel')}${kpi(t('app.adm.a_minutos'), num(Math.round(a.minutos)), '', 'k3')}${kpi(t('app.adm.a_armaz'), 'US$ ' + usd(a.armazenamento_usd), t('app.adm.a_armaz_sub'), 'k3')}
    ${skus.length ? `<div class="cartao cheio"><p class="legenda">${esc(t('app.adm.a_sku'))}</p>${listaBarras(hbarras(skus, { cor: 'var(--coral)' }))}</div>` : ''}</div></section>`;
}
