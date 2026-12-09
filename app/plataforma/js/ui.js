// FlipKin · peças de interface comuns: folha de baixo, aviso, dica retrô com seta e sons.
export const $ = (s, r = document) => r.querySelector(s);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// Folha que sobe de baixo (registro, ficha do livro, nova citação, confirmações).
export function abrirFolha(html) { const f = $('#folha'); f.innerHTML = '<div class="pega"></div>' + html; f.classList.add('on'); $('#veu').classList.add('on'); document.body.classList.add('folha-aberta'); f.focus(); }
export function fecharFolha() { $('#folha').classList.remove('on'); $('#veu').classList.remove('on'); document.body.classList.remove('folha-aberta'); }
export const folhaAberta = () => $('#folha').classList.contains('on');

// Aviso curto, no mesmo estilo retrô das dicas.
// #1211: tempo de leitura. Aviso comum fica >= 4 s (mais se o texto for longo); com DESFAZER, >= 7 s.
export const AVISO_MIN_MS = 4000, AVISO_ACAO_MS = 7000;
export function tempoAviso(msg, comAcao) { const lido = 2000 + String(msg || '').length * 55; return Math.max(comAcao ? AVISO_ACAO_MS : AVISO_MIN_MS, Math.min(lido, 9000)); }
export function aviso(msg) { const el = $('#aviso'); el.textContent = msg; el.classList.add('on'); clearTimeout(aviso.h); aviso.h = setTimeout(() => el.classList.remove('on'), tempoAviso(msg, false)); }

// Aviso com um botão (ex.: DESFAZER): fica mais tempo na tela e chama `fazer` uma vez.
export function avisoComAcao(msg, rotulo, fazer) {
  const el = $('#aviso'); el.textContent = msg + ' ';
  const b = document.createElement('button'); b.type = 'button'; b.className = 'aviso-acao'; b.textContent = rotulo;
  b.addEventListener('click', () => { el.classList.remove('on'); clearTimeout(aviso.h); fazer(); });
  el.append(b); el.classList.add('on'); clearTimeout(aviso.h); aviso.h = setTimeout(() => el.classList.remove('on'), tempoAviso(msg, true));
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
