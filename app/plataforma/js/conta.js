// FlipKin · entrar por e-mail e conectar o Telegram (Issues #268 e #241). Nenhuma chave no app: o link do e-mail chega com um
// token de uso único no fragmento do endereço (#entrar=…), o app o troca por uma sessão (função `conta`) e a guarda só neste
// aparelho. O bot e o app se ligam por um botão: o app pede um código curto (função `vinculo`) e abre o Telegram com ele.
// Tudo aqui é puro: o `fetch` e o armazenamento entram como argumento, para testar sem rede.
import { BANCOS } from './banco.js?v=ddc399f';

const SESSAO = 'flipkin.sessao', QUAL = 'flipkin.banco', VINCULAR = 'flipkin.vincular';
const LINGUAS = ['pt', 'en', 'es'];
const baseDe = (banco) => (BANCOS[banco] || BANCOS.teste).replace(/\/plataforma$/, '');
const erro = (codigo, status) => Object.assign(new Error('conta'), { codigo, status });

// O que o endereço traz: o token do e-mail (#entrar=…&tipo=…&l=pt&b=teste) e o pedido do botão do bot (?vincular=…, que só abre a folha de conectar: #2363).
export function lerLink(local = globalThis.location) {
  const r = { entrar: null, naoFui: null, vincularEmail: null, vincular: null, telegram: null, google: null, banco: null, cartucho: null };
  try {
    const h = new URLSearchParams(String(local.hash || '').replace(/^#/, ''));
    const token = h.get('entrar'), tipo = h.get('tipo'), l = h.get('l'), b = h.get('b');
    if (token && /^[A-Za-z0-9_-]{16,200}$/.test(token) && ['magiclink', 'signup', 'email'].includes(tipo)) {
      r.entrar = { token, tipo, lingua: LINGUAS.includes(l) ? l : null, banco: BANCOS[b] ? b : null };
      if (h.get('senha') === '1') r.entrar.senhaNova = true;   // #2004: só o link do cadastro com senha
    }
    // Link de nova senha (#1727): #recuperar=<token>; vira uma entrada com tipo 'recovery', e o app abre a folha de nova senha.
    const rec = h.get('recuperar');
    if (rec && /^[A-Za-z0-9_-]{16,200}$/.test(rec)) r.entrar = { token: rec, tipo: 'recovery', recuperar: true, lingua: LINGUAS.includes(l) ? l : null, banco: BANCOS[b] ? b : null };
    // Botão "Não fui eu" do aviso de troca de senha (#1727): token assinado pelo servidor.
    const nf = h.get('nao_fui');
    if (nf && /^[A-Za-z0-9_-]{20,300}\.[A-Za-z0-9_-]{40,50}$/.test(nf)) r.naoFui = { token: nf, lingua: LINGUAS.includes(l) ? l : null, banco: BANCOS[b] ? b : null };
    const ve = h.get('vincular_email');                      // link de confirmação do e-mail novo (#626): token assinado pelo servidor
    if (ve && /^[A-Za-z0-9_-]{20,900}\.[A-Za-z0-9_-]{20,100}$/.test(ve)) r.vincularEmail = ve;
    // Voltou do login com Google: o Supabase devolve a sessão no fragmento (#access_token=…&refresh_token=…&expires_at=…).
    const at = h.get('access_token'), rt = h.get('refresh_token'), ex = Number(h.get('expires_at'));
    if (at && rt && /^[A-Za-z0-9._-]{20,4000}$/.test(at) && /^[A-Za-z0-9._-]{8,500}$/.test(rt)) r.google = { sessao: { access_token: at, refresh_token: rt, expira_em: ex > 0 ? ex : null } };
    // Aberto dentro do Telegram, o endereço traz a assinatura do Telegram (tgWebAppData); o app só a repassa para a função conta conferir.
    const ct = h.get('cartucho');
    if (ct && /^[0-9a-f]{64}$/.test(ct)) r.cartucho = ct;
    const tg = h.get('tgWebAppData');
    if (tg && tg.length >= 20 && tg.length <= 3500) r.telegram = tg;
    const busca = new URLSearchParams(String(local.search || ''));
    const bq = busca.get('b');
    if (BANCOS[bq]) r.banco = bq;
    const v = busca.get('vincular');
    if (v && /^(1|[0-9a-f]{24})$/i.test(v)) r.vincular = v.toLowerCase();
  } catch (e) { /* endereço estranho: sem link */ }
  return r;
}
// Tira o token do endereço (ele vale uma vez, e não deve ficar no histórico nem ser copiado junto com a página).
// Convite do beta (#1048): o link do e-mail traz ?convite=<código de 32 letras e números>. O app guarda o código neste aparelho (a pessoa pode criar a
// conta depois, com qualquer e-mail), avisa o servidor que o link foi aberto e, ao ter sessão, liga a conta ao convite.
const CONVITE = 'flipkin.convite';
export function lerConviteDoLink(local = globalThis.location) {
  try { const c = new URLSearchParams(String(local.search || '')).get('convite'); return /^[0-9a-f]{32}$/i.test(c || '') ? c.toLowerCase() : null; } catch (e) { return null; }
}
export function guardarConvite(codigo, armazem = globalThis.localStorage) { try { armazem.setItem(CONVITE, codigo); } catch (e) { /* sem armazenamento */ } }
export function lerConvite(armazem = globalThis.localStorage) { try { const c = armazem.getItem(CONVITE); return /^[0-9a-f]{32}$/.test(c || '') ? c : null; } catch (e) { return null; } }
export function esquecerConvite(armazem = globalThis.localStorage) { try { armazem.removeItem(CONVITE); } catch (e) { /* sem armazenamento: nada a apagar */ } }
export function limparEndereco(local = globalThis.location, historia = globalThis.history) {
  try { historia.replaceState(null, '', local.pathname); } catch (e) { /* sem histórico */ }
}

export function bancoSalvo(armazem = globalThis.localStorage) { try { const b = armazem.getItem(QUAL); return BANCOS[b] ? b : 'producao'; } catch (e) { return 'producao'; } }
export function lerSessao(armazem = globalThis.localStorage) {
  try {
    const s = JSON.parse(armazem.getItem(SESSAO) || 'null');
    if (!s || typeof s.access_token !== 'string' || typeof s.refresh_token !== 'string') return null;
    const banco = armazem.getItem(QUAL);
    return { banco: BANCOS[banco] ? banco : 'producao', sessao: { access_token: s.access_token, refresh_token: s.refresh_token, expira_em: Number(s.expira_em) || null } };
  } catch (e) { return null; }
}
export function guardarSessao(sessao, banco, armazem = globalThis.localStorage) {
  try { armazem.setItem(SESSAO, JSON.stringify(sessao)); armazem.setItem(QUAL, banco); } catch (e) { /* só nesta visita */ }
  return { banco: BANCOS[banco] ? banco : 'producao', sessao };
}
export function esquecerSessao(armazem = globalThis.localStorage) { try { armazem.removeItem(SESSAO); } catch (e) { /* sem armazenamento: nada a apagar */ } }

// O pedido do botão do bot espera a pessoa entrar: fica em localStorage com validade de 10 min (sobrevive a abrir o link de e-mail em outra aba, #2005).
const VINCULAR_TTL_MS = 10 * 60 * 1000;
const CARTUCHO_TTL_MS = 7 * 24 * 60 * 60 * 1000;
function extrairComValidade(bruto, regex, agora, ttlMs) {
  if (!bruto) return { valor: null, limpar: false };
  if (regex.test(bruto)) return { valor: bruto, limpar: false };   // legado sem envelope de validade
  const p = JSON.parse(bruto);
  if (!p || typeof p.v !== 'string' || !regex.test(p.v) || typeof p.ate !== 'number' || !Number.isFinite(p.ate) || p.ate <= 0 || agora > p.ate || p.ate > agora + ttlMs) return { valor: null, limpar: true };
  return { valor: p.v, limpar: false };
}
export function guardarVincular(codigo, armazem = globalThis.localStorage, agora = Date.now()) { try { armazem.setItem(VINCULAR, JSON.stringify({ v: codigo, ate: agora + VINCULAR_TTL_MS })); } catch (e) { /* sem armazenamento: a escolha vale só desta vez */ } }
export function lerVincular(armazem = globalThis.localStorage, agora = Date.now()) {
  try { const r = extrairComValidade(armazem.getItem(VINCULAR), /^(1|[0-9a-f]{24})$/, agora, VINCULAR_TTL_MS); if (r.limpar) armazem.removeItem(VINCULAR); return r.valor; } catch (e) { return null; }
}
export function esquecerVincular(armazem = globalThis.localStorage) { try { armazem.removeItem(VINCULAR); } catch (e) { /* sem armazenamento: nada a apagar */ } }

// O link de cartucho (7 dias, 5 usos) também espera a pessoa entrar em localStorage com validade (#2005).
export function guardarCartucho(segredo, armazem = globalThis.localStorage, agora = Date.now()) { try { armazem.setItem('flipkin.cartucho', JSON.stringify({ v: segredo, ate: agora + CARTUCHO_TTL_MS })); } catch (e) { /* sem armazenamento: a escolha vale só desta vez */ } }
export function lerCartucho(armazem = globalThis.localStorage, agora = Date.now()) {
  try { const r = extrairComValidade(armazem.getItem('flipkin.cartucho'), /^[0-9a-f]{64}$/, agora, CARTUCHO_TTL_MS); if (r.limpar) armazem.removeItem('flipkin.cartucho'); return r.valor; } catch (e) { return null; }
}
export function esquecerCartucho(armazem = globalThis.localStorage) { try { armazem.removeItem('flipkin.cartucho'); } catch (e) { /* sem armazenamento: nada a apagar */ } }

async function chamar(banco, funcao, corpo, sessao, buscar, chave = null) {
  let r;
  try {
    r = await buscar(`${baseDe(banco)}/${funcao}`, {
      method: 'POST', cache: 'no-store',
      headers: { 'content-type': 'application/json', ...(chave ? { 'x-flipkin-chave': chave } : sessao ? { authorization: 'Bearer ' + sessao.access_token } : {}) },
      body: JSON.stringify(corpo),
    });
  } catch (e) { throw erro('rede', 0); }
  const dados = await r.json().catch(() => null);
  if (!r.ok || !dados || (dados.erro && !dados.ok)) throw Object.assign(erro((dados && dados.erro) || 'rede', r.status), { dados });
  return dados;
}

export const conviteAbriu = (banco, codigo, buscar = globalThis.fetch) => chamar(banco, 'conta', { acao: 'convite_abriu', codigo }, null, buscar).then(() => true, () => false);
// Devolve o estado: 'ligado' (mesmo e-mail do convite), 'aguardando' (outro e-mail: o dono precisa confirmar no painel, #1254) ou 'nada' (convite vencido, usado ou cancelado).
export const conviteLigar = (acesso, codigo, buscar = globalThis.fetch, armazem = globalThis.localStorage) => comSessao(acesso, 'conta', { acao: 'convite_ligar', codigo }, buscar, armazem).then((d) => (d && (d.estado === 'ligado' || d.estado === 'aguardando') ? d.estado : 'nada'));
// Definir ou trocar a senha (#1254): só com sessão. O servidor confere de novo a regra e a senha vazada (sem bloquear se o serviço cair). Resolve { ok, verificacao }; erros em e.codigo.
// sairOutros (#1727): encerra as outras sessões da conta depois de trocar (marcado por padrão na recuperação; desmarcado em "Criar senha").
// atual (#1728): a senha atual, quando a troca pede. sairOutros (#1727) vem depois de buscar e armazem.
export const senhaDefinir = (acesso, senha, atual, buscar = globalThis.fetch, armazem = globalThis.localStorage, sairOutros = false) => comSessao(acesso, 'conta', { acao: 'senha_definir', senha, ...(atual ? { senha_atual: atual } : {}), sair_outros: sairOutros === true }, buscar, armazem);
// Esqueci minha senha (#1727): o link vai por e-mail; a resposta é sempre a mesma, exista ou não a conta.
export const pedirSenhaLink = (email, lingua, banco = 'teste', buscar = globalThis.fetch) => chamar(banco, 'conta', { acao: 'senha_pedir', email: String(email || '').trim(), lingua }, null, buscar).then(() => true);
// Entrada com senha (#1727). Erros em e.codigo: 'senha' (e-mail ou senha errados, sem dizer qual) ou 'limite' (muitas tentativas).
export async function entrarComSenha({ email, senha, banco }, buscar = globalThis.fetch, armazem = globalThis.localStorage) {
  const d = await chamar(banco || 'teste', 'conta', { acao: 'entrar_senha', email: String(email || '').trim(), senha }, null, buscar);
  return { acesso: guardarSessao(d.sessao, banco || 'teste', armazem), pessoa: d.pessoa };
}
// Criar conta com e-mail e senha (#1727). A resposta é sempre a mesma (não diz se o e-mail já tem conta); o link ou o aviso vai por e-mail.
// Erros em e.codigo: a regra da senha ('curta', 'longa', 'igual_email', 'comum', 'vazada') ou 'limite'.
export const cadastrarComSenha = ({ email, senha, maior, lingua, banco }, buscar = globalThis.fetch) => chamar(banco || 'teste', 'conta', { acao: 'cadastrar_senha', email: String(email || '').trim(), senha, maior: maior === true, lingua: lingua || 'pt' }, null, buscar).then(() => true);
// "Não fui eu" (#1727): encerra todas as sessões da conta e manda um link novo de senha ao e-mail dela.
export const naoFuiEu = ({ token, banco, lingua }, buscar = globalThis.fetch) => chamar(banco || 'teste', 'conta', { acao: 'senha_nao_fui', token, lingua: lingua || 'pt' }, null, buscar).then(() => true);
// Só descarte as pendências da conta anterior depois que o servidor aceitar o link.
function guardarEntrada(sessao, banco, armazem) {
  if (!sessao?.access_token || !sessao.refresh_token) throw erro('sessao', 401);
  if (lerSessao(armazem) || armazem.getItem('flipkin.chave')) {
    // Aqui a remoção precisa funcionar antes de entregar a sessão ao app.
    armazem.removeItem(CONVITE);
    armazem.removeItem(VINCULAR);
    armazem.removeItem('flipkin.cartucho');
  }
  return guardarSessao(sessao, banco, armazem);
}

// Ela toca no link: o app troca o token por uma sessão. Devolve { acesso, pessoa } (pessoa null = ainda falta o cadastro).
export async function verificarLink({ token, tipo, banco }, buscar = globalThis.fetch, armazem = globalThis.localStorage) {
  const d = await chamar(banco || 'teste', 'conta', { acao: 'verificar', token, tipo }, null, buscar);
  return { acesso: guardarEntrada(d.sessao, banco || 'teste', armazem), pessoa: d.pessoa };
}
// App aberto dentro do Telegram: se este chat já está ligado a uma conta, entra sem e-mail. Devolve null quando não há conta ligada.
export async function entrarPeloTelegram({ initData, banco }, buscar = globalThis.fetch, armazem = globalThis.localStorage) {
  try {
    const d = await chamar(banco || 'teste', 'conta', { acao: 'telegram', initData }, null, buscar);
    return { acesso: guardarSessao(d.sessao, banco || 'teste', armazem), pessoa: d.pessoa };
  } catch (e) {
    if (e && (e.codigo === 'sem_conta' || e.codigo === 'telegram')) return null;
    throw e;
  }
}
// A sessão dura pouco; renova com o refresh. Atualiza o acesso no lugar e guarda de novo.
const renovando = new Map(); // renovações em andamento por banco+refresh_token: chamadas juntas esperam a mesma (#1197)
export async function renovar(acesso, buscar = globalThis.fetch, armazem = globalThis.localStorage, ativo = () => true) {
  const { banco, sessao } = acesso;
  const refresh = sessao.refresh_token;
  const corresponde = (salva) => salva?.banco === banco && salva.sessao.refresh_token === refresh;
  const anterior = lerSessao(armazem);
  if (!ativo() || !refresh || (anterior && !corresponde(anterior))) throw new Error('Acesso encerrado');
  const chave = banco + '|' + refresh;
  let p = renovando.get(chave);
  if (!p) {
    p = chamar(acesso.banco, 'conta', { acao: 'renovar', refresh_token: acesso.sessao.refresh_token }, null, buscar);
    renovando.set(chave, p);
    const limpar = () => { if (renovando.get(chave) === p) renovando.delete(chave); };
    p.then(limpar, limpar);
  }
  const d = await p;
  // A saída ou a troca pode ter ocorrido em outra aba. Só o primeiro consumidor
  // da resposta compartilhada grava. Sessão apenas em memória continua assim.
  const salva = lerSessao(armazem);
  const jaGravada = salva?.banco === banco && salva.sessao.refresh_token === d.sessao.refresh_token &&
    salva.sessao.access_token === d.sessao.access_token;
  const mesmaSessao = acesso.sessao === sessao || acesso.sessao === d.sessao;
  const mesmoArmazem = anterior ? corresponde(salva) || jaGravada : !salva;
  if (!ativo() || acesso.banco !== banco || !mesmaSessao || !mesmoArmazem) throw new Error('Acesso encerrado');
  if (anterior && !jaGravada) guardarSessao(d.sessao, banco, armazem);
  acesso.sessao = d.sessao;
  return acesso;
}
const vencida = (s, agora) => !!s.expira_em && s.expira_em - 60 <= Math.floor(agora / 1000);
// Chama uma função com a sessão: renova antes se já venceu e uma vez se o servidor recusar.
async function comSessao(acesso, funcao, corpo, buscar, armazem, agora = Date.now()) {
  const renovarAtual = () => acesso.renovar ? acesso.renovar() : renovar(acesso, buscar, armazem);
  if (vencida(acesso.sessao, agora)) await renovarAtual();
  try { return await chamar(acesso.banco, funcao, corpo, acesso.sessao, buscar); } catch (e) {
    if (e.status !== 401 || e.codigo !== 'sessao') throw e;
    await renovarAtual();
    return chamar(acesso.banco, funcao, corpo, acesso.sessao, buscar);
  }
}
// Entrar com Google: leva a pessoa ao Google pelo Auth do Supabase, que a devolve ao app com a sessão no endereço.
export const urlGoogle = (banco = 'teste', voltar = '') => {
  const b = BANCOS[banco] ? banco : 'teste';
  const volta = (voltar || '').split(/[?#]/)[0] + '?b=' + b;
  return `${baseDe(b).replace(/\/functions\/v1$/, "")}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(volta)}`;
};
// Na volta do Google, só grava a sessão depois que o servidor libera a entrada.
// #1726: mesmo e-mail de uma conta que já existe → a função devolve a sessão dessa conta (juntou), que é a guardada. Google sem e-mail
// confirmado → { acesso: null, pessoa: null, bloqueio: 'google_sem_verificar' }: nada é guardado e não há cadastro.
export async function entrarComSessao({ sessao, banco, portao, maior }, buscar = globalThis.fetch, armazem = globalThis.localStorage) {
  const b = banco || 'teste';
  const pedido = portao === true ? { acao: 'eu', portao: true, ...(maior === true ? { maior: true } : {}) } : { acao: 'eu' };
  const d = await chamar(b, 'conta', pedido, sessao, buscar);
  if (d.bloqueio === 'google_sem_verificar' || d.bloqueio === 'google_sem_idade') return { acesso: null, pessoa: null, bloqueio: d.bloqueio };
  const s = d.juntou === true && d.sessao && typeof d.sessao.access_token === 'string' ? d.sessao : sessao;
  return { acesso: guardarEntrada(s, b, armazem), pessoa: d.pessoa, juntou: d.juntou === true };
}
// A sessão bloqueada nunca passa por comSessao (que renova e persiste o acesso).
export const googleMenor = ({ banco, access_token }, buscar = globalThis.fetch) =>
  chamar(banco || 'teste', 'conta', { acao: 'google_menor', portao: true, menor: true }, { access_token }, buscar)
    .then(d => d.ok === true);
// 3. Primeiro acesso: cria a pessoa do app com o nome e o idioma do cadastro.
// Versão da política de privacidade que o cadastro mostra (a data da política em flipkin.com.br/privacidade.html). Mudou o texto: muda aqui.
export const VERSAO_POLITICA = '2026-12-17';
// Versão dos termos de uso (#310). O texto mora em docs/termos/termos_{pt,en,es}.md e sai com o app em termos.html (node ferramentas/gerar_termos.mjs),
// com esta data. Mudou o texto: muda aqui e o resumo em app.aceite.mudou_*, e quem já tem conta aceita de novo sabendo o que mudou.
export const VERSAO_TERMOS = '2026-12-24';
// Portão (#1254): vai junto o código do convite guardado no aparelho; sem convite nem liberação o servidor responde o erro 'fila'.
// #2672: Intl também pode devolver um deslocamento (-03:00). Nesse caso vale o padrão do banco.
const fusoParaCadastro = z => typeof z === 'string' && z.length <= 64 && /^[A-Za-z0-9_+\-]+(?:\/[A-Za-z0-9_+\-]+)*$/.test(z) ? z : '';
export function fusoDoNavegador(intl = globalThis.Intl) {
  try {
    const z = intl?.DateTimeFormat?.().resolvedOptions?.().timeZone;
    return fusoParaCadastro(z);
  } catch { return ''; }
}
export const criarPessoa = (acesso, { nome, lingua, maior, fuso }, buscar = globalThis.fetch, armazem = globalThis.localStorage) => { const convite = lerConvite(armazem); const zona = fusoParaCadastro(fuso); return comSessao(acesso, 'conta', { acao: 'criar', nome, lingua, maior: maior === true, politica: VERSAO_POLITICA, termos: VERSAO_TERMOS, ...(zona ? { fuso: zona } : {}), ...(convite ? { convite } : {}) }, buscar, armazem); };
export const filaSair = (acesso, buscar = globalThis.fetch, armazem = globalThis.localStorage) => comSessao(acesso, 'conta', { acao: 'fila_sair' }, buscar, armazem);
// Quem confirmou "menor" no cadastro (#2152): a conta do Auth da própria sessão é apagada na hora; recusa (409) se já existe pessoa.
export const menorApagar = (acesso, buscar = globalThis.fetch, armazem = globalThis.localStorage) => comSessao(acesso, 'conta', { acao: 'menor_apagar', confirmar: true }, buscar, armazem).then((d) => d.ok === true);
// Fila do beta (#1609): quem caiu na fila não refaz o cadastro neste aparelho; ao reabrir o app volta direto à tela "Você está na fila".
// Fica só o que o próprio cadastro pediu (nome, apelido, língua, pet), preso à conta da sessão (sub) e às versões de política e termos aceitas.
// Some ao criar a conta, ao sair da fila e ao sair da conta; outra conta ou versão nova da política não reaproveita nada.
const FILA = 'flipkin.fila';
export function contaDaSessao(acesso) {
  try { const p = String(acesso.sessao.access_token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); const s = JSON.parse(atob(p)).sub; return typeof s === 'string' && s ? s : null; } catch (e) { return null; }
}
export function guardarFila(acesso, d, armazem = globalThis.localStorage) {
  const sub = contaDaSessao(acesso); if (!sub || !d) return;
  try { armazem.setItem(FILA, JSON.stringify({ sub, politica: VERSAO_POLITICA, termos: VERSAO_TERMOS, nome: String(d.nome || '').slice(0, 200), apelido: String(d.apelido || '').slice(0, 20), lingua: ['pt', 'en', 'es'].includes(d.lingua) ? d.lingua : 'pt', pet: d.pet === true })); } catch (e) { /* sem armazenamento: só nesta visita */ }
}
export function lerFila(acesso, armazem = globalThis.localStorage) {
  try {
    const f = JSON.parse(armazem.getItem(FILA) || 'null'), sub = contaDaSessao(acesso);
    if (!f || !sub || f.sub !== sub || f.politica !== VERSAO_POLITICA || f.termos !== VERSAO_TERMOS || typeof f.nome !== 'string' || !f.nome.trim()) return null;
    return { nome: f.nome, apelido: typeof f.apelido === 'string' ? f.apelido : '', lingua: ['pt', 'en', 'es'].includes(f.lingua) ? f.lingua : 'pt', pet: f.pet === true };
  } catch (e) { return null; }
}
export function esquecerFila(armazem = globalThis.localStorage) { try { armazem.removeItem(FILA); } catch (e) { /* sem armazenamento: nada a apagar */ } }

// Conta antiga (criada antes do aceite): o app lê qual versão da política a conta aceitou e, se faltar ou for mais velha, pede o aceite (#356).
// Quem é a conta (#525): { email, entrada: 'google' | 'email' | 'telegram' } ou null.
export const minhaConta = (acesso, buscar = globalThis.fetch, armazem = globalThis.localStorage) => comAcesso(acesso, { acao: 'eu' }, buscar, armazem).then((d) => (d && d.conta ? { email: d.conta.email || null, entrada: d.conta.entrada || null, google: d.conta.google === true, senha: d.conta.senha === true } : null));
// Pôr um e-mail real numa conta que entrou pelo Telegram (#626): pedir manda o link de confirmação; confirmar (com o token do link) troca o e-mail.
// Quem entra pela chave do app (sem login) prova a pessoa pelo cabeçalho x-flipkin-chave; quem entrou por conta, pela sessão.
const comAcesso = (acesso, corpo, buscar, armazem) => (acesso.chave ? chamar(acesso.banco, 'conta', corpo, null, buscar, acesso.chave) : comSessao(acesso, 'conta', corpo, buscar, armazem));
export const pedirEmail = (acesso, email, lingua, buscar = globalThis.fetch, armazem = globalThis.localStorage) => comAcesso(acesso, { acao: 'email_pedir', email, lingua }, buscar, armazem);
export const confirmarEmail = (acesso, token, buscar = globalThis.fetch, armazem = globalThis.localStorage) => comAcesso(acesso, { acao: 'email_confirmar', token }, buscar, armazem);
export const situacaoAceite = (acesso, buscar = globalThis.fetch, armazem = globalThis.localStorage) => comSessao(acesso, 'conta', { acao: 'aceite' }, buscar, armazem);
export const aceitarPolitica = (acesso, buscar = globalThis.fetch, armazem = globalThis.localStorage) => comSessao(acesso, 'conta', { acao: 'aceitar', politica: VERSAO_POLITICA, termos: VERSAO_TERMOS }, buscar, armazem);
// Apagar a conta e tudo o que é da pessoa (LGPD, #178). Sem volta: quem chama já confirmou na tela.
export const apagarConta = (acesso, buscar = globalThis.fetch, armazem = globalThis.localStorage, atual = '') => comSessao(acesso, 'conta', { acao: 'apagar', confirmar: true, ...(atual ? { senha_atual: atual } : {}) }, buscar, armazem).then((d) => d.ok === true);
// Falta aceitar a versão atual? (versão nula ou mais velha que a que o app mostra; AAAA-MM-DD compara como texto)
// Falta aceitar a versão atual da política ou dos termos? Recebe a situação do servidor ({ versao, termos_versao }); versão nula ou mais velha falta.
export const faltaAceite = (situacao) => {
  const s = situacao && typeof situacao === 'object' ? situacao : {};
  return !(typeof s.versao === 'string' && s.versao >= VERSAO_POLITICA && typeof s.termos_versao === 'string' && s.termos_versao >= VERSAO_TERMOS);
};
// A conta já tinha aceitado uma versão anterior dos termos? (quem nunca aceitou não precisa do resumo do que mudou)
export const termosMudaram = (situacao) => typeof situacao?.termos_versao === 'string' && situacao.termos_versao < VERSAO_TERMOS;

// Telegram. codigo() devolve o endereço que abre o bot já com o código (t.me/<bot>?start=<código>).
export async function codigoTelegram(acesso, buscar = globalThis.fetch, armazem = globalThis.localStorage) {
  const d = await comSessao(acesso, 'vinculo', { acao: 'codigo' }, buscar, armazem);
  if (!d.bot || !/^\w{3,64}$/.test(d.bot)) throw erro('sem_bot', 0);
  return { codigo: d.codigo, ...enderecosTelegram(d.bot, d.codigo) };
}
// Os dois endereços do bot (#1079): app = tg:// (abre o app direto); url = https://t.me (página, serve de plano B e de link real).
export const enderecosTelegram = (bot, codigo) => ({
  app: `tg://resolve?domain=${encodeURIComponent(bot)}&start=${encodeURIComponent(codigo)}`,
  url: `https://t.me/${encodeURIComponent(bot)}?start=${encodeURIComponent(codigo)}`,
});
// Tenta o app; se a página continua à vista depois de `espera` ms (sem app, computador), cai no t.me. Devolve quem cancela.
export function abrirTelegram({ app, url }, { doc = globalThis.document, win = globalThis.window, espera = 1500 } = {}) {
  let saiu = false, fim = 0;
  const sinal = () => { saiu = true; };
  const limpar = () => { clearTimeout(fim); doc.removeEventListener('visibilitychange', sinal); win.removeEventListener('blur', sinal); win.removeEventListener('pagehide', sinal); };
  doc.addEventListener('visibilitychange', sinal); win.addEventListener('blur', sinal); win.addEventListener('pagehide', sinal);
  fim = setTimeout(() => { limpar(); if (!saiu && !doc.hidden) win.location.assign(url); }, espera);
  win.location.href = app;
  return limpar;
}
export const telegramLigado = (acesso, buscar = globalThis.fetch, armazem = globalThis.localStorage) => comSessao(acesso, 'vinculo', { acao: 'ligado' }, buscar, armazem).then((d) => d.ligado === true);
export const desligarTelegram = (acesso, buscar = globalThis.fetch, armazem = globalThis.localStorage) => comSessao(acesso, 'vinculo', { acao: 'desligar' }, buscar, armazem);
