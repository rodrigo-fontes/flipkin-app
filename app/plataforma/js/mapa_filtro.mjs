// FlipKin · filtro do Mapa (#1698): TODOS OS TEMPOS (padrão: tudo o que já foi lido ou planejado, avulsos incluídos) e NO ROTEIRO
// (só os livros dos roteiros que existem; avulsos ficam de fora). Sem nenhum roteiro, NO ROTEIRO mostra um convite para criar um.
import * as D from './dados.js?v=98357ba';
import { t } from './textos.js?v=98357ba';
import { esc } from './ui.js?v=98357ba';

export const FILTROS_MAPA = ['todos', 'roteiro'];
export const filtroMapaValido = (f) => (FILTROS_MAPA.includes(f) ? f : 'todos');

// Os livros do filtro: todos, ou só os dos roteiros vivos (fora da lixeira).
export const livrosDoFiltro = (E, filtro) => (filtro === 'roteiro'
  ? D.vivos(E).flatMap((r) => r.estado_app.livros)
  : D.todosLivros(E));

export const temRoteiro = (E) => D.vivos(E).length > 0;

// Mesma conta de D.passaporte, mas sobre os livros do filtro.
export function passaporteDoFiltro(E, filtro) {
  const ls = livrosDoFiltro(E, filtro), pais = (l) => D.paisDoMapa(l);
  const vistos = [...new Set(ls.filter((l) => D.conclusoesDoLivro(E, l) > 0).map(pais).filter(Boolean))];
  return { vistos, planejados: [...new Set(ls.map(pais).filter(Boolean))].filter((p) => !vistos.includes(p)) };
}

export function chipsMapa(filtro) {
  const chip = (k, rotulo, aria) => `<button class="chip" aria-pressed="${filtro === k}" aria-label="${esc(t(aria))}" data-acao="mapa_filtro" data-arg="${k}">${esc(t(rotulo))}</button>`;
  return `<div class="chips mapa-filtro" role="group" aria-label="${esc(t('app.mapa.filtro'))}">${chip('todos', 'app.mapa.f_todos', 'app.mapa.f_todos_aria')}${chip('roteiro', 'app.mapa.f_roteiro', 'app.mapa.f_roteiro_aria')}</div>`;
}

export const vazioRoteiro = () => `<section class="vazio mapa-vazio"><h2 class="forte">${esc(t('app.mapa.vazio_titulo'))}</h2><p class="fraco">${esc(t('app.mapa.vazio_roteiro'))}</p><button class="btn" data-acao="novo">${esc(t('app.mapa.vazio_botao'))}</button></section>`;

// Marcas LIDO e NO ROTEIRO (#1734): chips de filtro do passaporte e do mapa. Sem marca, tudo; com marca, só o marcado
// (LIDO = países já lidos; NO ROTEIRO = países só planejados). Os dois juntos mostram tudo.
export const MARCAS_MAPA = ['lido', 'roteiro'];
export const marcasValidas = (m) => (Array.isArray(m) ? MARCAS_MAPA.filter((k) => m.includes(k)) : []);
export const alternarMarca = (m, k) => { const a = marcasValidas(m); return MARCAS_MAPA.includes(k) ? (a.includes(k) ? a.filter((x) => x !== k) : marcasValidas([...a, k])) : a; };
export function aplicarMarcas({ vistos, planejados }, marcas) {
  const m = marcasValidas(marcas);
  if (!m.length) return { vistos, planejados };
  return { vistos: m.includes('lido') ? vistos : [], planejados: m.includes('roteiro') ? planejados : [] };
}
export function chipsMarcas(marcas) {
  const m = marcasValidas(marcas);
  const chip = (k, rotulo, aria) => `<button class="chip chip-marca chip-marca-${k}" aria-pressed="${m.includes(k)}" aria-label="${esc(t(aria))}" data-acao="mapa_marca" data-arg="${k}"><i aria-hidden="true"></i>${esc(t(rotulo))}</button>`;
  return `<div class="chips mapa-filtro mapa-marcas" role="group" aria-label="${esc(t('app.mapa.marcas'))}">${chip('lido', 'app.mapa.leg_lido', 'app.mapa.marca_lido_aria')}${chip('roteiro', 'app.mapa.leg_roteiro', 'app.mapa.marca_roteiro_aria')}</div>`;
}
export const nadaMarcado = () => `<p class="fraco mapa-nada">${esc(t('app.mapa.marca_vazio'))}</p>`;
// Só avisa "nada com essa marca" se há marca ativa e nada a mostrar; sem marca, vale o estado vazio normal do mapa.
export const avisoNadaMarcado = (mostrados, marcas) => (!mostrados && marcasValidas(marcas).length ? nadaMarcado() : '');
