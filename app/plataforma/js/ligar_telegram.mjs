// FlipKin · folha "Conectar o Telegram" (Issue #2363): é o que o botão do bot (?vincular=…) abre. O vínculo só nasce do app: o código
// que veio do chat nunca liga nada; só o botão daqui pede o código da própria conta. `ligado`: true | false | null (não deu para saber).
export function ligarTelegramFolha(t, esc, ligado) {
  const troca = ligado === false ? '' : `<p class="aviso-lcd">${esc(t(ligado ? 'app.tg.ligar_troca' : 'app.tg.ligar_talvez_troca'))}</p>`;
  return `<h2>${esc(t('app.tg.ligar_titulo'))}</h2><p class="fraco">${esc(t('app.tg.ligar_texto'))}</p>${troca}
    <div class="linha" style="gap:10px"><button class="btn discreto sm" data-acao="fechar" data-foco style="flex:1">${esc(t('app.recursos.agora_nao'))}</button><button class="btn sm" data-acao="tg_ligar" style="flex:1">${esc(t('app.tg.conectar'))}</button></div>`;
}
