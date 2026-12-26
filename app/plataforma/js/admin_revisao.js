// FlipKin · moderação: fila de pedidos de revisão do país do autor e da capa (Issue #907). Bloco próprio (#revisao-raiz), fora do redesenho do painel.
import { painelAdmin } from './banco.js?v=7eaf03b';
import { esc, dataHora, haQuanto, FONTE_PAIS } from './admin_vis.mjs?v=7eaf03b';
import { t } from './textos.js?v=7eaf03b';
import { carregando, erroLista, faixa, ico, vazio } from './admin_moderacao_vis.mjs?v=7eaf03b';

// aviso = { texto, erro? } da última decisão; salvando = { [id]: decisao } bloqueia a linha na espera (#2502).
export const R = { itens: null, erro: false, lidoEm: null, salvando: {}, aviso: null, aoMudar: () => {} };

// O dado de hoje: o país com a origem (sem origem conhecida, só o país) ou onde a capa se troca.
function dado(x) {
  if (x.tipo !== 'pais') return t('app.adm.r_capa_d');
  if (!x.pais_autor) return t('app.adm.r_sem_pais');
  const fonte = FONTE_PAIS[x.pais_autor_fonte];
  return fonte ? t('app.adm.r_hoje_fonte', { pais: x.pais_autor, fonte }) : t('app.adm.r_hoje', { pais: x.pais_autor });
}
const linha = (x) => {
  const salv = R.salvando && R.salvando[x.id];
  const est = (acao) => (!salv ? '' : salv === acao ? ' disabled aria-busy="true"' : ' disabled');
  const rot = (acao, chave) => esc(t(salv === acao ? 'app.adm.salvando' : chave));
  return `<li${salv ? ' aria-busy="true"' : ''}><span class="mod-rev-i">${ico(x.tipo === 'pais' ? 'pais' : 'capa')}</span><div class="mod-rev-o"><b>${esc(x.titulo)}</b><span>${esc(x.autor || '')}</span></div><div class="mod-rev-d"><b>${esc(t(x.tipo === 'pais' ? 'app.adm.pa_titulo' : 'app.adm.r_tipo_capa'))}</b><span>${esc(dado(x))}</span></div><time class="mod-rev-q" datetime="${esc(x.criado_em)}" title="${esc(dataHora(x.criado_em))}">${esc(haQuanto(x.criado_em))}</time><div class="mod-acoes"><button type="button" class="btn discreto" data-decidir="${esc(x.id)}:manter"${est('manter')} aria-label="${esc(t('app.adm.r_manter_aria', { titulo: x.titulo }))}">${rot('manter', 'app.adm.r_manter')}</button><button type="button" class="btn sec" data-decidir="${esc(x.id)}:mudar"${est('mudar')} aria-label="${esc(t('app.adm.r_mudei_aria', { titulo: x.titulo }))}">${rot('mudar', 'app.adm.r_mudei')}</button></div></li>`;
};
const avisoRecarga = () => faixa({
  erro: true,
  texto: R.lidoEm ? t('app.adm.mod.recarga_hora', { hora: dataHora(R.lidoEm) }) : t('app.adm.mod.recarga_erro'),
  botoes: `<button type="button" class="mod-tx" data-rev-tentar="1">${esc(t('app.adm.p_tentar'))}</button>`,
});
export function html() {
  const recarga = R.erro && R.itens !== null ? avisoRecarga() : '';
  const corpo = R.erro && R.itens === null ? erroLista(t('app.adm.r_erro_carregar'), t('app.adm.r_erro_d'), 'data-rev-tentar="1"') : R.itens === null ? carregando()
    : R.itens.length ? `<ul class="mod-rev">${R.itens.map(linha).join('')}</ul>` : vazio('revisoes', t('app.adm.r_nenhum'), t('app.adm.r_nenhum_d'));
  return `<div class="mod">${R.aviso ? faixa(R.aviso) : ''}${recarga}${corpo}</div>`;
}
let antes = '', ctx = [];
export function desenharRevisoes(acesso = ctx[0], naoDono = ctx[1]) {
  const raiz = document.getElementById('revisao-raiz'); if (!raiz) return;
  const novo = html(); R.aoMudar();
  if (novo === antes && raiz.innerHTML) return;   // a releitura de 60 s não tira o foco de quem está no teclado
  antes = novo; raiz.innerHTML = novo;
  for (const b of raiz.querySelectorAll('[data-rev-tentar]')) b.onclick = async () => { b.disabled = true; b.setAttribute('aria-busy', 'true'); b.textContent = t('app.adm.carregando'); antes = ''; await carregarRevisoes(acesso, naoDono); raiz.querySelector('button')?.focus(); };
  for (const b of raiz.querySelectorAll('button[data-decidir]')) b.onclick = async () => {
    const [id, decisao] = b.dataset.decidir.split(':');
    if (R.salvando && R.salvando[id]) return;
    R.salvando = { ...(R.salvando || {}), [id]: decisao }; R.aviso = null;
    antes = ''; desenharRevisoes(acesso, naoDono);
    try {
      const r = await painelAdmin(acesso, { secao: 'revisao_decidir', id: Number(id), decisao }), d = (r && r.dados) || {};
      if (d.erro && d.erro !== 'pedido') R.aviso = { erro: true, texto: t('app.adm.r_erro_decidir') }; else { R.aviso = { texto: t('app.adm.r_decidido') }; R.itens = (R.itens || []).filter((x) => String(x.id) !== id); }
    } catch (e) { if (e && (e.codigo === 'acao' || e.status === 403)) { delete R.salvando[id]; return naoDono(); } R.aviso = { erro: true, texto: t('app.adm.r_erro_decidir') }; }
    delete R.salvando[id];
    antes = ''; desenharRevisoes(acesso, naoDono); raiz.querySelector('.mod-faixa')?.focus();
  };
}
export async function carregarRevisoes(acesso, naoDono) {
  ctx = [acesso, naoDono];
  try { const r = await painelAdmin(acesso, { secao: 'revisoes' }); R.itens = (r && r.dados) || []; R.erro = false; R.lidoEm = new Date().toISOString(); }
  catch (e) { if (e && (e.codigo === 'acao' || e.status === 403)) return naoDono(); R.erro = true; }
  desenharRevisoes(acesso, naoDono);
}
