// #2218: o lembrete diário só chega pelo Telegram (lembretes_devidos só percorre quem tem chat). Sem o Telegram conectado, o seletor
// fica desabilitado, com a explicação e o botão de conectar; a escolha já guardada continua à vista e não é mexida ao salvar.
export function campoLembrete({ t, esc, lembrete, tgOk }) {
  const horas = [...Array(24).keys()];
  const opcoes = `<option value="">${esc(t('app.perfil.sem_lembrete'))}</option><option value="auto"${lembrete === 'auto' ? ' selected' : ''}>${esc(t('app.perfil.lembrete_auto'))}</option>`
    + horas.map((h) => `<option value="${esc(h)}"${String(h) === String(lembrete) ? ' selected' : ''}>${String(h).padStart(2, '0')}:00</option>`).join('');
  const rot = esc(t('app.perfil.lembrete'));
  if (tgOk) return `<label class="campo largo"><span class="rot">${rot}</span><select class="lcdin" data-campo="pf_lembrete" aria-label="${rot}">${opcoes}</select></label>`;
  return `<div class="campo largo"><span class="rot">${rot}</span><select class="lcdin" data-campo="pf_lembrete" aria-label="${rot}" aria-describedby="pf_lembrete_msg" disabled>${opcoes}</select>`
    + `<small id="pf_lembrete_msg" class="fraco">${esc(t('app.perfil.lembrete_sem_tg'))}</small>`
    + `<button type="button" class="btn sm" data-acao="pf_tg_conectar">${esc(t('app.tg.conectar'))}</button></div>`;
}
