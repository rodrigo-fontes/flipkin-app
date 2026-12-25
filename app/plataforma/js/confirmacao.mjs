// Confirmação antes de apagar ou desligar (#1184) e folhas de espera e de erro (#1202). Só HTML e estado do botão; quem executa é o app.js.
// Chave de cada ação: app.confirmar.<ação>.{t,d,sim}. O botão que confirma usa a própria ação; o da tela usa <ação>_abrir.
export const CONFIRMAR = ['ed_tirar', 'cart_link_cancelar', 'desejo_tirar', 'n_sair_descartar', 'assistente_concluir', 'as_cancelar'];

export function confirmacaoFolha(t, esc, acao, arg = '', manter = 'fechar') {
  const k = 'app.confirmar.' + acao;
  return `<h2 id="cfmT">${esc(t(k + '.t'))}</h2><p class="fraco" id="cfmD">${esc(t(k + '.d'))}</p>
    <div class="linha" style="gap:10px"><button class="btn sm" data-acao="${esc(manter)}" data-foco style="flex:1;min-height:44px">${esc(t('app.confirmar.manter'))}</button><button class="btn perigo sm" data-acao="${esc(acao)}" data-arg="${esc(arg)}" style="flex:1;min-height:44px">${esc(t(k + '.sim'))}</button></div>`;
}

// O #folha é role=dialog; a confirmação vira alertdialog só enquanto está à vista.
export function marcarAlerta(f) {
  f.dataset.alerta = '1'; f.setAttribute('role', 'alertdialog');
  f.setAttribute('aria-labelledby', 'cfmT'); f.setAttribute('aria-describedby', 'cfmD');
}
export function desmarcarAlerta(f) {
  if (!f || !f.dataset.alerta) return;
  delete f.dataset.alerta; f.setAttribute('role', 'dialog');
  f.removeAttribute('aria-labelledby'); f.removeAttribute('aria-describedby');
}

// Botão ocupado: trava o segundo toque e devolve uma função que o solta (com true, vira "Tentar de novo").
export function ocupar(botao, texto, tentar) {
  if (!botao) return () => {};
  const antes = botao.textContent;
  botao.disabled = true; botao.setAttribute('aria-busy', 'true'); botao.textContent = texto;
  return (falhou) => { botao.disabled = false; botao.removeAttribute('aria-busy'); botao.textContent = falhou ? tentar : antes; };
}

export const erroFolha = (t, esc, acao, arg, chave) => `<p class="forte" role="alert">${esc(t(chave))}</p>
  <button class="btn cheio" data-acao="${esc(acao)}" data-arg="${esc(arg || '')}">${esc(t('app.espera.tentar'))}</button>
  <button class="btn discreto cheio" data-acao="fechar">${esc(t('app.geral.voltar'))}</button>`;
// O assistente tem diálogo próprio: a confirmação ocupa o lugar do destaque.
export const destaqueConfirmacao = (t, esc) => `<div id="asDestaque" class="as-destaque"><div class="as-dlg" role="alertdialog" aria-modal="true" aria-labelledby="cfmT" aria-describedby="cfmD">${confirmacaoFolha(t, esc, 'as_cancelar', '', 'as_manter')}</div></div>`;
