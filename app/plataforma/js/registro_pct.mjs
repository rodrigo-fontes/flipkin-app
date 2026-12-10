// FlipKin · conversão página ↔ porcentagem do registro de leitura (#1256). Mesma regra do bot (bot_registrar):
// página = round(% × total / 100), limitada entre a página atual e o total. O que se salva é sempre a página.
export const temTotal = (total) => Number.isFinite(+total) && +total > 0;
// Texto do campo → número de 0 a 100, ou null (vazio, não numérico ou fora do intervalo).
export function pctValido(v) {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : null;
}
// Página digitada fora de 0 até o total (#1256): negativa, acima do total ou não numérica. Sem total, só negativa ou não numérica. Vazio não é erro.
export function paginaForaDoLimite(pagina, total) {
  if (pagina === '' || pagina === null || pagina === undefined) return false;
  const n = Number(String(pagina).replace(',', '.'));
  return !Number.isFinite(n) || n < 0 || (temTotal(total) && n > +total);
}
export function paginaDePct(pct, total, atual = 0) {
  const p = pctValido(pct); if (p === null || !temTotal(total)) return null;
  return Math.min(+total, Math.max(+atual || 0, Math.round(p * total / 100)));
}
export function pctDePagina(pagina, total) {
  if (!temTotal(total) || pagina === '' || !Number.isFinite(+pagina)) return null;
  return Math.round(+pagina / total * 100);
}
