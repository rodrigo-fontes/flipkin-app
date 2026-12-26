// FlipKin · peças de interface comuns: folha de baixo, aviso, dica retrô com seta e sons.
import { desmarcarAlerta } from './confirmacao.mjs?v=0662cf7';
export const $ = (s, r = document) => r.querySelector(s);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// Cada camada libera apenas os elementos que ela mesma bloqueou.
export function isolarFundo(ativos) {
  const fundo = [...$('#app').children].filter(el => !el.inert && el.id !== 'aviso' && !el.matches(ativos));
  for (const el of fundo) el.inert = true;
  return () => { for (const el of fundo) el.inert = false; };
}

export function circularTab(e, raiz, seletor = 'button, input, a[href], select, textarea, [tabindex], [contenteditable="true"]') {
  if (e.key !== 'Tab' || e.defaultPrevented) return;
  const itens = [...raiz.querySelectorAll(seletor)].filter(el =>
    el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[inert]') && el.getClientRects().length && getComputedStyle(el).visibility === 'visible');
  const i = itens.indexOf(document.activeElement);
  if (i < 0 || (e.shiftKey ? i === 0 : i === itens.length - 1)) {
    e.preventDefault();
    (itens.at(e.shiftKey ? -1 : 0) || raiz).focus();
  }
}

// Folha que sobe de baixo (registro, ficha do livro, nova citação, confirmações).
let soltarFolhaPais, soltarFundo, origemFolha;
export function abrirFolha(html, { pais } = {}) {
  const f = $('#folha');
  if (!folhaAberta()) {
    origemFolha = document.activeElement;
    soltarFundo = isolarFundo('#folha, #veu, .tut-veu, .tut-holofote, .tut-x, .tut-dica');
    f.addEventListener('keydown', tabFolha);
  }
  f.inert = false;
  soltarFolhaPais?.(false);
  desmarcarAlerta(f);
  f.innerHTML = pais ? html : '<div class="pega"></div>' + html;
  const titulo = f.querySelector('h2');
  if (titulo && !titulo.id) {
    titulo.id = 'folhaTitulo';
    f.setAttribute('aria-labelledby', titulo.id);
  } else if (f.getAttribute('aria-labelledby') === 'folhaTitulo') f.removeAttribute('aria-labelledby');
  f.classList.add('on');
  $('#veu').classList.add('on');
  document.body.classList.add('folha-aberta');
  if (pais) prepararFolhaPais(f, pais);
  else f.focus();
  document.dispatchEvent(new Event('flipkin:folha'));
}
function tabFolha(e) { circularTab(e, e.currentTarget); }
export function fecharFolha() {
  const f = $('#folha');
  f.inert = true;
  f.removeEventListener('keydown', tabFolha);
  desmarcarAlerta($('#folha'));
  $('#folha').classList.remove('on');
  $('#veu').classList.remove('on');
  document.body.classList.remove('folha-aberta');
  soltarFundo?.();
  if (soltarFolhaPais) soltarFolhaPais(true);
  else if (origemFolha?.isConnected) origemFolha.focus({ preventScroll: true });
  soltarFundo = origemFolha = null;
}
function prepararFolhaPais(f, origem) {
  const titulo = $('#mapaPaisTitulo', f);
  const alca = $('.mapa-folha-alca', f);
  const fechar = $('.mapa-folha-fechar', f);
  const passeio = (el) => !!(el.classList && typeof el.classList.contains === 'function' && (el.classList.contains('tut-veu') || el.classList.contains('tut-holofote') || el.classList.contains('tut-x') || el.classList.contains('tut-dica') || el.classList.contains('dica-retro')));
  const inertes = [...f.parentElement.children].filter(el => el !== f && el.id !== 'veu' && !el.inert && !passeio(el));
  for (const el of inertes) el.inert = true;
  f.classList.add('folha-pais');
  f.setAttribute('aria-labelledby', titulo.id);
  titulo.focus({ preventScroll: true });
  const controle = new AbortController(), { signal } = controle;
  f.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const botoes = [...f.querySelectorAll('button:not([disabled])')];
    const primeiro = botoes[0], ultimo = botoes.at(-1);
    if (e.shiftKey ? [titulo, primeiro].includes(e.target) : e.target === ultimo) {
      e.preventDefault();
      (e.shiftKey ? ultimo : primeiro).focus();
    }
  }, { signal });
  let gesto;
  alca.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    gesto = { id: e.pointerId, x: e.clientX, y: e.clientY };
    alca.setPointerCapture(e.pointerId);
  }, { signal });
  alca.addEventListener('pointerup', e => {
    if (gesto?.id !== e.pointerId) return;
    const dx = Math.abs(e.clientX - gesto.x), dy = e.clientY - gesto.y;
    gesto = null;
    if (dy >= 45 && dy > dx) fechar.click();
  }, { signal });
  alca.addEventListener('lostpointercapture', () => { gesto = null; }, { signal });
  soltarFolhaPais = voltar => {
    controle.abort();
    for (const el of inertes) el.inert = false;
    f.classList.remove('folha-pais');
    f.removeAttribute('aria-labelledby');
    soltarFolhaPais = undefined;
    if (voltar) {
      f.replaceChildren();
      const alvo = origem.isConnected ? origem : [...document.querySelectorAll('[data-acao="mapa_pais"]')].find(el => el.dataset.arg === origem.dataset.arg);
      alvo?.focus({ preventScroll: true });
    }
  };
}
export const folhaAberta = () => $('#folha').classList.contains('on');

// Aviso curto, no mesmo estilo retrô das dicas.
// #1211: tempo de leitura. Aviso comum fica >= 4 s (mais se o texto for longo); com DESFAZER, >= 7 s.
export const AVISO_MIN_MS = 4000, AVISO_ACAO_MS = 8000;
export function tempoAviso(msg, comAcao) { const lido = 2000 + String(msg || '').length * 55; return comAcao ? AVISO_ACAO_MS : Math.max(AVISO_MIN_MS, Math.min(lido, 9000)); }
function limparAviso() { clearTimeout(aviso.h); clearInterval(aviso.i); aviso.cancela?.(); aviso.cancela = null; }
export const ESTADOS_AVISO = { ok: '✓', neutro: 'i', erro: '!' };
// #1236: o aviso tem estado ('ok' verde ✓, 'neutro' noite/lilás i, 'erro' vinho !), sempre com ícone (aria-hidden) além da cor.
function montarAviso(el, msg, estado) {
  const e = ESTADOS_AVISO[estado] ? estado : 'neutro';
  el.dataset.estado = e;
  const ico = document.createElement('span'); ico.className = 'aviso-ico'; ico.setAttribute('aria-hidden', 'true'); ico.textContent = ESTADOS_AVISO[e];
  const tx = document.createElement('span'); tx.className = 'aviso-txt'; tx.textContent = msg;
  el.replaceChildren(ico, tx);
}
export function aviso(msg, estado = 'neutro') { const el = $('#aviso'); limparAviso(); montarAviso(el, msg, estado); el.classList.add('on'); aviso.h = setTimeout(() => el.classList.remove('on'), tempoAviso(msg, false)); }

// Aviso com um botão (ex.: DESFAZER): 8 s fixos, com barra (na cor do estado) que se esgota na base (#1230).
// Pausa enquanto toca/segura o aviso ou o foco está no botão e retoma com o tempo restante.
// Com "Reduzir movimento": sem animação, o botão mostra "DESFAZER (n)" (o número fica fora do rótulo lido: aria-label estável).
export function avisoComAcao(msg, rotulo, fazer, estado = 'neutro') {
  const el = $('#aviso'); limparAviso(); montarAviso(el, msg, estado);
  const total = tempoAviso(msg, true), calmo = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'aviso-acao'; b.setAttribute('aria-label', rotulo);
  const tx = document.createElement('span'); tx.setAttribute('aria-hidden', 'true'); tx.textContent = rotulo; b.append(tx);
  const barra = document.createElement('span'); barra.className = 'aviso-barra'; barra.setAttribute('aria-hidden', 'true');
  barra.style.animationDuration = total + 'ms'; if (calmo) barra.hidden = true;
  let resta = total, segura = false, foco = false;
  const fechar = () => { limparAviso(); el.classList.remove('on'); el.replaceChildren(); };
  const mostrar = () => { if (calmo) tx.textContent = rotulo + ' (' + Math.max(0, Math.ceil(resta / 1000)) + ')'; };
  let ate = Date.now() + resta;
  const tic = () => { resta = Math.max(0, ate - Date.now()); mostrar(); if (resta <= 0) fechar(); };
  const comecar = () => { ate = Date.now() + resta; barra.style.animationPlayState = 'running'; clearTimeout(aviso.h); aviso.h = setTimeout(fechar, resta); if (calmo) { clearInterval(aviso.i); aviso.i = setInterval(tic, 250); } };
  const parar = () => { resta = Math.max(0, ate - Date.now()); barra.style.animationPlayState = 'paused'; clearTimeout(aviso.h); clearInterval(aviso.i); };
  const ver = () => { if (segura || foco) { if (!aviso.pausado) { aviso.pausado = true; parar(); } } else if (aviso.pausado) { aviso.pausado = false; comecar(); } };
  aviso.pausado = false;
  const ctl = new AbortController(); aviso.cancela = () => ctl.abort();
  const on = (e, f) => el.addEventListener(e, f, { signal: ctl.signal });
  on('pointerdown', () => { segura = true; ver(); });
  for (const e of ['pointerup', 'pointercancel', 'pointerleave']) on(e, () => { segura = false; ver(); });
  on('focusin', () => { foco = true; ver(); }); on('focusout', () => { foco = false; ver(); });
  b.addEventListener('click', () => { fechar(); fazer(); }, { signal: ctl.signal });
  el.append(b, barra); el.classList.add('on'); mostrar(); comecar();
}

// DICA RETRÔ: o padrão de toda ajuda do app (decidido em 05/12). Caixa amarela com borda escura, sombra coral e letras de
// pixel, perto do que explica, com uma seta de pixel piscando para o alvo. O alvo pode estar dentro do console (iframe).
export function tirarDica() { document.querySelectorAll('.dica-retro').forEach((d) => d.remove()); }
export function dica(alvo, html, lado = 'cima') {
  tirarDica(); if (!alvo) return null;
  const app = $('#app').getBoundingClientRect(), r = alvo.getBoundingClientRect();
  let ox = 0, oy = 0;
  if (alvo.ownerDocument !== document) { const f = [...document.querySelectorAll('iframe')].find((x) => x.contentDocument === alvo.ownerDocument); if (f) { const fr = f.getBoundingClientRect(); ox = fr.left; oy = fr.top; } }
  const cx = r.left + ox + r.width / 2 - app.left, topo = r.top + oy - app.top, base = r.bottom + oy - app.top;
  const el = document.createElement('div'); el.className = `dica-retro ${lado}`; el.setAttribute('role', 'note');
  el.innerHTML = `<div class="caixa">${html}</div><i class="seta" aria-hidden="true"></i>`; $('#app').append(el);
  const largura = Math.min(el.offsetWidth, Math.max(160, app.width - 20));
  el.style.boxSizing = 'border-box'; el.style.width = largura + 'px';   // largura fixada antes de posicionar: perto da borda o texto não se espreme nem a caixa cresce para fora
  const w = el.offsetWidth, h = el.offsetHeight, seta = el.querySelector('.seta');
  if (lado === 'direita' || lado === 'esquerda') {          // ao lado do alvo (na web, a barra lateral e o console)
    const cy = r.top + oy + r.height / 2 - app.top, y = Math.max(10, Math.min(app.height - h - 10, cy - h / 2));
    const aDireita = r.right + ox - app.left + 18, aEsquerda = r.left + ox - app.left - w - 18;
    let esq = lado === 'direita' ? aDireita : aEsquerda;
    if (lado === 'direita' && esq + w > app.width - 10 && aEsquerda >= 10) esq = aEsquerda;       // não cabe à direita: vai para a esquerda do alvo
    if (lado === 'esquerda' && esq < 10 && aDireita + w <= app.width - 10) esq = aDireita;
    el.style.left = Math.max(10, Math.min(app.width - w - 10, esq)) + 'px'; el.style.top = y + 'px';
    seta.style.top = Math.max(8, Math.min(h - 26, cy - y - 9)) + 'px';
    return el;
  }
  const x = Math.max(10, Math.min(app.width - w - 10, cx - w / 2));
  el.style.left = x + 'px'; el.style.top = (lado === 'cima' ? topo - h - 16 : base + 16) + 'px';
  seta.style.left = Math.max(12, Math.min(w - 30, cx - x - 9)) + 'px';
  return el;
}

// Sons sintetizados, no estilo do som do cartucho do console: mola da pilha, tampa e o switch da barra.
let audio = null;
let sonsOn = true;   // interruptor Sons de Ajustes (#802); o app.js liga ao abrir e ao mudar
export const definirSons = (ligados) => { sonsOn = !!ligados; };
export function som(tipo) {
  if (!sonsOn) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime;
    const ruido = (dur, freq, vol, ini = 0) => {
      const n = Math.floor(audio.sampleRate * dur), b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0);
      for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / n, 4);
      const src = audio.createBufferSource(), f = audio.createBiquadFilter(), v = audio.createGain();
      src.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 2.5; v.gain.value = vol;
      src.connect(f); f.connect(v); v.connect(audio.destination); src.start(t + ini);
    };
    const tom = (freq, dur, vol, ini = 0) => {
      const o = audio.createOscillator(), v = audio.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(freq, t + ini);
      o.frequency.exponentialRampToValueAtTime(freq * 0.5, t + ini + dur); v.gain.setValueAtTime(vol, t + ini); v.gain.exponentialRampToValueAtTime(0.0001, t + ini + dur);
      o.connect(v); v.connect(audio.destination); o.start(t + ini); o.stop(t + ini + dur + 0.02);
    };
    if (tipo === 'clac') { ruido(0.035, 3200, 0.9); ruido(0.05, 1400, 0.5, 0.045); tom(180, 0.08, 0.25, 0.04); }
    if (tipo === 'solta') { ruido(0.04, 2600, 0.8); tom(240, 0.06, 0.18, 0.02); }
    if (tipo === 'tampa') { ruido(0.03, 900, 0.9); tom(110, 0.12, 0.35); ruido(0.02, 4000, 0.4, 0.06); }
    if (tipo === 'lixeira') { ruido(0.16, 2200, 0.5); ruido(0.1, 900, 0.5, 0.05); tom(130, 0.14, 0.4, 0.1); ruido(0.03, 3600, 0.3, 0.2); }   // papel amassado e a tampa
    if (tipo === 'estatica') { ruido(0.4, 5200, 0.3); ruido(0.25, 900, 0.15, 0.1); }
    if (tipo === 'chave') { ruido(0.025, 2200, 0.6); tom(320, 0.05, 0.15); }
    // Capinha em 3D (#778): estalo do fecho, rangido da dobradiça e a batida da tampa; fechando, a batida e o clique do fecho.
    const rangido = (dur, ini) => {
      const o = audio.createOscillator(), g = audio.createGain(), f = audio.createBiquadFilter(), l = audio.createOscillator(), lg = audio.createGain(), t0 = t + ini;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(95, t0); o.frequency.linearRampToValueAtTime(150, t0 + dur * 0.6); o.frequency.linearRampToValueAtTime(110, t0 + dur);
      f.type = 'lowpass'; f.frequency.value = 520; f.Q.value = 4; l.frequency.value = 17; lg.gain.value = 0.05; l.connect(lg); lg.connect(g.gain);
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.09, t0 + 0.08); g.gain.linearRampToValueAtTime(0.06, t0 + dur * 0.8); g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
      o.connect(f); f.connect(g); g.connect(audio.destination); o.start(t0); l.start(t0); o.stop(t0 + dur + 0.05); l.stop(t0 + dur + 0.05);
    };
    const batida = (ini, forte) => { tom(170, 0.16, forte ? 0.55 : 0.35, ini); ruido(0.07, 900, forte ? 0.5 : 0.3, ini); };
    if (tipo === 'capa_abre') { ruido(0.05, 3200, 0.9); tom(420, 0.07, 0.25, 0.012); rangido(1.0, 0.12); batida(1.18, false); }
    if (tipo === 'capa_fecha') { rangido(0.7, 0.05); batida(0.78, true); ruido(0.05, 3200, 0.9, 0.86); tom(420, 0.07, 0.25, 0.872); }
  } catch (e) { /* sem som */ }
}
