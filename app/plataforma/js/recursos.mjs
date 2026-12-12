// FlipKin · recursos ainda não liberados. Cartuchos compartilhados entram na R2 (Amigos), decisão do Rodrigo de 06/12 (Issue #443): R0 e R1
// seguem com o escopo congelado. Em 06/12 22h44 o Rodrigo mandou liberar: o endereço padrão traz a versão final (PADRAO.cartuchos = true).
// ?r2=0 desliga neste aparelho (fica guardado) e ?r2=1 volta a ligar.
// Pedidos de revisão ficam ocultos até a moderação estar pronta na R1 (#1579).
export const PADRAO = { cartuchos: true, moderacaoRevisoes: false };
export function cartuchosLiberados(loc = globalThis.location, armazem = globalThis.localStorage) {
  const q = /[?&]r2=([01])\b/.exec((loc && loc.search) || '');
  try {
    if (q) { armazem.setItem('flipkin_r2', q[1]); return q[1] === '1'; }
    const v = armazem.getItem('flipkin_r2');
    if (v === '1' || v === '0') return v === '1';
  } catch (e) { /* sem armazenamento: vale o padrão */ }
  return q ? q[1] === '1' : PADRAO.cartuchos;
}
