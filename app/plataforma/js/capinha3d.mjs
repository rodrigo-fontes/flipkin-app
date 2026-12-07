// Capinha em 3D (#778): a cena é desenhada em 300x504 e escalada para caber (--esc); arrastar gira; a posição (frente, verso, aberta) vem do
// data-pose do .capinha e a CSS anima a troca. Sem DOM aqui além de querySelector: nada rodado fora do navegador.
const BASE = { frente: [-24, -8], verso: [156, -8], aberta: [-12, -14] };   // [rotateY, rotateX] em graus de cada posição
const LARGURA_FECHADA = 340, LARGURA_ABERTA = 640, MAX = 1.04, MIN = 0.4;   // 312/300 = tamanho da capa da página do cartucho; aberta = duas metades da frente

/** Escala da cena para a largura disponível. A altura da área é fixa pela escala da capa fechada (a tela não pula ao abrir);
 *  sem encarte a capinha só existe aberta (fixa = true) e a altura vem da escala dela, sem vazio embaixo. */
export function escalaDaCapinha(largura, aberta, fixa = false) {
  const e = (alvo) => Math.max(MIN, Math.min(MAX, (largura - 24) / alvo));
  return { esc: e(aberta ? LARGURA_ABERTA : LARGURA_FECHADA), altura: Math.round(504 * e(fixa ? LARGURA_ABERTA : LARGURA_FECHADA) + 56) };
}
const soAberta = (c) => !c.querySelector('.cp-pos');   // sem encarte não há Frente, Verso nem Aberta

// Dica de abrir (#803): na primeira visita à página do cartucho o círculo ABRIR pulsa algumas vezes; depois fica só com o mouse ou o dedo.
export const CHAVE_DICA = 'flipkin.capinha.dica';
export function dicaPendente(armazem) { try { return !(armazem && armazem.getItem(CHAVE_DICA)); } catch (e) { return true; } }
export function marcarDica(armazem) { try { if (armazem) armazem.setItem(CHAVE_DICA, '1'); } catch (e) { /* sem armazenamento: a dica volta na próxima visita */ } }

// Pausar a flutuação (#804): fora da tela (IntersectionObserver) e com a aba escondida; a CSS faz o resto com .parado e .aba-oculta.
let observador = null, visivel = null, escondida = false;
const vistos = new WeakSet();
function ligarVisibilidade(doc = document) {
  if (escondida) return; escondida = true;
  doc.addEventListener('visibilitychange', () => doc.documentElement.classList.toggle('aba-oculta', doc.hidden));
}
export function ajustarCapinhas(raiz = document) {
  raiz.querySelectorAll('.cp3-palco').forEach((p) => {
    const c = p.closest('.capinha'), w = p.clientWidth; if (!c || !w) return;
    const { esc, altura } = escalaDaCapinha(w, c.dataset.pose === 'aberta', soAberta(c));
    p.style.setProperty('--esc', esc.toFixed(3)); p.style.height = altura + 'px';
    if (!vistos.has(p) && globalThis.IntersectionObserver) {
      visivel = visivel || new IntersectionObserver((lista) => lista.forEach((x) => x.target.classList.toggle('parado', !x.isIntersecting)));
      visivel.observe(p); ligarVisibilidade();
    }
    if (!vistos.has(p) && globalThis.ResizeObserver) {   // o console abrindo ou a janela mudando muda a largura sem recarregar a tela
      vistos.add(p); observador = observador || new ResizeObserver((lista) => lista.forEach((x) => { const q = x.target, cc = q.closest('.capinha'); if (!cc || !q.clientWidth) return; const r = escalaDaCapinha(q.clientWidth, cc.dataset.pose === 'aberta', soAberta(cc)); q.style.setProperty('--esc', r.esc.toFixed(3)); q.style.height = r.altura + 'px'; }));
      observador.observe(p);
    }
  });
}

/** Volta o giro às posições da CSS (depois de arrastar, ao escolher Frente, Verso ou Aberta). */
export function reiniciarGiro(capinha) {
  const cena = capinha && capinha.querySelector('.cp3-cena'); if (!cena) return;
  cena.style.removeProperty('--ry'); cena.style.removeProperty('--rx');
}

const graus = (cena, nome, base) => { const v = parseFloat(cena.style.getPropertyValue(nome)); return Number.isFinite(v) ? v : base; };
/** Arrastar a capinha gira (como o console da landing); um arrasto não conta como clique. Chamar uma vez. */
export function ligarArrasto(doc = document) {
  let a = null, bloquear = false;
  doc.addEventListener('pointerdown', (ev) => {
    const p = ev.target.closest && ev.target.closest('.cp3-palco'); if (!p || ev.target.closest('.cp3-zona, .cp3-zlado')) return;
    const c = p.closest('.capinha'), cena = p.querySelector('.cp3-cena'), pose = c.dataset.pose in BASE ? c.dataset.pose : 'frente';
    a = { p, cena, pose, x: ev.clientX, y: ev.clientY, ry: graus(cena, '--ry', BASE[pose][0]), rx: graus(cena, '--rx', BASE[pose][1]), id: ev.pointerId, mexeu: false };
  });
  doc.addEventListener('pointermove', (ev) => {
    if (!a || ev.pointerId !== a.id) return;
    const dx = ev.clientX - a.x, dy = ev.clientY - a.y;
    if (!a.mexeu && Math.abs(dx) + Math.abs(dy) > 6) { a.mexeu = true; a.p.classList.add('arrasta'); try { a.p.setPointerCapture(a.id); } catch (e) { /* sem captura: o arrasto segue pelo documento */ } }
    if (!a.mexeu) return;
    const aberta = a.pose === 'aberta';
    a.cena.style.setProperty('--ry', (aberta ? Math.max(-50, Math.min(30, a.ry + dx * 0.35)) : a.ry + dx * 0.45).toFixed(1) + 'deg');
    a.cena.style.setProperty('--rx', Math.max(-40, Math.min(30, a.rx - dy * 0.3)).toFixed(1) + 'deg');
  });
  const solta = () => { if (!a) return; if (a.mexeu) { bloquear = true; setTimeout(() => { bloquear = false; }, 80); } a.p.classList.remove('arrasta'); a = null; };
  doc.addEventListener('pointerup', solta); doc.addEventListener('pointercancel', solta);
  doc.addEventListener('click', (ev) => { if (bloquear) { ev.stopPropagation(); ev.preventDefault(); bloquear = false; } }, true);   // captura: vem antes do clique do app
}
