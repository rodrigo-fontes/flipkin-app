// Corpo da tela Estatísticas (#1623): cartão principal, estado vazio, comparação com o mês anterior, valores sempre
// visíveis e destaque quando há só um ou dois países/autores. Só usa o que o app já tem; telas.js passa os dados e os
// pedaços visuais (para não haver import circular).
import { t, num, data, localeAtual } from './textos.js?v=4549d8e';
import { esc } from './ui.js?v=4549d8e';

const compacto = (n) => { try { return new Intl.NumberFormat(localeAtual(), { notation: 'compact', maximumFractionDigits: 1 }).format(n); } catch (e) { return String(n); } };
const mesAnterior = (m) => { const d = new Date(m + '-15T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() - 1); return d.toISOString().slice(0, 7); };
const pag = (n) => t('unidades.paginas', { n: num(n) }, n);

// Frase da comparação com o mês anterior; vazia se não houve leitura nele (nada a comparar).
export function comparacao(porMes, mesAtual) {
  const ant = mesAnterior(mesAtual), atual = porMes[mesAtual] || 0, antes = porMes[ant] || 0;
  if (!antes) return '';
  const mes = data(ant + '-15', 'mesano'), dif = atual - antes;
  if (!dif) return t('app.estatisticas.comp_igual', { mes });
  return t(dif > 0 ? 'app.estatisticas.comp_mais' : 'app.estatisticas.comp_menos', { n: pag(Math.abs(dif)), mes });
}

// Resumo em texto do gráfico de meses, para o leitor de tela.
export function resumoMeses(meses, porMes) {
  return t('app.estatisticas.por_mes') + ': ' + meses.map((m) => `${data(m + '-15', 'mesano')}: ${pag(porMes[m])}`).join('; ');
}

function destaque(rot, bandeira, nome, n) {
  return `<section class="cartao est-destaque"><p class="rot">${esc(rot)}</p><p class="forte">${bandeira ? `<em class="bandeira" aria-hidden="true">${esc(bandeira)}</em> ` : ''}${esc(nome)}</p><p class="fraco">${esc(t('app.estatisticas.livros_n', { n: num(n) }, n))}</p></section>`;
}

function barras(pares, nome, bandeira) {
  return `<div class="hbarras">${pares.map(([k, v]) => `<div class="hb"><span>${bandeira(k) ? `<em class="bandeira" aria-hidden="true">${esc(bandeira(k))}</em> ` : ''}${esc(nome(k))}</span><i style="width:${Math.round((v / pares[0][1]) * 100)}%"></i><b>${num(v)}</b></div>`).join('')}</div>`;
}

const lista = (rot, pares, nome, bandeira, rotDestaque) => {
  if (!pares.length) return '';
  if (pares.length <= 2) return pares.map(([k, v]) => destaque(rotDestaque, bandeira(k), nome(k), v)).join('');
  return `<section class="cartao"><p class="rot">${esc(rot)}</p>${barras(pares, nome, bandeira)}</section>`;
};

// d: { lidos, paginas, dias, paises, autores, porMes, meses, hoje, passados, seq }; v: { tile, icone, bandeira, nomePais }
export function corpoEstatisticas(d, v) {
  if (!d.lidos && !d.paginas) {
    return `<section class="vazio est-vazio">${v.icone('estatisticas', '#8f82ff')}<h2 class="forte">${esc(t('app.estatisticas.vazio_titulo'))}</h2><p class="fraco">${esc(t('app.estatisticas.vazio_frase'))}</p><button class="btn" data-acao="registrar">${esc(t('app.estatisticas.vazio_botao'))}</button></section>`;
  }
  const comp = comparacao(d.porMes, d.hoje.slice(0, 7)), max = Math.max(1, ...Object.values(d.porMes));
  const chips = [comp ? `<span class="est-chip">${esc(comp)}</span>` : '', d.seq > 0 ? `<span class="est-chip">${esc(t('app.estatisticas.seguidos', { dias: t('unidades.dias', { n: num(d.seq) }, d.seq) }))}</span>` : ''].join('');
  const mMax = d.meses.reduce((a, m) => (d.porMes[m] > (d.porMes[a] || 0) ? m : a), d.meses[0]);
  const maior = d.porMes[mMax] ? `<p class="est-maior">${esc(t('app.estatisticas.maior_mes', { mes: data(mMax + '-15', 'mesano'), n: pag(d.porMes[mMax]) }))}</p>` : '';
  const colunas = d.meses.map((m) => { const n = d.porMes[m]; return `<div class="col${d.meses.length - d.meses.indexOf(m) > 8 ? ' col-antiga' : ''}"><b class="v">${n ? esc(compacto(n)) : ''}</b><span style="height:${n ? Math.max(3, Math.round((n / max) * 120)) : 2}px;--p:${n ? Math.max(3, Math.round((n / max) * 100)) : 2}"></span><small>${esc(data(m + '-15', 'mes').replace('.', ''))}</small></div>`; }).join('');
  return `<p class="fraco">${esc(t('app.estatisticas.divisao', { no: num(d.lidos - d.passados), antes: num(d.passados), total: num(d.lidos) }))}</p>${d.passados ? `<p class="fraco">${esc(t('app.estatisticas.nota_passado', { n: num(d.passados), no: num(d.lidos - d.passados) }, d.passados))}</p>` : ''}
    <section class="cartao heroi est-heroi"><p class="rot">${esc(t('app.estatisticas.paginas'))}</p><p class="est-grande">${num(d.paginas)}</p><p class="fraco">${esc(t('app.estatisticas.apoio', { dias: t('unidades.dias', { n: num(d.dias) }, d.dias) }))}</p>${chips ? `<p class="est-chips">${chips}</p>` : ''}</section>
    <div class="est-apoio">${v.tile(t('app.estatisticas.lidos'), num(d.lidos), 'estante', '#ffd23f')}${v.tile(t('app.estatisticas.paises'), num(d.paises.length), 'mapa', '#3aa6e8')}${v.tile(t('app.estatisticas.dias'), num(d.dias), 'calendario', '#4fae32')}</div>
    <section class="cartao est-meses"><p class="rot est-rot-meses">${esc(t('app.estatisticas.por_mes'))}</p>${maior}
      <div class="colunas" role="img" aria-label="${esc(resumoMeses(d.meses, d.porMes))}">${colunas}</div></section>
    <div class="par">${lista(t('app.estatisticas.por_pais'), d.paises.slice(0, 8), v.nomePais, v.bandeira, t('app.estatisticas.pais_destaque'))}${lista(t('app.estatisticas.autores'), d.autores, (k) => k, () => '', t('app.estatisticas.autor_destaque'))}</div>`;
}
