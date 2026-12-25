// FlipKin · moderação: bloquear e desbloquear o ENVIO de cartuchos de uma conta (Issue #1758). Só marca manual do dono, reversível.
// A pessoa continua entrando, vendo, exportando e apagando os dados; nada aqui avisa a pessoa. Bloco próprio (#envio-raiz).
import { painelAdmin } from './banco.js?v=ae95df7';
import { esc, dataHora } from './admin_vis.mjs?v=ae95df7';
import { t } from './textos.js?v=ae95df7';

export const TETO_NOTA = 280;
export const E = { bloqueados: {}, alvo: null, aviso: null, fazendo: false, aoMudar: () => {} };   // alvo = { pessoa, nome, modo: 'bloquear' | 'desbloquear' }

export const nomeDe = (x) => (x && (x.nome || x.apelido)) || t('app.adm.env.sem_nome');
export const bloqueada = (id) => !!E.bloqueados[id];

// Selo e botão que entram na célula da pessoa na tabela de Pessoas.
export function celula(x) {
  const b = E.bloqueados[x.id], nome = nomeDe(x);
  const selo = b ? `<br><span class="chip">${esc(t('app.adm.env.selo', { data: dataHora(b.bloqueado_em) }))}</span>` : '';
  const botao = b
    ? `<button type="button" class="btn discreto" data-env-desbloquear="${esc(x.id)}" aria-label="${esc(t('app.adm.env.desbloquear_aria', { nome }))}">${esc(t('app.adm.env.desbloquear'))}</button>`
    : `<button type="button" class="btn discreto" data-env-bloquear="${esc(x.id)}" aria-label="${esc(t('app.adm.env.bloquear_aria', { nome }))}">${esc(t('app.adm.env.bloquear'))}</button>`;
  return `${selo}<br>${botao}`;
}

export function html() {
  const av = E.aviso ? `<div class="aviso${E.aviso.erro ? ' erro' : ''}" role="${E.aviso.erro ? 'alert' : 'status'}"><b>${esc(E.aviso.titulo)}</b> ${esc(E.aviso.texto)}</div>` : '';
  const a = E.alvo; if (!a) return av;
  const p = { nome: a.nome }, ds = E.fazendo ? 'disabled' : '';
  if (a.modo === 'desbloquear') {
    return `${av}<div class="aviso" role="group" id="env-painel" aria-label="${esc(t('app.adm.env.desbloquear_aria', p))}"><p>${esc(t('app.adm.env.desbloquear_confirma', p))}</p>
      <button type="button" class="btn" data-env-ok="1" ${ds}>${esc(t('app.adm.env.desbloquear'))}</button>
      <button type="button" class="btn discreto" data-env-cancelar="1">${esc(t('app.adm.env.cancelar'))}</button></div>`;
  }
  return `${av}<div class="aviso" role="group" id="env-painel" aria-labelledby="env-titulo"><h3 id="env-titulo">${esc(t('app.adm.env.titulo', p))}</h3><p>${esc(t('app.adm.env.texto', p))}</p>
    <label for="env-nota" class="fraco">${esc(t('app.adm.env.nota'))}</label>
    <textarea id="env-nota" maxlength="${TETO_NOTA}" rows="3" style="width:100%;min-height:44px"></textarea>
    <button type="button" class="btn" data-env-ok="1" ${ds}>${esc(t('app.adm.env.bloquear'))}</button>
    <button type="button" class="btn discreto" data-env-cancelar="1">${esc(t('app.adm.env.cancelar'))}</button></div>`;
}

// Abre a confirmação (de Pessoas ou da oferta depois de Ocultar).
export function abrir(pessoa, nome, modo) { E.alvo = { pessoa, nome, modo }; E.aviso = null; }

// Resultado do servidor → aviso (e se a marca mudou). { ok } ou { erro } (nao_bloqueada conta como já desfeito).
export function efeito(modo, nome, d) {
  const ok = d && (d.ok || (modo === 'desbloquear' && d.erro === 'nao_bloqueada'));
  if (!ok) return { aviso: { erro: true, titulo: '', texto: t('app.adm.env.erro') }, mudou: false };
  const k = modo === 'bloquear' ? 'bloqueado' : 'liberado';
  return { aviso: { titulo: t('app.adm.env.' + k + '_t'), texto: t('app.adm.env.' + k + '_d', { nome }) }, mudou: true };
}

export async function carregarBloqueados(acesso) {
  const r = await painelAdmin(acesso, { secao: 'envios_bloqueados' }), m = {};
  for (const b of (r && r.dados) || []) m[b.pessoa] = b;
  E.bloqueados = m;
}

export function desenharEnvio(acesso, naoDono) {
  const raiz = document.getElementById('envio-raiz'); if (!raiz) return;
  raiz.innerHTML = html();
  const a = E.alvo, fim = () => { E.alvo = null; desenharEnvio(acesso, naoDono); E.aoMudar(a && a.pessoa); };
  const nota = raiz.querySelector('#env-nota'); if (nota) nota.focus(); else raiz.querySelector('[data-env-ok]')?.focus();
  for (const b of raiz.querySelectorAll('[data-env-cancelar]')) b.onclick = fim;
  for (const b of raiz.querySelectorAll('[data-env-ok]')) b.onclick = async () => {
    if (!a || E.fazendo) return; E.fazendo = true; b.disabled = true;
    try {
      const corpo = a.modo === 'bloquear' ? { secao: 'envio_bloquear', pessoa: a.pessoa, nota: (nota && nota.value.trim()) || undefined } : { secao: 'envio_desbloquear', pessoa: a.pessoa };
      const r = await painelAdmin(acesso, corpo), ef = efeito(a.modo, a.nome, r && r.dados);
      E.aviso = ef.aviso; if (ef.mudou) await carregarBloqueados(acesso);
    } catch (e) { if (e && e.codigo === 'acao') return naoDono(); E.aviso = { erro: true, titulo: '', texto: t('app.adm.env.erro') }; }
    E.fazendo = false; E.alvo = null; desenharEnvio(acesso, naoDono); E.aoMudar(a.pessoa);
  };
}
