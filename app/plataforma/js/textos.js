// FlipKin · textos do app nas três línguas (textos/pt.json, en.json e es.json). Nenhum texto que a pessoa lê fica no código.
// t('app.painel.titulo') devolve o texto; variáveis entre chaves ({n}, {nome}); plural por { um, outros } com a contagem.
// Números e datas saem formatados na língua (Intl), como pede o README dos textos.

export const LINGUAS = ['pt', 'en', 'es'];
const LOCAIS = { pt: 'pt-BR', en: 'en-US', es: 'es-ES' };
let catalogo = {}, lingua = 'pt';

export async function carregarTextos(l, buscar = (u) => fetch(u).then((r) => r.json())) {
  lingua = LINGUAS.includes(l) ? l : 'pt';
  catalogo = await buscar(new URL(`../../../textos/${lingua}.json?v=9a887b6`, import.meta.url));
  document.documentElement.lang = LOCAIS[lingua];
  return lingua;
}
export function usarCatalogo(cat, l = 'pt') { catalogo = cat; lingua = l; }   // para testes
export const linguaAtual = () => lingua;
export const localeAtual = () => LOCAIS[lingua];
export const catalogoAtual = () => catalogo;

export function t(chave, vars = {}, contagem = null) {
  let s = chave.split('.').reduce((o, k) => (o == null ? o : o[k]), catalogo);
  if (s && typeof s === 'object') s = (contagem ?? vars.n) === 1 ? s.um : s.outros;
  if (typeof s !== 'string') return chave;
  return s.replace(/\{([a-z0-9_]+)\}/g, (_, v) => (v in vars ? vars[v] : `{${v}}`));
}
export const num = (n) => new Intl.NumberFormat(LOCAIS[lingua]).format(n);
// Datas: 'curta' = 18 de mar.; 'longa' = 18 de mar. de 2027 (no formato de cada língua); 'diames' = 18 de março (com o ano quando não é o atual).
export function data(iso, jeito = 'longa') {
  if (!iso) return '—';
  const d = new Date(iso.slice(0, 10) + 'T12:00:00');
  const op = jeito === 'curta' ? { day: 'numeric', month: 'short' } : jeito === 'diames' ? { day: 'numeric', month: 'long', ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }) } : jeito === 'mes' ? { month: 'short' } : jeito === 'mesano' ? { month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric' };
  return new Intl.DateTimeFormat(LOCAIS[lingua], op).format(d);
}
// As letras dos 7 dias que terminam em `fim` (o último é hoje).
export function diasDaSemana(fim) {
  const f = new Date((fim || new Date().toISOString()).slice(0, 10) + 'T12:00:00');
  return [...Array(7)].map((_, i) => new Intl.DateTimeFormat(LOCAIS[lingua], { weekday: 'narrow' }).format(new Date(f.getTime() - (6 - i) * 864e5)));
}
