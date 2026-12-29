// FlipKin · "terminei o livro no Reader" (Issue #1957, parte B: app). Lógica pura e HTML das folhas; app.js só liga os botões.
// Contrato do servidor (parte A, flipkin-ereader docs/contrato-conclusao-reader.md): o estado do app traz `conclusoes_reader`
// (lista de { conclusao_id, livro_id, titulo, estado: 'concluido'|'desfeito', versao, relogio_incerto, concluido_em }); a ação
// `reader_conclusao_desfazer` { conclusao_id, versao } devolve resultado.ok ou resultado.erro 'conclusao_mudou'; o ritual guarda cada
// passo por `reader_conclusao_ritual` { conclusao_id, passo: 'nota'|'frase'|'recomenda', valor } (mesmo id, sem duplicar).
import { emblema } from '../marca/logo.mjs?v=26d4f06';
import { textoAjudaTela } from './ajuda.mjs?v=26d4f06';
export const CHAVE_VISTOS = 'flipkin.conclusoes_vistas';
export const PASSOS_RITUAL = ['nota', 'frase', 'recomenda'];
const MAX_VISTOS = 200;

// Título: o do servidor; se vier vazio, o do livro na estante (o servidor pode mandar titulo null).
const tituloNoEstado = (E, id) => { for (const l of [...(E.avulsos || []), ...(E.desejos || []), ...(E.roteiros || []).flatMap((r) => (r.estado_app && r.estado_app.livros) || [])]) if (l && l.livro_id === id && l.titulo) return l.titulo; return ''; };
const lista = (E) => (E && Array.isArray(E.conclusoes_reader) ? E.conclusoes_reader : []).filter((c) => c && typeof c.conclusao_id === 'string' && c.conclusao_id)
  .map((c) => (typeof c.titulo === 'string' && c.titulo ? c : { ...c, titulo: tituloNoEstado(E, c.livro_id) }));
export const vistosLer = (arm = globalThis.localStorage) => { try { const v = JSON.parse(arm.getItem(CHAVE_VISTOS) || '[]'); return new Set(Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []); } catch (e) { return new Set(); } };
export function vistoMarcar(ids, arm = globalThis.localStorage) {
  try { const s = vistosLer(arm); for (const id of ids) s.add('visto:' + id); arm.setItem(CHAVE_VISTOS, JSON.stringify([...s].slice(-MAX_VISTOS))); } catch (e) { /* sem armazenamento: não há como lembrar */ }
}
// Conclusões de pé: o servidor confirmou, ninguém desfez e o relógio do aparelho não ficou em dúvida (retido: não mostra nada, decisão P3).
export const conclusoesDePe = (E) => lista(E).filter((c) => c.estado === 'concluido' && c.relogio_incerto !== true);
// O aviso sai só para as de pé que ainda não foram vistas (`visto:<id>`); sem armazenamento: nunca incomoda.
export function conclusoesParaAviso(E, arm = globalThis.localStorage) {
  try { arm.getItem(CHAVE_VISTOS); } catch (e) { return []; }
  const v = vistosLer(arm); return conclusoesDePe(E).filter((c) => !v.has('visto:' + c.conclusao_id));
}
export const conclusaoDoLivro = (E, livroId) => conclusoesDePe(E).find((c) => c.livro_id === livroId) || null;

// chamar(acao, valor) → resultado do servidor. Devolve 'ok' | 'mudou' | 'rede' | 'erro'.
export async function desfazerConclusao(chamar, c) {
  try {
    const r = await chamar('reader_conclusao_desfazer', { conclusao_id: c.conclusao_id, versao: c.versao });
    if (r && r.ok === true) return 'ok';
    return r && r.erro === 'conclusao_mudou' ? 'mudou' : 'erro';
  } catch (e) { return 'rede'; }
}
export async function ritualGuardar(chamar, c, passo, valor) {
  try { const r = await chamar('reader_conclusao_ritual', { conclusao_id: c.conclusao_id, passo, valor }); return !!(r && r.ok === true); } catch (e) { return false; }
}
// A nota é de 0 a 100 (igual ao bot); devolve o número ou null.
export const lerNota = (txt) => { const s = String(txt ?? '').trim(); if (!/^\d{1,3}$/.test(s)) return null; const n = +s; return n >= 0 && n <= 100 ? n : null; };
// As perguntas vêm das chaves do ritual do bot (ritual.pergunta_*), sem o HTML e sem o "1/3 ·" (o app mostra o passo à parte).
export const perguntaRitual = (t, passo, titulo) => String(t('ritual.pergunta_' + passo, { titulo })).replace(/<[^>]*>/g, '').replace(/^\s*\d\/\d\s*·\s*/, '').trim();

const CONFETES = 14;
export const confeteHtml = () => `<div class="cr-confete" aria-hidden="true">${Array.from({ length: CONFETES }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>`;

const linhaConclusao = (t, esc, c) => `<li class="cr-linha"><span class="cr-tit">${esc(c.titulo)}</span>
  <span class="aj-botoes"><button class="btn pri sm" data-acao="conclusao_celebrar" data-id="${esc(c.conclusao_id)}">${esc(t('app.conclusao_reader.celebrar'))}</button>
  <button class="btn sec sm" data-acao="conclusao_desfazer" data-id="${esc(c.conclusao_id)}">${esc(t('app.conclusao_reader.desfazer'))}</button></span></li>`;
export function avisoConclusaoFolha(t, esc, itens) {
  const um = itens.length === 1;
  const titulo = um ? t('app.conclusao_reader.titulo', { titulo: itens[0].titulo }) : t('app.conclusao_reader.varios', { n: itens.length });
  return `<div class="ap-cab"><h2 data-janela="conclusao_reader" id="crTitulo" tabindex="-1">${esc(titulo)}</h2>
    <button class="as-ajuda" data-acao="politica_ajuda" aria-expanded="false" aria-controls="apAjuda" aria-label="${esc(t('app.assistente.ajuda_rotulo'))}">?</button>
    <button class="btn discreto sm" data-acao="fechar" aria-label="${esc(t('app.conclusao_reader.fechar'))}">×</button></div>
    <p class="fraco" id="apAjuda" hidden>${esc(textoAjudaTela('conclusao_reader', t))}</p>
    <ul class="cr-lista" id="crLista">${itens.map((c) => linhaConclusao(t, esc, c)).join('')}</ul>`;
}
export const confirmaDesfazerFolha = (t, esc, c, ocupado = false) => `<h2 id="crTitulo" tabindex="-1">${esc(t('app.conclusao_reader.desfazer'))}</h2>
  <p>${esc(t('app.conclusao_reader.desfazer_confirma', { titulo: c.titulo }))}</p>
  <p class="cr-msg" id="crMsg" role="status" aria-live="polite"></p>
  <div class="aj-botoes"><button class="btn perigo" data-acao="conclusao_desfazer_ok" data-id="${esc(c.conclusao_id)}"${ocupado ? ' aria-busy="true" disabled' : ''}>${esc(t(ocupado ? 'app.conclusao_reader.desfazendo' : 'app.conclusao_reader.desfazer'))}</button>
  <button class="btn discreto" data-acao="fechar"${ocupado ? ' disabled' : ''}>${esc(t('app.geral.cancelar'))}</button></div>`;
export function ritualConclusaoFolha(t, esc, c, passo = 1, { festa = false, erro = false } = {}) {
  const k = PASSOS_RITUAL[passo - 1];
  const campo = passo === 1
    ? `<input class="cr-campo" id="crResposta" type="number" inputmode="numeric" min="0" max="100" aria-label="${esc(t('app.conclusao_reader.resposta'))}" aria-describedby="crPergunta">`
    : `<textarea class="cr-campo" id="crResposta" rows="2" maxlength="500" aria-label="${esc(t('app.conclusao_reader.resposta'))}" aria-describedby="crPergunta"></textarea>`;
  return `${festa ? confeteHtml() : ''}<div class="cr-ritual" data-passo="${esc(passo)}">
    <div class="cr-festa" aria-hidden="true">${emblema({ largura: 56, animado: true })}</div>
    <h2 id="crTitulo" tabindex="-1">${esc(c.titulo)}</h2>
    <p class="fraco" id="crPasso" role="status" aria-live="polite">${esc(t('app.conclusao_reader.passo', { n: passo }))}</p>
    <p class="forte" id="crPergunta">${esc(perguntaRitual(t, k, c.titulo))}</p>${campo}
    <p class="cr-msg" id="crMsg" role="alert">${erro ? esc(t(passo === 1 ? 'ritual.nota_invalida' : 'app.conclusao_reader.ritual_erro').replace(/\s*\(\/pular\)/, '')) : ''}</p>
    <div class="aj-botoes"><button class="btn pri" data-acao="conclusao_ritual_prox" data-id="${esc(c.conclusao_id)}" data-arg="${esc(passo)}">${esc(t('app.conclusao_reader.proximo'))}</button>
    <button class="btn discreto" data-acao="conclusao_ritual_pular" data-id="${esc(c.conclusao_id)}">${esc(t('app.tutorial.pular'))}</button></div></div>`;
}
export const ritualFimFolha = (t, esc, c) => `<h2 id="crTitulo" tabindex="-1">${esc(c.titulo)}</h2><p>${esc(String(t('ritual.fim')))}</p>
  <div class="aj-botoes"><button class="btn pri" data-acao="fechar">${esc(t('app.geral.continuar'))}</button></div>`;
