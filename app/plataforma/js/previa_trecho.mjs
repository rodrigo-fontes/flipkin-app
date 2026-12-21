// FlipKin · citação por foto: a prévia do trecho com alças (Issue #1765, prévia aprovada). Monta o HTML e liga o arrasto.
// O texto em destaque tem uma alça de início e uma de fim (alvo de 44 px); arrastar (ou as setas) move a ponta, palavra a palavra.
import { t } from './textos.js?v=e0fc564';
import { esc } from './ui.js?v=e0fc564';
// Sem importar o motor da leitura: este módulo carrega com as telas; a lógica (rascunho_foto.mjs) chega pronta em v e em RF.

export function previaHtml(cf, v) {
  const ps = v.janela || [], ia = ps.findIndex((p) => p.marcada), fi = ps.length - 1 - [...ps].reverse().findIndex((p) => p.marcada);
  const alca = (lado, p) => `<button type="button" class="cf-prev-alca" data-lado="${lado}" aria-label="${esc(t('app.cfoto.previa_alca_' + lado, { palavra: p.texto }))}"></button>`;
  const corpo = ps.map((p, i) => `${i === ia ? alca('inicio', p) : ''}<span class="cf-prev-pal${p.marcada ? ' on' : ''}" data-id="${esc(p.id)}">${esc(p.texto)}</span>${i === fi ? alca('fim', ps[fi]) : ''}`).join(' ');
  return `<div class="cf-prev"><p class="cf-prev-dica" id="cfPrevDica">${esc(t('app.cfoto.previa_dica'))}</p>
    <div class="cf-prev-caixa" role="group" aria-labelledby="cfPrevDica" aria-describedby="cfPrevArraste">${corpo}</div>
    <p class="cf-prev-comeca" id="cfPrevComeca" role="status" aria-live="polite">${esc(t('app.cfoto.previa_comeca', { texto: v.comeca }))}</p>
    <p class="fraco cf-prev-arraste" id="cfPrevArraste">${esc(t('app.cfoto.previa_arraste'))}</p></div>`;
}

// Liga as alças. commit(set, lado) recebe o trecho novo (o app guarda e redesenha).
export function montarPrevia(raiz, { cf, commit, RF }) {
  const { janela, ajustarAlca, passoAlca } = RF;
  const caixa = raiz.querySelector('.cf-prev-caixa'); if (!caixa) return;
  const alcas = { inicio: caixa.querySelector('.cf-prev-alca[data-lado="inicio"]'), fim: caixa.querySelector('.cf-prev-alca[data-lado="fim"]') };
  const ids = new Map(janela(cf.linhas, cf.marcadas).map((p) => [String(p.id), p.id]));   // data-id é texto; o id da palavra pode ser número
  const pal = () => [...caixa.querySelectorAll('.cf-prev-pal')];
  const pintar = (set) => {   // a prévia do arrasto: marca as palavras e leva as alças junto
    const marc = pal().filter((e) => { const on = set.has(ids.get(e.dataset.id)); e.classList.toggle('on', on); return on; });
    if (marc.length) { marc[0].before(alcas.inicio); marc.at(-1).after(alcas.fim); }
  };
  for (const lado of ['inicio', 'fim']) {
    const b = alcas[lado]; if (!b) continue;
    let atual = null;
    b.onpointerdown = (ev) => { if (ev.button > 0 || !ev.isPrimary) return; ev.preventDefault(); b.setPointerCapture(ev.pointerId); atual = cf.marcadas; };
    b.onpointermove = (ev) => {
      if (!atual) return;
      const el = raiz.ownerDocument.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('.cf-prev-pal'); if (!el) return;
      const alvo = ids.get(el.dataset.id);
      atual = ajustarAlca(cf.linhas, cf.marcadas, lado, alvo); pintar(atual);
    };
    const soltar = () => { if (!atual) return; const s = atual; atual = null; commit(s, lado); };
    b.onpointerup = soltar; b.onpointercancel = () => { atual = null; pintar(cf.marcadas); };
    b.onkeydown = (ev) => {
      const sinal = { ArrowLeft: lado === 'inicio' ? 1 : -1, ArrowUp: lado === 'inicio' ? 1 : -1, ArrowRight: lado === 'inicio' ? -1 : 1, ArrowDown: lado === 'inicio' ? -1 : 1 }[ev.key];
      if (!sinal) return; ev.preventDefault(); commit(passoAlca(cf.linhas, cf.marcadas, lado, sinal), lado);
    };
  }
}
