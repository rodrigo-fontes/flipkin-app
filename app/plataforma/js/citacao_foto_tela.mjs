// FlipKin · citação por foto: a tela de marcação em tela cheia (Issues #1424 e #1443, prévia docs/previas/1443-fluxo-da-foto.html).
// Só monta HTML. Com ou sem grifo achado, a tela é a mesma: as pontas do trecho têm alças (montadas em citacao_foto_alcas.mjs) e a lista de palavras é a alternativa.
import { t, num } from './textos.js?v=7eaf03b';
import { esc } from './ui.js?v=7eaf03b';

// O botão da IA só aparece depois de uma falha (decisão do ux): cor e ícone próprios, para não competir com o botão principal amarelo.
export const IA_POR_DIA = 5;   // o limite do servidor (FOTOS_IA_POR_DIA em supabase/functions/plataforma)
export const iaBotaoHtml = (iconeIa) => `<button class="btn ia sm cf-ia-btn" data-acao="cf_ia"><span class="ico">${iconeIa}</span><span>${esc(t('app.cfoto.tentar_ia'))}</span><small>${esc(t('app.cfoto.ia_conta', { max: num(IA_POR_DIA) }))}</small></button>`;

// A legenda das pontas: "Começa em «…» · Termina em «…»" (vazia sem marcação).
export const cfLegenda = (p) => (p ? t('app.cfoto.legenda', { ini: p.textoInicio, fim: p.textoFim }) : '');

// O passo Marcar em dois tempos (#1480, prévia docs/previas/1480-recorte-e-alcas.html): instrução 1/2 e 2/2, duas caixas "Começa em/Termina em",
// "Ajuste fino" recolhível com setas ‹ › e o botão único "Conferir o trecho". Os botões ligam em citacao_foto_alcas.mjs.
const ICO = {
  inicio: '<path d="M6 21V4M6 5h11l-2.5 3.5L17 12H6"/>', fim: '<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
  ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', ant: '<path d="M15 5l-7 7 7 7"/>', dep: '<path d="M9 5l7 7-7 7"/>', ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  baixo: '<path d="M6 9l6 6 6-6"/>', dir: '<path d="M9 6l6 6-6 6"/>',
};
export const cfIco = (k) => `<svg class="cf-ico" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
// 0: nada marcado, 1: só a primeira palavra (âncora), 2: trecho marcado
export const cfFase = (cf) => (cf.ancora != null ? 1 : cf.marcadas.size ? 2 : 0);
export const cfFinoAberto = (cf, larg) => (cf.fino == null ? larg >= 900 : cf.fino);
export const cfInstrucaoHtml = (cf, n) => {
  const f = cfFase(cf), k = ['inst_1', 'inst_2', 'inst_3'][f];
  return `<div class="cf-instr" id="cfListaDica" role="status" aria-live="polite">${cfIco(f === 2 ? 'ok' : f ? 'fim' : 'inicio')}<span class="cf-instr-t">${esc(t('app.cfoto.' + k))}${f === 2 && n ? `<small>${esc(t('app.cfoto.marcadas', { n: num(n) }, n))}</small>` : ''}</span><span class="cf-passo-ind">${esc(t('app.cfoto.inst_passo', { n: f === 0 ? 1 : 2 }))}</span></div>`;
};
export function cfCaixasHtml(cf, p) {
  const f = cfFase(cf), ativo = cf.lado || (f === 1 ? 'fim' : 'inicio');
  const cx = (l, txt) => `<button type="button" class="cf-cx" data-lado="${esc(l)}" aria-pressed="${ativo === l}">${cfIco(l)}<span class="cf-cx-t"><small>${esc(t('app.cfoto.cx_' + l))}</small><b data-cx="${esc(l)}">${txt ? '«' + esc(txt) + '»' : `<i>${esc(t('app.cfoto.cx_vazia'))}</i>`}</b></span></button>`;
  return `<div class="cf-caixas">${cx('inicio', f ? p?.textoInicio : '')}${cx('fim', f === 2 ? p?.textoFim : '')}</div>`;
}
export function cfFinoHtml(cf, p, larg) {
  const ab = cfFinoAberto(cf, larg), lin = (l) => `<div class="cf-fl"><button type="button" class="cf-fb" data-lado="${esc(l)}" data-passo="${l === 'inicio' ? 1 : -1}" aria-label="${esc(t('app.cfoto.fino_' + l + '_antes'))}">${cfIco('ant')}</button><div class="cf-fm"><small>${esc(t('app.cfoto.aj_' + l))}</small><b data-cx="${esc(l)}">«${esc(l === 'inicio' ? p.textoInicio : p.textoFim)}»</b></div><button type="button" class="cf-fb" data-lado="${esc(l)}" data-passo="${l === 'inicio' ? -1 : 1}" aria-label="${esc(t('app.cfoto.fino_' + l + '_depois'))}">${cfIco('dep')}</button></div>`;
  return `<div class="cf-fino"><button type="button" class="cf-fh" data-acao="cf_fino" aria-expanded="${esc(ab)}" aria-controls="cfFinoCorpo">${cfIco('ajustes')}<span>${esc(t('app.cfoto.fino'))}</span>${cfIco(ab ? 'baixo' : 'dir')}</button><div id="cfFinoCorpo"${ab ? '' : ' hidden'}>${lin('inicio')}${lin('fim')}</div></div>`;
}

// vista: o que telas.js já montou (foto com marcas ou lista de palavras); ia: o botão da IA (ou '').
export function cfMarcarHtml(cf, v, { cab, erro, vista, ia }) {
  const e = !!cf.erro, rot = (k) => esc(t('app.cfoto.' + k)), tem = cf.marcadas.size > 0, pode = v.n && !e, falta = !pode && !e;
  const dica = cf.lista ? 'lista_dica' : 'marcar_dica';
  return `<div class="cf cf-passo-marcar">${cab}<div class="cf-meio cf-corpo"><div class="cf-lado-foto">
    ${e ? erro : ''}<span class="so-leitor" id="cfListaTeclas">${rot(cf.lista ? 'lista_teclas' : 'alca_teclas')}</span>
    ${!cf.lista && !e ? cfInstrucaoHtml(cf, v.n) : `<p class="fraco cf-dica${e ? ' so-leitor' : ''}" id="cfListaDica">${esc(t('app.cfoto.' + dica))}</p>`}
    ${vista}${!cf.lista && !e ? cfCaixasHtml(cf, v.pontas) : ''}${cfFase(cf) === 2 && !cf.lista && !e && v.pontas ? cfFinoHtml(cf, v.pontas, globalThis.innerWidth || 0) : ''}<p class="cf-vivo so-leitor" id="cfVivo" aria-live="polite">${esc(v.n ? t('app.cfoto.marcadas', { n: num(v.n) }, v.n) : t('app.cfoto.nada'))}</p>
    <p class="cf-legenda so-leitor" id="cfLegenda">${esc(cfLegenda(v.pontas))}</p>
    <div class="cf-fila"><button class="btn sec sm" data-acao="cf_outra">${rot('outra_foto')}</button><button class="btn sec sm" data-acao="cf_limpar"${tem ? '' : ' disabled'}>${rot('limpar')}</button>
    <button class="cf-link" data-acao="cf_lista" aria-pressed="${!!cf.lista}" aria-label="${rot(cf.lista ? 'ver_foto' : 'lista')}">${rot(cf.lista ? 'ver_foto_c' : 'lista_c')}</button></div></div></div>
    <div class="cf-rodape cf-rodape-marcar">${falta ? `<p class="cf-precisa" id="cfPrecisa">${rot('precisa_marcar')}</p>` : ''}${ia}
      <button class="btn cf-principal" data-acao="cf_conferir"${pode ? '' : falta ? ' disabled aria-describedby="cfPrecisa"' : ' disabled'}>${rot('conferir')}</button></div></div>`;
}
