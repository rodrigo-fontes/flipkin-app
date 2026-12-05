// FlipKin · o estojo do console (decidido em 05/12): guardar o console tem animação (ele desce para dentro do estojo,
// a tampa fecha com a trava e o estojo voa para o menu) e tirar também (o estojo vem do menu, abre, o console sobe
// e a tela liga com estática). Quem pede menos movimento no aparelho vê só a troca, sem animação.
import { $, espera, som } from './ui.js?v=5d9c225';

const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const noApp = (el) => { const a = $('#app').getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }; };
function criarEstojo() {
  const el = document.createElement('div'); el.className = 'estojo-anim aberto'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="tampa"><i class="alca"></i></div><div class="corpo"><i class="ziper"></i><i class="trava"></i><b>FLIPKIN</b></div>';
  $('#app').append(el); return el;
}
const voar = (el, de, para, ms) => el.animate([
  { transform: `translate(${de.x}px,${de.y}px) scale(${de.s})` }, { transform: `translate(${para.x}px,${para.y}px) scale(${para.s})` }],
  { duration: ms, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).finished;

// Guardar: `console` é o iframe; `depois()` troca o estado (o estojo aparece no menu); `destino()` acha o estojo do menu.
export async function guardar(console, depois, destino) {
  if (calmo() || !console) { depois(); return; }
  const r = noApp(console), W = Math.min(220, r.w * 0.62), H = W * 0.6;
  const caixa = criarEstojo(); caixa.style.width = W + 'px'; caixa.style.height = H + 'px';
  const base = { x: r.x + (r.w - W) / 2, y: r.y + r.h - H - 24, s: 1 };
  caixa.style.transform = `translate(${base.x}px,${base.y}px)`;
  await caixa.animate([{ opacity: 0, transform: `translate(${base.x}px,${base.y + 40}px)` }, { opacity: 1, transform: `translate(${base.x}px,${base.y}px)` }], { duration: 260, easing: 'steps(4)', fill: 'forwards' }).finished;
  som('solta');
  const s = (W * 0.7) / r.w, alvoY = base.y + H * 0.15 - (r.h * (1 - s)) / 2 - r.y;
  await console.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(0,${alvoY}px) scale(${s})`, opacity: 1, offset: 0.85 }, { transform: `translate(0,${alvoY + H * 0.3}px) scale(${s})`, opacity: 0 }],
    { duration: 750, easing: 'cubic-bezier(.45,0,.4,1)', fill: 'forwards' }).finished;
  caixa.classList.remove('aberto'); som('tampa'); await espera(260); som('clac'); await espera(260);
  depois(); console.getAnimations().forEach((a) => a.cancel());
  const d = destino();
  if (d) {
    const q = noApp(d), s2 = Math.min(q.h / H, 0.5);
    d.style.visibility = 'hidden';
    await voar(caixa, base, { x: q.x + q.w / 2 - W / 2, y: q.y + q.h / 2 - H / 2, s: s2 }, 560);
    d.style.visibility = ''; d.classList.add('chegou'); setTimeout(() => d.classList.remove('chegou'), 700);
  }
  caixa.remove();
}

// Tirar: `origem` é o estojo do menu; `depois()` troca o estado (o console volta); `console()` acha o iframe já à vista.
export async function tirar(origem, depois, console) {
  if (calmo() || !origem) { depois(); return; }
  const o = noApp(origem); depois();
  const c = console(); if (!c) return;
  c.style.opacity = '0';
  const r = noApp(c), W = Math.min(220, r.w * 0.62), H = W * 0.6;
  const caixa = criarEstojo(); caixa.classList.remove('aberto'); caixa.style.width = W + 'px'; caixa.style.height = H + 'px';
  const base = { x: r.x + (r.w - W) / 2, y: r.y + r.h - H - 24, s: 1 };
  await voar(caixa, { x: o.x + o.w / 2 - W / 2, y: o.y + o.h / 2 - H / 2, s: Math.min(o.h / H, 0.5) }, base, 560);
  som('clac'); await espera(200); caixa.classList.add('aberto'); som('solta'); await espera(250);
  const s = (W * 0.7) / r.w, deY = base.y + H * 0.15 - (r.h * (1 - s)) / 2 - r.y;
  c.style.opacity = '';
  await c.animate([{ transform: `translate(0,${deY + H * 0.3}px) scale(${s})`, opacity: 0 }, { transform: `translate(0,${deY}px) scale(${s})`, opacity: 1, offset: 0.2 }, { transform: 'none', opacity: 1 }],
    { duration: 750, easing: 'cubic-bezier(.45,0,.4,1)' }).finished;
  caixa.animate([{ opacity: 1 }, { opacity: 0, transform: `translate(${base.x}px,${base.y + 40}px)` }], { duration: 260, easing: 'steps(4)', fill: 'forwards' }).finished.then(() => caixa.remove());
  // A tela liga com estática, como os portáteis antigos.
  const ruido = document.createElement('div'); ruido.className = 'estatica'; Object.assign(ruido.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
  $('#app').append(ruido); som('estatica'); await espera(420); ruido.remove();
}
