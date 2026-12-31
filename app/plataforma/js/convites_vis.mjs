// FlipKin · tela de Convites do painel do dono (#1048): só as peças puras (HTML e datas), com t() injetado para testar sem a página.
// O servidor manda as datas em UTC ("2026-12-08T17:02:00Z"); aqui saem em dd/mm hh:mm no horário de São Paulo.
import { icoSecao } from './admin_icones.mjs?v=f118a1a';
import { esc } from './admin_vis.mjs?v=f118a1a';

export const POR_PAGINA_CONVITES = 10;
export const EMAIL_OK = (s) => typeof s === 'string' && s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(s.trim());
export function dataCurta(iso) {
  if (!iso) return '';
  const d = new Date(iso); if (Number.isNaN(d.getTime())) return '';
  const p = Object.fromEntries(new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.day}/${p.month} ${p.hour}:${p.minute}`;
}
const ic = (nome) => ({ ok: '✓', espera: '○', x: '×' })[nome];

// Estado de um convite, sempre com ícone + texto (nunca só cor).
export function estadoConvite(c, t) {
  const abriu = c.abriu_em ? { cls: 'ok', ico: ic('ok'), txt: t('convites_admin.abriu_em', { data: dataCurta(c.abriu_em) }) } : { cls: 'espera', ico: ic('espera'), txt: t('convites_admin.nao_abriu') };
  const aguardando = c.confirmacao === 'aguardando';
  const recusada = c.confirmacao === 'recusada';
  const confirmada = c.confirmacao === 'confirmada';
  const outra = c.criou_conta && c.conta_email && String(c.conta_email).toLowerCase() !== String(c.email || '').toLowerCase();
  const repassado = aguardando && (!c.email_usado || String(c.email_usado).toLowerCase() === String(c.email || '').toLowerCase());
  const emailUsado = c.email_usado || (repassado ? (c.conta_email || c.email || '') : (outra ? c.conta_email : ''));
  let conta;
  if (aguardando) {
    conta = {
      cls: 'espera',
      ico: ic('espera'),
      txt: t('convites_admin.aguardando_confirmacao'),
      outra: emailUsado ? t(repassado ? 'convites_admin.usou_outro_email' : 'convites_admin.usou_email', { email: emailUsado }) : '',
    };
  } else if (recusada) {
    conta = { cls: 'espera', ico: ic('x'), txt: t('convites_admin.recusado'), outra: '' };
  } else {
    conta = (c.criou_conta || confirmada)
      ? { cls: 'ok', ico: ic('ok'), txt: t(confirmada ? 'convites_admin.confirmado' : 'convites_admin.criou_conta'), outra: outra ? t('convites_admin.conta_outra', { email: c.conta_email }) : '' }
      : { cls: 'espera', ico: ic('espera'), txt: t('convites_admin.nao_criou'), outra: '' };
  }
  const acesso = c.ultimo_acesso ? { cls: 'ok', ico: ic('ok'), txt: dataCurta(c.ultimo_acesso) } : { cls: 'espera', ico: ic('espera'), txt: t('convites_admin.nunca_entrou') };
  return { abriu, conta, acesso, aguardando, recusada, confirmada, repassado };
}
const marca = (e) => `<span class="estado-c ${esc(e.cls)}"><i aria-hidden="true">${esc(e.ico)}</i> ${esc(e.txt)}</span>`;

function linhaConvite(c, t, agindoId) {
  const e = estadoConvite(c, t), canc = !!c.cancelado_em, em = esc(c.email);
  const agindo = agindoId === c.id;
  let acoes = '';
  if (e.aguardando) {
    const alvo = c.email_usado || c.conta_email || c.email;
    acoes = `<button type="button" class="btn peq" id="cv-conf-${esc(c.id)}" data-confirmar="${esc(c.id)}" ${agindo ? 'disabled' : ''} aria-label="${esc(t('convites_admin.aria_confirmar', { email: alvo }))}">${agindo ? '…' : esc(t('convites_admin.confirmar'))}</button>
    <button type="button" class="btn ghost peq" id="cv-rec-${esc(c.id)}" data-recusar="${esc(c.id)}" ${agindo ? 'disabled' : ''} aria-label="${esc(t('convites_admin.aria_recusar', { email: alvo }))}">${agindo ? '…' : esc(t('convites_admin.recusar'))}</button>`;
  } else if (!canc && !c.criou_conta && !e.recusada && !e.confirmada) {
    acoes = `<button type="button" class="btn ghost peq" id="cv-re-${esc(c.id)}" data-reenviar="${esc(c.id)}" aria-label="${esc(t('convites_admin.aria_reenviar', { email: c.email }))}">${esc(t('convites_admin.reenviar'))}</button>
    <button type="button" class="btn ghost peq" id="cv-can-${esc(c.id)}" data-cancelar="${esc(c.id)}" aria-label="${esc(t('convites_admin.aria_cancelar', { email: c.email }))}">${esc(t('convites_admin.cancelar'))}</button>`;
  }
  const q = (rot, v) => `<div class="cv-c" data-rot="${esc(rot)}">${v}</div>`;
  const cls = ['cv', canc ? 'cancelado' : '', e.aguardando ? 'aguardando' : ''].filter(Boolean).join(' ');
  const quem = e.repassado
    ? `<span class="fraco">${esc(t('convites_admin.convidado_removido'))}</span>`
    : `<b>${em}</b>${c.nome ? `<br><span class="fraco">${esc(c.nome)}</span>` : ''}`;
  return `<li class="${esc(cls)}"><div class="cv-c cv-quem">${quem}${canc ? `<br><span class="estado-c espera"><i aria-hidden="true">${ic('x')}</i> ${esc(t('convites_admin.cancelado'))}</span>` : ''}</div>
    ${q(t('convites_admin.col_enviado'), esc(c.enviado_em ? dataCurta(c.enviado_em) : t('convites_admin.nao_enviado')))}${q(t('convites_admin.col_abriu'), marca(e.abriu))}
    ${q(t('convites_admin.col_conta'), marca(e.conta) + (e.conta.outra ? ` <span class="chip">${esc(e.conta.outra)}</span>` : ''))}${q(t('convites_admin.col_acesso'), marca(e.acesso))}
    <div class="cv-c cv-acoes">${acoes}</div></li>`;
}

// Cabeçalho das colunas (só aparece na tela larga; no celular cada convite vira cartão com o rótulo na frente de cada dado).
export function listaConvites(est, t) {
  const cab = ['col_convidado', 'col_enviado', 'col_abriu', 'col_conta', 'col_acesso', 'col_acoes'].map((k) => `<span>${esc(t('convites_admin.' + k))}</span>`).join('');
  if (est.carregando && !est.itens.length) return `<p class="aviso" role="status">${esc(t('convites_admin.carregando'))}</p>`;
  if (est.erro) return `<div class="aviso erro" role="alert"><p>${esc(t('convites_admin.erro'))}</p><button type="button" class="btn" id="cv-atualizar">${esc(t('convites_admin.atualizar'))}</button></div>`;
  if (!est.itens.length) return `<p class="fraco sem-itens">${esc(t('convites_admin.vazio_t'))} ${esc(t('convites_admin.vazio_d'))}</p>`;
  return `<div class="cv-cab" aria-hidden="true">${cab}</div><ul class="cv-lista">${est.itens.map((c) => linhaConvite(c, t, est.agindoId)).join('')}</ul>${est.itens.length < est.total ? `<div class="pag"><button type="button" class="btn ghost" id="cv-mais">${esc(t('convites_admin.ver_mais'))}</button></div>` : ''}`;
}

const contador = (est) => (est.carregando || est.erro ? '' : ` <span class="contador">(${Number(est.total) || 0})</span>`);   // #1641: quantos há em cada seção

// Fila "aguardando liberação" (#1254, PR C): quem confirmou na landing ou entrou no app sem convite.
export function secaoFila(est, t) {
  const msg = est.msg ? `<p class="${est.msg.erro ? 'erro' : 'ok-msg'}">${esc(est.msg.texto)}</p>` : '';
  let corpo;
  if (est.carregando && !est.itens.length) corpo = `<p class="aviso" role="status">${esc(t('convites_admin.fila_carregando'))}</p>`;
  else if (est.erro) corpo = `<div class="aviso erro" role="alert"><p>${esc(t('convites_admin.fila_erro'))}</p><button type="button" class="btn" id="fl-atualizar">${esc(t('convites_admin.atualizar'))}</button></div>`;
  else if (!est.itens.length) corpo = `<p class="fraco sem-itens">${esc(t('convites_admin.fila_vazia'))}</p>`;
  else corpo = `<ul class="cv-lista">${est.itens.map((x) => {
    const ag = est.agindoId === x.id;
    return `<li class="cv"><div class="cv-c cv-quem"><b>${esc(x.email)}</b><br><span class="fraco">${esc(t(x.origem === 'app' ? 'convites_admin.fila_app' : 'convites_admin.fila_landing', { data: dataCurta(x.fila_em || x.confirmado_em) }))}</span></div>
    <div class="cv-c cv-acoes"><button type="button" class="btn peq" id="fl-lib-${esc(x.id)}" data-liberar="${esc(x.id)}" ${est.agindoId ? 'disabled' : ''} aria-label="${esc(t('convites_admin.aria_liberar', { email: x.email }))}">${ag ? '…' : esc(t('convites_admin.liberar'))}</button>
    <button type="button" class="btn ghost peq" id="fl-fora-${esc(x.id)}" data-fora="${esc(x.id)}" ${est.agindoId ? 'disabled' : ''} aria-label="${esc(t('convites_admin.aria_recusar', { email: x.email }))}">${esc(t('convites_admin.recusar'))}</button></div></li>`;
  }).join('')}</ul>${est.itens.length < est.total ? `<div class="pag"><button type="button" class="btn ghost" id="fl-mais">${esc(t('convites_admin.ver_mais'))}</button></div>` : ''}`;
  return `<section id="fila"><h2>${icoSecao('fila')}${esc(t('convites_admin.fila_titulo'))}${contador(est)}</h2><div class="cartao"><div id="fl-msg" tabindex="-1" aria-live="polite">${msg}</div>${corpo}</div></section>`;
}

export function dialogoConvite(d, t) {
  if (!d) return '';
  if (d.tipo === 'fora') return `<div class="cv-fundo"><div class="cv-dlg cartao" role="alertdialog" aria-modal="true" aria-labelledby="cv-dt" aria-describedby="cv-dd"><h3 id="cv-dt">${esc(t('convites_admin.fora_t', { email: d.email }))}</h3><p id="cv-dd">${esc(t('convites_admin.fora_d'))}</p>
    <div class="pag"><button type="button" class="btn discreto" id="cv-voltar">${esc(t('convites_admin.voltar'))}</button><button type="button" class="btn" id="cv-confirma">${esc(t('convites_admin.recusar'))}</button></div></div></div>`;
  const re = d.tipo === 'reenviar';
  const titulo = re ? t('convites_admin.re_t', { email: d.email }) : t('convites_admin.can_t');
  const texto = re ? (d.enviado_em ? t('convites_admin.re_d', { data: dataCurta(d.enviado_em) }) : t('convites_admin.re_d_nunca')) : t('convites_admin.can_d');
  return `<div class="cv-fundo"><div class="cv-dlg cartao" role="alertdialog" aria-modal="true" aria-labelledby="cv-dt" aria-describedby="cv-dd"><h3 id="cv-dt">${esc(titulo)}</h3><p id="cv-dd">${esc(texto)}</p>
    <div class="pag"><button type="button" class="btn discreto" id="cv-voltar">${esc(t(re ? 'convites_admin.voltar' : 'convites_admin.manter'))}</button><button type="button" class="btn" id="cv-confirma">${esc(t(re ? 'convites_admin.re_ok' : 'convites_admin.can_ok'))}</button></div></div></div>`;
}

export function secaoConvites(est, t) {
  const msg = est.msg ? `<p class="${est.msg.erro ? 'erro' : 'ok-msg'}">${esc(est.msg.texto)}</p>` : '';
  return `<section id="convites"><h2>${icoSecao('convites')}${esc(t('convites_admin.titulo'))}${contador(est)}</h2>
  <div class="cartao"><h3>${esc(t('convites_admin.form_titulo'))}</h3><form id="cv-form" novalidate class="cv-form">
    <label>${esc(t('convites_admin.email'))}<input type="email" id="cv-email" autocomplete="off" value="${esc(est.email)}" ${est.msg && est.msg.erro && est.msg.campo ? 'aria-invalid="true"' : ''}></label>
    <label>${esc(t('convites_admin.nome'))}<input type="text" id="cv-nome" autocomplete="off" maxlength="60" value="${esc(est.nome)}" aria-describedby="cv-dica"><span id="cv-dica" class="fraco">${esc(t('convites_admin.nome_dica'))}</span></label>
    <div class="cv-botoes"><button type="submit" class="btn" id="cv-enviar" ${est.enviando ? 'disabled' : ''}>${esc(t(est.enviando ? 'convites_admin.enviando' : 'convites_admin.enviar'))}</button><button type="button" class="btn discreto" id="cv-limpar">${esc(t('convites_admin.limpar'))}</button></div>
    <div id="cv-msg" aria-live="polite">${msg}</div></form></div>
  <div class="cartao"><div class="cv-lista-topo"><h3>${esc(t('convites_admin.lista_titulo'))}</h3><button type="button" class="cv-ajuda-btn" id="cv-ajuda-btn" aria-expanded="${est.ajuda ? 'true' : 'false'}" aria-controls="cv-ajuda-txt" aria-label="${esc(t('convites_admin.ajuda_abrir'))}" title="${esc(t('convites_admin.ajuda_abrir'))}">?</button></div><p id="cv-ajuda-txt" class="cv-ajuda-txt"${est.ajuda ? '' : ' hidden'}>${esc(t('convites_admin.confirmacao_dica'))}</p>${listaConvites(est, t)}</div>${dialogoConvite(est.dialogo, t)}</section>`;
}
