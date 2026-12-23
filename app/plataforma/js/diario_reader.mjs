import { t, data, num, localeAtual } from './textos.js?v=9745dbe';
import { esc } from './ui.js?v=9745dbe';

const texto = (chave, vars) => esc(t('app.retro.diario.' + chave, vars));

export function folhaDiarioReader(ano, resultado, falhou = false) {
  const anos = resultado ? [...new Set([ano, ...resultado.anos])].sort((a, b) => b - a) : [];
  const meses = new Intl.DateTimeFormat(localeAtual(), { month: 'short', timeZone: 'UTC' });
  const corpo = !resultado
    ? `<p class="fraco" role="${falhou ? 'alert' : 'status'}">${texto(falhou ? 'erro' : 'carregando')}</p>
      ${falhou ? `<button type="button" class="btn sec cheio" data-acao="reader_diario" data-arg="${esc(ano)}">${texto('tentar')}</button>` : ''}`
    : `<div class="seg" role="group" aria-label="${texto('anos')}">${anos.map((a) =>
      `<button type="button" aria-pressed="${a === ano}" data-acao="reader_diario" data-arg="${esc(a)}">${esc(a)}</button>`).join('')}</div>
      ${resultado.registros.length ? resultado.registros.map((r) => {
        const postais = new Map();
        for (const postal of r.postais) postais.set(postal.dia, (postais.get(postal.dia) || 0) + 1);
        const rotulo = (chave, n) => `<div class="item"><span>${texto(chave)}</span><strong>${esc(num(n))}</strong></div>`;
        return `<section class="cartao"><h3>${texto('resumo', { ano })}</h3>
          ${rotulo('dias', r.dias)}${rotulo('livros', r.livros)}${rotulo('postais', r.postais.length)}
          <details><summary>${texto('meses')}</summary>
            ${r.meses.map((n, i) => `<div class="item"><span>${esc(meses.format(new Date(Date.UTC(ano, i, 1))))}</span><strong>${esc(num(n))}</strong></div>`).join('')}
          </details>
          ${postais.size ? `<details><summary>${texto('datas')}</summary>
            ${[...postais].sort(([a], [b]) => b.localeCompare(a)).map(([dia, n]) =>
              `<div class="item"><time datetime="${esc(dia)}">${esc(data(dia, 'curta'))}</time><strong>${esc(num(n))}</strong></div>`).join('')}
          </details>` : ''}
        </section>`;
      }).join('') : `<p class="fraco" role="status">${texto('vazio')}</p>`}`;
  return `<h2 data-diario-reader>${texto('titulo')}</h2><p class="fraco">${texto('privado')}</p>
    ${corpo}<button class="btn cheio" data-acao="fechar">${esc(t('app.geral.voltar'))}</button>`;
}
