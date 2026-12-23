// FlipKin · citação por foto: a faixa de passo, o guia da primeira visita e o aviso da IA (Issue #1443, prévia docs/previas/1443-fluxo-da-foto.html).
// Só monta HTML. Telas de passo: cabeçalho (título + faixa "Passo X de 3" com 3 pontos e o [?] de 44 px), miolo, rodapé fixo.
import { t, num } from './textos.js?v=32b2f02';
import { esc } from './ui.js?v=32b2f02';
import { ofertaHtml } from './aceite_oferta.mjs?v=32b2f02';

const SVG = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICO = {
  foto: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  marcar: '<path d="M4 20l4-1 11-11-3-3L5 16z"/>',
  ok: '<path d="M5 12l5 5 9-10"/>',
  recorte: '<path d="M7 3H3v4M17 3h4v4M7 21H3v-4M17 21h4v-4"/>',
  google: '<circle cx="12" cy="12" r="8"/><path d="M12 12h8"/>',
  limite: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
};
const PASSOS = ['passo_foto', 'passo_marcar', 'passo_conferir'];

// Cabeçalho e faixa. n = 1..3 (0: só o título, nas telas da IA). O botão [?] reabre o guia do passo.
export function cfCabecalho(n, titulo) {
  const h2 = `<div class="cf-cab"><h2 class="cf-titulo" id="cfTitulo" tabindex="-1"${n ? ' aria-describedby="cfPassoRot"' : ''}>${esc(titulo)}</h2></div>`;
  if (!n) return h2;
  const nome = t('app.cfoto.' + PASSOS[n - 1]);
  const pontos = [1, 2, 3].map((i) => `<span class="cf-pt${i < n ? ' feito' : i === n ? ' atual' : ''}"${i === n ? ' aria-current="step"' : ''} role="img" aria-label="${esc(t('app.cfoto.passo_n', { n: num(i), nome: t('app.cfoto.' + PASSOS[i - 1]) }) + (i < n ? ', ' + t('app.cfoto.passo_feito') : ''))}">${i < n ? SVG(ICO.ok) : num(i)}</span>`).join('<span class="cf-lin" aria-hidden="true"></span>');
  return `${h2}<nav class="cf-faixa" aria-label="${esc(t('app.cfoto.passos_rot'))}"><div class="cf-passos">${pontos}<span class="cf-rot" id="cfPassoRot">${esc(t('app.cfoto.passo_n', { n: num(n), nome }))}</span></div><button type="button" class="cf-ajuda" data-acao="cf_ajuda" aria-label="${esc(t('app.cfoto.ajuda_abrir'))}">?</button></nav>`;
}

// Um cartão do guia (i = 0..2). "Próximo" é secundário; "Entendi" é fixo no rodapé em todos. Os detalhes trazem a ajuda do passo.
export function guiaHtml(i, ajudaD) {
  const k = i + 1, ic = ['foto', 'marcar', 'ok'][i];
  const pontos = [0, 1, 2].map((j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('');
  return `<div class="cf cf-guia"><div class="cf-meio"><div class="cf-cartao"><span class="cf-cartao-ic">${SVG(ICO[ic])}</span>
    <h2 class="cf-cartao-t" id="cfTitulo" tabindex="-1">${esc(t('app.cfoto.guia_' + k + '_t'))}</h2><p>${esc(t('app.cfoto.guia_' + k + '_d'))}</p>
    ${ajudaD ? `<details class="cf-guia-mais"><summary>${esc(t('app.cfoto.guia_ajuda'))}</summary><p>${esc(ajudaD)}</p></details>` : ''}</div>
    <div class="cf-pts" role="img" aria-label="${esc(t('app.cfoto.guia_ponto', { n: num(k) }))}">${pontos}</div></div>
    <div class="cf-botoes cf-rodape">${i < 2 ? `<button class="btn sec sm" data-acao="cf_guia_prox">${esc(t('app.cfoto.guia_proximo'))}</button>` : ''}<button class="btn sm" data-acao="cf_guia_fim">${esc(t('app.cfoto.guia_entendi'))}</button></div></div>`;
}

// O aviso da IA em folha de tela cheia: cabeçalho e rodapé fixos, só o miolo rola. cf.ia.aceitou !== true: ainda falta o aceite.
export function avisoIaHtml(ia, max) {
  const linha = (ic, rot, txt) => `<div class="cf-av"><span class="cf-av-ic">${SVG(ICO[ic])}</span><div><b>${esc(t('app.cfoto.ia_rot_' + rot))}</b><span>${esc(txt)}</span></div></div>`;
  const aceita = ia.aceitou !== true;
  if (aceita && ia.destaque) return aceiteNaFolhaHtml(ia, linha, max);
  return `<div class="cf cf-passo-ia cf-aviso"><div class="cf-cab"><h2 class="cf-titulo" id="cfTitulo" tabindex="-1">${esc(t('app.cfoto.ia_aviso_titulo'))}</h2></div>
    <div class="cf-meio">${aceita ? `<div class="cf-oferta">${ofertaHtml('foto')}</div>` : ''}${linha('recorte', 'recorte', t('app.cfoto.ia_aviso_recorte'))}${linha('google', 'google', t('app.cfoto.ia_aviso_google'))}${linha('limite', 'limite', t('app.cfoto.ia_aviso_limite', { max: num(max) }))}
      <details class="cf-guia-mais"><summary>${esc(t('app.cfoto.ia_saiba_mais'))}</summary><p>${esc(t('app.cfoto.ia_aviso_texto'))}</p></details></div>
    <div class="cf-botoes cf-rodape">${aceita
      // #1446: o aceite é um passo à parte do envio; "Agora não" lê só no aparelho e não volta sozinho.
      ? `<button class="btn sec sm" data-acao="cf_ia_aceitar"${ia.ocupado ? ' disabled aria-busy="true"' : ''}>${esc(t('app.oferta.aceitar_ia'))}</button><button class="btn sec sm" data-acao="cf_ia_local"${ia.ocupado ? ' disabled' : ''}>${esc(t('app.cfoto.ia_so_aparelho'))}</button>`
      : `<button class="btn sec sm" data-acao="cf_ia_local">${esc(t('app.cfoto.ia_so_aparelho'))}</button><button class="btn sm" data-acao="cf_ia_enviar"${ia.ocupado ? ' disabled aria-busy="true"' : ''}>${esc(t('app.cfoto.ia_usar'))}</button>`}</div></div>`;
}

// #1651: a IA sem o aceite da conta, dentro da própria folha da citação (a foto e a marcação ficam na memória).
// Estado 'conta': aviso em vermelho com o foco; 'aviso' + destaque: o interruptor do aceite em destaque; 'ligada': volta à citação.
const ALERTA = '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>';
const swHtml = (ligado, extra) => `<button type="button" class="aj-linha aj-destaque cf-ia-sw" id="cfIaSw" role="switch" aria-checked="${esc(ligado)}"${extra}><span class="aj-txt"><b>${esc(t('app.recursos.foto_ia_gratuita_t'))}</b></span><span class="sw" aria-hidden="true"><i></i></span></button>`;
export function iaContaHtml(ia) {
  const cab = `<div class="cf-cab"><h2 class="cf-titulo" id="cfTitulo" tabindex="-1">${esc(t('app.cfoto.t_ia'))}</h2></div>`;
  if (ia.estado === 'ligada') return `<div class="cf cf-passo-ia">${cab}<div class="cf-meio">${swHtml(true, ' aria-disabled="true"')}
    <p class="cf-ia-ok" id="cfIaAviso" tabindex="-1" role="status" data-foco-cf>${esc(t('app.cfoto.ia_ligada'))}</p></div>
    <div class="cf-botoes cf-rodape cf-rodape-conferir"><button class="btn sm" data-acao="cf_ia_voltar_citacao">${esc(t('app.cfoto.voltar_citacao'))}</button></div></div>`;
  return `<div class="cf cf-passo-ia">${cab}<div class="cf-meio">${iaAlertaHtml(t('app.cfoto.ia_conta_titulo'), t('app.cfoto.ia_conta_texto'))}</div>
    <div class="cf-botoes cf-rodape cf-rodape-conferir"><button class="btn sm" data-acao="cf_ia_abrir_aceite">${esc(t('app.cfoto.ia_abrir_aceite'))}</button><button class="btn sec sm" data-acao="cf_ia_local">${esc(t('app.cfoto.ia_so_aparelho'))}</button></div></div>`;
}
// O aviso em vermelho: ícone, título e texto (não depende só da cor); recebe o foco ao abrir.
export const iaAlertaHtml = (titulo, texto) => `<div class="cf-ia-alerta" id="cfIaAviso" role="alert" tabindex="-1" data-foco-cf><span class="cf-ia-alerta-ic">${SVG(ALERTA)}</span><div>${titulo ? `<b>${esc(titulo)}</b>` : ''}<p>${esc(texto)}</p></div></div>`;
function aceiteNaFolhaHtml(ia, linha, max) {
  return `<div class="cf cf-passo-ia cf-aviso"><div class="cf-cab"><h2 class="cf-titulo" id="cfTitulo" tabindex="-1">${esc(t('app.cfoto.ia_aviso_titulo'))}</h2></div>
    <div class="cf-meio"><div class="cf-oferta">${ofertaHtml('foto')}</div>${swHtml(false, ` data-acao="cf_ia_aceitar" data-ligue="${esc(t('app.recursos.ligue_aqui'))}" data-foco-cf${ia.ocupado ? ' disabled aria-busy="true"' : ''}`)}
      ${linha('recorte', 'recorte', t('app.cfoto.ia_aviso_recorte'))}${linha('google', 'google', t('app.cfoto.ia_aviso_google'))}${linha('limite', 'limite', t('app.cfoto.ia_aviso_limite', { max: num(max) }))}</div>
    <div class="cf-botoes cf-rodape cf-rodape-conferir"><button class="btn sec sm" data-acao="cf_ia_local">${esc(t('app.cfoto.ia_so_aparelho'))}</button></div></div>`;
}
