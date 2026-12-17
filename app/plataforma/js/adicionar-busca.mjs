// FlipKin · busca de livro na internet da folha "Adicionar livro" (#1582): espera, aviso de demora aos 10 s e "Tentar de novo".
export const DEMORA_MS = 10000;

// Busca e guarda o resultado em `n.achar`. Uma busca mais nova (Tentar de novo) vale mais que a anterior, que é ignorada.
// `redesenhar(n)` é chamado a cada mudança de estado (carregando, demora, resultado ou erro).
export async function buscarComAviso(n, buscar, redesenhar, { demoraMs = DEMORA_MS, agendar = setTimeout, cancelar = clearTimeout } = {}) {
  const aberto = n.achar?.aberto !== false;
  const meu = n.achar = { carregando: true, demora: false, lista: null, manual: null, erro: false, aberto };
  const relogio = agendar(() => { if (n.achar === meu && meu.carregando) { meu.demora = true; redesenhar(n); } }, demoraMs);
  redesenhar(n);
  try {
    const r = await buscar();
    if (n.achar === meu) n.achar = { carregando: false, demora: false, lista: (r && r.candidatos) || [], manual: null, erro: false, aberto };
  } catch (e) {
    if (n.achar === meu) n.achar = { carregando: false, demora: false, lista: null, manual: null, erro: true, aberto };
  }
  cancelar(relogio);
  if (n.achar !== meu) redesenhar(n);
}
