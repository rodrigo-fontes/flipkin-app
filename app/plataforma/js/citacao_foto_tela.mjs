// FlipKin · citação por foto: a tela de marcação em tela cheia (Issues #1424 e #1443, prévia docs/previas/1443-fluxo-da-foto.html).
// Só monta HTML. Com ou sem grifo achado, a tela é a mesma: as pontas do trecho têm alças (montadas em citacao_foto_alcas.mjs) e a lista de palavras é a alternativa.
import { t, num } from './textos.js?v=7dd1cf4';
import { esc } from './ui.js?v=7dd1cf4';

// O botão da IA só aparece depois de uma falha (decisão do ux): cor e ícone próprios, para não competir com o botão principal amarelo.
export const IA_POR_DIA = 20;   // o limite do servidor (FOTOS_IA_POR_DIA em supabase/functions/plataforma)
export const iaBotaoHtml = (iconeIa) => `<button class="btn ia sm cf-ia-btn" data-acao="cf_ia"><span class="ico">${iconeIa}</span><span>${esc(t('app.cfoto.tentar_ia'))}</span><small>${esc(t('app.cfoto.ia_conta', { max: num(IA_POR_DIA) }))}</small></button>`;

// A legenda das pontas: "Começa em «…» · Termina em «…»" (vazia sem marcação).
export const cfLegenda = (p) => (p ? t('app.cfoto.legenda', { ini: p.textoInicio, fim: p.textoFim }) : '');

// vista: o que telas.js já montou (foto com marcas ou lista de palavras); ia: o botão da IA (ou '').
export function cfMarcarHtml(cf, v, { cab, erro, vista, ia }) {
  const e = !!cf.erro, rot = (k) => esc(t('app.cfoto.' + k)), tem = cf.marcadas.size > 0, pode = v.n && !e, falta = !pode && !e;
  const dica = cf.lista ? 'lista_dica' : 'marcar_dica';
  return `<div class="cf cf-passo-marcar">${cab}<div class="cf-meio cf-corpo"><div class="cf-lado-foto">
    ${e ? erro : ''}<span class="so-leitor" id="cfListaTeclas">${rot(cf.lista ? 'lista_teclas' : 'alca_teclas')}</span>
    ${tem && !cf.lista && !e ? `<p class="cf-inst" id="cfListaDica">${rot('inst_alcas')}</p>` : `<p class="fraco cf-dica${e ? ' so-leitor' : ''}" id="cfListaDica">${esc(t('app.cfoto.' + dica))}</p>`}
    ${vista}<p class="cf-vivo so-leitor" id="cfVivo" aria-live="polite">${esc(v.n ? t('app.cfoto.marcadas', { n: num(v.n) }, v.n) : t('app.cfoto.nada'))}</p>
    <p class="cf-legenda" id="cfLegenda">${esc(cfLegenda(v.pontas))}</p>
    <button class="cf-link" data-acao="cf_lista" aria-pressed="${!!cf.lista}">${rot(cf.lista ? 'ver_foto' : 'lista')}</button></div></div>
    <div class="cf-rodape cf-rodape-marcar">${falta ? `<p class="cf-precisa" id="cfPrecisa">${rot('precisa_marcar')}</p>` : ''}${ia}
      <div class="cf-fila"><button class="btn sec sm" data-acao="cf_outra">${rot('outra_foto')}</button><button class="btn sec sm" data-acao="cf_limpar"${tem ? '' : ' disabled'}>${rot('limpar')}</button></div>
      <button class="btn cf-principal" data-acao="cf_conferir"${pode ? '' : falta ? ' disabled aria-describedby="cfPrecisa"' : ' disabled'}>${rot('conferir')}</button></div></div>`;
}
