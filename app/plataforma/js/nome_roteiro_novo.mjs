// Nome do roteiro novo no fluxo de criação do app (#2146). Sem nome digitado, usa o padrão traduzido com o próximo número.
export function proximoNumeroRoteiro(E) {
  const nums = (E && Array.isArray(E.roteiros) ? E.roteiros : []).map((r) => Number(r && r.cartucho && r.cartucho.numero) || 0);
  return Math.max(0, ...nums) + 1;
}

export function nomeAoCriarRoteiro(nome, E, traduzir) {
  const digitado = String(nome || '').trim();
  if (digitado) return digitado;
  return traduzir('app.novo.nome_padrao', { n: String(proximoNumeroRoteiro(E)) });
}
