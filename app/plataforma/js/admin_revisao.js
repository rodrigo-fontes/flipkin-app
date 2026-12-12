// FlipKin · moderação: fila de pedidos de revisão do país do autor e da capa (Issue #907). Bloco próprio (#revisao-raiz), fora do redesenho do painel.
import { painelAdmin } from './banco.js?v=647c93b';
import { esc, dataHora } from './admin_vis.mjs?v=647c93b';

const R = { itens: null, erro: '', aviso: '' };
const TIPO = { pais: 'País do autor', capa: 'Capa' };

function html() {
  if (R.itens === null) return `<section><h2>Moderação: pedidos de revisão</h2><p class="fraco">${R.erro ? esc(R.erro) : 'Carregando…'}</p></section>`;
  const linhas = R.itens.map((x) => `<tr><td>${esc(TIPO[x.tipo] || x.tipo)}</td><td><b>${esc(x.titulo)}</b><br><span class="fraco">${esc(x.autor || '')}</span></td>
    <td>${x.tipo === 'pais' ? esc(x.pais_autor || '—') + (x.pais_autor_fonte ? ` <span class="fraco">(${esc(x.pais_autor_fonte)})</span>` : '') : '—'}</td><td>${esc(dataHora(x.criado_em))}</td>
    <td><button class="btn sec" data-decidir="${x.id}:manter" aria-label="Manter o dado atual de ${esc(x.titulo)}">Manter</button>
    <button class="btn" data-decidir="${x.id}:mudar" aria-label="Marcar como mudado: ${esc(x.titulo)}">Mudei</button></td></tr>`).join('');
  return `<section><h2>Moderação: pedidos de revisão</h2><p class="fraco">Pedidos das pessoas. O dado atual vale até você decidir. Para mudar o país, use a busca de obras acima e depois marque "Mudei"; a capa se troca no catálogo.</p>
    <p class="aviso" role="status" aria-live="polite">${esc(R.aviso)}</p>
    <div class="cartao rolagem"><table><thead><tr><th>Tipo</th><th>Obra</th><th>País atual</th><th>Pedido em</th><th>Decisão</th></tr></thead>
    <tbody>${linhas || '<tr><td colspan="5" class="fraco">Nenhum pedido pendente.</td></tr>'}</tbody></table></div></section>`;
}
export function desenharRevisoes(acesso, naoDono) {
  const raiz = document.getElementById('revisao-raiz'); if (!raiz) return;
  raiz.innerHTML = html();
  for (const b of raiz.querySelectorAll('button[data-decidir]')) b.onclick = async () => {
    const [id, decisao] = b.dataset.decidir.split(':'); b.disabled = true;
    try {
      const r = await painelAdmin(acesso, { secao: 'revisao_decidir', id: Number(id), decisao }), d = (r && r.dados) || {};
      if (d.erro && d.erro !== 'pedido') R.aviso = 'Não consegui decidir agora.'; else { R.aviso = 'Decidido.'; R.itens = R.itens.filter((x) => String(x.id) !== id); }
    } catch (e) { if (e && e.codigo === 'acao') return naoDono(); R.aviso = 'Não consegui decidir agora.'; }
    desenharRevisoes(acesso, naoDono);
  };
}
export async function carregarRevisoes(acesso, naoDono) {
  try { const r = await painelAdmin(acesso, { secao: 'revisoes' }); R.itens = (r && r.dados) || []; R.erro = ''; }
  catch (e) { if (e && e.codigo === 'acao') return naoDono(); R.erro = 'Não consegui carregar os pedidos agora.'; }
  desenharRevisoes(acesso, naoDono);
}
