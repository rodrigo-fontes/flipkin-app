// FlipKin · peças puras do painel do administrador (#652): formatação, estatística do ping e os gráficos em SVG. Sem DOM, para testar.
import { icoSecao } from './admin_icones.mjs?v=22ce51e';
import { t } from './textos.js?v=22ce51e';
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const num = (n) => (n == null || Number.isNaN(Number(n)) ? '—' : Number(n).toLocaleString('pt-BR'));
export const pct = (a, b, casas = 0) => (b > 0 ? (100 * a / b).toFixed(casas).replace('.', ',') + '%' : '—');
export function bytes(n) {
  const v = Number(n); if (!Number.isFinite(v) || v < 0) return '—';
  const u = ['B', 'KB', 'MB', 'GB', 'TB']; let i = 0, x = v;
  while (x >= 1024 && i < u.length - 1) { x /= 1024; i++; }
  return x.toLocaleString('pt-BR', { maximumFractionDigits: x >= 100 || i === 0 ? 0 : 1 }) + ' ' + u[i];
}
export const reais = (centavos) => (Number(centavos || 0) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const FUSO = 'America/Sao_Paulo';
export const dataHora = (iso) => (iso ? new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)) : '—');
export const diaCurto = (ymd) => { const [, m, d] = String(ymd).split('-'); return d && m ? `${d}/${m}` : '—'; };
// "há 3 h", "há 2 dias": o quanto faz desde um instante (agora é passado para testar).
export function haQuanto(iso, agora = Date.now()) {
  if (!iso) return t('app.adm.q_nunca');
  const s = Math.max(0, Math.round((agora - new Date(iso).getTime()) / 1000));
  if (s < 90) return t('app.adm.q_pouco'); if (s < 3600) return t('app.adm.q_min', { n: Math.round(s / 60) }); if (s < 86400) return t('app.adm.q_h', { n: Math.round(s / 3600) });
  const d = Math.round(s / 86400); return d === 1 ? t('app.adm.q_dia') : t('app.adm.q_dias', { n: d });
}
// Ping: mediana e p95 das últimas medidas (ms) e o estado (ok, lento, fora) pela última medida.
export const PISO_P95 = 20;
export function estatPing(medidas) {
  const v = medidas.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return { n: 0, mediana: null, p95: null, max: null };
  const q = (p) => v[Math.min(v.length - 1, Math.ceil(p * v.length) - 1)];
  return { n: v.length, mediana: q(0.5), p95: v.length >= PISO_P95 ? q(0.95) : null, max: v[v.length - 1] };   // p95 com poucas medidas é só o maior valor: não se mostra
}
export const estadoPing = (rtt, servidorMs) => (!Number.isFinite(rtt) ? 'fora' : rtt > 2000 || servidorMs > 1000 ? 'lento' : rtt > 800 || servidorMs > 400 ? 'lento' : 'ok');
export const ROTULO_ESTADO = { get ok() { return t('app.adm.e_ok'); }, get lento() { return t('app.adm.e_lento'); }, get fora() { return t('app.adm.e_fora'); } };

const W = 640;   // largura da linha do ping (a caixa toda)
const WB = 360;  // largura dos gráficos de barras (um terço da página: o texto não encolhe demais)
// Barras verticais de uma série { dia, <chave> }; título e tabela para quem não vê cor.
export function barras(serie, chave, { altura = 150, cor = 'var(--am)', rotulo = chave } = {}) {
  const W = WB, n = serie.length, max = Math.max(1, ...serie.map((s) => Number(s[chave]) || 0)), m = { e: 8, d: 8, t: 14, b: 22 }, h = altura - m.t - m.b, bw = (W - m.e - m.d) / n;
  const bars = serie.map((s, i) => {
    const v = Number(s[chave]) || 0, bh = Math.max(v ? 3 : 0, (v / max) * h), x = m.e + i * bw + 1;
    return `<rect x="${x.toFixed(1)}" y="${(m.t + h - bh).toFixed(1)}" width="${Math.max(1, bw - 2).toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${cor}"><title>${esc(diaCurto(s.dia))}: ${num(v)} ${esc(rotulo)}</title></rect>`;
  }).join('');
  const ticks = [0, Math.floor((n - 1) / 2), n - 1].map((i) => `<text x="${(m.e + i * bw + bw / 2).toFixed(1)}" y="${altura - 6}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${esc(diaCurto(serie[i].dia))}</text>`).join('');
  return `<svg class="graf" viewBox="0 0 ${W} ${altura}" role="img" aria-label="${esc(t('app.adm.g_aria', { rotulo, max: num(max) }))}"><text x="${m.e}" y="10">${num(max)}</text><line x1="${m.e}" x2="${W - m.d}" y1="${m.t + h}" y2="${m.t + h}" stroke="rgba(255,255,255,.18)"/>${bars}${ticks}</svg>`;
}
// Linha simples (ping): valores em ms, o mais recente à direita; a linha pontilhada é a mediana.
export function linha(valores, { altura = 70, cor = 'var(--az)', unidade = 'ms' } = {}) {
  const v = valores.filter((x) => Number.isFinite(x));
  if (v.length < 2) return `<p class="fraco" style="margin:8px 0 0">${esc(t('app.adm.l_juntando'))}</p>`;
  const max = Math.max(...v), min = Math.min(...v), span = Math.max(1, max - min), m = 6, h = altura - 2 * m;
  const pts = valores.map((x, i) => (Number.isFinite(x) ? `${(m + i * ((W - 2 * m) / Math.max(1, valores.length - 1))).toFixed(1)},${(m + h - ((x - min) / span) * h).toFixed(1)}` : null)).filter(Boolean).join(' ');
  const med = estatPing(valores).mediana, ym = m + h - ((med - min) / span) * h;
  return `<svg class="graf" viewBox="0 0 ${W} ${altura}" role="img" aria-label="${esc(t('app.adm.l_aria', { n: valores.length, min: num(min), max: num(max), unidade }))}"><line x1="${m}" x2="${W - m}" y1="${ym.toFixed(1)}" y2="${ym.toFixed(1)}" stroke="rgba(255,255,255,.25)" stroke-dasharray="4 4"/><polyline points="${pts}" fill="none" stroke="${cor}" stroke-width="2" stroke-linejoin="round"/></svg>`;
}
// Barra horizontal de rótulo, valor e proporção do maior.
export function hbarras(itens, { cor = 'var(--am)', fmt = num } = {}) {
  const max = Math.max(1, ...itens.map((i) => Number(i.valor) || 0));
  return itens.map((i) => `<div class="hbar"><span>${esc(i.rotulo)}</span><span class="trilho"><i style="width:${Math.max(i.valor ? 2 : 0, 100 * (Number(i.valor) || 0) / max).toFixed(1)}%;background:${cor}"></i></span><span class="v">${esc(i.texto ?? fmt(i.valor))}</span></div>`).join('');
}
const ETAPAS_CHAVES = ['cadastro', 'roteiro', 'livro', 'primeira_leitura', 'tres_dias', 'ativa_7d', 'telegram'];
export const ETAPAS = Object.fromEntries(ETAPAS_CHAVES.map((k) => [k, undefined]));
for (const k of ETAPAS_CHAVES) Object.defineProperty(ETAPAS, k, { enumerable: true, get: () => t('app.adm.f_' + k) });
export function funil(etapas) {
  const base = Number((etapas[0] || {}).n) || 0;
  return hbarras(etapas.map((e) => ({ rotulo: ETAPAS[e.etapa] || e.etapa, valor: e.n, texto: `${num(e.n)} · ${pct(e.n, base)}` })));
}
// Retenção por turma: cada célula é a parcela da turma que leu naquela semana (null = a semana ainda não fechou). Mais forte = mais gente.
export function coortes(lista) {
  if (!lista.length) return `<p class="fraco">${esc(t('app.adm.co_vazio'))}</p>`;
  const cel = (x, n) => (x == null || !n ? '<td class="c fraco">·</td>' : `<td class="c" style="background:rgba(143,130,255,${(0.12 + 0.7 * x / n).toFixed(2)})">${pct(x, n)}</td>`);
  return `<div class="rolagem"><table class="heat"><thead><tr><th>${esc(t('app.adm.co_semana'))}</th><th class="num">${esc(t('app.adm.co_pessoas'))}</th><th class="c">${esc(t('app.adm.co_mesma'))}</th><th class="c">+1</th><th class="c">+2</th><th class="c">+3</th></tr></thead><tbody>${lista.map((c) => `<tr><td>${esc(diaCurto(c.semana))}</td><td class="num">${num(c.n)}</td>${cel(c.sem0, c.n)}${cel(c.sem1, c.n)}${cel(c.sem2, c.n)}${cel(c.sem3, c.n)}</tr>`).join('')}</tbody></table></div>`;
}
export const tabelaSerie = (serie, colunas) => `<details class="tab"><summary>${esc(t('app.adm.ts_ver'))}</summary><div class="rolagem"><table><thead><tr><th>${esc(t('app.adm.ts_dia'))}</th>${colunas.map(([, r]) => `<th class="num">${esc(r)}</th>`).join('')}</tr></thead><tbody>${serie.map((s) => `<tr><td>${esc(diaCurto(s.dia))}</td>${colunas.map(([k]) => `<td class="num">${num(s[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
// CSV da página de pessoas (aspas dobradas; fórmulas de planilha neutralizadas).
export const csv = (linhas) => linhas.map((l) => l.map((c) => { let t = String(c ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return /[",\n;]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; }).join(',')).join('\n');
// País do autor (#816): a busca de obra do catálogo comum e a troca do país por uma lista. As obras guardam o nome em português
// (como o servidor grava, Intl pt-BR); a lista manda o código ISO, que o servidor converte e confere. Obra privada nunca vem na busca.
const FONTE_PAIS = { get ia() { return t('app.adm.pa_f_ia'); }, get pessoa() { return t('app.adm.pa_f_pessoa'); }, get admin() { return t('app.adm.pa_f_admin'); } };
export const nomePaisPt = (c) => { try { return new Intl.DisplayNames(['pt-BR'], { type: 'region' }).of(c) || c; } catch (e) { return c; } };
export function opcoesPais(codigos, atualNome, escolhido) {
  const ops = codigos.map((c) => [c, nomePaisPt(c)]).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'));
  const sel = escolhido || (ops.find(([, n]) => n === atualNome) || [''])[0];
  return `<option value="">${esc(t('app.adm.pa_escolher'))}</option>` + ops.map(([c, n]) => `<option value="${esc(c)}"${c === sel ? ' selected' : ''}>${esc(n)}</option>`).join('');
}
export function paisAutorSecao({ busca = '', obras = null, escolha = {}, aviso = '', codigos = [], carregando = false } = {}) {
  const linhas = (obras || []).map((o) => `<tr><td><b>${esc(o.titulo || t('app.adm.pa_sem_titulo'))}</b></td><td>${esc(o.autor || '—')}</td><td class="num">${num(o.leitores)}</td>
    <td>${esc(o.pais_autor || '—')}${o.pais_autor && FONTE_PAIS[o.pais_autor_fonte] ? `<br><span class="fraco">${esc(FONTE_PAIS[o.pais_autor_fonte])}</span>` : o.pais_autor ? `<br><span class="fraco">${esc(t('app.adm.pa_planilha'))}</span>` : ''}</td>
    <td><select data-obra="${esc(o.obra)}" aria-label="${esc(t('app.adm.pa_novo_de', { titulo: o.titulo || t('app.adm.pa_obra') }))}">${opcoesPais(codigos, o.pais_autor, escolha[o.obra])}</select></td>
    <td><button class="btn sec" data-trocar="${esc(o.obra)}">${esc(t('app.adm.pa_trocar'))}</button></td></tr>`).join('');
  const vazio = carregando ? t('app.adm.pa_buscando') : obras ? t('app.adm.pa_nenhuma') : t('app.adm.pa_digite');
  return `<section><h2>${icoSecao('paises')}${esc(t('app.adm.pa_titulo'))}</h2><div class="cartao"><p class="fraco" style="margin:0 0 8px">${esc(t('app.adm.pa_intro'))}</p>
    <div class="busca"><input type="search" id="buscaObra" placeholder="${esc(t('app.adm.pa_busca'))}" maxlength="80" value="${esc(busca)}" aria-label="${esc(t('app.adm.pa_busca'))}"></div>
    ${aviso ? `<p class="aviso" role="status">${esc(aviso)}</p>` : ''}
    <div class="rolagem"><table><thead><tr><th>${esc(t('app.adm.pa_h_obra'))}</th><th>${esc(t('app.adm.pa_h_autor'))}</th><th class="num">${esc(t('app.adm.pa_h_leitores'))}</th><th>${esc(t('app.adm.pa_h_agora'))}</th><th>${esc(t('app.adm.pa_h_novo'))}</th><th></th></tr></thead>
    <tbody>${linhas || `<tr><td colspan="6" class="fraco">${esc(vazio)}</td></tr>`}</tbody></table></div></div></section>`;
}
export const AVISO_PAIS = { get privada() { return t('app.adm.pa_a_privada'); }, get obra() { return t('app.adm.pa_a_obra'); }, get pais() { return t('app.adm.pa_a_pais'); } };
