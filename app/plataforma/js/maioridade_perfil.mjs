// FlipKin · cartão de Maioridade no perfil e caixa na aba Você (#1652). Só desenho: a gravação é a de app.js (declararMaioridade → maior_declarado).
// A data da declaração só aparece na sessão em que ela foi feita: o banco ainda não a devolve ao app.
let quando = null;
export const lembrarDeclaracao = (iso) => { quando = iso || null; };

const SVG = (corpo) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${corpo}</svg>`;
const ALERTA = SVG('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>');
const VISTO = SVG('<circle cx="12" cy="12" r="10"/><path d="m8 12.5 2.8 2.8L16 9.5"/>');

// aceites: aceiteBruto() (maior_declarado boolean ou ausente); menor: aceiteMenor(). Sem a informação do banco, não há cartão.
export function cartaoMaioridade(aceites, menor, { t, esc, data }) {
  if (!aceites || typeof aceites.maior_declarado !== 'boolean') return '';
  const titulo = t('app.perfil.maior_titulo');
  if (aceites.maior_declarado) {
    return `<section class="cartao maior-cartao ok" id="cartaoMaioridade" aria-labelledby="maiorT"><span class="maior-ico">${VISTO}</span>
      <div class="maior-txt"><p class="rot">${esc(titulo)}</p><p id="maiorT"><b>${esc(t('app.perfil.maior_declarado'))}</b></p>${quando ? `<p class="fraco">${esc(t('app.perfil.maior_data', { data: data(quando) }))}</p>` : ''}</div>
      <button type="button" class="btn discreto sm maior-btn" data-acao="maior_retirar">${esc(t('app.perfil.maior_retirar'))}</button></section>`;
  }
  return `<section class="cartao maior-cartao pend" id="cartaoMaioridade" role="status" aria-labelledby="maiorT"><span class="maior-ico">${ALERTA}</span>
    <div class="maior-txt"><p class="rot">${esc(titulo)}</p><p id="maiorT"><b>${esc(t('app.perfil.maior_pendente'))}</b></p><p class="fraco">${esc(t('app.perfil.maior_pendente_d'))}</p></div>
    <button type="button" class="btn cheio maior-btn" data-acao="maior_declarar" aria-label="${esc(t('app.perfil.maior_pendente') + '. ' + t('app.perfil.maior_declarar'))}"${menor ? ' disabled' : ''}>${esc(t('app.perfil.maior_declarar'))}</button></section>`;
}

// Caixa da aba Você, logo depois do nascimento; grava o mesmo campo que o botão Declarar.
export function caixaMaioridade(aceites, menor, { t, esc }) {
  if (!aceites || typeof aceites.maior_declarado !== 'boolean') return '';
  return `<label class="campo largo maior-caixa"><input type="checkbox" id="pfMaior" data-maior="1" ${aceites.maior_declarado ? 'checked' : ''}${menor ? ' disabled' : ''}><span>${esc(t('app.perfil.maior_caixa'))}</span></label>`;
}
