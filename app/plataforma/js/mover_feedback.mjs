// Retorno das setas ▲ ▼ do roteiro (#1708): contorno amarelo no livro que mudou de lugar, foco na mesma seta
// (o item é achado por id, não por posição) e anúncio "Livro X agora é o 3º de 7" para leitor de tela.
import { t } from './textos.js?v=eca9bda';

function regiao(doc) {
  let r = doc.getElementById('mv-aviso');
  if (!r) {
    r = doc.createElement('div');
    r.id = 'mv-aviso'; r.className = 'so-leitor'; r.setAttribute('aria-live', 'polite'); r.setAttribute('role', 'status');
    doc.body.appendChild(r);
  }
  return r;
}

// Chame depois de redesenhar a tela. `lid` é o id do livro; `d` é -1 ou 1 (a seta tocada).
export function destacarMovido(doc, lid, d, titulo) {
  const alvo = [...doc.querySelectorAll('.item[data-lid]')].find((x) => x.dataset.lid === lid);
  if (!alvo) return false;
  alvo.classList.remove('mudou'); void alvo.offsetWidth; alvo.classList.add('mudou');
  alvo.addEventListener('animationend', () => alvo.classList.remove('mudou'), { once: true });
  const seta = alvo.querySelector(`.mv[data-mv="${d}"]:not([disabled])`) || alvo.querySelector(`.mv[data-mv="${-d}"]:not([disabled])`);
  if (seta) seta.focus({ preventScroll: true });
  const irmaos = [...alvo.parentElement.children].filter((x) => x.matches('.item[data-lid]'));
  const r = regiao(doc);
  r.textContent = '';
  const texto = t('app.roteiro.mudou_posicao', { titulo, pos: irmaos.indexOf(alvo) + 1, total: irmaos.length });
  setTimeout(() => { r.textContent = texto; }, 50);
  return true;
}
