// FlipKin · peças do Estúdio de Criação (#1357): a parte sem tela. Rascunho automático no navegador, busca, nomes de arquivo,
// medidas e a folha de impressão. Função pura sempre que dá; a loja (localStorage) entra por parâmetro para os testes.
import { MODELOS, TIPOS, arquivos, medidasDe, modelosDoTipo, normalizarPeca, novaPeca, obterModelo } from './modelos.mjs?v=2ad1463';
import { criarEstadoEstudioPadrao } from './admin_estudio.mjs?v=2ad1463';

// O editor de fundo, moldura e foto (canvas) também é uma peça salva; ele não vem de modelos.mjs.
export const LIVRE = 'post-livre';
export const PARA_IMPRIMIR = new Set(['cartao', 'marcapagina', 'adesivo']);
export const tipoDe = (modelo) => (modelo === LIVRE ? 'post' : (obterModelo(modelo) || {}).tipo || '');
export const CAMPOS_ACABAMENTO = new Set(['verniz', 'vernizArea']);

const FOTO = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
// Estado do Post livre: só as chaves conhecidas, com o tipo do padrão; a foto só se for imagem de verdade.
export function limparLivre(dados) {
  const base = criarEstadoEstudioPadrao(), d = dados && typeof dados === 'object' ? dados : {};
  for (const k of Object.keys(base)) if (Object.hasOwn(d, k) && typeof d[k] === typeof base[k]) base[k] = typeof d[k] === 'string' ? d[k].slice(0, 300) : d[k];
  base.foto = typeof d.foto === 'string' && FOTO.test(d.foto) ? d.foto : '';
  return base;
}
// Tudo o que vem do banco ou do navegador passa por aqui. null = modelo que esta versão do Painel não conhece.
export function limparPeca(p) {
  if (!p || typeof p !== 'object') return null;
  if (p.modelo === LIVRE) return { v: 1, modelo: LIVRE, nome: String(p.nome || '').slice(0, 80), dados: limparLivre(p.dados) };
  return normalizarPeca(p);
}

// Troca de layout: leva o que a pessoa mudou e deixa o resto com o padrão do modelo novo.
export function mudarModelo(peca, novo, guardados = {}) {
  const antes = obterModelo(peca.modelo);
  for (const c of antes ? antes.campos : []) if (peca.dados[c.id] !== c.padrao) guardados[c.id] = peca.dados[c.id]; else delete guardados[c.id];
  return { peca: novaPeca(novo, peca.nome, guardados), guardados };
}

// ---------- rascunho no navegador ----------
export const CHAVE_RASCUNHOS = 'flipkin_estudio_rascunhos_v1';
const MAX_RASCUNHOS = 10;
const lerTudo = (loja) => { try { const x = JSON.parse(loja.getItem(CHAVE_RASCUNHOS) || '[]'); return Array.isArray(x) ? x : []; } catch { return []; } };
// Um rascunho por peça (chave = id da conta, ou 'nova-…' enquanto não foi salva) e por banco (teste e produção não se misturam).
export function lerRascunhos(banco, loja = globalThis.localStorage) {
  return lerTudo(loja).filter((r) => r && r.banco === banco && typeof r.chave === 'string').map((r) => { const p = limparPeca(r); return p && { ...p, chave: r.chave, id: r.id || null, em: r.em || null }; }).filter(Boolean);
}
// true = guardado; false = o navegador recusou (sem espaço ou modo privado) e a tela avisa.
export function guardarRascunho(banco, r, loja = globalThis.localStorage) {
  const resto = lerTudo(loja).filter((x) => !(x && x.banco === banco && x.chave === r.chave));
  try { loja.setItem(CHAVE_RASCUNHOS, JSON.stringify([{ banco, chave: r.chave, id: r.id || null, em: r.em, modelo: r.modelo, nome: r.nome, dados: r.dados }, ...resto].slice(0, MAX_RASCUNHOS))); return true; }
  catch { return false; }
}
export function apagarRascunho(banco, chave, loja = globalThis.localStorage) {
  try { loja.setItem(CHAVE_RASCUNHOS, JSON.stringify(lerTudo(loja).filter((x) => !(x && x.banco === banco && x.chave === chave)))); } catch { /* sem loja */ }
}

// ---------- lista ----------
const semAcento = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function filtrar(itens, { tipo = '', busca = '' } = {}) {
  const b = semAcento(busca).trim();
  return itens.filter((p) => (!tipo || tipoDe(p.modelo) === tipo) && (!b || semAcento(p.nome).includes(b)));
}
export const contagens = (itens) => TIPOS.map((x) => ({ ...x, n: itens.filter((p) => tipoDe(p.modelo) === x.id).length })).filter((x) => x.n);
// O que a tela Nova peça mostra: um por tipo de impresso e de assinatura; nos posts, cada modelo é um começo diferente.
export function comecos() {
  const grupos = new Map();
  for (const x of TIPOS) {
    const itens = x.id === 'post' ? [...modelosDoTipo('post').map((m) => ({ modelo: m.id, nome: m.nome })), { modelo: LIVRE, nome: '' }]
      : modelosDoTipo(x.id).slice(0, 1).map((m) => ({ modelo: m.id, nome: x.nome }));
    if (itens.length) grupos.set(x.grupo, [...(grupos.get(x.grupo) || []), ...itens]);
  }
  return [...grupos].map(([grupo, itens]) => ({ grupo, itens }));
}

// ---------- arquivos ----------
export const nomeDeArquivo = (nome) => semAcento(nome).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'peca-flipkin';
export const PPP = 300;   // pontos por polegada do PNG dos impressos
// Os arquivos da peça com o nome que a pessoa deu: "cartao-do-evento-frente-96x56mm.svg".
export function arquivosDaPeca(peca) {
  const base = nomeDeArquivo(peca.nome);
  return arquivos(peca.modelo, peca.dados).map((a) => ({ ...a, nome: a.tipo === 'html' ? `${base}.html` : `${base}-${a.chave}-${a.largura}x${a.altura}${a.unidade}.svg` }));
}
export function pixels(peca) {
  const m = medidasDe(peca.modelo, peca.dados), k = m.unidade === 'mm' ? PPP / 25.4 : 1;
  return { w: Math.round(m.largura * k), h: Math.round(m.altura * k) };
}
export const comoImagem = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// PDF sem biblioteca: a impressão do navegador ("Salvar como PDF") já escreve vetor, na medida exata do @page, e as letras são curvas,
// então não há fonte para embutir. jsPDF + svg2pdf somariam perto de 500 KB só para refazer isso, com degradê e máscara piores.
// Cada arquivo vira uma página do tamanho dele (com a sangria). A cor sai em RGB: a gráfica converte, como no PDF já aprovado.
export function cssImpressao(lista) {
  const { largura, altura } = lista[0], [l, a] = [Number(largura), Number(altura)];
  return `@page{size:${l}mm ${a}mm;margin:0}@media screen{#pecas-impressao{position:absolute;left:-9999px;top:0;width:${l}mm}}`
    + `@media print{html,body{margin:0!important;padding:0!important;background:#fff!important}body>*:not(#pecas-impressao){display:none!important}`
    + `#pecas-impressao img{display:block;width:${l}mm;height:${a}mm;break-after:page;break-inside:avoid;print-color-adjust:exact;-webkit-print-color-adjust:exact}#pecas-impressao img:last-child{break-after:auto}}`;
}
export const todosOsModelos = () => [...MODELOS.map((m) => m.id), LIVRE];

// O estúdio anterior guardava um rascunho só, em outra chave: vira um rascunho de Post livre e a chave velha sai.
const CHAVE_ANTIGA = 'flipkin_admin_estudio_rascunho_v1';
export function recolherAntigo(banco, loja = globalThis.localStorage) {
  try {
    const x = JSON.parse(loja.getItem(CHAVE_ANTIGA) || 'null'); if (!x) return;
    const igual = JSON.stringify(limparLivre(x)) === JSON.stringify(limparLivre({}));
    if (igual || guardarRascunho(banco, { chave: 'nova-antigo', em: new Date().toISOString(), modelo: LIVRE, nome: x.titulo ? String(x.titulo).slice(0, 80) : 'Post', dados: limparLivre(x) }, loja)) loja.removeItem(CHAVE_ANTIGA);
  } catch { /* sem loja ou rascunho ilegível */ }
}
