// FlipKin · metas por dia, mês e ano (Issue #1818): folha com três abas e cartão da Home. Só desenha e valida; o salvar fica em app.js.
// Dia só em páginas; mês e ano em livros ou páginas. O dia recomeça à meia-noite e o mês no dia 1º (fuso da pessoa, calculado no banco).
import { t, num, localeAtual } from './textos.js?v=515fd20';
import { esc } from './ui.js?v=515fd20';

export const PERIODOS = ['dia', 'mes', 'ano'];
export const LIMITES = { dia: 2000, livros: 1000, paginas: 100000 };
export const maximoDa = (periodo, tipo) => (periodo === 'dia' ? LIMITES.dia : LIMITES[tipo === 'livros' ? 'livros' : 'paginas']);
const tipoDa = (periodo, tipo) => (periodo === 'dia' ? 'paginas' : tipo === 'paginas' ? 'paginas' : 'livros');

// As metas do estado. Sem `E.metas` (estado antigo), só a do ano.
export function metasDe(E) {
  if (E.metas) return E.metas;
  const a = E.meta_ano;
  return { dia: null, mes: null, ano: a ? { ...a, valor: a.valor ?? a.meta } : null };
}
export const temMeta = (E) => { const m = metasDe(E); return !!(m.dia || m.mes || m.ano); };
const alvoDe = (m) => Number(m.valor ?? m.meta);
const unidade = (tipo, n) => t(tipo === 'livros' ? 'unidades.livros' : 'unidades.paginas', { n: num(n) }, n);
const curto = (periodo, m) => (tipoDa(periodo, m.tipo) === 'livros' ? unidade('livros', alvoDe(m)) : t('app.metas.curto_paginas', { n: num(alvoDe(m)) }));

// Rascunho da folha: abre na aba da primeira meta definida (dia, mês, ano) ou no dia.
export function rascunhoDasMetas(E) {
  const m = metasDe(E), salvas = { dia: m.dia ? { valor: alvoDe(m.dia) } : null, mes: m.mes ? { tipo: m.mes.tipo, valor: alvoDe(m.mes) } : null, ano: m.ano ? { tipo: m.ano.tipo, valor: alvoDe(m.ano) } : null };
  const r = { aba: PERIODOS.find((p) => salvas[p]) || 'dia', salvas, confirma: false, aviso: null, tipos: { mes: (salvas.mes || {}).tipo || 'livros', ano: (salvas.ano || {}).tipo || 'livros' }, valores: {} };
  for (const p of PERIODOS) r.valores[p] = salvas[p] ? String(salvas[p].valor) : '';
  return r;
}
export const tipoAtual = (ma) => tipoDa(ma.aba, (ma.tipos || {})[ma.aba]);

// Valida o valor da aba aberta: { meta } ({ valor } ou { tipo, valor }) ou { max } se errado. Vazio é erro (para tirar a meta existe o Limpar).
export function validarAba(ma) {
  const tipo = tipoAtual(ma), max = maximoDa(ma.aba, tipo), bruto = String(ma.valores[ma.aba] ?? '').trim(), v = Number(bruto);
  if (!/^\d+$/.test(bruto) || v < 1 || v > max) return { max };
  return { meta: ma.aba === 'dia' ? { valor: v } : { tipo, valor: v } };
}
// As três metas a gravar, com a da aba aberta trocada (meta = null limpa).
export const metasCom = (ma, meta) => ({ dia: ma.salvas.dia || null, mes: ma.salvas.mes || null, ano: ma.salvas.ano || null, [ma.aba]: meta });
export const resumoDaMeta = (periodo, m) => t('app.metas.salvou', { periodo: t('app.metas.nome.' + periodo), valor: unidade(tipoDa(periodo, m.tipo), m.valor) });

const aviso = (a) => !a ? '' : a.erro
  ? `<div class="aviso-lcd" role="alert"><b>${esc(t('app.metas.erro_salvar_t'))}</b>${esc(t('app.metas.erro_salvar'))}</div>`
  : `<div class="aviso-lcd ok" role="status"><span class="aviso-ico" aria-hidden="true">✓</span><p><b>${esc(t('app.metas.salvou_t'))}</b>${esc(a.texto)}</p></div>`;

// Folha: abas DIA · MÊS · ANO, um campo por vez; tipo só em mês e ano; limpar com confirmação na própria linha.
export function metasFolha(ma) {
  const p = ma.aba, tipo = tipoAtual(ma), max = maximoDa(p, tipo), salva = ma.salvas[p], vazio = !String(ma.valores[p] ?? '').trim();
  const abas = PERIODOS.map((k) => {
    const s = ma.salvas[k], pequeno = s ? curto(k, s) : '—', fala = s ? curto(k, s) : t('app.metas.aba_nenhuma');
    return `<button type="button" aria-pressed="${k === p}" data-acao="ma_aba" data-arg="${k}" aria-label="${esc(t('app.metas.aba_aria', { periodo: t('app.metas.nome.' + k), valor: fala }))}">${esc(t('app.metas.periodo.' + k))}<small>${esc(pequeno)}</small></button>`;
  }).join('');
  const tipos = p === 'dia' ? '' : `<div class="seg" role="group" aria-label="${esc(t('app.metas.tipo_aria'))}">${['livros', 'paginas'].map((k) => `<button type="button" aria-pressed="${tipo === k}" data-acao="ma_tipo" data-arg="${k}">${esc(t('app.metas.tipo.' + k))}</button>`).join('')}</div>`;
  const limpar = !salva ? '' : ma.confirma
    ? `<div class="linha" style="justify-content:center"><span class="fraco">${esc(t('app.metas.limpar_confirma'))}</span><button type="button" class="btn sec sm" data-acao="ma_limpar_sim">${esc(t('app.metas.limpar_sim'))}</button><button type="button" class="btn discreto sm" data-acao="ma_limpar_nao">${esc(t('app.metas.limpar_nao'))}</button></div>`
    : `<button type="button" class="btn discreto sm" data-acao="ma_limpar">${esc(t('app.metas.limpar', { periodo: t('app.metas.nome.' + p) }))}</button>`;
  const exemplo = p === 'dia' ? 20 : tipo === 'livros' ? (p === 'mes' ? 3 : 12) : (p === 'mes' ? 300 : 3000);
  return `<h2>${esc(t('app.metas.titulo'))}</h2>
    <div class="seg periodos" role="group" aria-label="${esc(t('app.metas.titulo'))}">${abas}</div>
    ${aviso(ma.aviso)}${tipos}<p class="fraco">${esc(t('app.metas.explica.' + p))}</p>
    <label class="campo"><span class="rot">${esc(t('app.metas.valor.' + tipo))}</span><input class="lcdin" data-campo="ma_valor" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" maxlength="${String(max).length}" placeholder="${esc(t('app.metas.exemplo', { n: exemplo }))}" value="${esc(ma.valores[p] ?? '')}"></label>
    <button class="btn cheio" data-acao="ma_salvar"${vazio ? ' disabled' : ''}>${esc(t('app.metas.salvar', { periodo: t('app.metas.nome.' + p) }))}</button>${limpar}`;
}

const pctDe = (m) => Math.min(100, Math.round((Number(m.feito) / alvoDe(m)) * 100)) || 0;
const nomeDoMes = (E) => {
  const iso = String(E.hoje || '').slice(0, 7);
  const d = new Date((/^\d{4}-\d{2}$/.test(iso) ? iso : new Date().toISOString().slice(0, 7)) + '-15T12:00:00Z');
  return new Intl.DateTimeFormat(localeAtual(), { month: 'long', timeZone: 'UTC' }).format(d).toLocaleUpperCase(localeAtual());
};
// Dias que faltam no mês, contando hoje (E.hoje já é o dia no fuso da pessoa).
const diasQueFaltam = (hoje) => {
  const [a, m, d] = String(hoje || '').split('-').map(Number);
  return a && m && d ? new Date(Date.UTC(a, m, 0)).getUTCDate() - d + 1 : 1;
};

function linha(rotulo, periodo, m, forte, fraco, batida) {
  const pct = pctDe(m), aria = t('app.metas.pct.' + periodo, { pct });
  return `<div class="meta-linha${batida ? ' batida' : ''}" data-meta="${periodo}"><div class="linha esp"><p class="rot">${esc(rotulo)}</p><b class="pct-grande">${pct}%</b></div>
    <p class="forte">${forte}</p><div class="barra fina" role="img" aria-label="${esc(aria)}"><i style="width:${pct}%"></i></div>${fraco ? `<p class="fraco">${esc(fraco)}</p>` : ''}</div>`;
}
const feitoDe = (periodo, m) => esc(t('app.metas.feito_de', { feito: num(m.feito), meta: unidade(tipoDa(periodo, m.tipo), alvoDe(m)) }));

// Cartão da Home: convite sem metas; com metas, MINHAS METAS e uma linha por meta definida. Sem culpa: "Dá tempo", nunca vermelho.
export function metasCartao(E, icone = '') {
  if (E.fonte !== 'banco') return '';
  if (!temMeta(E)) return `<section class="cartao convite-meta">${icone}<div><p class="rot">${esc(t('app.metas.titulo'))}</p><p class="fraco">${esc(t('app.metas.convite'))}</p></div><button class="btn sm" data-acao="meta_ano_abrir">${esc(t('app.metas.definir'))}</button></section>`;
  const m = metasDe(E), linhas = [];
  if (m.dia) {
    const feito = Number(m.dia.feito) || 0, alvo = alvoDe(m.dia), bate = feito >= alvo;
    linhas.push(linha(t('app.metas.hoje'), 'dia', m.dia,
      bate ? `<span class="selo-ok" aria-hidden="true">✓</span>${esc(t('app.metas.dia_batida'))}` : feitoDe('dia', m.dia),
      bate ? t('app.metas.feito_de', { feito: num(feito), meta: unidade('paginas', alvo) }) : feito === 0 ? t('app.metas.dia_zero') : t('app.metas.dia_falta', { n: num(alvo - feito) }), bate));
  }
  if (m.mes) {
    const feito = Number(m.mes.feito) || 0, alvo = alvoDe(m.mes), bate = feito >= alvo, ritmo = Math.ceil((alvo - feito) / diasQueFaltam(E.hoje));
    linhas.push(linha(nomeDoMes(E), 'mes', m.mes, feitoDe('mes', m.mes),
      bate ? t('app.metas.cumprida') : tipoDa('mes', m.mes.tipo) === 'livros' ? t('app.metas.dar_tempo') : t('app.metas.mes_ritmo', { n: num(ritmo) }), bate));
  }
  if (m.ano) {
    const a = m.ano, bate = a.situacao === 'cumprida' || Number(a.feito) >= alvoDe(a);
    const ritmo = a.por_semana != null ? t('app.metas.ano_ritmo', { n: num(a.por_semana) }) : '';
    linhas.push(linha(String(a.ano ?? String(E.hoje || '').slice(0, 4)), 'ano', a, feitoDe('ano', a),
      bate ? t('app.metas.cumprida') : a.situacao === 'atrasada' ? [t('app.metas.dar_tempo'), ritmo].filter(Boolean).join(' · ') : ritmo, bate));
  }
  return `<section class="cartao" aria-labelledby="meta_cartao_t"><div class="linha esp"><p class="rot" id="meta_cartao_t">${esc(t('app.metas.titulo'))}</p><button class="btn sec sm" data-acao="meta_ano_abrir">${esc(t('app.metas.ajustar'))}</button></div>${linhas.join('')}</section>`;
}
