// Salvar a cor da citação "otimista" (#1469): a cor muda na tela NA HORA; a rede roda em segundo plano.
// Falhou ou o servidor recusou: volta à última cor confirmada e avisa. Depois de salvar, "Desfazer" vale por 5 s.
// Sem DOM e sem rede aqui: quem usa passa `aplicar` (pinta), `gravar` (devolve { erro }) e `status` (mostra o estado).
import { t } from './textos.js?v=74d006e';
import { esc } from './ui.js?v=74d006e';

export const DESFAZER_MS = 5000;

export function criarSalvador({ lerCor, aplicar, gravar, status, agendar = setTimeout, limpar = clearTimeout, desfazerMs = DESFAZER_MS }) {
  let confirmada = null, alvo = null, anterior = null, voo = false, tm = null, semDesfazer = false;
  const fimDoDesfazer = () => { anterior = null; status('nenhum'); };
  async function enviar() {
    if (voo) return; voo = true;
    try {
      while (alvo !== null && alvo !== confirmada) {
        const c = alvo; status('salvando');
        let r; try { r = await gravar(c); } catch (e) { r = { erro: true }; }
        if (r && r.erro) { alvo = null; anterior = null; aplicar(confirmada); status('erro', { cor: c }); return; }
        confirmada = c; if (alvo === c) alvo = null;
      }
      alvo = null;
      if (semDesfazer || anterior === null || anterior === confirmada) { semDesfazer = false; anterior = null; status('nenhum'); return; }
      status('salva'); limpar(tm); tm = agendar(fimDoDesfazer, desfazerMs);
    } finally { voo = false; }
  }
  const salvador = {
    // A tela já muda aqui, antes de qualquer espera.
    escolher(cor, opcoes = {}) {
      if (confirmada === null) confirmada = lerCor();
      if (cor === (alvo !== null ? alvo : confirmada)) return;
      limpar(tm); if (anterior === null) anterior = confirmada;
      if (opcoes.semDesfazer) semDesfazer = true;
      alvo = cor; aplicar(cor); return enviar();
    },
    desfazer() { if (anterior === null) return; const volta = anterior; anterior = null; return salvador.escolher(volta, { semDesfazer: true }); },
    get confirmada() { return confirmada; },
  };
  return salvador;
}

// Linha de estado discreta (role=status, aria-live=polite) com o botão certo para cada estado.
export function statusCorHtml(estado, extra = {}) {
  const K = 'app.mural.cor_painel.';
  if (estado === 'salvando') return `<span>${esc(t(K + 'salvando'))}</span>`;
  if (estado === 'salva') return `<span>${esc(t(K + 'salva'))}</span> <button class="cit-st-b" data-acao="cor_desfazer">${esc(t(K + 'desfazer'))}</button>`;
  if (estado === 'erro') return `<span>${esc(t(K + 'erro'))}</span> <button class="cit-st-b" data-acao="cor_tentar" data-arg="${esc(extra.cor || '')}">${esc(t(K + 'tentar'))}</button>`;
  return '';
}
