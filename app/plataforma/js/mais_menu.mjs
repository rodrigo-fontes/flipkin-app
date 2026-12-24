import { t, num } from './textos.js?v=319ac94';
import { esc } from './ui.js?v=319ac94';

function cartao({ destino, titulo, resumo, cor, icone, progresso = '', selo = '' }) {
  return `<div class="mais-cartao cartao${progresso ? ' mais-destaque' : ''}" style="--mais-cor:${esc(cor)}">
    <button type="button" class="mais-destino" data-acao="sub" data-arg="${esc(destino)}">
      <span class="mais-icone">${icone(destino, cor)}</span>
      <span class="mais-texto"><b>${esc(titulo)}</b><small>${esc(resumo)}</small></span>
      ${selo}
    </button>
    <button type="button" class="mais-ajuda" data-acao="ajuda" data-arg="x_${esc(destino)}" aria-label="${esc(t('app.ajuda.titulo_ajuda', { tela: titulo }))}"><span aria-hidden="true">?</span></button>
    ${progresso}
  </div>`;
}

export function menuMais(E, web, icone, comConta = false) {
  const total = E.conquistas.length;
  const ganhas = E.conquistas.filter((c) => c.ganha).length;
  const contagem = t('app.conquistas.de', { n: num(ganhas), total: num(total) });
  const progresso = `<progress max="${total || 1}" value="${ganhas}" aria-label="${esc(contagem)}"></progress>`;
  const selo = web ? '' : `<span class="mais-selo">${esc(t('app.mais.so_web'))}</span>`;
  return `<div class="miolo mais-menu">
    <section aria-labelledby="mais-livros">
      <h2 class="rot" id="mais-livros">${esc(t('app.mais.meus_livros'))}</h2>
      <div class="mais-grade">
        ${cartao({ destino: 'mural', titulo: t('app.mais.mural'), resumo: t('app.mural.sub', { n: num(E.citacoes.length) }, E.citacoes.length), cor: '#ffd23f', icone })}
        ${cartao({ destino: 'notas', titulo: t('app.notas.titulo'), resumo: t('app.notas.sub', { n: num(E.notas.length) }, E.notas.length), cor: '#8f82ff', icone })}
      </div>
    </section>
    <section aria-labelledby="mais-progresso">
      <h2 class="rot" id="mais-progresso">${esc(t('app.mais.meu_progresso'))}</h2>
      <div class="mais-lista">
        ${cartao({ destino: 'conquistas', titulo: t('app.conquistas.titulo'), resumo: contagem, cor: '#e85a3c', icone, progresso })}
        ${cartao({ destino: 'retrospectiva', titulo: t('app.retro.titulo'), resumo: t('app.mais.retro'), cor: '#3aa6e8', icone })}
        ${cartao({ destino: 'estatisticas', titulo: t('app.estatisticas.titulo'), resumo: t('app.mais.numeros'), cor: '#4fae32', icone, selo })}
      </div>
    </section>
    ${comConta && !web ? cartao({ destino: 'aparelhos', titulo: t('app.pareamento.titulo'), resumo: t('app.mais.aparelhos'), cor: '#c9c2ff', icone }) : ''}
    <div class="mais-ajustes">
      <button type="button" class="btn sec" data-acao="sub" data-arg="ajustes">${esc(t('app.ajustes.titulo'))}</button>
      <button type="button" class="mais-ajuda" data-acao="ajuda" data-arg="x_ajustes" aria-label="${esc(t('app.ajuda.titulo_ajuda', { tela: t('app.ajustes.titulo') }))}"><span aria-hidden="true">?</span></button>
    </div>
    ${web ? '' : `<p class="fraco mais-nota">${esc(t('app.mais.aviso_web'))}</p>`}
  </div>`;
}
