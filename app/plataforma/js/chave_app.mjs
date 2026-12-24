// FlipKin · a chave antiga do app (#2370): o link que abre a conta sem login. Nos Ajustes a pessoa desliga esse link (ação chave_anular).
// A folha tem dois jeitos: confirmar (com o que deixa de valer) ou, para quem só entra pela chave e não tem e-mail na conta, pôr o e-mail antes.
export function chaveFolha(t, esc, { porChave = false, semEmail = false, fazendo = false, erro = '' } = {}) {
  if (semEmail) {
    return `<h2>${esc(t('app.chave_app.titulo'))}</h2><p class="fraco">${esc(t('app.chave_app.sem_email'))}</p>
    <div class="linha" style="gap:10px"><button class="btn discreto sm" data-acao="fechar" data-foco style="flex:1">${esc(t('app.geral.cancelar'))}</button><button class="btn sm" data-acao="email_abrir" style="flex:1">${esc(t('app.chave_app.por_email'))}</button></div>`;
  }
  const trava = fazendo ? ' disabled' : '';
  return `<h2>${esc(t('app.chave_app.titulo'))}</h2><p class="fraco">${esc(t('app.chave_app.texto'))}</p>
    ${porChave ? `<p class="aviso-lcd">${esc(t('app.chave_app.este_aparelho'))}</p>` : ''}
    ${erro ? `<p class="aviso-lcd" role="alert">${esc(t(erro))}</p>` : ''}
    <div class="linha" style="gap:10px"><button class="btn discreto sm" data-acao="fechar" data-foco style="flex:1"${trava}>${esc(t('app.geral.cancelar'))}</button><button class="btn perigo sm" data-acao="chave_anular" style="flex:1"${fazendo ? ' aria-busy="true"' : ''}${trava}>${esc(t(fazendo ? 'app.chave_app.fazendo' : erro ? 'app.chave_app.de_novo' : 'app.chave_app.sim'))}</button></div>`;
}

// O fluxo, sem saber de tela: app.js entrega o que ele usa. acesso() e geracao() são lidos na hora, porque a pessoa pode sair no meio.
export function criarFluxoChave({ t, esc, acesso, geracao, anular, conta, abrirFolha, focar, aoAnular }) {
  let v = null;
  const mostrar = () => { abrirFolha(chaveFolha(t, esc, v)); focar(); };
  return {
    abrir() {
      const a = acesso(); if (!a) return;
      const porChave = !!a.chave, c = conta();
      v = { porChave, semEmail: porChave && !!c && !c.email, fazendo: false, erro: '' };   // sem a conta lida, quem decide é o servidor
      mostrar();
    },
    async anular() {
      const a = acesso(), g = geracao(), meu = v;
      if (!a || !meu || meu.fazendo) return;
      meu.fazendo = true; meu.erro = ''; mostrar();
      let r = null, falha = null;
      try { r = await anular(a); } catch (e) { falha = e || {}; }
      if (g !== geracao() || meu !== v) return;   // saiu da conta (ou reabriu a folha) enquanto esperava
      meu.fazendo = false;
      if (r && r.ok) { v = null; return aoAnular(!!a.chave); }
      if (r && r.erro === 'sem_email') meu.semEmail = true;
      else meu.erro = falha && falha.codigo === 'chave' ? 'app.ajustes.chave_recusada' : 'app.chave_app.falhou';
      mostrar();
    },
  };
}
