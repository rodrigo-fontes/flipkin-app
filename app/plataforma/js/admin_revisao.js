// FlipKin · moderação: fila de pedidos de revisão do país do autor e da capa (Issue #907). Bloco próprio (#revisao-raiz), fora do redesenho do painel.
import { painelAdmin } from './banco.js?v=0662cf7';
import { esc, dataHora, haQuanto, FONTE_PAIS } from './admin_vis.mjs?v=0662cf7';
import { t } from './textos.js?v=0662cf7';
import { carregando, erroLista, faixa, ico, vazio } from './admin_moderacao_vis.mjs?v=0662cf7';

// aviso = { texto, erro? } da última decisão.
export const R = { itens: null, erro: false, aviso: null, aoMudar: () => {} };

// O dado de hoje: o país com a origem (sem origem conhecida, só o país) ou onde a capa se troca.
function dado(x) {
  if (x.tipo !== 'pais') return t('app.adm.r_capa_d');
  if (!x.pais_autor) return t('app.adm.r_sem_pais');
  const fonte = FONTE_PAIS[x.pais_autor_fonte];
  return fonte ? t('app.adm.r_hoje_fonte', { pais: x.pais_autor, fonte }) : t('app.adm.r_hoje', { pais: x.pais_autor });
}
const linha = (x) => `<li><span class="mod-rev-i">${ico(x.tipo === 'pais' ? 'pais' : 'capa')}</span><div class="mod-rev-o"><b>${esc(x.titulo)}</b><span>${esc(x.autor || '')}</span></div><div class="mod-rev-d"><b>${esc(t(x.tipo === 'pais' ? 'app.adm.pa_titulo' : 'app.adm.r_tipo_capa'))}</b><span>${esc(dado(x))}</span></div><time class="mod-rev-q" datetime="${esc(x.criado_em)}" title="${esc(dataHora(x.criado_em))}">${esc(haQuanto(x.criado_em))}</time><div class="mod-acoes"><button type="button" class="btn discreto" data-decidir="${esc(x.id)}:manter" aria-label="${esc(t('app.adm.r_manter_aria', { titulo: x.titulo }))}">${esc(t('app.adm.r_manter'))}</button><button type="button" class="btn sec" data-decidir="${esc(x.id)}:mudar" aria-label="${esc(t('app.adm.r_mudei_aria', { titulo: x.titulo }))}">${esc(t('app.adm.r_mudei'))}</button></div></li>`;
export function html() {
  const corpo = R.erro ? erroLista(t('app.adm.r_erro_carregar'), t('app.adm.r_erro_d'), 'data-rev-tentar="1"') : R.itens === null ? carregando()
    : R.itens.length ? `<ul class="mod-rev">${R.itens.map(linha).join('')}</ul>` : vazio('revisoes', t('app.adm.r_nenhum'), t('app.adm.r_nenhum_d'));
  return `<div class="mod">${R.aviso ? faixa(R.aviso) : ''}${corpo}</div>`;
}
let antes = '', ctx = [];
export function desenharRevisoes(acesso = ctx[0], naoDono = ctx[1]) {
  const raiz = document.getElementById('revisao-raiz'); if (!raiz) return;
  const novo = html(); R.aoMudar();
  if (novo === antes && raiz.innerHTML) return;   // a releitura de 60 s não tira o foco de quem está no teclado
  antes = novo; raiz.innerHTML = novo;
  for (const b of raiz.querySelectorAll('[data-rev-tentar]')) b.onclick = async () => { b.disabled = true; b.setAttribute('aria-busy', 'true'); b.textContent = t('app.adm.carregando'); antes = ''; await carregarRevisoes(acesso, naoDono); raiz.querySelector('button')?.focus(); };
  for (const b of raiz.querySelectorAll('button[data-decidir]')) b.onclick = async () => {
    const [id, decisao] = b.dataset.decidir.split(':'); for (const o of b.parentElement.querySelectorAll('button')) o.disabled = true;
    try {
      const r = await painelAdmin(acesso, { secao: 'revisao_decidir', id: Number(id), decisao }), d = (r && r.dados) || {};
      if (d.erro && d.erro !== 'pedido') R.aviso = { erro: true, texto: t('app.adm.r_erro_decidir') }; else { R.aviso = { texto: t('app.adm.r_decidido') }; R.itens = R.itens.filter((x) => String(x.id) !== id); }
    } catch (e) { if (e && e.codigo === 'acao') return naoDono(); R.aviso = { erro: true, texto: t('app.adm.r_erro_decidir') }; }
    antes = ''; desenharRevisoes(acesso, naoDono); raiz.querySelector('.mod-faixa')?.focus();
  };
}
export async function carregarRevisoes(acesso, naoDono) {
  ctx = [acesso, naoDono];
  try { const r = await painelAdmin(acesso, { secao: 'revisoes' }); R.itens = (r && r.dados) || []; R.erro = false; }
  catch (e) { if (e && e.codigo === 'acao') return naoDono(); R.erro = true; }
  desenharRevisoes(acesso, naoDono);
}
