// Sons do app (Issue #802): interruptor por aparelho em Ajustes. Sem escolha feita, os sons ficam ligados (como sempre foi).
// Vale para os sons do app (capinha, lixeira, etc.); o som do console tem o seu próprio botão e não muda.
export const CHAVE_SONS = 'flipkin.sons';

/** @param {{ getItem(k: string): string | null } | null | undefined} armazem */
export function sonsLigados(armazem) {
  let v = null;
  try { v = armazem ? armazem.getItem(CHAVE_SONS) : null; } catch (e) { /* sem armazenamento: ligados */ }
  return v !== '0';
}

/** @param {boolean} ligados @param {{ setItem(k: string, v: string): void } | null | undefined} armazem */
export function guardarSons(ligados, armazem) {
  try { if (armazem) armazem.setItem(CHAVE_SONS, ligados ? '1' : '0'); } catch (e) { /* sem armazenamento: vale só nesta sessão */ }
}
