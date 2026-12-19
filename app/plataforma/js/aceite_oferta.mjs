// FlipKin · oferta de aceite da IA e da voz no app (Issue #1446). Só monta HTML; o texto base é o rascunho do advogado,
// com {o_que} e a linha "sem o aceite" preenchidos por recurso (voz, ia = perguntas e notas, foto = recorte da foto).
// O aviso só aparece quando a pessoa tenta usar a função; cada recurso tem o seu botão de aceite e "Agora não" não volta sozinho.
import { t } from './textos.js?v=e1c62dc';
import { esc } from './ui.js?v=e1c62dc';

export const RECURSOS_OFERTA = ['voz', 'ia', 'foto'];

export function ofertaHtml(k) {
  const base = t('app.oferta.texto', { o_que: t('app.oferta.o_que_' + k) });
  return `<p>${esc(base)}</p>${k === 'voz' ? `<p>${esc(t('app.oferta.guarda_voz'))}</p>` : ''}<p class="fraco">${esc(t('app.oferta.sem_' + k))}</p>`;
}

// A folha de ligar um recurso em Ajustes e a do console: mesmo texto, um recurso por vez.
export function ofertaFolhaTexto(recurso) {
  return RECURSOS_OFERTA.includes(recurso) && recurso !== 'foto' ? ofertaHtml(recurso) : '';
}

// Nota por voz sem aceite: um bloco por recurso que falta, cada um com o seu botão (nunca uma caixa só).
export function vozAceiteHtml(v) {
  const faltam = (v.faltam && v.faltam.length ? v.faltam : ['voz', 'ia']).filter((k) => k === 'voz' || k === 'ia');
  const blocos = faltam.map((k) => `<section class="voz-aceite" aria-label="${esc(t('app.oferta.titulo_' + k))}"><p class="forte">${esc(t('app.oferta.titulo_' + k))}</p>${ofertaHtml(k)}
    <button class="btn sm" data-arg="${esc(k)}" data-acao="voz_aceitar"${v.ocupado ? ' disabled aria-busy="true"' : ''}>${esc(t('app.oferta.aceitar_' + k))}</button></section>`).join('');
  return `<div class="voz-caixa"><p class="forte">${esc(t('app.voz.aceite_titulo'))}</p><p>${esc(t('app.voz.aceite_texto'))}</p>${blocos}
    <div class="voz-botoes"><button class="btn discreto sm" data-acao="voz_cancelar">${esc(t('app.oferta.agora_nao'))}</button></div></div>`;
}
