// FlipKin · citação por foto: as alças das pontas do trecho (Issue #1443). Duas alças de 44 px sobre a foto, uma no começo e outra
// no fim do trecho marcado: arrastar move a ponta; as setas do teclado movem uma palavra por vez. Os botões vivem no palco (fora do
// recorte da foto), então nunca ficam cortados na borda.
// ctx: { cf, CF, LF, palco, quadro, ponto(ev, rect) -> [x, y], folga(), previa(set, ev, x, y), fim(), commit(set, lado) }
export function montarAlcas(ctx) {
  const { cf, CF, LF, palco, quadro } = ctx;
  const pontas = (set) => CF.pontasDoTrecho(cf.linhas, set);
  const alcas = {};
  const criar = (lado) => {
    const b = palco.ownerDocument.createElement('button');
    b.type = 'button'; b.className = 'cf-alca'; b.dataset.lado = lado;
    palco.append(b); alcas[lado] = b; return b;
  };
  const rotulo = (lado, p) => ctx.t(lado === 'inicio' ? 'app.cfoto.alca_inicio' : 'app.cfoto.alca_fim', { palavra: lado === 'inicio' ? p.textoInicio : p.textoFim });
  // Põe as alças no canto de baixo da primeira e da última palavra marcadas (set: o trecho a mostrar, que na hora do arrasto é a prévia).
  const posicionar = (set = cf.marcadas) => {
    const p = pontas(set), lista = Object.values(alcas);
    if (!p) { for (const b of lista) b.hidden = true; return; }
    const q = quadro.getBoundingClientRect(), pr = palco.getBoundingClientRect(), kx = q.width / cf.largura, ky = q.height / cf.altura;
    const lim = (v, max) => Math.max(0, Math.min(v, max - 44));
    for (const [lado, c, x] of [['inicio', p.caixaInicio, p.caixaInicio.x], ['fim', p.caixaFim, p.caixaFim.x + p.caixaFim.w]]) {
      const b = alcas[lado]; b.hidden = false;
      b.style.left = lim(q.left - pr.left + x * kx - 22, pr.width) + 'px';
      b.style.top = lim(q.top - pr.top + (c.y + c.h) * ky - 10, pr.height) + 'px';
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
      arrasto = { fixo: lado === 'inicio' ? p.fim : p.inicio, set: cf.marcadas };
    };
    b.onpointermove = (ev) => {
      if (!arrasto) return;
      ev.stopPropagation();
      const r = quadro.getBoundingClientRect(), [x, y] = ctx.ponto(ev, r), id = CF.palavraNoPonto(cf.linhas, x, y, ctx.folga() * 4);
      if (id == null) return;
      arrasto.set = LF.intervalo(cf.linhas, arrasto.fixo, id);
      ctx.previa(arrasto.set, ev, x, y); posicionar(arrasto.set);
    };
    const soltar = () => { if (!arrasto) return; const { set } = arrasto; arrasto = null; ctx.fim(); ctx.commit(set, lado); };
    b.onpointerup = soltar;
    b.onpointercancel = () => { if (!arrasto) return; arrasto = null; ctx.fim(); ctx.previa(null); posicionar(); };
    b.onkeydown = (ev) => {
      const mais = { ArrowLeft: lado === 'inicio' ? 1 : -1, ArrowUp: lado === 'inicio' ? 1 : -1, ArrowRight: lado === 'inicio' ? -1 : 1, ArrowDown: lado === 'inicio' ? -1 : 1 }[ev.key];
      if (!mais) return;
      ev.preventDefault();
      ctx.commit(LF.moverPonta(cf.linhas, cf.marcadas, lado, mais), lado);
    };
  }
  posicionar();
  return { posicionar };
}
