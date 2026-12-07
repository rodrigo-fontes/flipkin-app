// Animações do app (Issue #776): um interruptor em Ajustes, guardado só neste aparelho. Sem escolha feita, vale o pedido do sistema
// (movimento reduzido → desligadas). Desligadas = a classe "sem-anim" no <html>, que o app.css usa para parar animações e transições.
// O console fica de fora de propósito: as animações de uso do console não mudam.
export const CHAVE_ANIMACOES = 'flipkin.animacoes';

/** @param {{ getItem(k: string): string | null } | null | undefined} armazem @param {boolean} sistemaReduzido */
export function animacoesLigadas(armazem, sistemaReduzido = false) {
  let v = null;
  try { v = armazem ? armazem.getItem(CHAVE_ANIMACOES) : null; } catch (e) { /* sem armazenamento: vale o sistema */ }
  if (v === '1') return true;
  if (v === '0') return false;
  return !sistemaReduzido;
}

/** @param {boolean} ligadas @param {{ setItem(k: string, v: string): void } | null | undefined} armazem */
export function guardarAnimacoes(ligadas, armazem) {
  try { if (armazem) armazem.setItem(CHAVE_ANIMACOES, ligadas ? '1' : '0'); } catch (e) { /* sem armazenamento: vale só nesta sessão */ }
}

/** @param {{ documentElement: { classList: { toggle(c: string, on: boolean): void } } }} doc @param {boolean} ligadas */
export function aplicarAnimacoes(doc, ligadas) {
  doc.documentElement.classList.toggle('sem-anim', !ligadas);
}
