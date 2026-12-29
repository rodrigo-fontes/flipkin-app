// FlipKin · folha Novidades com as Notas da atualização na língua atual do app (Issue #1981).
// Abre uma vez por atualização (chave local flipkin.novidades_vista), nunca sem notas, nunca para cadastro novo,
// sem número de versão e com etiqueta textual curta por pacote ("Reader" no lugar de "Aparelho").
import { NOVIDADES_ATUAL } from './novidades_dados.mjs?v=52dcec9';
import { textoAjudaTela } from './ajuda.mjs?v=52dcec9';

export const CHAVE_NOVIDADES = 'flipkin.novidades_vista';
const LINGUAS = ['pt', 'en', 'es'];

export function temNotasNovidades(dados = NOVIDADES_ATUAL) {
  return Boolean(dados && typeof dados.id === 'string' && dados.id && Array.isArray(dados.itens) && dados.itens.length > 0);
}

// Sem notas ou sem armazenamento: não abre (nunca incomoda sem conteúdo ou sem poder lembrar).
// ATENÇÃO: dados.id TEM de ser data no formato AAAA-MM-DD (validado por ferramentas/gerar_novidades.mjs),
// porque a comparação `v >= dados.id` abaixo é lexicográfica de texto.
export function precisaNovidades(arm = globalThis.localStorage, dados = NOVIDADES_ATUAL) {
  if (!temNotasNovidades(dados)) return false;
  try { const v = arm.getItem(CHAVE_NOVIDADES); return !(typeof v === 'string' && v >= dados.id); } catch (e) { return false; }
}

export function marcarNovidadesVista(arm = globalThis.localStorage, dados = NOVIDADES_ATUAL) {
  if (!dados || typeof dados.id !== 'string' || !dados.id) return;
  try { arm.setItem(CHAVE_NOVIDADES, dados.id); } catch (e) { /* sem armazenamento: não há como lembrar */ }
}

export const rotuloAreaNovidades = (t, area) => t('app.novidades.area.' + area);

// Prepara o diálogo modal de Novidades: rotula #folha pelo título, deixa irmãos de fundo inertes, foca #novTitulo e devolve o destravador.
export function ativarModalNovidades(folha) {
  if (!folha) return () => {};
  folha.setAttribute('aria-labelledby', 'novTitulo');
  const irmaos = folha.parentElement ? [...folha.parentElement.children] : [];
  const passeio = (el) => !!(el.classList && typeof el.classList.contains === 'function' && (el.classList.contains('tut-veu') || el.classList.contains('tut-holofote') || el.classList.contains('tut-x') || el.classList.contains('tut-dica') || el.classList.contains('dica-retro')));
  const inertes = irmaos.filter((el) => el !== folha && el.id !== 'veu' && el.id !== 'aviso' && !el.inert && !passeio(el));
  for (const el of inertes) el.inert = true;
  const titulo = folha.querySelector('#novTitulo');
  if (titulo) titulo.focus();
  let ativo = true;
  return () => {
    if (!ativo) return;
    ativo = false;
    for (const el of inertes) el.inert = false;
    if (folha.getAttribute('aria-labelledby') === 'novTitulo') folha.removeAttribute('aria-labelledby');
  };
}

const linhaNovidade = (t, esc, item, l) => `<li class="nov-item"><span class="nov-area" data-area="${esc(item.area)}">${esc(rotuloAreaNovidades(t, item.area))}</span><span class="nov-frase">${esc(item[l] || item.pt || '')}</span></li>`;

export function novidadesFolha(t, esc, lingua, dados = NOVIDADES_ATUAL) {
  if (!temNotasNovidades(dados)) return '';
  const l = LINGUAS.includes(lingua) ? lingua : 'pt';
  return `<div class="ap-cab"><h2 data-janela="novidades" id="novTitulo" tabindex="-1">${esc(t('app.novidades.titulo'))}</h2>
    <button class="as-ajuda" data-acao="politica_ajuda" aria-expanded="false" aria-controls="apAjuda" aria-label="${esc(t('app.assistente.ajuda_rotulo'))}">?</button>
    <button class="btn discreto sm nov-fechar" data-acao="fechar" aria-label="${esc(t('app.novidades.fechar'))}">×</button></div>
    <p class="fraco" id="apAjuda" hidden>${esc(textoAjudaTela('novidades', t))}</p>
    <p class="fraco" id="novIntro">${esc(t('app.novidades.intro'))}</p>
    <ul class="nov-lista" id="novLista" tabindex="0" aria-labelledby="novTitulo">${dados.itens.map((n) => linhaNovidade(t, esc, n, l)).join('')}</ul>
    <div class="aj-botoes"><button class="btn pri" data-acao="fechar">${esc(t('app.novidades.entendi'))}</button></div>`;
}
