// FlipKin · entrar com Google quando o Google não confirmou o e-mail (Issue #1726; decisão #733: só o mesmo e-mail junta).
// A conta não é juntada nem criada com esse e-mail: a tela de entrada mostra o aviso e o [?] explica o que fazer (entrar pelo link do e-mail).
export function htmlGoogleSemVerificar(t, esc) {
  return `<div class="aviso-lcd" role="alert">${esc(t('app.cad.google_sem_verificar'))}
    <button class="as-ajuda aceite-ajuda" data-acao="cad_google_ajuda" aria-expanded="false" aria-controls="cadGgAjuda" aria-label="${esc(t('app.assistente.ajuda_rotulo'))}">?</button></div>
    <p class="fraco aceite-apoio" id="cadGgAjuda" hidden>${esc(t('app.cad.google_sem_verificar_ajuda'))}</p>`;
}
