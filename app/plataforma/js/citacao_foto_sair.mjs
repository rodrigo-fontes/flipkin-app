// FlipKin · citação por foto: a confirmação "Sair da citação?" e a pergunta do rascunho (Issue #1765, prévia aprovada). Só monta HTML.
import { t } from './textos.js?v=22ce51e';
import { esc } from './ui.js?v=22ce51e';

const ICO = {
  salvar: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  continuar: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  descartar: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  voltar: '<path d="M15 5l-7 7 7 7"/>',
  fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
};
export const sairIco = (k) => `<svg class="cf-ico" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
const bt = (acao, ico, chave, cls = 'btn sec sm', extra = '') => `<button type="button" class="${esc(cls)}" data-acao="${acao}"${extra}>${sairIco(ico)}<span>${esc(t(chave.includes('.') ? chave : 'app.cfoto.' + chave))}</span></button>`;

// O botão do alto: "Cancelar" no passo Marcar, "Voltar" no Conferir (44 px, junto do título).
export const cfTopoBotao = (n) => (n === 2 ? bt('cf_sair', 'fechar', 'sair_cancelar', 'cf-topo-bt') : n === 3 ? bt('cf_refazer', 'voltar', 'app.geral.voltar', 'cf-topo-bt') : '');

// A confirmação: título, texto, três botões e o aviso. role="alertdialog": o leitor de tela lê o título e as opções.
export const sairHtml = () => `<div class="cf-sair-veu"><div class="cf-sair" role="alertdialog" aria-modal="true" aria-labelledby="cfSairT" aria-describedby="cfSairD">
  <h2 id="cfSairT" tabindex="-1">${esc(t('app.cfoto.sair_titulo'))}</h2><p id="cfSairD">${esc(t('app.cfoto.sair_texto'))}</p>
  ${bt('cf_sair_salvar', 'salvar', 'sair_salvar', 'btn cf-sair-bt', ' data-foco-cf')}${bt('cf_sair_continuar', 'continuar', 'sair_continuar', 'btn sec sm cf-sair-bt')}${bt('cf_sair_descartar', 'descartar', 'sair_descartar', 'btn sec sm cf-sair-bt cf-perigo')}
  <p class="cf-sair-aviso">${esc(t('app.cfoto.sair_aviso'))}</p></div></div>`;

// Ao reabrir com rascunho guardado: "Continuar citação de hoje?".
export const retomarHtml = () => `<div class="cf cf-retomar"><div class="cf-meio"><div class="cf-sair" role="alertdialog" aria-labelledby="cfSairT" aria-describedby="cfSairD">
  <h2 id="cfSairT" tabindex="-1" data-foco-cf>${esc(t('app.cfoto.rascunho_titulo'))}</h2><p id="cfSairD">${esc(t('app.cfoto.rascunho_texto'))}</p></div></div>
  <div class="cf-botoes cf-rodape">${bt('cf_rasc_descartar', 'descartar', 'sair_descartar', 'btn sec sm cf-sair-bt cf-perigo')}${bt('cf_rasc_continuar', 'continuar', 'sair_continuar', 'btn sm cf-sair-bt')}</div></div>`;

// Põe a confirmação por cima do passo (dentro do mesmo .cf, antes do último </div>).
export const comSair = (html, cf) => (cf.sair ? html.replace(/<\/div>$/, sairHtml() + '</div>') : html);
