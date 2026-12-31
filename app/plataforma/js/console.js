// FlipKin · a aba Console. O console é o app de hoje, sem mudar o aparelho, numa página própria (console/index.html,
// no git deste repositório desde a #254; nasceu do roteiro-de-leitura-bot) carregada dentro do app.
// Sem pilhas, ele abre de costas, com as 4 pilhas AA na mesa; tocar nelas põe uma de cada vez, a tampa fecha devagar e ele
// desvira (virarConsole, a animação dele), desligado. O switch OFF/ON dele liga (acorda) e desliga (hiberna) o pet.
import * as D from './dados.js?v=d91acc8';
import { animacaoPilhas } from './animacao_pilhas.mjs?v=d91acc8';
import { t, catalogosCarregados } from './textos.js?v=d91acc8';
import { compartilhadorTextos } from './console_textos.mjs?v=d91acc8';
import { $, esc, espera, dica, tirarDica, isolarFundo, circularTab } from './ui.js?v=d91acc8';
import { iniciarTutorial, emTutorial, jaViu, fecharTutorial } from './tutorial.js?v=d91acc8';
import { jaVista, marcarVista } from './primeira_visita.mjs?v=d91acc8';
import { bootOcupado, passosDoConsole } from '../console/guia_visita.mjs?v=d91acc8';

const CSS_PILHAS = `
.game .costas .tampa{transition:transform .9s cubic-bezier(.45,.05,.25,1),opacity .6s}
.game.abrindo .costas .tampa{transform:translateY(116%) rotate(4deg);opacity:0}
.compart{position:absolute;left:20%;right:16%;top:63%;bottom:4%;background:#3a3742;border-radius:3px;box-shadow:inset 0 3px 6px rgba(0,0,0,.6);display:grid;grid-template-columns:repeat(4,1fr);gap:5px;padding:7px}
.compart .vaga{position:relative;border-radius:4px;background:rgba(255,255,255,.05)}
.compart .vaga::before,.compart .vaga::after{content:'';position:absolute;left:30%;right:30%;height:4px;background:repeating-linear-gradient(90deg,#c9c9cf 0 1px,transparent 1px 3px)}
.compart .vaga::before{top:-4px}.compart .vaga::after{bottom:-4px}
.mesa{position:absolute;left:0;right:0;bottom:3%;display:flex;gap:14px;justify-content:center;align-items:flex-end;z-index:6}
.mesa .aa{cursor:pointer}
.pular-pilhas{position:fixed;z-index:100;top:max(8px,env(safe-area-inset-top,0px));right:max(8px,env(safe-area-inset-right,0px));min-width:44px;min-height:44px;padding:0 12px;border:2px solid #1d1b3a;border-radius:8px;background:#ffd23f;color:#1d1b3a;font:inherit}
.pular-pilhas:focus-visible{outline:3px solid #fff;outline-offset:2px}
.game.pilhas-sem-transicao .costas .tampa{transition:none}
.aa{position:relative;flex:none;border-radius:5px 5px 4px 4px;background:linear-gradient(90deg,#111015 0%,#3d3b45 22%,#5a5866 30%,#2b2a32 55%,#18171c 100%);box-shadow:2px 4px 0 rgba(0,0,0,.35)}
.aa::before{content:'';position:absolute;left:32%;right:32%;top:-5px;height:6px;border-radius:2px 2px 0 0;background:linear-gradient(90deg,#8d8c94,#e9e8ee 40%,#a8a7af)}
.aa .rot{position:absolute;left:0;right:0;top:14%;bottom:20%;background:linear-gradient(90deg,#b9361e 0%,#e85a3c 25%,#ff8a6b 32%,#e85a3c 50%,#a8301a 100%);overflow:hidden;display:flex;flex-direction:column;align-items:center;gap:4px;padding-top:5px}
.aa .rot b{font:400 10px Silkscreen,monospace;color:#fff;line-height:1}
.aa .rot i{width:100%;height:5px;background:linear-gradient(90deg,#c9a01f,#ffd23f 30%,#c9a01f)}
.aa .rot span{font:400 7px Silkscreen,monospace;color:#fff;white-space:nowrap;writing-mode:vertical-rl;transform:rotate(180deg);letter-spacing:.1em;opacity:.9}
.aa .base{position:absolute;left:0;right:0;bottom:0;height:7px;border-radius:0 0 4px 4px;background:linear-gradient(90deg,#77767e,#d8d7de 35%,#8f8e96)}
.compart .aa{position:absolute;inset:0;width:100%!important;height:100%!important;box-shadow:none}
.compart .aa.invertida{transform:rotate(180deg)}`;
const pilhaHTML = () => `<div class="aa" role="button" tabindex="0" aria-label="${esc(t('app.pilhas.pilha'))}"><span class="rot"><b>AA</b><i></i><span>FLIPKIN 1.5V</span></span><span class="base"></span></div>`;

import { esperaTela } from './espera_tela.mjs?v=d91acc8';
import { situacaoConsole, definirSituacao, aoCarregar } from './console_carga.mjs?v=d91acc8';
let f = null, cena = null, ctx = null;   // ctx: { E, salvar, mudou, voltar }
let esperaTimer = null;
let ouvinteVisibilidade = null;
export function iniciarConsole(contexto) {
  ctx = contexto;
  porSwitch(ctx.E.console.pilhas && ctx.E.console.ligado);   // o console nasce na posição certa do switch (sem pilhas, desligado)
  const passoConsole = () => { if (!f || (typeof document !== 'undefined' && document.hidden)) return; pintarEspera(); alinharSwitch(); enviarLingua(); enviarEspecie(); };
  const iniciarTimer = () => { if (!esperaTimer && !(typeof document !== 'undefined' && document.hidden)) esperaTimer = setInterval(passoConsole, 600); };
  const pararTimer = () => { clearInterval(esperaTimer); esperaTimer = null; };
  iniciarTimer();
  if (typeof document !== 'undefined') {
    if (ouvinteVisibilidade) document.removeEventListener('visibilitychange', ouvinteVisibilidade);
    ouvinteVisibilidade = () => {
      if (document.hidden) pararTimer();
      else { passoConsole(); iniciarTimer(); }
    };
    document.addEventListener('visibilitychange', ouvinteVisibilidade);
  }
  // #849: a página do console (console.js 207 KB + console.css 71 KB + i18n) só é baixada quando a aba vai ser vista, não na abertura do app.
}
let consoleRecarregando = () => {};
let linguaEnviada = '', enviarLingua = () => {};
function criarConsole() {
  if (f || !ctx) return;
  f = document.createElement('iframe'); f.className = 'console carregando'; f.title = t('app.abas.console'); f.src = new URL('../console/index.html?v=d91acc8', import.meta.url);
  // #1138: pronto só depois do load e com a página do console rodando; falha (ou demora demais) mostra mensagem.
  const marcar = (sit) => { if (situacaoConsole() === sit) return; definirSituacao(sit); document.body.classList.toggle('console-pronto', sit === 'pronto'); document.body.classList.toggle('console-falhou', sit === 'falhou'); pintarEspera(); if (ctx) ctx.mudou(sit === 'falhou' ? 'falhou' : 'carga'); };
  definirSituacao('carregando'); document.body.classList.remove('console-pronto', 'console-falhou');
  let limite = setTimeout(() => marcar('falhou'), 20000);
  f.addEventListener('load', () => { clearTimeout(limite); f.classList.remove('carregando'); marcar(aoCarregar(f.contentWindow)); });
  f.addEventListener('error', () => { clearTimeout(limite); marcar('falhou'); });
  consoleRecarregando = () => { clearTimeout(limite); marcar('carregando'); limite = setTimeout(() => marcar('falhou'), 20000); };
  // O console fala a língua da pessoa: manda ao carregar e sempre que ela mudar (postMessage, sem ?lang= na URL).
  enviarLingua = () => { const l = ctx && ctx.E && ctx.E.pessoa && ctx.E.pessoa.lingua; if (!l || !f.contentWindow) return; if (l === linguaEnviada && !enviarLingua.forcar) return; enviarLingua.forcar = false; linguaEnviada = l; try { f.contentWindow.postMessage({ tipo: 'flipkin-lingua', lingua: l, catalogos: catalogosCarregados() }, location.origin); } catch (e) { /* ainda carregando */ } };
  f.addEventListener('load', () => { enviarLingua.forcar = true; enviarLingua(); enviarAdmin(); enviarLayout(); enviarGuardado(); enviarEspecie.forcar = true; enviarEspecie(); switchEnviado = null; alinharSwitch(); });
  f.addEventListener('load', () => {
    if (rotuloAtual) pintarCartucho(rotuloAtual);
    enviarBootPendente();
    agendarGuiaConsole();
  });
  f.classList.add('fora'); $('#tela').after(f); pintarEspera();   // escondido sem display:none, para o console desenhar com o tamanho certo
}
// Depois de trocar de estado de uma vez (conectar ao banco), o console recomeça na posição certa do switch.
export function alinharConsole() {
  if (!f || !ctx) return;
  porSwitch(ctx.E.console.pilhas && ctx.E.console.ligado);
  consoleRecarregando();
  try { f.contentWindow.location.reload(); } catch (e) { /* ainda carregando */ }
}
const carregado = () => (f.contentWindow && f.contentWindow.virarConsole ? Promise.resolve() : new Promise((r) => f.addEventListener('load', r, { once: true })));
// #1240: o bloco "Ajustes" do console só aparece para o administrador. Sem sinal confirmado, o console o mantém escondido.
let ehAdmin = false;
function enviarAdmin() { try { if (f && f.contentWindow) f.contentWindow.postMessage({ tipo: 'flipkin-admin', admin: ehAdmin === true }, location.origin); } catch (e) { /* ainda carregando: o load reenvia */ } }
// #1330: guardado no estojo, o console fica em silêncio total.
let guardado = false;
function enviarGuardado() { try { if (f && f.contentWindow) f.contentWindow.postMessage({ tipo: 'flipkin-guardado', guardado }, location.origin); } catch (e) { /* ainda carregando: o load reenvia */ } }
// #2501 BIT-09: o LCD desenha a espécie do cartucho encaixado. O pacote do estado não traz a espécie.
let especieEnviada = '', faseEnviada = -1, sementeEnviada;
// Um ciclo do motor. A refeição é visual, sem gravar barras ou alterar o pet do roteiro.
const refeicoes = new WeakMap();
export function quadroPolvo(estado) {
  const inicio = refeicoes.get(estado);
  if (inicio == null || !D.petLigado(estado)) return null;
  const q = Math.floor((performance.now() - inicio) / 500);
  return q < 10 ? q : null;
}
export function alimentarPolvo(estado) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  refeicoes.set(estado, performance.now());
  enviarEspecie(true);
}
function enviarEspecie(comer = false) {
  if (!ctx || !ctx.E || !f || !f.contentWindow) return;
  const atual = D.noConsole(ctx.E);
  const r = atual?.cartucho?.no_console ? atual : null;
  const especie = r === null ? 'polvo' : r?.cartucho?.especie || 'mariposa';
  const nFase = r && r.estado_app && r.estado_app.pet ? (r.estado_app.pet.nFase || 0) : 0;
  const semente = r?.cartucho?.semente;
  if (!comer && semente === sementeEnviada && especie === especieEnviada && nFase === faseEnviada && !enviarEspecie.forcar) return;
  enviarEspecie.forcar = false; especieEnviada = especie; faseEnviada = nFase; sementeEnviada = semente;
  try { f.contentWindow.postMessage({ tipo: 'flipkin-especie', especie, nFase, semente, comer: comer && !r && D.petLigado(ctx.E) }, location.origin); } catch (e) { /* ainda carregando: o load reenvia */ }
}
export function usarGuardado(v) { guardado = v === true; enviarGuardado(); }
// #1244: o app avisa o console quando o layout é largo (>= 1100 px), para o painel ganhar fundo chapado.
const largoMq = typeof matchMedia === 'function' ? matchMedia('(min-width:1100px)') : null;
function enviarLayout() { try { if (f && f.contentWindow) f.contentWindow.postMessage({ tipo: 'flipkin-layout', largo: !!(largoMq && largoMq.matches) }, location.origin); } catch (e) { /* ainda carregando: o load reenvia */ } }
if (largoMq && largoMq.addEventListener) largoMq.addEventListener('change', enviarLayout);
export function usarAdmin(v) { const n = v === true; if (n !== ehAdmin) { ehAdmin = n; } enviarAdmin(); }
export function esconderConsole() { if (f) { f.classList.add('fora'); pintarEspera(); } cancelarGuiaConsole(); }
// #1149: enquanto o console não está pronto, o "carregando" padrão do app (o dos Ajustes) ocupa o lugar exato do iframe (sem salto de layout);
// se falhar, mensagem + "Tentar de novo", que recarrega só o iframe.
let espera_ = null, inicioEspera = 0, esperaLonga = false, timerLonga = null;
function pintarEspera() {
  const sit = situacaoConsole(), ver = !!f && !f.classList.contains('fora') && sit !== 'pronto' && !document.body.classList.contains('console-recolhido');
  if (!ver) { clearTimeout(timerLonga); inicioEspera = 0; esperaLonga = false; if (espera_) { espera_.remove(); espera_ = null; } if (f) f.removeAttribute('aria-busy'); return; }
  if (!espera_) { espera_ = document.createElement('div'); espera_.className = 'console-espera'; espera_.addEventListener('click', (e) => { if (e.target.closest('[data-acao="console_de_novo"]')) tentarDeNovo(); }); document.body.append(espera_); }
  // #1248: espera curta mostra só "Carregando o console…"; passou de 5 s, "demorando" aparece sozinho (roxo); falha em vermelho.
  if (sit === 'carregando') { if (!inicioEspera) inicioEspera = Date.now(); if (!esperaLonga) { clearTimeout(timerLonga); timerLonga = setTimeout(() => { esperaLonga = true; pintarEspera(); }, Math.max(0, 5000 - (Date.now() - inicioEspera))); } }
  else { clearTimeout(timerLonga); inicioEspera = 0; esperaLonga = false; }
  const chave = sit === 'falhou' ? 'falhou' : esperaLonga ? 'demorando' : 'carregando';
  if (espera_.dataset.sit !== chave) {
    espera_.dataset.sit = chave;
    espera_.innerHTML = esperaTela({ lingua: (ctx && ctx.E && ctx.E.pessoa && ctx.E.pessoa.lingua) || 'pt', texto: t('app.console.' + chave), busy: chave !== 'falhou', extra: chave === 'falhou' ? `<button type="button" class="btn sm" data-acao="console_de_novo">${esc(t('app.console.recarregar'))}</button>` : '' });
  }
  f.setAttribute('aria-busy', 'true');
  const r = f.getBoundingClientRect(), s = espera_.style;
  s.left = r.left + 'px'; s.top = r.top + 'px'; s.width = r.width + 'px'; s.height = r.height + 'px';
}
function tentarDeNovo() { if (!f) return; inicioEspera = 0; esperaLonga = false; f.classList.add('carregando'); consoleRecarregando(); f.src = f.src; pintarEspera(); }
window.addEventListener('resize', () => pintarEspera());

// #1250: a tela de boot do console espera a gravação do switch: o console pede, o app grava e responde se deu certo.
// #2217: a mudança feita pela pessoa vem nessa mensagem (`ligada`); o app não lê mais traca.ligada, então uma aba antiga
// não desfaz o que o servidor diz. `desfazer` = a gravação falhou e a pessoa fechou: a chave volta, sem resposta.
if (typeof window !== 'undefined') window.addEventListener('message', (e) => {
  if (!f || !ctx || e.source !== f.contentWindow || e.origin !== location.origin || !e.data || e.data.tipo !== 'flipkin-guia-console') return;
  abrirGuiaConsole(true);
});
// #2787/#2795: o iframe pede os catálogos ao app em vez de baixar de novo o mesmo /textos/<língua>.json.
// Se o pedido chegar antes da carga, o app guarda e responde assim que o catálogo da língua chega.
const pedirTextosConsole = compartilhadorTextos();
if (typeof window !== 'undefined') window.addEventListener('message', (e) => {
  if (!f || e.source !== f.contentWindow || e.origin !== location.origin || !e.data || e.data.tipo !== 'flipkin-pedir-textos') return;
  if (!pedirTextosConsole(e.source, e.data.lingua)) {
    try { e.source.postMessage({ tipo: 'flipkin-textos-espera' }, location.origin); } catch (err) { /* iframe recarregado */ }
  }
});
if (typeof window !== 'undefined') window.addEventListener('message', async (e) => {
  if (!f || !ctx || e.source !== f.contentWindow || e.origin !== location.origin || !e.data || e.data.tipo !== 'flipkin-gravar') return;
  const conferir = ctx.conferirGravacao(), desfazer = e.data.desfazer === true;
  if (typeof e.data.ligada === 'boolean') pessoaMudouSwitch(e.data.ligada, desfazer);
  if (desfazer) return;
  const ok = await conferir();
  try { f.contentWindow.postMessage({ tipo: 'flipkin-gravado', ok }, location.origin); } catch (err) { /* iframe recarregado */ }
});
// Mesmo caminho da chave física, inclusive gravação, boot e reversão em caso de erro.
export function acionarChave(ligar) {
  if (!f || !ctx.E.console.pilhas) return;
  const acionar = () => {
    if (f.classList.contains('fora') || !ctx.E.console.pilhas || ctx.E.console.ligado === ligar) return;
    // A sincronização inicial envia flipkin-switch no load. Enfileire a ação depois dela.
    f.contentWindow.postMessage({ tipo: 'flipkin-acionar-chave', ligar }, location.origin);
  };
  if (f.classList.contains('carregando')) f.addEventListener('load', acionar, { once:true });
  else acionar();
}
function pessoaMudouSwitch(ligado, desfazer) {
  if (!ctx.E.console.pilhas || ligado === ctx.E.console.ligado) return;
  D.ligar(ctx.E, ligado); switchEnviado = ligado; porSwitch(ligado); ctx.salvar(); tirarDica();
  ctx.mudou(desfazer ? 'carga' : ligado ? 'ligou' : 'hibernou');
}
// O servidor vence em toda leitura: quando o estado do app muda (sincronia, bot, outro aparelho), o console vivo é avisado.
let switchEnviado = null;
function alinharSwitch() {
  if (document.hidden || !ctx || !f || !f.contentWindow) return;   // aba escondida: não mexe (#846)
  const v = !!(ctx.E.console.pilhas && ctx.E.console.ligado);
  if (v === switchEnviado) return;
  switchEnviado = v; porSwitch(v);
  try { f.contentWindow.postMessage({ tipo: 'flipkin-switch', ligada: v }, location.origin); } catch (e) { /* ainda carregando: ao carregar ele lê o armazenamento */ }
}
// #1325: o iframe guarda o switch numa variável viva (tracaLigada) lida só ao carregar; gravar no armazenamento não basta.
// Chamada ao pôr as pilhas: o console vivo também fica OFF (a posição do switch, a luz e a tela apagada).
export function desligarVivo(w) {
  porSwitch(false);
  try { if (!w) return; w.tracaLigada = false; if (typeof w.aplicarLiga === 'function') w.aplicarLiga(false); } catch (e) { /* ainda carregando: ao carregar ele lê o armazenamento */ }
}
const porSwitch = (v) => { try { localStorage.setItem('traca.ligada', JSON.stringify(v)); } catch (e) { /* sem armazenamento: a escolha vale só desta vez */ } };
// #1696: acorda o console (switch ON): a posição, o valor vivo do iframe e o gravado.
export function acordarConsole(fr) {
  try { localStorage.setItem('traca.ligada', 'true'); } catch (e) { /* sem armazenamento: a escolha vale só desta vez */ }
  try { const w = fr && fr.contentWindow; if (w) { w.tracaLigada = true; if (typeof w.aplicarLiga === 'function') w.aplicarLiga(true); } } catch (e) { /* ao carregar ele lê o armazenamento */ }
}

// comDica: mostra a dica "Sem pilhas" (na web, o console fica sempre à vista, e a dica só aparece na primeira vez).
export async function mostrarConsole(comDica = true) {
  criarConsole();
  if (!f) return;
  const voltou = f.classList.contains('fora');
  f.classList.remove('fora');
  // O console de hoje tem páginas (o aparelho e as antigas Card, Mapa e Painel, escondidas aqui): volta ao aparelho sem sobrescrever traca.aba (#2451).
  const aoAparelho = () => { try { const tr = f.contentDocument && f.contentDocument.getElementById('trilho'); if (tr && tr.scrollLeft) tr.scrollLeft = 0; } catch (e) { /* ainda carregando */ } };
  if (voltou) { aoAparelho(); setTimeout(aoAparelho, 350); }   // de novo depois do redimensionar do app de hoje
  enviarBootPendente();
  agendarGuiaConsole();
  if (ctx.E.console.pilhas) {
    // #1326: com pilhas e o pet desligado, o LIGUE AQUI aponta o switch também quando o console é reaberto (o aviso das pilhas não volta).
    // O balão do passeio também é uma dica (tutorial.js usa dica()): com ele aberto, nada é tirado nem recriado (#2309, qa).
    const emGuia = () => !!document.querySelector('.tut-dica');
    if (emGuia()) return;
    if (ctx.E.console.ligado) tirarDica();
    else if (!document.querySelector('.dica-retro.sem-toque')) {
      await carregado();
      if (emGuia() || !ctx.E.console.pilhas || ctx.E.console.ligado || f.classList.contains('fora')) return;
      avisoLigue(f.contentDocument);
    }
    return;
  }
  await carregado(); if (ctx.E.console.pilhas || f.classList.contains('fora')) return;
  costasSemAnimar(); await espera(60);
  const { mesa } = montar(false);
  if (comDica) dica(mesa, `<b>${esc(t('app.pilhas.sem_pilhas'))}</b>${esc(t('app.pilhas.dica_pet'))}<button class="agora-nao" data-acao="agora_nao">${esc(t('app.geral.agora_nao'))}</button>`, 'cima');
}
function costasSemAnimar() {
  const d = f.contentDocument, jogo = d.querySelector('.game'); if (!jogo || jogo.classList.contains('verso')) return;
  jogo.style.transition = 'none'; jogo.classList.add('verso', 'plano'); d.getElementById('stage').classList.add('de-costas');
  d.getElementById('costas').setAttribute('aria-hidden', 'false'); void jogo.offsetWidth; jogo.style.transition = '';
}
// #1515: o compartimento só tem tamanho com o console de costas; medido de frente (display:none), as pilhas ficavam com 0 px e sumiam.
function medirPilhas(d, comp) {
  const v = comp.children[0].getBoundingClientRect();
  if (!v.width || !v.height) return false;
  d.querySelectorAll('.aa').forEach((b) => { b.style.width = v.width + 'px'; b.style.height = v.height + 'px'; });
  return true;
}
function montar(dentro) {
  const d = f.contentDocument, jogo = d.querySelector('.game');
  if (!d.getElementById('cssPilhas')) { const st = d.createElement('style'); st.id = 'cssPilhas'; st.textContent = CSS_PILHAS; d.head.append(st); }
  const miolo = d.querySelector('#costas .miolo');
  let comp = miolo.querySelector('.compart');
  if (!comp) { comp = d.createElement('div'); comp.className = 'compart'; comp.innerHTML = '<span class="vaga"></span>'.repeat(4); miolo.insertBefore(comp, miolo.querySelector('.tampa')); }
  let mesa = d.querySelector('.mesa'); if (!mesa) { mesa = d.createElement('div'); mesa.className = 'mesa'; d.getElementById('stage').append(mesa); }
  if (!dentro && !mesa.children.length && !comp.querySelector('.aa')) mesa.innerHTML = pilhaHTML().repeat(4);
  if (dentro && !comp.querySelector('.aa')) [...comp.children].forEach((v, i) => { v.innerHTML = pilhaHTML(); v.firstChild.classList.toggle('invertida', i % 2 === 1); });
  medirPilhas(d, comp);
  mesa.querySelectorAll('.aa').forEach((b) => { b.onclick = porPilhas; b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') porPilhas(); }; });
  cena = { w: f.contentWindow, d, jogo, comp, mesa };
  return cena;
}
const voo = (b, de, para, inverso) => b.animate(inverso
  ? [{ transform: `translate(${de.x}px,${de.y}px) rotate(${de.r}deg)` }, { transform: `translate(${de.x}px,${de.y - 18}px) rotate(${de.r}deg)`, offset: 0.2 }, { transform: 'translate(0,-18px) rotate(0deg)', offset: 0.8 }, { transform: 'translate(0,0) rotate(0deg)' }]
  : [{ transform: 'translate(0,0) rotate(0deg)' }, { transform: 'translate(0,-18px) rotate(0deg)', offset: 0.2 }, { transform: `translate(${para.x}px,${para.y - 18}px) rotate(${para.r}deg)`, offset: 0.8 }, { transform: `translate(${para.x}px,${para.y}px) rotate(${para.r}deg)` }],
  { duration: 1100, easing: 'cubic-bezier(.45,.05,.3,1)', fill: inverso ? 'none' : 'forwards' });

function encaixarPilha(pilha, vaga, i) {
  pilha.getAnimations().forEach(animacao => animacao.cancel());
  pilha.onclick = pilha.onkeydown = null;
  pilha.classList.toggle('invertida', i % 2 === 1);
  vaga.append(pilha);
}
function fecharTampaImediata(jogo) {
  jogo.classList.add('pilhas-sem-transicao');
  jogo.classList.remove('abrindo');
  void jogo.offsetWidth;
  jogo.classList.remove('pilhas-sem-transicao');
}
function prepararAnimacaoPilhas(d) {
  return animacaoPilhas(d, t('app.pilhas.pular'), matchMedia('(prefers-reduced-motion: reduce)').matches);
}
// Uma pilha de cada vez; Pular conclui a operação sem esperar os voos e a tampa.
async function porPilhas() {
  if (!cena || cena.ocupado) return;
  const atual = cena; atual.ocupado = true; tirarDica();
  const { jogo, comp, mesa, w, d } = atual;
  const pilhas = [...mesa.children], vagas = [...comp.children], animacao = prepararAnimacaoPilhas(d);
  let instaladas = false;
  const salvarPilhas = () => {
    if (instaladas) return;
    D.porPilhas(ctx.E); desligarVivo(w); ctx.salvar(); instaladas = true;
  };
  try {
    animacao.iniciar();
    jogo.classList.add('abrindo'); w.somPilha?.('solta'); await animacao.esperar(1100);
    for (const [i, b] of pilhas.entries()) {
      const a = b.getBoundingClientRect(), v = vagas[i].getBoundingClientRect();
      await animacao.voo(voo(b, null, { x: v.left - a.left, y: v.top - a.top, r: i % 2 ? 180 : 0 }, false));
      encaixarPilha(b, vagas[i], i); w.somPilha?.('porPilha'); await animacao.esperar(420);
    }
    await animacao.esperar(500); jogo.classList.remove('abrindo');
    await animacao.esperar(950); w.somPilha?.('tampa'); await animacao.esperar(600);
    salvarPilhas();
    if (jogo.classList.contains('hibrido')) {
      const costas = d.getElementById('costas');
      ctx.sincronizarCartuchoDoConsole();
      costas.classList.add('pondo', 'cartucho-inicial');
      try { await animacao.esperar(700); }
      finally { costas.classList.remove('pondo', 'cartucho-inicial'); }
    }
    w.virarConsole(); await animacao.esperar(1200);
  } catch (erro) {
    if (!animacao.pulou(erro)) throw erro;
    if (mesa.children.length) w.somPilha?.('porPilha');
    pilhas.forEach((pilha, i) => encaixarPilha(pilha, vagas[i], i));
    fecharTampaImediata(jogo); salvarPilhas(); w.virarConsole(false);
  } finally {
    animacao.encerrar(); jogo.classList.remove('abrindo'); atual.ocupado = false;
  }
  cena = null;
  ctx.mudou('pilhas');
  avisoLigue(d);
  setTimeout(() => { if (d.querySelector && document.querySelector('.dica-retro.sem-toque')) avisoLigue(d); }, 150);   // #1515: reposiciona com o console já assentado
}
// #1515: o aviso "LIGUE AQUI" é só leitura: não intercepta o toque, e o switch continua tocável por baixo dele.
function avisoLigue(d) {
  if (d.getElementById('game')?.classList?.contains('hibrido')) return;
  const el = dica(d.getElementById('sLiga'), `<b>${esc(t('app.pilhas.ligue_aqui'))}</b>${esc(t('app.pilhas.ligue_texto'))}`, 'baixo');
  if (el) { el.classList.add('sem-toque'); esconderNaAjuda(d, el); foraDoSwitch(d, el); }
}
// #1515: rede de segurança: se por qualquer motivo (console ainda assentando, tela pequena) o aviso cair sobre o switch, desce até logo abaixo dele.
function foraDoSwitch(d, el) {
  const s = d.getElementById('sLiga'), fr = f && f.getBoundingClientRect(); if (!s || !fr) return;
  const sw = s.getBoundingClientRect(), a = el.getBoundingClientRect();
  const base = sw.bottom + fr.top;
  if (sw.width && a.left < sw.right + fr.left && a.right > sw.left + fr.left && a.top < base && a.bottom > sw.top + fr.top) el.style.top = (el.offsetTop + base + 16 - a.top) + 'px';
}
// #1515: o aviso mora na página, por cima do iframe: com o guia "Como usar o console" aberto ele esconderia o texto, então some e volta ao fechar.
function esconderNaAjuda(d, el) {
  const abrir = d.getElementById('ajudaConsoleAbrir'), guia = d.getElementById('ajudaConsole');
  if (!abrir || !guia || abrir.dataset.aviso) return;
  abrir.dataset.aviso = '1';
  abrir.addEventListener('click', () => document.querySelectorAll('.dica-retro.sem-toque').forEach((x) => x.classList.add('oculto')), true);
  guia.addEventListener('close', () => document.querySelectorAll('.dica-retro.sem-toque').forEach((x) => x.classList.remove('oculto')));
}
let tirandoPilhas = false;
// Tirar as pilhas (depois da confirmação): o pet some; os dados ficam.
export async function tirarPilhas() {
  if (tirandoPilhas || (cena && cena.ocupado)) return;
  tirandoPilhas = true;
  try {
    criarConsole();
    f.contentWindow?.prepararSomPeca?.();
    f.classList.remove('fora'); await carregado();
    if (cena && cena.ocupado) return;
    const atual = montar(true); atual.ocupado = true;
    const { comp, mesa, jogo, w, d } = atual;
    const vagas = [...comp.children], animacao = prepararAnimacaoPilhas(d);
    const devolver = (b) => { b.classList.remove('invertida'); mesa.append(b); };
    try {
      animacao.iniciar();
      if (!jogo.classList.contains('verso')) { w.virarConsole(); await animacao.esperar(1200); }
      medirPilhas(d, comp);   // #1515: agora de costas, com tamanho
      await animacao.esperar(400); jogo.classList.add('abrindo'); w.somPilha?.('solta'); await animacao.esperar(1100);
      for (const [i, vaga] of vagas.entries()) {
        const b = vaga.querySelector('.aa'); if (!b) continue;
        const a = b.getBoundingClientRect(); devolver(b);
        const c = b.getBoundingClientRect(); w.somPilha?.('tirarPilha');
        await animacao.voo(voo(b, { x: a.left - c.left, y: a.top - c.top, r: i % 2 ? 180 : 0 }, null, true));
        await animacao.esperar(420);
      }
      await animacao.esperar(500); jogo.classList.remove('abrindo'); await animacao.esperar(950); w.somPilha?.('tampa');
    } catch (erro) {
      if (!animacao.pulou(erro)) throw erro;
      if (vagas.some(v => v.querySelector('.aa'))) w.somPilha?.('tirarPilha');
      for (const vaga of vagas) { const b = vaga.querySelector('.aa'); if (b) devolver(b); }
      fecharTampaImediata(jogo); w.virarConsole(true); medirPilhas(d, comp);
    } finally {
      animacao.encerrar(); jogo.classList.remove('abrindo'); atual.ocupado = false;
    }
    D.tirarPilhas(ctx.E); try { localStorage.removeItem('traca.ligada'); } catch (e) { /* sem armazenamento: nada a apagar */ } ctx.salvar();
    desligarVivo(w);   // #1515: o console vivo também fica OFF (sem isso ele seguia "ligado" por dentro e o som se perdia ao recolocar)
    montar(false); ctx.mudou('tirou');
    dica(mesa, `<b>${esc(t('app.pilhas.sem_pilhas'))}</b>${esc(t('app.pilhas.dica_guardado'))}`, 'cima');
  } finally {
    tirandoPilhas = false;
  }
}
// O cartucho de trás do console (o que se vê quando ele vira de costas) é o roteiro instalado (ou o polvo padrão sem roteiro, #1720).
let rotuloAtual = '', visivelAtual = true, ariaAtual = '', cascoAtual = null, trocando = false;
const chaveDe = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); };
function pintarCartucho(svg, opts = { visivel: visivelAtual, rotuloAria: ariaAtual, casco: cascoAtual }) {
  let d = null, r = null, costas = null, btn = null;
  try {
    d = f && f.contentDocument;
    r = d && d.querySelector('#cartucho .rotulo');
    costas = d && d.getElementById('costas');
    btn = d && d.getElementById('cartucho');
  } catch (e) { /* ainda carregando */ }
  if (!r) return false;
  const visivel = opts.visivel !== false;
  if (costas) costas.classList.toggle('sem-cartucho', !visivel);
  if (btn) {
    if (!visivel) btn.setAttribute('aria-hidden', 'true');
    else btn.removeAttribute('aria-hidden');
    if (opts.rotuloAria) {
      btn.setAttribute('data-rotulo-app', opts.rotuloAria);
      btn.setAttribute('aria-label', opts.rotuloAria);
    } else btn.removeAttribute('data-rotulo-app');
    // #1829: o casco do cartucho de trás é o mesmo da estante; sem casco (Polvo padrão), volta ao cinza do CSS.
    if (opts.casco) { btn.style.setProperty('--casco1', opts.casco[0]); btn.style.setProperty('--casco2', opts.casco[1]); }
    else { btn.style.removeProperty('--casco1'); btn.style.removeProperty('--casco2'); }
  }
  if (visivel && svg) {
    const k = chaveDe(svg); if (r.dataset.k !== k) { r.innerHTML = svg; r.dataset.k = k; }
  }
  return true;
}
// Sem animar: ao desenhar, ao conectar, ao recarregar. Não mexe enquanto a troca está sendo animada.
export function sincronizarCartucho(svg, opts = {}) {
  rotuloAtual = svg || ''; visivelAtual = opts.visivel !== false; ariaAtual = opts.rotuloAria || ''; cascoAtual = opts.casco || null;
  if (!trocando) pintarCartucho(rotuloAtual, { visivel: visivelAtual, rotuloAria: ariaAtual, casco: cascoAtual });
}
// Instalar: o console faz a troca que já tem. Vira de costas, o cartucho sai do encaixe, o novo vem para a mão e encaixa (clic-clac), e ele desvira.
// Sem pilhas ou com o console fora de vista (celular, outra aba), só troca o rótulo: quem abrir o console já o encontra instalado.
export async function trocarCartucho(svg, opts = {}) {
  rotuloAtual = svg || ''; visivelAtual = opts.visivel !== false; ariaAtual = opts.rotuloAria || ''; cascoAtual = opts.casco || null;
  if (!f || !ctx) return;
  if (!ctx.E.console.pilhas || f.classList.contains('fora') || trocando) { if (!trocando) pintarCartucho(rotuloAtual, { visivel: visivelAtual, rotuloAria: ariaAtual, casco: cascoAtual }); return; }
  f.contentWindow?.prepararSomPeca?.();
  trocando = true;   // antes de qualquer await: o desenhar() logo depois não pode trocar o rótulo antes da hora
  try {
    await carregado();
    const w = f.contentWindow, d = f.contentDocument, jogo = d.querySelector('.game'), costas = d.getElementById('costas');
    if (!jogo.classList.contains('verso')) { w.virarConsole(); await espera(1100); }
    if (!costas.classList.contains('solto')) { w.tocarCartucho(); await espera(900); }   // sai do encaixe e vem para a mão
    pintarCartucho(rotuloAtual, { visivel: visivelAtual, rotuloAria: ariaAtual, casco: cascoAtual }); await espera(500);   // o novo na mão
    w.tocarCartucho(); await espera(1950);                                                 // encaixa e o console desvira sozinho
  } catch (e) { /* sem animação: o rótulo novo entra do mesmo jeito */ } finally { trocando = false; pintarCartucho(rotuloAtual, { visivel: visivelAtual, rotuloAria: ariaAtual, casco: cascoAtual }); }
}
// #1209: o pet do console vem do estado do banco (o cartucho encaixado decide espécie e fase). Depois que o `encaixar` foi gravado,
// o app avisa o iframe para reler só o estado (sem recarregar a página). O console responde 'flipkin-estado-relido' quando terminou.
// #1347: a sequência OFF → ON precisa começar com o iframe pronto e visível.
let bootPendente = null, quadroBootPendente = false;
function consoleVisivel() {
  return f?.contentWindow && situacaoConsole() === 'pronto' && !document.hidden && !f.classList.contains('fora');
}
function enviarBootPendente() {
  if (!bootPendente || quadroBootPendente || !ctx?.E.console.pilhas || !consoleVisivel()) return;
  quadroBootPendente = true;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    quadroBootPendente = false;
    if (!bootPendente || !ctx?.E.console.pilhas || !consoleVisivel()) return;
    f.contentWindow.postMessage({ tipo: 'flipkin-reler-estado', motivo: bootPendente }, location.origin);
    bootPendente = null;
  }));
}
document.addEventListener('visibilitychange', enviarBootPendente);

// Começo e desistência da troca. Uma troca fora de vista começa quando o console reaparece.
export function trocaNoConsole(ativa) {
  bootPendente = null;
  if (!f?.contentWindow || !ctx?.E.console.pilhas || (ativa && !consoleVisivel())) return;
  const w = f.contentWindow;
  // A animação também chama o iframe diretamente. A troca precisa calar o console antes do primeiro giro.
  const metodo = ativa ? 'entrarTroca' : 'cancelarTroca';
  if (typeof w[metodo] === 'function') w[metodo]();
  else w.postMessage({ tipo: 'flipkin-troca', ativa }, location.origin);
}
export function relerEstadoDoConsole(motivo) {
  if (motivo) {
    bootPendente = motivo;
    enviarBootPendente();
  }
  if ((!motivo || !consoleVisivel()) && f?.contentWindow && situacaoConsole() === 'pronto') {
    f.contentWindow.postMessage({ tipo: 'flipkin-reler-estado' }, location.origin);
  }
}
// #2590: o guia passo a passo do console usa o tutorial do app. Abre na primeira visita e de novo pela AJUDA.
const GUIA_CONSOLE = 'tela:console';
let guiaTimer = null, guiaDesde = 0, liberarGuiaConsole = null, guiaConsoleAberto = false;
function cancelarGuiaConsole() {
  clearTimeout(guiaTimer); guiaTimer = null;
  if (!guiaConsoleAberto) return;
  if (emTutorial()) fecharTutorial(false);
  liberarGuiaConsole?.();   // fecharTutorial(false) não chama aoFim: sem isto o fundo fica inert
}
function consoleLivreParaGuia() {
  if (!f || !ctx || f.classList.contains('fora') || situacaoConsole() !== 'pronto' || document.hidden) return false;
  if (document.body.classList.contains('console-recolhido') || document.querySelector('#cad, #asDestaque, #folha.on')) return false;
  try { return !bootOcupado(f.contentDocument); } catch (e) { return false; }
}
function agendarGuiaConsole() {
  if (jaVista(GUIA_CONSOLE) || guiaTimer) return;
  guiaDesde = Date.now();
  guiaTimer = setTimeout(() => { guiaTimer = null; abrirGuiaConsole(false); }, 450);
}
async function abrirGuiaConsole(rever) {
  if (!rever && jaVista(GUIA_CONSOLE)) return;
  if (!consoleLivreParaGuia()) {
    if (f && !f.classList.contains('fora') && situacaoConsole() !== 'falhou') { guiaTimer = setTimeout(() => { guiaTimer = null; abrirGuiaConsole(rever); }, 250); }
    return;
  }
  // A abertura pode começar um instante depois do load: espera um pouco antes de acender o aparelho.
  if (!rever && Date.now() - guiaDesde < 1200) { guiaTimer = setTimeout(() => { guiaTimer = null; abrirGuiaConsole(false); }, 200); return; }
  if (!jaViu() || emTutorial() || document.querySelector('.tut-dica')) {
    if (f && !f.classList.contains('fora')) guiaTimer = setTimeout(() => { guiaTimer = null; abrirGuiaConsole(rever); }, 400);
    return;
  }
  const lado = matchMedia('(min-width:1100px)').matches ? 'esquerda' : 'baixo';
  const passos = passosDoConsole(f.contentDocument, t, lado);
  if (!passos.length) return;
  tirarDica();
  liberarGuiaConsole?.();
  const origem = document.activeElement;
  const liberar = isolarFundo('.tut-veu, .tut-holofote, .tut-x, .tut-dica');
  const tab = (e) => circularTab(e, $('#app'), '.tut-x, .tut-dica button');
  document.addEventListener('keydown', tab, true);
  liberarGuiaConsole = () => {
    liberarGuiaConsole = null; guiaConsoleAberto = false;
    document.removeEventListener('keydown', tab, true);
    liberar();
    if (origem?.isConnected) origem.focus({ preventScroll: true });
  };
  guiaConsoleAberto = true;
  if (!rever) marcarVista(GUIA_CONSOLE);
  iniciarTutorial(passos, () => liberarGuiaConsole?.(), {
    marcar: false,
    rotuloFim: t('app.ajuda.entendi'),
    extra: { rotulo: t('app.console.guia.ver_texto'), fn: () => { liberarGuiaConsole?.(); try { f.contentDocument.getElementById('ajudaConsoleAbrir')?.click(); } catch (e) { /* iframe saiu */ } } },
  });
  if (!emTutorial()) liberarGuiaConsole?.();
}

// O pet pequeno na tira de LCD do Painel usa o mesmo motor da tela de pontos.
export { quadro, LARGURA } from '../../pets/motor.mjs?v=d91acc8';
