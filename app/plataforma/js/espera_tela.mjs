// #1235: a tela de espera padrao do FlipKin (a mesma da abertura do app): livro folheando + logo, sem cartao em volta.
// Reduzir movimento: so fade de opacidade (CSS). A espera so aparece depois de ~300 ms (CSS), para nao piscar.
import { emblema, logoHtml } from '../marca/logo.mjs?v=a661b30';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const LIVRO_ESPERA = () => emblema({ largura: 144, animado: true });
// opcoes: lingua, lema, texto (legenda "Carregando…"), busy, extra (html depois do texto), imediata (abertura: sem o atraso de 300 ms)
export function esperaTela({ lingua = 'pt', lema = '', texto = '', busy = false, extra = '', imediata = false } = {}) {
  return `<div class="abrindo aj-carregando${imediata ? '' : ' espera-tela'}" role="status" aria-live="polite"${busy ? ' aria-busy="true"' : ''}${texto ? '' : ' aria-label="FlipKin"'}>${LIVRO_ESPERA()}${logoHtml('completa', { lingua, lema })}${texto ? `<p class="fraco">${esc(texto)}</p>` : ''}${extra}</div>`;
}
