// FlipKin · recursos ainda não liberados. Cartuchos compartilhados entram na R2 (Amigos), decisão do Rodrigo de 06/12 (Issue #443): R0 e R1
// seguem com o escopo congelado. O código já está no app, mas só aparece para quem abre o endereço com ?r2=1 (a escolha fica guardada
// neste aparelho; ?r2=0 desliga). Quando a R2 sair, basta trocar PADRAO.cartuchos para true.
export const PADRAO = { cartuchos: false };
export function cartuchosLiberados(loc = globalThis.location, armazem = globalThis.localStorage) {
  const q = /[?&]r2=([01])\b/.exec((loc && loc.search) || '');
  try {
    if (q) { armazem.setItem('flipkin_r2', q[1]); return q[1] === '1'; }
    const v = armazem.getItem('flipkin_r2');
    if (v === '1' || v === '0') return v === '1';
  } catch (e) { /* sem armazenamento: vale o padrão */ }
  return q ? q[1] === '1' : PADRAO.cartuchos;
}
