// #1516: aviso laranja "Sem pilhas" (prévia aprovada: docs/previas/pet_sem_pilhas_1516.html). Ícone + palavra, nunca só cor; sem pulso.
export const COR_AVISO = '#ff8a4c', COR_TEXTO_AVISO = '#1d1b3a';
export const iconePilha = () => '<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true" focusable="false"><rect x="2" y="7" width="17" height="10" fill="none" stroke="currentColor" stroke-width="2"/><rect x="20" y="10" width="2" height="4" fill="currentColor"/><rect x="5" y="10" width="2" height="4" fill="currentColor"/></svg>';
export const semPilhas = (E) => !!(E && E.console && E.console.usar && !E.console.pilhas);
// Item Console do menu de baixo: com o aviso, ganha o selo e o aria-label "Console, sem pilhas".
export function itemConsole(E, sel, { icone, esc, t }) {
  const aviso = semPilhas(E), nome = t('app.abas.console');
  const rotulo = aviso ? ` aria-label="${esc(t('app.abas.console_sem_pilhas'))}"` : '';
  const selo = aviso ? `<span class="selo-pilhas">${iconePilha()}${esc(t('app.abas.sem_pilhas'))}</span>` : '';
  return `<button role="tab" data-acao="ir" data-arg="console" aria-selected="${esc(sel)}"${aviso ? ' class="atencao"' : ''}${rotulo}>${icone('console', sel ? '#ffd23f' : '#9d97d9')}<span>${esc(nome)}</span>${selo}</button>`;
}
// Cartão do pet em Ajustes sem pilhas: botão de pelo menos 44 px que leva ao console.
export function cartaoPetSemPilhas(nome, { esc, t }) {
  return `<section class="cartao aj-cx"><button class="pet-aviso" data-acao="ir" data-arg="console" aria-label="${esc(t('app.ajustes.pet_aviso_aria', { nome }))}"><span class="av">${iconePilha()}</span><span class="pet-aviso-txt"><b>${esc(nome)}</b><small>${esc(t('app.ajustes.pet_aviso'))}</small></span><span class="ir" aria-hidden="true">&gt;</span></button></section>`;
}
