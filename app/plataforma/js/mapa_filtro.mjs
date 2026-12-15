// FlipKin · filtro do Mapa (#1698): TODOS OS TEMPOS (padrão: tudo o que já foi lido ou planejado, avulsos incluídos) e NO ROTEIRO
// (só os livros dos roteiros que existem; avulsos ficam de fora). Sem nenhum roteiro, NO ROTEIRO mostra um convite para criar um.
import * as D from './dados.js?v=0c6a088';
import { t } from './textos.js?v=0c6a088';
import { esc } from './ui.js?v=0c6a088';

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
