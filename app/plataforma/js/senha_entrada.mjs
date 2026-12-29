// FlipKin · entrada com senha, "Esqueci minha senha" e o "Sair dos outros aparelhos" da folha de senha (Issue #1727).
// Fica fora do app.js (acima de 150 KB, PROJETO.md 3b.13): aqui só o HTML e as ações; o app.js liga com poucas linhas.
// A senha digitada vive só no campo e na memória da tela; nunca vai ao armazenamento do aparelho.
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

// Entrada no padrão de mercado (#1727, opção B): a primeira tela só pede o e-mail; "Continuar" vai sempre à senha, sem perguntar ao
// servidor se a conta existe. Daqui saem "Esqueci minha senha" e "Primeira vez? Criar conta com este e-mail".
// c.etapa: 'senha' | 'criar' | 'google' | 'verifique' (sem etapa, o app.js desenha a primeira tela). c.email: o e-mail digitado na primeira.
const topo = (t, esc, titulo, sub, emLinha = false) => {
  const ajuda = `<button type="button" class="as-ajuda${emLinha ? '' : ' as-ajuda-solta'}" data-acao="as_ajuda" aria-label="${esc(t('app.assistente.ajuda_rotulo'))}">?</button>`;
  const h = `<h1 class="grande" tabindex="-1">${esc(t(titulo))}</h1>`;
  const cabecalho = emLinha ? `<div class="as-topo">${h}${ajuda}</div>` : ajuda + h;
  return cabecalho + (sub ? `<p class="fraco">${esc(t(sub))}</p>` : '');
};
// O e-mail fica visível e só leitura, no mesmo formulário da senha: o Chrome ignora usuário hidden (#2703).
const quem = (c, t, esc) => `<div class="cad-quem"><label class="campo"><span class="rot">${esc(t('app.cad.email'))}</span><input class="lcdin" type="email" name="username" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false" value="${esc(c.email || '')}" readonly></label>
    <button type="button" class="btn discreto sm" data-acao="cad_trocar_email">${esc(t('app.senha.trocar_email'))}</button></div>`;
const form = (acao, html) => `<form class="cad-form" method="post" data-acao-form="${acao}" novalidate>${html}</form>`;

export function htmlEtapa(c, t, esc) {
  if (c.etapa === 'verifique') {
    return `${topo(t, esc, 'app.senha.verifique_titulo')}
    <div class="aviso-lcd" role="status" tabindex="-1" data-aviso-senha>${esc(t('app.senha.verifique_texto', { email: c.email || '' }))}</div>
    <button type="button" class="btn discreto cheio" data-acao="cad_trocar_email">${esc(t('app.senha.voltar_entrada'))}</button>`;
  }
  if (c.etapa === 'google') return htmlIdadeEntrada(c, t, esc);
  if (c.etapa === 'criar') {
    if (c.idadeEntrada !== 'adulto') return htmlIdadeEntrada(c, t, esc);
    return `${topo(t, esc, 'app.senha.criar_titulo', 'app.senha.criar_sub')}${form('cad_criar_senha', `${quem(c, t, esc)}
    <label class="campo" data-alvo="entrar_criar"><span class="rot">${esc(t('app.senha.campo'))}</span><input class="lcdin" data-campo="cad_senha_nova" type="password" name="new-password" autocomplete="new-password" autocapitalize="off" spellcheck="false" minlength="12" maxlength="200" enterkeyhint="done"${c.criarFazendo ? ' disabled' : ''}></label>
    <button type="submit" class="btn cheio" data-acao="cad_criar_senha"${c.criarFazendo ? ' disabled' : ''}>${esc(t(c.criarFazendo ? 'app.senha.criando' : 'app.senha.criar'))}</button>
    <button type="button" class="btn discreto cheio" data-acao="cad_criar_voltar">${esc(t('app.senha.criar_voltar'))}</button>`)}`;
  }
  return `${topo(t, esc, 'app.senha.digite_titulo', null, true)}${form('cad_senha_entrar', `${quem(c, t, esc)}
    <label class="campo" data-alvo="entrar_senha"><span class="rot">${esc(t('app.senha.entrar_rotulo'))}</span><input class="lcdin" data-campo="cad_senha" type="password" name="current-password" autocomplete="current-password" autocapitalize="off" spellcheck="false" maxlength="200" enterkeyhint="go"${c.senhaFazendo ? ' disabled' : ''}></label>
    <button type="button" class="btn discreto sm elo-am" data-acao="cad_esqueci">${esc(t('app.senha.esqueci'))}</button>
    ${c.senhaLimite ? `<div class="aviso-lcd" role="alert" tabindex="-1" data-aviso-senha><p>${esc(t('app.senha.limite_entrar'))}</p>
      <button type="button" class="btn cheio sec" data-acao="cad_google">${esc(t('app.senha.limite_google'))}</button></div>` : ''}
    <button type="submit" class="btn cheio" data-acao="cad_senha_entrar"${c.senhaFazendo ? ' disabled' : ''}>${esc(t(c.senhaFazendo ? 'app.senha.entrando' : 'app.senha.entrar'))}</button>
    <button type="button" class="btn discreto cheio elo-am" data-alvo="entrar_criar" data-acao="cad_criar_abrir">${esc(t('app.senha.criar_abrir'))}</button>
    <button type="button" class="btn discreto cheio" data-acao="cad_google_criar">${esc(t('app.cad.google_criar'))}</button>`)}`;
}

// Tela "Esqueci minha senha": pede o e-mail e confirma o envio sempre do mesmo jeito (não diz se a conta existe).
export function htmlEsqueci(c, t, esc) {
  const corpo = c.esqueciEnviado
    ? `<div class="aviso-lcd ok" role="status" tabindex="-1" data-aviso-senha><span class="aviso-ico" aria-hidden="true">✓</span><div><b>${esc(t('app.senha.esqueci_enviado_titulo'))}</b><p>${esc(t('app.senha.esqueci_enviado'))}</p></div></div>`
    : `<label class="campo" data-alvo="esqueci_email"><span class="rot">${esc(t('app.cad.email'))}</span><input class="lcdin" data-campo="cad_esqueci_email" type="email" autocomplete="email" inputmode="email" value="${esc(c.esqueciEmail || '')}"${c.esqueciFazendo ? ' disabled' : ''}></label>
      <button type="button" class="btn cheio" data-acao="cad_esqueci_enviar"${c.esqueciFazendo ? ' disabled' : ''}>${esc(t(c.esqueciFazendo ? 'app.senha.esqueci_enviando' : 'app.senha.esqueci_enviar'))}</button>`;
  return `<button type="button" class="as-ajuda as-ajuda-solta" data-acao="as_ajuda" aria-label="${esc(t('app.assistente.ajuda_rotulo'))}">?</button>
    <h1 class="grande" tabindex="-1">${esc(t('app.senha.esqueci_titulo'))}</h1><p class="fraco">${esc(t('app.senha.esqueci_sub'))}</p>
    ${corpo}
    ${c.esqueciErro ? `<p role="alert" class="erro-campo">${esc(t('app.senha.esqueci_erro'))}</p>` : ''}
    <button type="button" class="btn discreto cheio" data-acao="cad_esqueci_voltar">${esc(t('app.senha.voltar_entrada'))}</button>`;
}

// Portão de idade antes de criar a conta (#2153, D-21): só no "Criar conta", nunca para quem só entra. A tela é neutra: nada
// pré-marcado e nada diz qual resposta libera. A resposta não é guardada; "adulto" segue no pedido (maior: true) e o servidor recusa sem ela.
export function htmlIdadeEntrada(c, t, esc) {
  const google = c.etapa === 'google';
  const titulo = chave => topo(t, esc, chave, null, google);
  const fim = google ? `<button type="button" class="btn discreto cheio" data-acao="cad_google_voltar">${esc(t('app.senha.voltar_entrada'))}</button>`
    : `<button type="button" class="btn discreto cheio" data-acao="cad_criar_voltar">${esc(t('app.senha.criar_voltar'))}</button>`;
  if (c.idadeEntrada === 'menor') {
    return `${titulo('app.cad.menor_titulo')}
    <div class="aviso-lcd" role="alert" tabindex="-1" data-aviso-idade data-alvo="idade_entrada">${esc(t('app.cad.menor_texto'))}</div>
    <button type="button" class="cad-exemplo" data-acao="cad_exemplo">${esc(t('app.cad.ver_exemplo'))}</button>${fim}`;
  }
  const acao = google ? 'cad_google_idade' : 'cad_idade_entrada';
  const aviso = google && c.semConta;
  const sub = aviso ? `<div id="semContaGoogle" class="aviso-lcd" role="status"><span aria-hidden="true">ⓘ</span> ${esc(t('app.cad.idade_google_sem_conta'))}</div>`
    : `<p class="fraco">${esc(t('app.cad.idade_entrada_sub'))}</p>`;
  return `${titulo('app.cad.idade_entrada_titulo')}${sub}
    <div class="seg" role="group"${aviso ? ' aria-describedby="semContaGoogle"' : ''} aria-label="${esc(t('app.cad.idade_entrada_titulo'))}" data-alvo="idade_entrada"><button type="button" data-acao="${acao}" data-arg="adulto">${esc(t('app.cad.adulto'))}</button><button type="button" data-acao="${acao}" data-arg="menor">${esc(t('app.cad.menor'))}</button></div>${fim}`;
}

// Caixa "Sair dos outros aparelhos" da folha de senha: marcada na recuperação, desmarcada em "Criar senha" (decisão 4 da #1727).
export function htmlSairOutros(sn, t, esc) {
  return `<label class="campo-check"><input type="checkbox" data-acao="senha_sair_outros" aria-describedby="snSairAjuda" ${sn.sairOutros ? 'checked' : ''}${sn.fazendo ? ' disabled' : ''}> <span>${esc(t('app.senha.sair_outros'))}</span></label>
    <p class="fraco" id="snSairAjuda">${esc(t('app.senha.sair_outros_ajuda'))}</p>`;
}

// Depois de cada redesenho da tela de entrada o foco vai ao aviso novo (ou ao h1), para o leitor de tela não ficar perdido.
export function focarAviso($) {
  const a = $('#cad [data-aviso-senha]') || $('#cad h1');
  if (!a) return;
  if (!a.hasAttribute('tabindex')) a.setAttribute('tabindex', '-1');
  a.focus({ preventScroll: false });
}

// Enter num campo da entrada faz o mesmo que o botão principal da tela.
export const ENTER = { cad_email: 'cad_continuar', cad_senha: 'cad_senha_entrar', cad_senha_nova: 'cad_criar_senha', cad_esqueci_email: 'cad_esqueci_enviar' };
const ERROS_CRIAR = ['curta', 'longa', 'igual_email', 'comum', 'vazada', 'limite'];
// Foco no campo da etapa nova, depois do redesenho.
function focar($, sel) { const i = $(sel); if (i) i.focus({ preventScroll: true }); }

// Ações da tela. ctx: { V, C, $, t, aviso, marcarErro, abrirCadastro, banco(), lingua(), entrou(r, lingua) }.
export function acoesSenha(ctx) {
  const { V, C, $, t } = ctx;
  return {
    cad_continuar: () => {
      const email = (($('[data-campo="cad_email"]') || {}).value || '').trim();
      if (!EMAIL.test(email)) return ctx.marcarErro('[data-campo="cad_email"]', t('app.cad.email_errado'));
      Object.assign(V.cad, { email, etapa: 'senha', senhaLimite: false }); ctx.abrirCadastro(); focar($, '[data-campo="cad_senha"]');
    },
    cad_trocar_email: () => { V.cad.etapa = null; ctx.abrirCadastro(); focar($, '[data-campo="cad_email"]'); },
    // Portão de idade (#2153): "menor" fica só na memória da página (V), para não ser desfeito pelo exemplo nem por Voltar.
    cad_idade_entrada: (a) => {
      const c = V.cad; if (!c) return;
      c.idadeEntrada = a === 'adulto' && !V.menorDeclarado ? 'adulto' : 'menor';
      if (c.idadeEntrada === 'menor') V.menorDeclarado = true;
      ctx.abrirCadastro();
      if (c.idadeEntrada === 'menor') { const av = $('#cad [data-aviso-idade]'); if (av) av.focus({ preventScroll: false }); }
      else focar($, '[data-campo="cad_senha_nova"]');
    },
    cad_criar_abrir: () => {
      if (V.menorDeclarado) V.cad.idadeEntrada = 'menor';
      V.cad.etapa = 'criar'; ctx.abrirCadastro();
      focar($, V.cad.idadeEntrada === 'adulto' ? '[data-campo="cad_senha_nova"]' : V.cad.idadeEntrada === 'menor' ? '#cad [data-aviso-idade]' : '#cad h1');
    },
    cad_criar_voltar: () => { V.cad.etapa = V.cad.email ? 'senha' : null; ctx.abrirCadastro(); focar($, '[data-campo="cad_senha"]'); },
    cad_esqueci: () => { Object.assign(V.cad, { esqueci: true, esqueciErro: false, esqueciEnviado: false, esqueciEmail: V.cad.email || '' }); ctx.abrirCadastro(); },
    cad_esqueci_voltar: () => { V.cad.esqueci = false; ctx.abrirCadastro(); },
    cad_esqueci_enviar: async () => {
      const c = V.cad; if (!c || c.esqueciFazendo) return;
      const email = (($('[data-campo="cad_esqueci_email"]') || {}).value || '').trim();
      if (!EMAIL.test(email)) return ctx.marcarErro('[data-campo="cad_esqueci_email"]', t('app.cad.email_errado'));
      c.esqueciEmail = email; c.esqueciErro = false; c.esqueciFazendo = true; ctx.abrirCadastro();
      let ok = false;
      try { await C.pedirSenhaLink(email, ctx.lingua(), ctx.banco()); c.esqueciEnviado = ok = true; } catch { c.esqueciErro = true; }
      c.esqueciFazendo = false; ctx.abrirCadastro();
      if (ok) focarAviso($); else { const i = $('[data-campo="cad_esqueci_email"]'); if (i) i.focus({ preventScroll: true }); }
    },
    cad_senha_entrar: async () => {
      const c = V.cad; if (!c || c.senhaFazendo) return;
      const email = ((($('[name="username"]') || {}).value || c.email || '')).trim(), campo = $('[data-campo="cad_senha"]'), senha = (campo && campo.value) || '';
      if (!EMAIL.test(email)) { c.etapa = null; return ctx.abrirCadastro(); }
      if (!senha) return ctx.marcarErro('[data-campo="cad_senha"]', t('app.senha.entrar_vazia'));
      c.senhaFazendo = true; c.senhaLimite = false; ctx.abrirCadastro();
      try {
        const r = await C.entrarComSenha({ email, senha, banco: ctx.banco() });
        c.senhaFazendo = false; await ctx.entrou(r, c.lingua);
        if (r.pessoa) ctx.fecharCadastro(); else ctx.abrirCadastro();   // #1872: com conta a folha fecha; sem conta o cadastro segue
      } catch (e) {
        c.senhaFazendo = false; c.senhaLimite = e && e.codigo === 'limite'; ctx.abrirCadastro();
        if (c.senhaLimite) focarAviso($);
        else ctx.marcarErro('[data-campo="cad_senha"]', t(e && e.codigo === 'senha' ? 'app.senha.entrar_errada' : 'app.banco.falhou'));   // o foco vai ao campo, com o erro em role=alert
      }
    },
    cad_criar_senha: async () => {
      const c = V.cad; if (!c || c.criarFazendo) return;
      const campo = $('[data-campo="cad_senha_nova"]'), senha = (campo && campo.value) || '';
      if (!senha) return ctx.marcarErro('[data-campo="cad_senha_nova"]', t('app.senha.vazia'));
      if ([...senha].length < 12) return ctx.marcarErro('[data-campo="cad_senha_nova"]', t('app.senha.erro_curta'));
      c.criarFazendo = true; ctx.abrirCadastro();
      try {
        await C.cadastrarComSenha({ email: c.email, senha, maior: c.idadeEntrada === 'adulto', lingua: ctx.lingua(), banco: ctx.banco() });
        c.criarFazendo = false; c.etapa = 'verifique'; ctx.abrirCadastro(); focarAviso($);   // mesma tela com ou sem conta (opção B)
      } catch (e) {
        c.criarFazendo = false; ctx.abrirCadastro();
        const cod = e && e.codigo;
        ctx.marcarErro('[data-campo="cad_senha_nova"]', t(ERROS_CRIAR.includes(cod) ? 'app.senha.erro_' + cod : 'app.banco.falhou'));
      }
    },
    senha_sair_outros: () => { const sn = V.sn; if (sn) sn.sairOutros = !sn.sairOutros; },
  };
}

// Depois de um link do e-mail, a folha de senha abre sozinha? Recuperação: sim, com a conta lida ('recuperar'). Conta nova criada com
// senha (tipo signup): sim, antes do cadastro ('cadastro'), porque a senha do pedido nunca vale (pré-sequestro, cadastro_senha.ts) e
// a dona do e-mail escolhe a sua com a sessão recém-aberta. Conta que já tinha cadastro (link antigo de entrada): não.
export function senhaDepoisDoLink(l, r) {
  if (!l || !r) return null;
  if (l.recuperar) return 'recuperar';   // #2004: quem está na fila do beta (conta sem cadastro) também escolhe a senha nova
  return l.tipo === 'signup' && l.senhaNova === true && !r.pessoa ? 'cadastro' : null;   // #2004: só o link do cadastro com senha; o link de entrada de e-mail novo também vem como 'signup' e não abre a folha
}

// Botão "Não fui eu" do e-mail: encerra as sessões; daqui o app mostra o resultado e fica na tela de entrada.
export async function tratarNaoFui(naoFui, ctx) {
  try { await ctx.C.naoFuiEu(naoFui); ctx.aviso(ctx.t('app.senha.naofui_ok'), 'ok'); return true; }
  catch (e) { ctx.aviso(ctx.t(e && e.codigo === 'rede' ? 'app.banco.falhou' : e && e.codigo === 'limite' ? 'app.senha.naofui_limite' : 'app.senha.naofui_velho'), 'erro'); return false; }
}

// #2004: quem já tem senha vê "Trocar senha"; quem entrou sem senha (link, Google) vê "Definir senha".
export const chaveRotuloSenha = (conta) => (conta && conta.senha ? 'app.senha.trocar' : 'app.senha.definir');
export const abrirComoTroca = (modo, conta) => modo !== 'recuperar' && modo !== 'cadastro' && !!(conta && conta.senha);
