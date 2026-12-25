// Resumo de Números e Retrospectiva no celular (#1633): um número principal, duas linhas de total e a nota de que o
// completo fica no computador. Usa os mesmos números do desktop; telas.js passa os dados (sem import circular).
import { t, num, data } from './textos.js?v=350d7f1';
import { esc } from './ui.js?v=350d7f1';
import { corpoEstatisticas, comparacao } from './estatisticas_tela.mjs?v=350d7f1';

// d: os mesmos dados de corpoEstatisticas; v: idem
export function resumoEstatisticas(d, v) {
  if (!d.lidos && !d.paginas) return corpoEstatisticas(d, v);   // sem leitura: o mesmo convite do desktop
  const mes = d.hoje.slice(0, 7), comp = comparacao(d.porMes, mes);
  return `<section class="cartao heroi est-heroi cel-heroi"><p class="rot">${esc(t('app.estatisticas.cel_rot', { mes: data(mes + '-15', 'mesano') }))}</p><p class="est-grande">${num(d.porMes[mes] || 0)}</p><p class="fraco">${esc(t('app.estatisticas.cel_apoio'))}</p>${comp ? `<p class="est-chips"><span class="est-chip">${esc(comp)}</span></p>` : ''}</section>
    <section class="cartao cel-totais"><p class="forte">${esc(t('app.estatisticas.cel_lidos', { no: num(d.lidos - d.passados), antes: num(d.passados) }))}</p><p class="forte">${esc(t('app.estatisticas.cel_dias', { dias: t('unidades.dias', { n: num(d.dias) }, d.dias) }))}</p></section>
    <p class="fraco cel-nota">${esc(t('app.estatisticas.cel_nota'))}</p>`;
}
