// FlipKin · moderação: fila de pedidos de revisão do país do autor e da capa (Issue #907). Bloco próprio (#revisao-raiz), fora do redesenho do painel.
import { painelAdmin } from './banco.js?v=ac37afc';
import { esc, dataHora } from './admin_vis.mjs?v=ac37afc';
import { t } from './textos.js?v=ac37afc';

const R = { itens: null, erro: '', aviso: '' };
const TIPO = { get pais() { return t('app.adm.pa_titulo'); }, get capa() { return t('app.adm.r_tipo_capa'); } };

function html() {
  if (R.itens === null) return `<section><h2>${esc(t('app.adm.r_titulo'))}</h2><p class="fraco">${R.erro ? esc(R.erro) : esc(t('app.adm.carregando'))}</p></section>`;
  const linhas = R.itens.map((x) => `<tr><td>${esc(TIPO[x.tipo] || x.tipo)}</td><td><b>${esc(x.titulo)}</b><br><span class="fraco">${esc(x.autor || '')}</span></td>
    <td>${x.tipo === 'pais' ? esc(x.pais_autor || '—') + (x.pais_autor_fonte ? ` <span class="fraco">(${esc(x.pais_autor_fonte)})</span>` : '') : '—'}</td><td>${esc(dataHora(x.criado_em))}</td>
    <td><button class="btn sec" data-decidir="${esc(x.id)}:manter" aria-label="${esc(t('app.adm.r_manter_aria', { titulo: x.titulo }))}">${esc(t('app.adm.r_manter'))}</button>
    <button class="btn" data-decidir="${esc(x.id)}:mudar" aria-label="${esc(t('app.adm.r_mudei_aria', { titulo: x.titulo }))}">${esc(t('app.adm.r_mudei'))}</button></td></tr>`).join('');
  return `<section><h2>${esc(t('app.adm.r_titulo'))}</h2><p class="fraco">${esc(t('app.adm.r_intro'))}</p>
    <p class="aviso" role="status" aria-live="polite">${esc(R.aviso)}</p>
    <div class="cartao rolagem"><table><thead><tr><th>${esc(t('app.adm.r_h_tipo'))}</th><th>${esc(t('app.adm.pa_h_obra'))}</th><th>${esc(t('app.adm.r_h_pais'))}</th><th>${esc(t('app.adm.r_h_pedido'))}</th><th>${esc(t('app.adm.r_h_decisao'))}</th></tr></thead>
    <tbody>${linhas || `<tr><td colspan="5" class="fraco">${esc(t('app.adm.r_nenhum'))}</td></tr>`}</tbody></table></div></section>`;
}
export function desenharRevisoes(acesso, naoDono) {
  const raiz = document.getElementById('revisao-raiz'); if (!raiz) return;
  raiz.innerHTML = html();
  for (const b of raiz.querySelectorAll('button[data-decidir]')) b.onclick = async () => {
    const [id, decisao] = b.dataset.decidir.split(':'); b.disabled = true;
    try {
      const r = await painelAdmin(acesso, { secao: 'revisao_decidir', id: Number(id), decisao }), d = (r && r.dados) || {};
      if (d.erro && d.erro !== 'pedido') R.aviso = t('app.adm.r_erro_decidir'); else { R.aviso = t('app.adm.r_decidido'); R.itens = R.itens.filter((x) => String(x.id) !== id); }
    } catch (e) { if (e && e.codigo === 'acao') return naoDono(); R.aviso = t('app.adm.r_erro_decidir'); }
    desenharRevisoes(acesso, naoDono);
  };
}
export async function carregarRevisoes(acesso, naoDono) {
  try { const r = await painelAdmin(acesso, { secao: 'revisoes' }); R.itens = (r && r.dados) || []; R.erro = ''; }
  catch (e) { if (e && e.codigo === 'acao') return naoDono(); R.erro = t('app.adm.r_erro_carregar'); }
  desenharRevisoes(acesso, naoDono);
}
