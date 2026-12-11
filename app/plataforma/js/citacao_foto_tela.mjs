// FlipKin · citação por foto: a tela de marcação em tela cheia (Issue #1424, prévia docs/previas/1424-marque-o-trecho.html).
// Só monta HTML. O modo (cf.modo) é 'com' (a foto já tinha grifo: abre com o texto lido para conferir) ou 'sem' (abre na ferramenta de grifar).
import { t, num } from './textos.js?v=1218e02';
import { esc } from './ui.js?v=1218e02';

// O botão da IA só aparece depois de uma falha (decisão do ux): cor e ícone próprios, para não competir com o botão principal amarelo.
export const IA_POR_DIA = 20;   // o limite do servidor (FOTOS_IA_POR_DIA em supabase/functions/plataforma)
export const iaBotaoHtml = (iconeIa) => `<button class="btn ia sm cf-ia-btn" data-acao="cf_ia"><span class="ico">${iconeIa}</span><span>${esc(t('app.cfoto.tentar_ia'))}</span><small>${esc(t('app.cfoto.ia_conta', { max: num(IA_POR_DIA) }))}</small></button>`;

export const cfTitulo = (cf) => (cf.erro ? 't_erro' : cf.passo === 'foto' ? (cf.lendo ? 't_lendo' : 't_foto') : cf.modo === 'com' ? 't_com' : 't_sem');

// O chip no alto da foto: diz o que foi achado e deixa trocar de modo.
export function cfChip(cf) {
  const com = cf.modo === 'com', rot = (k) => esc(t('app.cfoto.' + k));
  return `<div class="cf-chip" role="group"><span>${rot(com ? 'chip_com' : 'chip_sem')}</span><button class="cf-chip-a" data-acao="cf_modo" data-arg="${com ? 'sem' : 'com'}">${rot(com ? 'nao_isso' : 'ja_tem')}</button></div>`;
}

// vista: o que telas.js já montou (foto com marcas ou lista de palavras); ia: o botão da IA (ou '').
export function cfMarcarHtml(cf, v, { cab, erro, vista, pontas, ia }) {
  const com = cf.modo === 'com', e = !!cf.erro, rot = (k) => esc(t('app.cfoto.' + k));
  const btn = (acao, k, cls = 'sec', extra = '') => `<button class="${`btn ${cls} sm`.replace(/  +/g, " ")}" data-acao="${acao}"${extra}>${rot(k)}</button>`;
  const pode = v.n && !e;
  const rodape = e ? `${btn('cf_outra', 'outra_foto')}${ia}${btn('cf_limpar', 'marcar_outro', '')}`
    : com ? `${btn('cf_modo', 'grifar_eu', 'sec', ' data-arg="sem"')}${btn('cf_conferir', 'salvar', '', pode ? '' : ' disabled')}`
      : `${btn('cf_outra', 'outra_foto')}${btn('cf_limpar', 'limpar', 'sec', cf.marcadas.size ? '' : ' disabled')}${btn('cf_conferir', 'conferir', '', pode ? '' : ' disabled')}`;
  const texto = e ? '' : `<div class="cf-texto"><b class="rot">${rot('texto_lido')}</b><p class="cf-texto-vivo" id="cfTextoVivo" aria-hidden="true">${esc(v.texto)}</p>${v.duvidas.length ? `<p class="aviso cf-nota">${rot('duvida')}</p>` : ''}${pontas}</div>`;
  return `<div class="cf cf-passo-marcar cf-${com ? 'com' : 'sem'}">${cab}<div class="cf-meio cf-corpo"><div class="cf-lado-foto">
    ${e ? erro : ''}<span class="so-leitor" id="cfListaTeclas">${rot('lista_teclas')}</span>
    <p class="fraco cf-dica${com || e || cf.lista ? ' so-leitor' : ''}" id="cfListaDica">${esc(t(cf.lista ? 'app.cfoto.lista_dica' : 'app.cfoto.marcar_dica'))}</p>
    ${vista}<p class="cf-vivo" id="cfVivo" aria-live="polite">${esc(v.n ? t('app.cfoto.marcadas', { n: num(v.n) }, v.n) : t('app.cfoto.nada'))}</p></div>${texto}</div>
    <div class="cf-botoes cf-rodape">${rodape}</div></div>`;
}
