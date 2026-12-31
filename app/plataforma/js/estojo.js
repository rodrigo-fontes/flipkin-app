// FlipKin · o estojo do console (decidido em 05/12): o próprio botão "Guardar no estojo" cresce e vira o estojo, abre a
// tampa, o console diminui e entra, a tampa fecha e o estojo desliza até o menu. Tirar é o mesmo caminho ao contrário:
// o estojo sai do menu, abre, o console cresce, a tampa fecha e o estojo encolhe de volta no botão; a tela liga com estática. Quem pede menos movimento no aparelho vê só a troca, sem animação.
import { $, espera, som } from './ui.js?v=f118a1a';

const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const noApp = (el) => { const a = $('#app').getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }; };
function criarEstojo() {
  const el = document.createElement('div'); el.className = 'estojo-anim aberto'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="tampa"><i class="alca"></i></div><div class="corpo"><i class="ziper"></i><i class="trava"></i><b>FLIPKIN</b></div>';
  $('#app').append(el); return el;
}
const voar = (el, de, para, ms) => el.animate([
  { transform: `translate(${de.x}px,${de.y}px) scale(${de.sx ?? de.s},${de.sy ?? de.s})` }, { transform: `translate(${para.x}px,${para.y}px) scale(${para.sx ?? para.s},${para.sy ?? para.s})` }],
  { duration: ms, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).finished;

// Guardar: `console` é o iframe; `depois()` troca o estado (o estojo aparece no menu); `destino()` acha o estojo do menu.
export async function guardar(console, depois, destino) {
  if (calmo() || !console) { depois(); return; }
  const r = noApp(console);
  if (!(r.w > 0 && r.h > 0)) { depois(); return; }
  const W = Math.min(220, r.w * 0.62), H = W * 0.6;
  const botao = $('#guardarConsole'), bb = botao && botao.offsetParent ? noApp(botao) : null;
  const caixa = criarEstojo(); caixa.classList.remove('aberto'); caixa.style.width = W + 'px'; caixa.style.height = H + 'px';
  const base = { x: r.x + (r.w - W) / 2, y: r.y + r.h - H - 24, s: 1 };
  const deBotao = bb && bb.w > 0 && bb.h > 0 ? { x: bb.x, y: bb.y, sx: bb.w / W, sy: bb.h / H } : { x: base.x, y: base.y + 40, s: 0.2 };
  let d = null;
  try {
    // 1. o botão cresce e vira o estojo
    if (botao) botao.style.visibility = 'hidden';
    caixa.style.transform = `translate(${deBotao.x}px,${deBotao.y}px) scale(${deBotao.sx ?? deBotao.s},${deBotao.sy ?? deBotao.s})`;
    await voar(caixa, deBotao, base, 420); som('solta');
    // 2. a tampa abre e o console diminui até entrar
    caixa.classList.add('aberto'); await espera(260);
    const s = (W * 0.7) / r.w, alvoY = base.y + H * 0.15 - (r.h * (1 - s)) / 2 - r.y;
    await console.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(0,${alvoY}px) scale(${s})`, opacity: 1, offset: 0.8 }, { transform: `translate(0,${alvoY + H * 0.3}px) scale(${s})`, opacity: 0 }],
      { duration: 800, easing: 'cubic-bezier(.45,0,.4,1)', fill: 'forwards' }).finished;
    // 3. a tampa fecha com a trava
    caixa.classList.remove('aberto'); som('tampa'); await espera(260); som('clac'); await espera(260);
    depois(); console.getAnimations?.().forEach((a) => a.cancel());
    if (botao) botao.style.visibility = '';
    // 4. o estojo desliza até o menu
    d = destino();
    if (d) {
      const q = noApp(d), s2 = q.h > 0 ? Math.min(q.h / H, 0.5) : 0.2;
      d.style.visibility = 'hidden';
      await voar(caixa, base, { x: q.x + q.w / 2 - W / 2, y: q.y + q.h / 2 - H / 2, s: s2 }, 620);
      d.style.visibility = ''; d.classList.add('chegou'); setTimeout(() => d.classList.remove('chegou'), 700);
    }
  } finally {
    console.getAnimations?.().forEach((a) => a.cancel());
    if (botao) botao.style.visibility = '';
    if (d) d.style.visibility = '';
    caixa.remove();
  }
}

// Tirar: `origem` é o estojo do menu; `depois()` troca o estado (o console volta); `console()` acha o iframe já à vista.
export async function tirar(origem, depois, console) {
  if (calmo() || !origem) { depois(); return; }
  const o = noApp(origem); depois();
  const c = console(); if (!c) return;
  const r = noApp(c);
  if (!(r.w > 0 && r.h > 0)) return;
  const botao = $('#guardarConsole'), bb = botao && botao.offsetParent ? noApp(botao) : null;
  const W = Math.min(220, r.w * 0.62), H = W * 0.6;
  const caixa = criarEstojo(); caixa.classList.remove('aberto'); caixa.style.width = W + 'px'; caixa.style.height = H + 'px';
  const base = { x: r.x + (r.w - W) / 2, y: r.y + r.h - H - 24, s: 1 };
  let ruido = null;
  try {
    c.style.opacity = '0';
    if (botao) botao.style.visibility = 'hidden';
    // 1. o estojo desliza do menu até o lugar do console
    await voar(caixa, { x: o.x + o.w / 2 - W / 2, y: o.y + o.h / 2 - H / 2, s: o.h > 0 ? Math.min(o.h / H, 0.5) : 0.2 }, base, 620);
    som('clac'); await espera(200); caixa.classList.add('aberto'); som('solta'); await espera(260);
    // 2. o console cresce de dentro do estojo
    const s = (W * 0.7) / r.w, deY = base.y + H * 0.15 - (r.h * (1 - s)) / 2 - r.y;
    c.style.opacity = '';
    await c.animate([{ transform: `translate(0,${deY + H * 0.3}px) scale(${s})`, opacity: 0 }, { transform: `translate(0,${deY}px) scale(${s})`, opacity: 1, offset: 0.2 }, { transform: 'none', opacity: 1 }],
      { duration: 800, easing: 'cubic-bezier(.45,0,.4,1)' }).finished;
    // A tela liga com estática, como os portáteis antigos.
    ruido = document.createElement('div'); ruido.className = 'estatica'; Object.assign(ruido.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
    $('#app').append(ruido); som('estatica'); setTimeout(() => ruido.remove(), 420);
    // 3. a tampa fecha e o estojo encolhe de volta no botão
    caixa.classList.remove('aberto'); som('tampa'); await espera(260);
    const paraBotao = bb && bb.w > 0 && bb.h > 0 ? { x: bb.x, y: bb.y, sx: bb.w / W, sy: bb.h / H } : { x: base.x, y: base.y + 40, s: 0.2 };
    await voar(caixa, base, paraBotao, 420);
  } finally {
    c.getAnimations?.().forEach((a) => a.cancel());
    c.style.opacity = '';
    if (botao) botao.style.visibility = '';
    if (ruido) ruido.remove();
    caixa.remove();
  }
}
