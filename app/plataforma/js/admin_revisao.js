// FlipKin · moderação: fila de pedidos de revisão do país do autor e da capa (Issue #907). Bloco próprio (#revisao-raiz), fora do redesenho do painel.
import { painelAdmin } from './banco.js?v=544b385';
import { esc, dataHora, grupo, vazio } from './admin_vis.mjs?v=544b385';
import { icoSecao } from './admin_icones.mjs?v=544b385';
import { t } from './textos.js?v=544b385';

const R = { itens: null, erro: '', aviso: '' };
const TIPO = { get pais() { return t('app.adm.pa_titulo'); }, get capa() { return t('app.adm.r_tipo_capa'); } };

// O rótulo do grupo Moderação nasce junto da primeira seção dele: some sozinho na outra aba e no acesso restrito (#2454).
function html() {
  const titulo = `${grupo(t('app.adm.grupo_moderacao'))}<section><h2>${icoSecao('revisao')}${esc(t('app.adm.r_titulo'))}</h2>`;
  if (R.itens === null) return `${titulo}${vazio(R.erro || t('app.adm.carregando'))}</section>`;
  const cab = [t('app.adm.r_h_tipo'), t('app.adm.pa_h_obra'), t('app.adm.r_h_pais'), t('app.adm.r_h_pedido'), t('app.adm.r_h_decisao')];
  const linhas = R.itens.map((x) => `<tr><td data-rot="${esc(cab[0])}">${esc(TIPO[x.tipo] || x.tipo)}</td><td><b>${esc(x.titulo)}</b><br><span class="fraco">${esc(x.autor || '')}</span></td>
    <td data-rot="${esc(cab[2])}">${x.tipo === 'pais' ? esc(x.pais_autor || '—') + (x.pais_autor_fonte ? ` <span class="fraco">(${esc(x.pais_autor_fonte)})</span>` : '') : '—'}</td><td data-rot="${esc(cab[3])}">${esc(dataHora(x.criado_em))}</td>
    <td class="acoes"><button class="btn sec" data-decidir="${esc(x.id)}:manter" aria-label="${esc(t('app.adm.r_manter_aria', { titulo: x.titulo }))}">${esc(t('app.adm.r_manter'))}</button><button class="btn" data-decidir="${esc(x.id)}:mudar" aria-label="${esc(t('app.adm.r_mudei_aria', { titulo: x.titulo }))}">${esc(t('app.adm.r_mudei'))}</button></td></tr>`).join('');
  return `${titulo}${linhas ? `<p class="fraco intro">${esc(t('app.adm.r_intro'))}</p>` : ''}
    <p class="aviso" role="status" aria-live="polite">${esc(R.aviso)}</p>
    ${linhas ? `<div class="cartao rolagem"><table class="empilha"><thead><tr>${cab.map((c, k) => `<th${k === 4 ? ' class="num"' : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${linhas}</tbody></table></div>` : vazio(t('app.adm.r_nenhum'))}</section>`;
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
