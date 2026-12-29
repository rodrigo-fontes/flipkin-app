// FlipKin · aviso único de que a política de privacidade mudou (Issue #1943; trecho do Aparelho FlipKin Reader, 18/12/2026).
// É AVISO, não aceite: não bloqueia, não tem caixa de marcar, e NÃO mexe em VERSAO_POLITICA de conta.js (subir aquela versão
// forçaria todas as contas a aceitar de novo; isso é consentimento). Só a data fica no aparelho (flipkin.politica_vista).
import { textoAjudaTela } from './ajuda.mjs?v=8491737';

export const VERSAO_AVISO_POLITICA = '2026-12-18';
export const CHAVE_AVISO_POLITICA = 'flipkin.politica_vista';
const LINGUAS = ['pt', 'en', 'es'];

export const urlPolitica = (lingua) => `https://flipkin.com.br/privacidade.html?lang=${LINGUAS.includes(lingua) ? lingua : 'pt'}`;

// A folha aparece quando a chave falta, ou é mais antiga que a versão do aviso. Sem armazenamento: não aparece (nunca incomoda sem poder lembrar).
export function precisaAvisoPolitica(arm = globalThis.localStorage) {
  try { const v = arm.getItem(CHAVE_AVISO_POLITICA); return !(typeof v === 'string' && v >= VERSAO_AVISO_POLITICA); } catch (e) { return false; }
}
export function marcarAvisoPolitica(arm = globalThis.localStorage) {
  try { arm.setItem(CHAVE_AVISO_POLITICA, VERSAO_AVISO_POLITICA); } catch (e) { /* sem armazenamento: não há como lembrar */ }
}

// t(chave) e esc vêm de quem chama. A janela é marcada com data-janela para o fechar contar como visto.
export function avisoPoliticaFolha(t, esc, lingua) {
  return `<div class="ap-cab"><h2 data-janela="aviso_politica" id="apTitulo" tabindex="-1">${esc(t('app.aviso_politica.titulo'))}</h2>
    <button class="as-ajuda" data-acao="politica_ajuda" aria-expanded="false" aria-controls="apAjuda" aria-label="${esc(t('app.assistente.ajuda_rotulo'))}">?</button>
    <button class="btn discreto sm" data-acao="fechar" aria-label="${esc(t('app.aviso_politica.fechar'))}">×</button></div>
    <p class="fraco" id="apTexto">${esc(t('app.aviso_politica.corpo'))}</p>
    <p class="fraco" id="apAjuda" hidden>${esc(textoAjudaTela('aviso_politica', t))}</p>
    <div class="aj-botoes"><a class="btn sec" data-acao="politica_ver" href="${esc(urlPolitica(lingua))}" target="_blank" rel="noopener">${esc(t('app.aviso_politica.ver'))}</a>
    <button class="btn pri" data-acao="fechar">${esc(t('app.aviso_politica.entendi'))}</button></div>`;
}
