// FlipKin · textos do app nas três línguas (textos/pt.json, en.json e es.json). Nenhum texto que a pessoa lê fica no código.
// t('app.painel.titulo') devolve o texto; variáveis entre chaves ({n}, {nome}); plural por { um, outros } com a contagem.
// Números e datas saem formatados na língua (Intl), como pede o README dos textos.

export const LINGUAS = ['pt', 'en', 'es'];
const LOCAIS = { pt: 'pt-BR', en: 'en-US', es: 'es-ES' };
let catalogo = {}, atual = 'pt';
const buscarPadrao = (u) => fetch(u).then((r) => r.json());
const promessas = new Map(), catalogos = new Map(), ouvintes = new Set();

// #2787: o mesmo catálogo não é baixado duas vezes na abertura (app e console). O catálogo carregado
// fica em memória por língua; `catalogosCarregados()` permite ao app entregá-lo ao console.
export async function carregarTextos(l, buscar = buscarPadrao) {
  const lingua = LINGUAS.includes(l) ? l : 'pt';
  let p = buscar === buscarPadrao ? promessas.get(lingua) : null;
  if (!p) {
    p = Promise.resolve().then(() => buscar(new URL(`../../../textos/${lingua}.json?v=90b389b`, import.meta.url)));
    if (buscar === buscarPadrao) promessas.set(lingua, p);
  }
  let cat;
  try { cat = await p; } catch (e) { if (buscar === buscarPadrao && promessas.get(lingua) === p) promessas.delete(lingua); throw e; }
  if (buscar === buscarPadrao) {
    catalogos.set(lingua, cat);
    for (const fn of [...ouvintes]) { try { fn(lingua); } catch (e) { /* ouvinte não derruba a carga */ } }
  }
  atual = lingua; catalogo = cat;
  document.documentElement.lang = LOCAIS[atual];
  return atual;
}
export const catalogosCarregados = () => Object.fromEntries(catalogos);
export function aoCarregarCatalogo(fn) {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}
export function usarCatalogo(cat, l = 'pt') { catalogo = cat; atual = l; }   // para testes
export const linguaAtual = () => atual;
export const localeAtual = () => LOCAIS[atual];
export const catalogoAtual = () => catalogo;

export function t(chave, vars = {}, contagem = null) {
  let s = chave.split('.').reduce((o, k) => (o == null ? o : o[k]), catalogo);
  if (s && typeof s === 'object') s = (contagem ?? vars.n) === 1 ? s.um : s.outros;
  if (typeof s !== 'string') return chave;
  return s.replace(/\{([a-z0-9_]+)\}/g, (_, v) => (v in vars ? vars[v] : `{${v}}`));
}
export const num = (n) => new Intl.NumberFormat(LOCAIS[atual]).format(n);
// Datas: 'curta' = 18 de mar.; 'longa' = 18 de mar. de 2027 (no formato de cada língua); 'diames' = 18 de março (com o ano quando não é o atual).
export function data(iso, jeito = 'longa') {
  if (!iso) return '—';
  const d = new Date(iso.slice(0, 10) + 'T12:00:00');
  const op = jeito === 'curta' ? { day: 'numeric', month: 'short' } : jeito === 'diames' ? { day: 'numeric', month: 'long', ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }) } : jeito === 'mes' ? { month: 'short' } : jeito === 'mesano' ? { month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric' };
  return new Intl.DateTimeFormat(LOCAIS[atual], op).format(d);
}
// As letras dos 7 dias que terminam em `fim` (o último é hoje).
export function diasDaSemana(fim) {
  const f = new Date((fim || new Date().toISOString()).slice(0, 10) + 'T12:00:00');
  return [...Array(7)].map((_, i) => new Intl.DateTimeFormat(LOCAIS[atual], { weekday: 'narrow' }).format(new Date(f.getTime() - (6 - i) * 864e5)));
}
