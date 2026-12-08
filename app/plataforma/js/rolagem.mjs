// Cartão que precisa ficar à vista com o teclado do celular aberto (#917). Contas puras, sem DOM: o app passa os retângulos.
// vp = a área realmente visível (visualViewport): { offsetTop, height }. Retângulos no formato { top, bottom }.

// Altura que o teclado (ou a barra do iOS) tira da janela: quanto da janela de layout fica fora da área visível.
export function alturaCoberta(alturaJanela, vp) {
  if (!vp) return 0;
  return Math.max(0, Math.round(alturaJanela - (vp.offsetTop + vp.height)));
}

// Quanto rolar o painel (positivo = para baixo) para o cartão caber na área visível, com margem.
// Se o cartão é maior que a área, vale o topo dele (os botões ficam no fim, mas o texto não some por cima).
export function rolagemParaVer(cartao, vp, margem = 12) {
  if (!cartao || !vp) return 0;
  const topo = vp.offsetTop + margem, base = vp.offsetTop + vp.height - margem;
  if (cartao.bottom > base) return Math.round(Math.min(cartao.bottom - base, cartao.top - topo));
  if (cartao.top < topo) return Math.round(cartao.top - topo);
  return 0;
}
