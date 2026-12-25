// #1235: a tela de espera padrão do FlipKin usa o livro folheando na assinatura.
// Reduzir movimento: so fade de opacidade (CSS). A espera so aparece depois de ~300 ms (CSS), para nao piscar.
import { logoHtml } from '../marca/logo.mjs?v=5ec54fc';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// opcoes: lingua, lema, texto (legenda "Carregando…"), busy, extra (html depois do texto), imediata (abertura: sem o atraso de 300 ms)
export function esperaTela({ lingua = 'pt', lema = '', texto = '', busy = false, extra = '', imediata = false } = {}) {
  return `<div class="abrindo aj-carregando${imediata ? '' : ' espera-tela'}" role="status" aria-live="polite"${busy ? ' aria-busy="true"' : ''}${texto ? '' : ' aria-label="FlipKin"'}>${logoHtml('completa', { lingua, lema, animado: true })}${texto ? `<p class="fraco">${esc(texto)}</p>` : ''}${extra}</div>`;
}
