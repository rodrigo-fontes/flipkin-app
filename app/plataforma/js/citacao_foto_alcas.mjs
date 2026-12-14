// FlipKin · citação por foto: as alças das pontas do trecho (Issues #1443 e #1480). Duas alças (alvo de 44 px, círculo de 18 px com haste) sobre a foto, uma no começo e outra
// no fim do trecho marcado: arrastar move a ponta; as setas do teclado movem uma palavra por vez. Os botões vivem no palco (fora do
// recorte da foto), então nunca ficam cortados na borda.
// ctx: { cf, CF, LF, palco, quadro, ponto(ev, rect) -> [x, y], folga(), previa(set, ev, x, y), fim(), commit(set, lado) }
// A palavra mais perto do ponto (coordenadas da imagem), sem limite de distância: o arrasto nunca ignora o movimento (#1480).
export const maisProxima = (CF, linhas, x, y) => CF.palavraNoPonto(linhas, x, y, Infinity);

// Mover a ponta uma linha inteira: anda palavra a palavra até a ponta cair noutra linha (sinal +1 aumenta o trecho, -1 diminui).
export function moverPontaLinha(cf, LF, set, lado, sinal) {
  const linhaDe = new Map(); cf.linhas.forEach((l, i) => l.palavras.forEach((p) => linhaDe.set(p.id, i)));
  const ponta = (s) => { const ids = [...s].map((id) => linhaDe.get(id)); return lado === 'inicio' ? Math.min(...ids) : Math.max(...ids); };
  let atual = set; const l0 = ponta(set);
  for (let n = 0; n < 500; n++) {
    const prox = LF.moverPonta(cf.linhas, atual, lado, sinal);
    if (prox.size === atual.size) break;
    atual = prox; if (ponta(atual) !== l0) break;
  }
  return atual;
}

export function montarAlcas(ctx) {
  const { cf, CF, LF, palco, quadro } = ctx;
  const pontas = (set) => CF.pontasDoTrecho(cf.linhas, set);
  const alcas = {};
  const criar = (lado) => {
    const b = palco.ownerDocument.createElement('button');
    b.type = 'button'; b.className = 'cf-alca'; b.dataset.lado = lado;
    palco.append(b); alcas[lado] = b; return b;
  };
  const baloes = {};
  let ativo = null;   // #1651: o balão Início/Fim aparece só durante o arrasto da alça, e só o da ponta arrastada
  for (const lado of ['inicio', 'fim']) {
    const bl = palco.ownerDocument.createElement('span');
    bl.className = 'cf-balao'; bl.dataset.lado = lado; bl.setAttribute('aria-hidden', 'true'); bl.textContent = ctx.t('app.cfoto.aj_' + lado);
    palco.append(bl); baloes[lado] = bl;
  }
  const rotulo = (lado, p) => ctx.t(lado === 'inicio' ? 'app.cfoto.alca_inicio' : 'app.cfoto.alca_fim', { palavra: lado === 'inicio' ? p.textoInicio : p.textoFim });
  // Põe as alças no canto de baixo da primeira e da última palavra marcadas (set: o trecho a mostrar, que na hora do arrasto é a prévia).
  const posicionar = (set = cf.marcadas) => {
    const p = pontas(set), lista = [...Object.values(alcas), ...Object.values(baloes)];
    if (!p) { for (const b of lista) b.hidden = true; return; }
    const q = quadro.getBoundingClientRect(), pr = palco.getBoundingClientRect(), kx = q.width / cf.largura, ky = q.height / cf.altura;
    const lim = (v, max) => Math.max(0, Math.min(v, max - 44));
    // as caixas "Começa em/Termina em", as palavras do Ajuste fino e os balões Início/Fim acompanham a prévia do arrasto
    for (const e of palco.ownerDocument.querySelectorAll('#folha [data-cx]')) e.textContent = `«${e.dataset.cx === 'inicio' ? p.textoInicio : p.textoFim}»`;
    // o balão fica onde não cobre nenhuma palavra: em cima, ao lado da palavra ou embaixo (#1480)
    const ox = q.left - pr.left, oy = q.top - pr.top;
    const caixas = cf.linhas.flatMap((l) => l.palavras.map((w) => w.caixa));
    const livre = (x, y, w, h) => x >= 0 && y >= 0 && x + w <= pr.width && !caixas.some((k) => x < ox + (k.x + k.w) * kx - 1 && ox + k.x * kx < x + w - 1 && y < oy + (k.y + k.h) * ky - 1 && oy + k.y * ky < y + h - 1);
    for (const [lado, c] of [['inicio', p.caixaInicio], ['fim', p.caixaFim]]) {
      const bl = baloes[lado]; bl.hidden = ativo !== lado; if (bl.hidden) continue;
      const w = bl.offsetWidth || 64, h = bl.offsetHeight || 22, esq = ox + c.x * kx, dir = ox + (c.x + c.w) * kx, topo = oy + c.y * ky, meio = topo + c.h * ky / 2 - h / 2;
      const ini = lado === 'inicio', cand = ini
        ? [[esq - 8, topo - h - 4], [esq - w - 4, meio], [esq + 8, topo - h - 4], [esq - 8, oy + (c.y + c.h) * ky + 4]]
        : [[dir - w + 8, topo - h - 4], [dir + 4, meio], [dir - w - 8, topo - h - 4], [dir - w + 8, oy + (c.y + c.h) * ky + 4]];
      const [x, y] = cand.find(([cx, cy]) => livre(cx, cy, w, h)) || cand[0];
      bl.style.left = Math.max(0, Math.min(x, pr.width - w)) + 'px';
      bl.style.top = Math.max(0, y) + 'px';
    }
    for (const [lado, c, x] of [['inicio', p.caixaInicio, p.caixaInicio.x], ['fim', p.caixaFim, p.caixaFim.x + p.caixaFim.w]]) {
      const b = alcas[lado]; b.hidden = false;
      b.style.left = lim(q.left - pr.left + x * kx - 22, pr.width) + 'px';
      b.style.top = lim(q.top - pr.top + (c.y + c.h) * ky - 2, pr.height) + 'px';
      b.setAttribute('aria-label', rotulo(lado, p));
    }
  };
  for (const lado of ['inicio', 'fim']) {
    const b = criar(lado);
    let arrasto = null;
    b.onpointerdown = (ev) => {
      if (ev.button > 0 || !ev.isPrimary) return;
      const p = pontas(cf.marcadas); if (!p) return;
      ev.preventDefault(); ev.stopPropagation(); b.setPointerCapture(ev.pointerId);
      // a palavra segue o círculo, não o dedo: guarda a distância entre o toque e a quina da palavra (na imagem)
      const r = quadro.getBoundingClientRect(), [px, py] = ctx.ponto(ev, r), c = lado === 'inicio' ? p.caixaInicio : p.caixaFim;
      ativo = lado; arrasto = { fixo: lado === 'inicio' ? p.fim : p.inicio, set: cf.marcadas, dx: px - (lado === 'inicio' ? c.x : c.x + c.w), dy: py - (c.y + c.h / 2) };
    };
    b.onpointermove = (ev) => {
      if (!arrasto) return;
      ev.stopPropagation();
      const r = quadro.getBoundingClientRect(), [x0, y0] = ctx.ponto(ev, r), x = x0 - arrasto.dx + (lado === 'inicio' ? 2 : -2), y = y0 - arrasto.dy, id = maisProxima(CF, cf.linhas, x, y);
      if (id == null) return;
      arrasto.set = LF.intervalo(cf.linhas, arrasto.fixo, id);
      ctx.previa(arrasto.set, ev, x0, y0); posicionar(arrasto.set);
    };
    const soltar = () => { if (!arrasto) return; const { set } = arrasto; arrasto = null; ativo = null; baloes[lado].hidden = true; ctx.fim(); ctx.commit(set, lado); };
    b.onpointerup = soltar;
    b.onpointercancel = () => { if (!arrasto) return; arrasto = null; ativo = null; ctx.fim(); ctx.previa(null); posicionar(); };
    b.onkeydown = (ev) => {
      const passo = { ArrowLeft: lado === 'inicio' ? 1 : -1, ArrowUp: lado === 'inicio' ? 1 : -1, ArrowRight: lado === 'inicio' ? -1 : 1, ArrowDown: lado === 'inicio' ? -1 : 1 }[ev.key];
      if (!passo) return;
      ev.preventDefault();
      ctx.commit(ev.shiftKey ? moverPontaLinha(cf, LF, cf.marcadas, lado, passo) : LF.moverPonta(cf.linhas, cf.marcadas, lado, passo), lado);
    };
  }
  const doc = palco.ownerDocument;
  for (const b of doc.querySelectorAll('#folha .cf-fb')) {
    b.onclick = () => ctx.commit(LF.moverPonta(cf.linhas, cf.marcadas, b.dataset.lado, +b.dataset.passo), b.dataset.lado, `#folha .cf-fb[data-lado="${b.dataset.lado}"][data-passo="${b.dataset.passo}"]`);
  }
  // tocar numa caixa "Começa em/Termina em" a deixa ativa e leva o foco à alça dela (as setas do teclado movem a ponta)
  for (const b of doc.querySelectorAll('#folha .cf-cx')) {
    b.onclick = () => { cf.lado = b.dataset.lado; for (const o of doc.querySelectorAll('#folha .cf-cx')) o.setAttribute('aria-pressed', String(o === b)); const a = alcas[b.dataset.lado]; if (a && !a.hidden) a.focus({ preventScroll: true }); };
  }
  // zoom, rotação e redimensionamento: as alças voltam ao lugar certo
  const reposicionar = () => {
    if (!palco.isConnected) { view.removeEventListener('resize', reposicionar); view.visualViewport?.removeEventListener('resize', reposicionar); ro?.disconnect(); return; }
    posicionar();
  };
  const view = palco.ownerDocument.defaultView; let ro = null;
  view.addEventListener('resize', reposicionar); view.visualViewport?.addEventListener('resize', reposicionar);
  if (view.ResizeObserver) { ro = new view.ResizeObserver(reposicionar); ro.observe(palco); ro.observe(quadro); }
  posicionar();
  return { posicionar };
}
