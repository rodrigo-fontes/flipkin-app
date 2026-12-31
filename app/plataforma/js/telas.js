// FlipKin · as telas do app (desenho do design "landing conceito 2"). Cada função recebe o estado e devolve HTML.
// Os cliques usam data-acao="nome" (e data-arg), tratados em app.js. Todo texto vem de textos/ por t().
import { cartaoVinculoWing, rotuloVinculoWing, seloWing } from './vinculos-wing.mjs?v=f118a1a';
import { atalhoPaginasReader, paginasNaFicha } from './paginas-reader.mjs?v=f118a1a';
import { telaPareamentoWing, cartaoAparelhoAjustes } from './pareamento-wing.mjs?v=f118a1a';
import { campoCodigoHtml } from './campo_codigo.mjs?v=f118a1a';
import { campoLembrete } from './lembrete_campo.mjs?v=f118a1a';
import { situacaoConsole, chaveChip, estadoChip } from './console_carga.mjs?v=f118a1a';
import { mundoSvg, paisDoFuso } from './mapa.mjs?v=f118a1a';
import { filtroMapaValido, passaporteDoFiltro, temRoteiro, chipsMapa, vazioRoteiro, aplicarMarcas, chipsMarcas, avisoNadaMarcado } from './mapa_filtro.mjs?v=f118a1a';
import * as D from './dados.js?v=f118a1a';
import { semanaDoRoteiro } from './compartilhar.mjs?v=f118a1a';
import { conclusaoDoLivro } from './conclusao_reader.mjs?v=f118a1a';
import { CODIGOS_PAIS, nomePaisDe, bandeiraDe, codigoDePais } from './paises.mjs?v=f118a1a';
import { temTotal, pctDePagina } from './registro_pct.mjs?v=f118a1a';
import { DATA_MINIMA, podeCorrigir } from './registro_dia.mjs?v=f118a1a';
import { itensDaTela, GLOBAIS as AJUDA_GLOBAIS } from './ajuda.mjs?v=f118a1a';
import { STATUS_LOTE } from './status_livro.mjs?v=f118a1a';
import { t, num, data, diasDaSemana, localeAtual } from './textos.js?v=f118a1a';
import { subBloqueios, telaBloqueios } from './bloqueados.mjs?v=f118a1a';
import { animacoesLigadas } from './animacoes.mjs?v=f118a1a';
import { sonsLigados } from './sons.mjs?v=f118a1a';
import { esc } from './ui.js?v=f118a1a';
import { revisaoBloco } from './revisao.js?v=f118a1a';
import { cfTopoBotao, comSair, retomarHtml } from './citacao_foto_sair.mjs?v=f118a1a';
import { previaHtml } from './previa_trecho.mjs?v=f118a1a';
import { cfMarcarHtml, iaBotaoHtml, IA_POR_DIA } from './citacao_foto_tela.mjs?v=f118a1a';
export { cfFinoAberto } from './citacao_foto_tela.mjs?v=f118a1a';
import { vozAceiteHtml, ofertaFolhaTexto } from './aceite_oferta.mjs?v=f118a1a';
import { avisoIaHtml, cfCabecalho, guiaHtml, iaContaHtml, iaAlertaHtml } from './citacao_foto_passos.mjs?v=f118a1a';
import { logoHtml } from '../marca/logo.mjs?v=f118a1a';
import { esperaTela } from './espera_tela.mjs?v=f118a1a';
import { corpoEstatisticas } from './estatisticas_tela.mjs?v=f118a1a';
import { cartaoMaioridade, caixaMaioridade } from './maioridade_perfil.mjs?v=f118a1a';
import { faltaMaioridade, retiravel } from './maioridade_pedido.mjs?v=f118a1a';
import { resumoEstatisticas } from './resumo_celular.mjs?v=f118a1a';
import { corpoNotas, corpoConquistas, corpoRetro } from './fliperama_tela.mjs?v=f118a1a';
import { menuMais } from './mais_menu.mjs?v=f118a1a';
import { buscaComMais, chipsSituacao, legendaCapa, alternadorVista } from './estante_celular.mjs?v=f118a1a';
import { faixaPixel } from './pixel_faixa.mjs?v=f118a1a';
import { semPilhas, itemConsole, cartaoPetSemPilhas, iconePilha } from './aviso_pilhas.mjs?v=f118a1a';
import { normalizarCor } from './cor_citacao.mjs?v=f118a1a';
import { seletorCorHtml } from './cor_citacao_tela.mjs?v=f118a1a';

// #1324: o campo de data (ex.: "Quero terminar até") abre o seletor ao clique ou toque em qualquer ponto dele.
// showPicker() pede o seletor nativo; sem ele (ou se o navegador recusar), o campo só ganha o foco, como antes. Rótulo e teclado não mudam.
export function abrirSeletorData(c) {
  try {
    if (typeof c.showPicker === 'function') { const p = c.showPicker(); if (p && typeof p.catch === 'function') p.catch(() => c.focus()); }   // showPicker pode rejeitar depois (sem gesto): sem unhandled rejection
    else c.focus();
  } catch (e) { c.focus(); }
}
if (typeof document !== 'undefined') document.addEventListener('click', (e) => {
  const c = e.target && e.target.closest ? e.target.closest('input[type="date"].lcdin') : null;
  if (c && !c.disabled && !c.readOnly) abrirSeletorData(c);
});
import * as R from './roteiro_rascunho.mjs?v=f118a1a';
import { LUGAR_OK } from './falha_codigo.mjs?v=f118a1a';
import { notaHtml, htmlDoCampo, lerMd, TETO_NOTA } from './editor.mjs?v=f118a1a';
import { ESPECIES } from '../../pets/especies.mjs?v=f118a1a';
import { cartucho } from '../../cartucho/rotulo.mjs?v=f118a1a';
import { ESTILOS, arteSvg, encarteFrente, encarteVerso } from '../../cartucho/capinha.mjs?v=f118a1a';
import { matizDoPlastico, lombadaHtml } from '../../cartucho/pecas.mjs?v=f118a1a';
import { VERSAO_APP } from './versoes.mjs?v=f118a1a';
import { htmlSairOutros as SE_htmlSairOutros, chaveRotuloSenha as SE_chaveRotuloSenha } from './senha_entrada.mjs?v=f118a1a';

// Forma da tela: 'web' (computador, a versão completa) ou 'celular' (o essencial). app.js decide pela largura.
export let forma = 'celular';
export function usarForma(f) { forma = f; }
// O estado do Telegram vem do app (a sessão e a função vinculo): { logado, ligado (true | false | null = ainda não sei), esperando }.
let asPendente = false;   // #1157: assistente do primeiro acesso cancelado sem concluir
export function usarAssistente(v) { asPendente = !!v; }
let tg = { logado: false, ligado: null, esperando: false };
let painelDono = null;
// Primeira abertura dos Ajustes na sessão (#1118): enquanto as leituras não voltam, mostra um carregando em vez de redesenhar quatro vezes.
let ajCarregando = false;
let aparelhosWing = null;   // #1840: aparelhos ativos do Parear eReader nos Ajustes (null = ainda não sei)
export function usarAparelhosWing(v) { aparelhosWing = Array.isArray(v) ? v : null; }
export function usarAjCarregando(v) { ajCarregando = !!v; }
export const ehAdmin = () => painelDono !== null;   // #1240: o servidor só devolve o painel ao administrador
export function usarPainel(p) { painelDono = p && typeof p === 'object' ? p : null; }
// O app sabe que a conta é do administrador só depois que o servidor devolveu o painel de uso (#574); sem isso, nada de admin aparece.
// Aceites dos recursos opcionais (#689): null = ainda lendo; false = não consegui ler; objeto = { recursos: { ia|voz|memoria: { ativo, dado_em, precisa_renovar } }, menor }.
let aceites = null;
export function usarAceites(a) { aceites = a === false ? false : a && typeof a === 'object' && a.recursos ? a : null; }
export const RECURSOS_OPCIONAIS = ['ia', 'voz', 'memoria', 'pet_dados', 'foto_ia_gratuita'];
export const aceiteLido = () => !!(aceites && aceites.recursos);
export const aceiteEstado = (k) => (aceites && aceites.recursos && aceites.recursos[k]) || {};
export const aceiteBruto = () => aceites || null;
export const aceiteMenor = () => !!(aceites && aceites.menor);
// Convite único de "falta o aceite" (#908): botão inline "Pedir à IA" que leva a Ajustes, com o interruptor do recurso destacado.
// Fica mudo enquanto não se sabe o estado do aceite, quando já está ativo e para menor (que não pode aceitar).
let destaqueAceite = null;
export function usarDestaqueAceite(k) { destaqueAceite = k || null; }
const SETA_PIXEL = '<svg viewBox="0 0 10 10" aria-hidden="true"><path fill="currentColor" d="M0 4h6V2h1v1h1v1h1v2H8v1H7v1H6V6H0z"/></svg>';
const conviteIA = () => { const b = avisoAceite('ia'); return b ? `<div class="convite-linha">${b}</div>` : ''; };
export function avisoAceite(k) {
  if (!aceiteLido() || aceiteMenor() || aceiteEstado(k).ativo === true) return '';
  return `<button type="button" class="convite-ia" data-acao="aceite_ir" data-arg="${esc(k)}" aria-label="${esc(t('app.recursos.pedir_ia_aria'))}">${esc(t('app.recursos.pedir_ia'))}<span class="seta">${SETA_PIXEL}</span></button>`;
}
// Cartão do aceite do pet com dados da conta (#1190): aparece no painel para adulto que ainda não respondeu (nem ligou nem desligou),
// com "Ativar" (um toque, aceite afirmativo registrado com a data) e "Agora não" (pergunta de novo só depois de alguns dias).
let petDadosAdiado = false;
export function usarPetDadosAdiado(v) { petDadosAdiado = !!v; }
export function cartaoPetDados() {
  // Só desenha depois de ler os aceites (aceiteLido), para o cartão não aparecer e sumir com salto de layout.
  if (!aceiteLido() || aceiteMenor() || petDadosAdiado) return '';
  const r = aceiteEstado('pet_dados');
  if (r.ativo === true || r.dado_em || r.retirado_em) return '';
  const linha = (i, k) => `<li>${icone(i, '#c9c2ff')}<span>${esc(t('app.recursos.pet_dados_' + k))}</span></li>`;
  return `<section class="cartao" id="cartaoPetDados" aria-labelledby="petDadosT"><p class="rot" id="petDadosT">${esc(t('app.recursos.pet_dados_t'))}</p><p class="fraco">${esc(t('app.recursos.pet_dados_d'))}</p>
    <ul class="pd-lista">${linha('globo', 'l1')}${linha('pessoa', 'l2')}${linha('ajustes', 'l3')}</ul>
    <button type="button" class="pd-ver" data-acao="aceite_abrir" data-arg="pet_dados">${esc(t('app.recursos.ver_enviado'))}</button>
    <button type="button" class="pd-ver" data-acao="aceite_ir" data-arg="pet_dados">${esc(t('app.conta_menu.ajustes'))}</button>
    <div class="pd-acoes"><button class="btn cheio" id="petDadosLigar" data-acao="pet_dados_ativar">${esc(t('app.recursos.ativar'))}</button>
    <button class="btn discreto cheio" data-acao="pet_dados_depois">${esc(t('app.recursos.agora_nao'))}</button></div></section>`;
}
const ICONE_RECURSO = { ia: 'chama', voz: 'sino', memoria: 'console', pet_dados: 'console', foto_ia_gratuita: 'chama' };
function cartaoRecursos() {
  let faltaDeclarar = false;
  const corpo = aceites === false ? `<p class="fraco">${esc(t('app.recursos.erro_ler'))}</p>`
    : !aceites ? `<p class="fraco">${esc(t('app.recursos.carregando'))}</p>`
    : RECURSOS_OPCIONAIS.map((k) => {
      // Sem maioridade (#2216): voz, IA e memória travam como a foto com IA. Aceite pausado segue tocável: retirar é sempre possível.
      const r = aceites.recursos[k] || {}, ativo = r.ativo === true, pausa = r.pausado === true, semMaior = faltaMaioridade(aceites, k);
      const trava = (aceites.menor === true || semMaior) && !retiravel(aceites, k);
      if (semMaior) faltaDeclarar = true;
      const estado = ativo ? t('app.recursos.ligado_desde', { data: dataCurta(r.dado_em) }) : pausa ? t('app.recursos.pausado') : r.precisa_renovar && aceites.menor !== true ? t('app.recursos.renovar') : t('app.recursos.desligado');
      return `<button class="aj-linha${destaqueAceite === k ? ' aj-destaque' : ''}" id="aceite_${k}" role="switch" aria-checked="${esc(ativo)}" data-acao="aceite_abrir" data-arg="${k}"${destaqueAceite === k ? ` data-ligue="${esc(t('app.recursos.ligue_aqui'))}"` : ''}${trava ? ' disabled' : ''}${semMaior ? ' aria-describedby="aceiteMaiorMotivo"' : ''}>${ico(ICONE_RECURSO[k], '#c9c2ff')}<span class="aj-txt"><b>${esc(t('app.recursos.' + k + '_t'))}</b><small>${esc(t('app.recursos.' + k + '_d'))}</small><small>${esc(estado)}</small></span><span class="sw" aria-hidden="true"><i></i></span></button>`;
    }).join('') + (faltaDeclarar ? `<p class="fraco" id="aceiteMaiorMotivo" role="status">${esc(t('app.recursos.maior_motivo'))} <button type="button" class="btn discreto sm" data-acao="maior_ir">${esc(t('app.recursos.maior_ir'))}</button></p>` : '')
      + (aceites.menor ? `<p class="fraco">${esc(t('app.recursos.menor'))}</p>` : '');
  return `<section class="cartao aj-lista" id="cartaoRecursos">${destaqueAceite ? `<p class="so-leitor" aria-live="polite">${esc(t('app.recursos.ligue_aviso'))}</p>` : ''}<p class="rot">${esc(t('app.recursos.titulo'))}</p><p class="fraco">${esc(t('app.recursos.intro'))}</p>${corpo}<p class="fraco">${esc(t('app.recursos.rodape_telegram'))}</p></section>`;
}
// Folha de ligar ou desligar um recurso: ligar mostra o que sai do app e pede o aceite; desligar diz o que será apagado e pede confirmação.
export function aceiteFolha(recurso, ligar, fazendo = false, erro = '') {
  const nome = t('app.recursos.' + recurso + '_t');
  return `<h2>${esc(t(ligar ? 'app.recursos.ligar_titulo' : 'app.recursos.desligar_titulo', { recurso: nome }))}</h2>
    ${ligar && ofertaFolhaTexto(recurso) ? ofertaFolhaTexto(recurso) : `<p class="fraco">${esc(t(ligar ? 'app.recursos.' + recurso + '_texto' : 'app.recursos.apaga_' + recurso))}</p>`}
    ${ligar ? `<p class="fraco">${esc(t('app.recursos.rodape_telegram'))}</p>` : ''}
    ${erro ? `<p class="erro-folha" role="alert">${esc(erro)}</p>` : ''}
    <button class="btn cheio" data-acao="aceite_confirmar" data-arg="${esc(recurso)}:${ligar ? 'aceitar' : 'retirar'}" ${fazendo ? 'disabled' : ''}>${esc(t(ligar ? 'app.recursos.aceito' : 'app.recursos.desligar'))}</button>
    <button class="btn discreto cheio" data-acao="fechar">${esc(t(ligar ? 'app.recursos.agora_nao' : 'app.recursos.manter'))}</button>`;
}
// O Google vinculado (#693): { logado, vinculado (true | false | null = ainda não sei) } — só quem entrou por conta pode vincular.
// A marca do Google, a mesma da tela de entrada: o "G" de quatro cores num selo redondo branco (como o Telegram tem o seu aviãozinho).
const ICONE_GOOGLE = '<span class="g-selo"><svg class="g-logo" viewBox="0 0 48 48" width="22" height="22" aria-hidden="true" focusable="false"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg></span>';
let gg = { logado: false, vinculado: null, email: null, conectando: false };
export function usarGoogle(e) { gg = { logado: !!e.logado, vinculado: e.vinculado ?? null, email: e.email || null, conectando: !!e.conectando }; }
// Cartão do Google, ao lado do Telegram: "vinculado" ou o botão para vincular. Some para quem não entrou por conta ou enquanto não sei.
export function cartaoGoogle() {
  if (!gg.logado || gg.vinculado === null) return '';
  // Mesmo switch do Telegram (#1183). Só o Google do MESMO e-mail da conta se junta a ela. Desconectar não existe (sem API): ligado fica travado (aria-disabled, continua no foco) e o motivo aparece escrito no cartão.
  const motivo = gg.vinculado ? t('app.google.nao_desvincula') : '';
  const semEmail = !gg.vinculado && !gg.email;
  const estado = chaveEstado('gg', gg.vinculado === true ? 'on' : 'off', gg.vinculado ? { travado: true, desc: 'cx-gg-d' } : gg.conectando ? { ocupado: t('app.conexao.conectando') } : gg.email ? { acao: 'data-acao="google_juntar_abrir"' } : { travado: true, desc: 'cx-gg-d' });
  const corpo = gg.vinculado
    ? `<p class="fraco">${esc(t('app.google.texto_vinculado'))}</p><p class="fraco" id="cx-gg-d">${esc(motivo)}</p>`
    : gg.email
      ? `<p class="fraco">${esc(t('app.google.texto_juntar', { email: gg.email }))}</p>`
      : `<p class="fraco" id="cx-gg-d">${esc(t('app.google.texto_sem_email'))}</p><button class="btn sec" data-acao="email_abrir">${esc(t('app.email.adicionar'))}</button>`;
  return `<section class="cartao aj-cx" id="cartaoGoogle"><div class="aj-cab"><span class="ico gg-ico">${ICONE_GOOGLE}</span><p class="rot" id="cx-gg-n">${esc(t('app.google.titulo'))}</p>${estado}</div>${corpo}</section>`;
}
// Interruptor Conectado/Desconectado dos cartões de conexão (#1183): botão role=switch, rótulo = nome do serviço, estado também em texto.
// Anúncio: só o #aviso global (fora do trecho redesenhado) fala; o switch não tem região viva própria. "travado" = aria-disabled (fica no foco); "bloqueia" = disabled de verdade (só no pedido em andamento).
function chaveEstado(k, est, { acao = '', travado = false, ocupado = '', bloqueia = false, desc = '' } = {}) {
  const on = est === 'on', texto = ocupado || t(on ? 'app.conexao.sim' : 'app.conexao.nao');
  return `<button type="button" class="comp-chave cx-chave" role="switch" id="cx-${k}" aria-checked="${esc(on)}" aria-labelledby="cx-${k}-n cx-${k}-e"${desc ? ` aria-describedby="${esc(desc)}"` : ''}${ocupado ? ' aria-busy="true"' : ''}${travado ? ' aria-disabled="true"' : ''}${bloqueia ? ' disabled' : ''}${acao ? ' ' + acao : ''}><i aria-hidden="true"></i><span id="cx-${k}-e">${esc(texto)}</span></button>`;
}
// Confirmações (#1183): desligar o Telegram (foco em "Manter conectado") e abrir o Google para juntar.
export function tgDesligarFolha() {
  return `<h2>${esc(t('app.tg.desligar_titulo'))}</h2><p class="fraco">${esc(t('app.tg.desligar_texto'))}</p>
    <div class="linha" style="gap:10px"><button class="btn sm" data-acao="fechar" data-foco style="flex:1">${esc(t('app.tg.desligar_nao'))}</button><button class="btn perigo sm" data-acao="tg_desligar" style="flex:1">${esc(t('app.tg.desligar_sim'))}</button></div>`;
}
export function googleJuntarFolha() {
  return `<h2>${esc(t('app.google.juntar_titulo'))}</h2><p class="fraco">${esc(t('app.google.juntar_texto'))}</p>
    <div class="linha" style="gap:10px"><button class="btn discreto sm" data-acao="fechar" data-foco style="flex:1">${esc(t('app.geral.cancelar'))}</button><button class="btn sm" data-acao="google_juntar" style="flex:1">${esc(t('app.google.juntar_sim'))}</button></div>`;
}
export function usarTelegram(e) { tg = { logado: !!e.logado, ligado: e.ligado ?? null, esperando: !!e.esperando, viaTelegram: !!e.viaTelegram, conectando: !!e.conectando, desligando: !!e.desligando }; }
// Ícone do Telegram (círculo azul com o aviãozinho branco) redesenhado em pixels (16 x 16), nas cores da marca.
export const ICONE_TG ='<svg viewBox="0 0 16 16" width="24" height="24" shape-rendering="crispEdges" aria-hidden="true"><rect x="6" y="0" width="1" height="1" fill="#2aabee"/><rect x="7" y="0" width="1" height="1" fill="#2aabee"/><rect x="8" y="0" width="1" height="1" fill="#2aabee"/><rect x="9" y="0" width="1" height="1" fill="#2aabee"/><rect x="4" y="1" width="1" height="1" fill="#2aabee"/><rect x="5" y="1" width="1" height="1" fill="#2aabee"/><rect x="6" y="1" width="1" height="1" fill="#2aabee"/><rect x="7" y="1" width="1" height="1" fill="#2aabee"/><rect x="8" y="1" width="1" height="1" fill="#2aabee"/><rect x="9" y="1" width="1" height="1" fill="#2aabee"/><rect x="10" y="1" width="1" height="1" fill="#2aabee"/><rect x="11" y="1" width="1" height="1" fill="#2aabee"/><rect x="2" y="2" width="1" height="1" fill="#2aabee"/><rect x="3" y="2" width="1" height="1" fill="#2aabee"/><rect x="4" y="2" width="1" height="1" fill="#2aabee"/><rect x="5" y="2" width="1" height="1" fill="#2aabee"/><rect x="6" y="2" width="1" height="1" fill="#2aabee"/><rect x="7" y="2" width="1" height="1" fill="#2aabee"/><rect x="8" y="2" width="1" height="1" fill="#2aabee"/><rect x="9" y="2" width="1" height="1" fill="#2aabee"/><rect x="10" y="2" width="1" height="1" fill="#2aabee"/><rect x="11" y="2" width="1" height="1" fill="#2aabee"/><rect x="12" y="2" width="1" height="1" fill="#2aabee"/><rect x="13" y="2" width="1" height="1" fill="#2aabee"/><rect x="2" y="3" width="1" height="1" fill="#2aabee"/><rect x="3" y="3" width="1" height="1" fill="#2aabee"/><rect x="4" y="3" width="1" height="1" fill="#2aabee"/><rect x="5" y="3" width="1" height="1" fill="#2aabee"/><rect x="6" y="3" width="1" height="1" fill="#2aabee"/><rect x="7" y="3" width="1" height="1" fill="#2aabee"/><rect x="8" y="3" width="1" height="1" fill="#2aabee"/><rect x="9" y="3" width="1" height="1" fill="#2aabee"/><rect x="10" y="3" width="1" height="1" fill="#2aabee"/><rect x="11" y="3" width="1" height="1" fill="#fff"/><rect x="12" y="3" width="1" height="1" fill="#fff"/><rect x="13" y="3" width="1" height="1" fill="#2aabee"/><rect x="1" y="4" width="1" height="1" fill="#2aabee"/><rect x="2" y="4" width="1" height="1" fill="#2aabee"/><rect x="3" y="4" width="1" height="1" fill="#2aabee"/><rect x="4" y="4" width="1" height="1" fill="#2aabee"/><rect x="5" y="4" width="1" height="1" fill="#2aabee"/><rect x="6" y="4" width="1" height="1" fill="#2aabee"/><rect x="7" y="4" width="1" height="1" fill="#2aabee"/><rect x="8" y="4" width="1" height="1" fill="#2aabee"/><rect x="9" y="4" width="1" height="1" fill="#fff"/><rect x="10" y="4" width="1" height="1" fill="#fff"/><rect x="11" y="4" width="1" height="1" fill="#fff"/><rect x="12" y="4" width="1" height="1" fill="#fff"/><rect x="13" y="4" width="1" height="1" fill="#2aabee"/><rect x="14" y="4" width="1" height="1" fill="#2aabee"/><rect x="1" y="5" width="1" height="1" fill="#2aabee"/><rect x="2" y="5" width="1" height="1" fill="#2aabee"/><rect x="3" y="5" width="1" height="1" fill="#2aabee"/><rect x="4" y="5" width="1" height="1" fill="#2aabee"/><rect x="5" y="5" width="1" height="1" fill="#2aabee"/><rect x="6" y="5" width="1" height="1" fill="#2aabee"/><rect x="7" y="5" width="1" height="1" fill="#fff"/><rect x="8" y="5" width="1" height="1" fill="#fff"/><rect x="9" y="5" width="1" height="1" fill="#fff"/><rect x="10" y="5" width="1" height="1" fill="#fff"/><rect x="11" y="5" width="1" height="1" fill="#fff"/><rect x="12" y="5" width="1" height="1" fill="#fff"/><rect x="13" y="5" width="1" height="1" fill="#2aabee"/><rect x="14" y="5" width="1" height="1" fill="#2aabee"/><rect x="0" y="6" width="1" height="1" fill="#2aabee"/><rect x="1" y="6" width="1" height="1" fill="#2aabee"/><rect x="2" y="6" width="1" height="1" fill="#2aabee"/><rect x="3" y="6" width="1" height="1" fill="#2aabee"/><rect x="4" y="6" width="1" height="1" fill="#2aabee"/><rect x="5" y="6" width="1" height="1" fill="#fff"/><rect x="6" y="6" width="1" height="1" fill="#fff"/><rect x="7" y="6" width="1" height="1" fill="#fff"/><rect x="8" y="6" width="1" height="1" fill="#fff"/><rect x="9" y="6" width="1" height="1" fill="#fff"/><rect x="10" y="6" width="1" height="1" fill="#fff"/><rect x="11" y="6" width="1" height="1" fill="#fff"/><rect x="12" y="6" width="1" height="1" fill="#2aabee"/><rect x="13" y="6" width="1" height="1" fill="#2aabee"/><rect x="14" y="6" width="1" height="1" fill="#2aabee"/><rect x="15" y="6" width="1" height="1" fill="#2aabee"/><rect x="0" y="7" width="1" height="1" fill="#2aabee"/><rect x="1" y="7" width="1" height="1" fill="#2aabee"/><rect x="2" y="7" width="1" height="1" fill="#2aabee"/><rect x="3" y="7" width="1" height="1" fill="#fff"/><rect x="4" y="7" width="1" height="1" fill="#fff"/><rect x="5" y="7" width="1" height="1" fill="#fff"/><rect x="6" y="7" width="1" height="1" fill="#fff"/><rect x="7" y="7" width="1" height="1" fill="#fff"/><rect x="8" y="7" width="1" height="1" fill="#fff"/><rect x="9" y="7" width="1" height="1" fill="#fff"/><rect x="10" y="7" width="1" height="1" fill="#fff"/><rect x="11" y="7" width="1" height="1" fill="#2aabee"/><rect x="12" y="7" width="1" height="1" fill="#2aabee"/><rect x="13" y="7" width="1" height="1" fill="#2aabee"/><rect x="14" y="7" width="1" height="1" fill="#2aabee"/><rect x="15" y="7" width="1" height="1" fill="#2aabee"/><rect x="0" y="8" width="1" height="1" fill="#2aabee"/><rect x="1" y="8" width="1" height="1" fill="#2aabee"/><rect x="2" y="8" width="1" height="1" fill="#2aabee"/><rect x="3" y="8" width="1" height="1" fill="#2aabee"/><rect x="4" y="8" width="1" height="1" fill="#2aabee"/><rect x="5" y="8" width="1" height="1" fill="#c8daea"/><rect x="6" y="8" width="1" height="1" fill="#c8daea"/><rect x="7" y="8" width="1" height="1" fill="#fff"/><rect x="8" y="8" width="1" height="1" fill="#fff"/><rect x="9" y="8" width="1" height="1" fill="#fff"/><rect x="10" y="8" width="1" height="1" fill="#fff"/><rect x="11" y="8" width="1" height="1" fill="#2aabee"/><rect x="12" y="8" width="1" height="1" fill="#2aabee"/><rect x="13" y="8" width="1" height="1" fill="#2aabee"/><rect x="14" y="8" width="1" height="1" fill="#2aabee"/><rect x="15" y="8" width="1" height="1" fill="#2aabee"/><rect x="0" y="9" width="1" height="1" fill="#2aabee"/><rect x="1" y="9" width="1" height="1" fill="#2aabee"/><rect x="2" y="9" width="1" height="1" fill="#2aabee"/><rect x="3" y="9" width="1" height="1" fill="#2aabee"/><rect x="4" y="9" width="1" height="1" fill="#2aabee"/><rect x="5" y="9" width="1" height="1" fill="#2aabee"/><rect x="6" y="9" width="1" height="1" fill="#c8daea"/><rect x="7" y="9" width="1" height="1" fill="#c8daea"/><rect x="8" y="9" width="1" height="1" fill="#fff"/><rect x="9" y="9" width="1" height="1" fill="#fff"/><rect x="10" y="9" width="1" height="1" fill="#fff"/><rect x="11" y="9" width="1" height="1" fill="#2aabee"/><rect x="12" y="9" width="1" height="1" fill="#2aabee"/><rect x="13" y="9" width="1" height="1" fill="#2aabee"/><rect x="14" y="9" width="1" height="1" fill="#2aabee"/><rect x="15" y="9" width="1" height="1" fill="#2aabee"/><rect x="1" y="10" width="1" height="1" fill="#2aabee"/><rect x="2" y="10" width="1" height="1" fill="#2aabee"/><rect x="3" y="10" width="1" height="1" fill="#2aabee"/><rect x="4" y="10" width="1" height="1" fill="#2aabee"/><rect x="5" y="10" width="1" height="1" fill="#2aabee"/><rect x="6" y="10" width="1" height="1" fill="#2aabee"/><rect x="7" y="10" width="1" height="1" fill="#c8daea"/><rect x="8" y="10" width="1" height="1" fill="#fff"/><rect x="9" y="10" width="1" height="1" fill="#fff"/><rect x="10" y="10" width="1" height="1" fill="#2aabee"/><rect x="11" y="10" width="1" height="1" fill="#2aabee"/><rect x="12" y="10" width="1" height="1" fill="#2aabee"/><rect x="13" y="10" width="1" height="1" fill="#2aabee"/><rect x="14" y="10" width="1" height="1" fill="#2aabee"/><rect x="1" y="11" width="1" height="1" fill="#2aabee"/><rect x="2" y="11" width="1" height="1" fill="#2aabee"/><rect x="3" y="11" width="1" height="1" fill="#2aabee"/><rect x="4" y="11" width="1" height="1" fill="#2aabee"/><rect x="5" y="11" width="1" height="1" fill="#2aabee"/><rect x="6" y="11" width="1" height="1" fill="#2aabee"/><rect x="7" y="11" width="1" height="1" fill="#2aabee"/><rect x="8" y="11" width="1" height="1" fill="#fff"/><rect x="9" y="11" width="1" height="1" fill="#fff"/><rect x="10" y="11" width="1" height="1" fill="#2aabee"/><rect x="11" y="11" width="1" height="1" fill="#2aabee"/><rect x="12" y="11" width="1" height="1" fill="#2aabee"/><rect x="13" y="11" width="1" height="1" fill="#2aabee"/><rect x="14" y="11" width="1" height="1" fill="#2aabee"/><rect x="2" y="12" width="1" height="1" fill="#2aabee"/><rect x="3" y="12" width="1" height="1" fill="#2aabee"/><rect x="4" y="12" width="1" height="1" fill="#2aabee"/><rect x="5" y="12" width="1" height="1" fill="#2aabee"/><rect x="6" y="12" width="1" height="1" fill="#2aabee"/><rect x="7" y="12" width="1" height="1" fill="#2aabee"/><rect x="8" y="12" width="1" height="1" fill="#2aabee"/><rect x="9" y="12" width="1" height="1" fill="#2aabee"/><rect x="10" y="12" width="1" height="1" fill="#2aabee"/><rect x="11" y="12" width="1" height="1" fill="#2aabee"/><rect x="12" y="12" width="1" height="1" fill="#2aabee"/><rect x="13" y="12" width="1" height="1" fill="#2aabee"/><rect x="2" y="13" width="1" height="1" fill="#2aabee"/><rect x="3" y="13" width="1" height="1" fill="#2aabee"/><rect x="4" y="13" width="1" height="1" fill="#2aabee"/><rect x="5" y="13" width="1" height="1" fill="#2aabee"/><rect x="6" y="13" width="1" height="1" fill="#2aabee"/><rect x="7" y="13" width="1" height="1" fill="#2aabee"/><rect x="8" y="13" width="1" height="1" fill="#2aabee"/><rect x="9" y="13" width="1" height="1" fill="#2aabee"/><rect x="10" y="13" width="1" height="1" fill="#2aabee"/><rect x="11" y="13" width="1" height="1" fill="#2aabee"/><rect x="12" y="13" width="1" height="1" fill="#2aabee"/><rect x="13" y="13" width="1" height="1" fill="#2aabee"/><rect x="4" y="14" width="1" height="1" fill="#2aabee"/><rect x="5" y="14" width="1" height="1" fill="#2aabee"/><rect x="6" y="14" width="1" height="1" fill="#2aabee"/><rect x="7" y="14" width="1" height="1" fill="#2aabee"/><rect x="8" y="14" width="1" height="1" fill="#2aabee"/><rect x="9" y="14" width="1" height="1" fill="#2aabee"/><rect x="10" y="14" width="1" height="1" fill="#2aabee"/><rect x="11" y="14" width="1" height="1" fill="#2aabee"/><rect x="6" y="15" width="1" height="1" fill="#2aabee"/><rect x="7" y="15" width="1" height="1" fill="#2aabee"/><rect x="8" y="15" width="1" height="1" fill="#2aabee"/><rect x="9" y="15" width="1" height="1" fill="#2aabee"/></svg>';
// Sem conta no app: convida a entrar. Com conta: um botão para conectar (o app abre o Telegram) ou, se já está, "conectado ✓".
export function cartaoTelegram() {
  // Quem entrou pelo link do bot (sem conta de e-mail) já está no Telegram: mostrar "Conectado", nunca pedir e-mail (relato do Rodrigo, 06/12).
  if (tg.viaTelegram && !tg.logado) return `<section class="cartao aj-cx" id="cartaoTelegram"><div class="aj-cab"><span class="ico tg-ico">${ICONE_TG}</span><p class="rot">${esc(t('app.ajustes.telegram'))}</p><span class="st on">${esc(t('app.perfil.telegram_sim'))}</span></div><p class="fraco">${esc(t('app.tg.via_telegram'))}</p></section>`;
  const corpo = !tg.logado
    ? `<p class="fraco">${esc(t('app.tg.texto_entrar'))}</p><button class="btn cheio" data-acao="tg_entrar">${esc(t('app.tg.entrar'))}</button>`
    : tg.ligado === true
      ? `<p class="fraco">${esc(t('app.tg.conectado'))}</p>`
      : `<p class="fraco">${esc(t('app.tg.texto_conectar'))}</p>${tg.esperando ? `<div class="aviso-lcd" role="status">${esc(t('app.tg.aguardando'))}</div>` : ''}`;
  // Mesmo switch do Google (#1183): ligar gera o código e abre o app; desligar pede confirmação antes.
  // Só o pedido do código e o desligar em andamento travam o switch (disabled); esperando o Telegram, ele segue ativo e reabre o app.
  const chip = tg.logado ? (tg.ligado === true
    ? chaveEstado('tg', 'on', { acao: 'data-acao="tg_desligar_abrir"', ocupado: tg.desligando ? t('app.conexao.desconectando') : '', bloqueia: tg.desligando })
    : chaveEstado('tg', 'off', { acao: 'data-acao="tg_conectar"', ocupado: tg.esperando || tg.conectando ? t('app.conexao.conectando') : '', bloqueia: tg.conectando })) : '';
  return `<section class="cartao aj-cx" id="cartaoTelegram"><div class="aj-cab"><span class="ico tg-ico">${ICONE_TG}</span><p class="rot" id="cx-tg-n">${esc(t('app.ajustes.telegram'))}</p>${chip}</div>${corpo}</section>`;
}
// Espera: as quatro barras coloridas do logotipo, apagadas, acendendo uma por vez como se progredisse (CSS .espera-fk).
const BARRAS_FK = '<i></i><i></i><i></i><i></i>';
export const esperaFk = (texto = '') => `<div class="espera" role="status"><span class="espera-fk" aria-hidden="true">${BARRAS_FK}</span>${texto ? `<span class="fraco">${esc(texto)}</span>` : ''}</div>`;
export const esperaFolha = (id) => `<div data-espera="${esc(id)}" aria-busy="true">${esperaFk(t('app.espera.carregando'))}</div>`;
const CORES = ['#e85a3c', '#b5651d', '#3aa6e8', '#ffd23f', '#5b3fc4', '#4fae32', '#8f82ff', '#c8195c', '#1b8a8a'];
export const corDe = (id) => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return CORES[h % CORES.length]; };
export const especie = (id) => ESPECIES.find((e) => e.id === id) || ESPECIES[0];
const EMBLEMA = '<svg viewBox="0 0 24 16" width="28" height="19" aria-hidden="true" style="shape-rendering:crispEdges"><rect x="0" y="13" width="24" height="3" fill="#3aa6e8"/><rect x="1" y="3" width="10" height="11" fill="#fdfaf0"/><rect x="13" y="3" width="10" height="11" fill="#fdfaf0"/><rect x="11" y="2" width="2" height="13" fill="#e85a3c"/><rect x="20" y="0" width="1" height="3" fill="#ffd23f"/><rect x="19" y="1" width="3" height="1" fill="#ffd23f"/></svg>';
export const ICONES16 = {};
export const ICONES = {
  faisca: 'M4 0h2v2H4zM0 4h2v2H0zM8 4h2v2H8zM4 8h2v2H4zM4 3h2v4H4zM3 4h4v2H3z',
  painel: 'M7 0h2v10H7zM4 2h2v8H4zM1 4h2v6H1z',
  microfone: 'M4 0h2v1h1v4H6v1H4V5H3V1h1zM1 3h1v3h1v1h4V6h1V3h1v4H8v1H2V7H1zM4 8h2v1H4zM3 9h4v1H3z',
  mapa: 'M2 0h6v1H2zM1 1h1v1H1zM8 1h1v1H8zM0 2h1v6H0zM9 2h1v6H9zM1 8h1v1H1zM8 8h1v1H8zM2 9h6v1H2zM3 2h2v2H3zM5 4h3v2H5zM3 6h1v2H3z',
  mais: 'M1 4h2v2H1zM4 4h2v2H4zM7 4h2v2H7z',
  retrospectiva: 'M2 0h6v1H2zM1 1h1v2H1zM8 1h1v2H8zM2 3h6v1H2zM0 5h10v5H0zM2 6v3h6V6z',
  estatisticas: 'M0 9h10v1H0zM1 5h2v4H1zM4 2h2v7H4zM7 6h2v3H7z',
  mural: 'M1 2h3v3H3v1H2v1H1zM6 2h3v3H8v1H7v1H6z',
  notas: 'M2 0h6v10H2zM3 2v1h4V2zM3 4v1h4V4zM3 6v1h3V6z',
  conquistas: 'M2 0h6v4H7v1H6v2h2v2H2V7h2V5H3V4H2zM0 1h2v2H0zM8 1h2v2H8z',
  estojo: 'M3 1h4v1H3zM1 3h8v6H1zM2 5v1h6V5z',
  admin: 'M0 2h1v5H0zM1 3h1v4H1zM2 4h1v3H2zM3 3h1v4H3zM4 1h2v6H4zM6 3h1v4H6zM7 4h1v3H7zM8 3h1v4H8zM9 2h1v5H9zM0 8h10v1H0z',   // coroa (#1359, escolha do Rodrigo): cinco pontas na grade 10x10 dos outros ícones; o selo de nível ao lado já é um escudo
  aparelhos: 'M0 0h6v3H5V1H1v6h2v2H0zM4 4h6v6H4zM5 5v3h4V5z',   // dois dispositivos (#2361)
  console: 'M2 0h6v10H2zM3 1v4h4V1zM3 7h1v1H3zM6 6h1v1H6zM5 7h1v1H5z',
  chama: 'M4 0h2v2h1v1h1v1h1v5H8v1H7v1H3V9H2V8H1V4h1V3h1V2h1z',
  alvo: 'M3 0h4v1H3zM1 1h2v1H1zM7 1h2v1H7zM0 3h1v4H0zM9 3h1v4H9zM1 8h2v1H1zM7 8h2v1H7zM3 9h4v1H3zM4 4h2v2H4z',
  relogio: 'M3 0h4v1H3zM1 1h2v1H1zM7 1h2v1H7zM0 3h1v4H0zM9 3h1v4H9zM1 8h2v1H1zM7 8h2v1H7zM3 9h4v1H3zM5 2h1v3h2v1H5z',
  calendario: 'M1 2h8v7H1zM2 4v4h6V4zM3 0h1v3H3zM6 0h1v3H6z',
  pagina: 'M2 0h5v1h1v1h1v8H2zM3 3v1h4V3zM3 5v1h4V5zM3 7v1h3V7z',
  baixar: 'M4 0h2v5h2v1H7v1H6v1H4V7H3V6H2V5h2zM1 9h8v1H1z',
  subir: 'M4 0h2v1h1v1h1v1h1v1H6v4H4V4H1V3h1V2h1V1h1zM1 9h8v1H1z',
  sair: 'M0 0h6v1H1v8h5v1H0zM7 3h1v1h2v2H8v1H7V6H4V4h3z',
  lixeira: 'M3 0h4v1H3zM1 1h8v1H1zM2 3h6v7H2zM3 4h1v5H3zM6 4h1v5H6z',
  cadeado: 'M3 0h4v1h1v3h1v6H1V4h1V1h1zM3 1v3h4V1zM4 6h2v2H4z',
  sino: 'M4 0h2v1h1v1h1v3h1v2H1V5h1V2h1V1h1zM4 8h2v1H4z',
  email: 'M0 1h10v8H0zM1 3v5h8V3L5 6z',
  info: 'M4 1h2v2H4zM3 4h3v5h1v1H3V9h1V5H3z',
  chave: 'M0 3h3v1h1v1h4v1H7v1H6V6H4v1H3v1H0zM1 4v2h1V4z',
  lapis: 'M7 0h2v1h1v2H9v1H8V3H7zM6 2h1v1h1v1H7v1H6zM1 6h4v1h1v1H5v1H4v1H1z',
  globo: 'M3 0h4v1H3zM1 1h2v1H1zM7 1h2v1H7zM0 3h1v4H0zM9 3h1v4H9zM4 1h1v8H4zM1 8h2v1H1zM7 8h2v1H7zM3 9h4v1H3zM1 4h8v1H1z',
  play: 'M2 0h2v10H2zM4 1h2v8H4zM6 2h2v6H6zM8 3h1v4H8z',
  marcador: 'M2 0h6v10H7V9H6V8H4v1H3v1H2z',
  ok: 'M8 2h2v1H8zM7 3h2v1H7zM6 4h2v1H6zM1 5h2v1H1zM5 5h2v1H5zM2 6h2v1H2zM4 6h2v1H4zM3 7h2v1H3z',
  pausa: 'M2 1h2v8H2zM6 1h2v8H6z',
  parar: 'M2 1h1v8H2zM3 1h6v5H3z',
  adicionar: 'M4 1h2v3h3v2H6v3H4V6H1V4h3z',
  pessoa: 'M3 0h4v1h1v3H7v1H3V4H2V1h1zM1 6h8v1h1v3H0V7h1z',
};
// Ícones 16x16 num tom só (#1260, #1257): retângulos [x,y,w,h] cheios, menos os cortes (na cor do fundo). Vira um caminho de pixels sem sobreposição.
const caminhoPixels = (cheios, cortes, n = 16) => {
  const g = Array.from({ length: n }, () => Array(n).fill(false));
  for (const [x, y, w, h] of cheios) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = true;
  for (const [x, y, w, h] of cortes) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = false;
  let d = '';
  g.forEach((lin, j) => { let i = 0; while (i < n) { if (!lin[i]) { i++; continue; } let k = i; while (k < n && lin[k]) k++; d += `M${i} ${j}h${k - i}v1H${i}z`; i = k; } });
  return d;
};
ICONES16.ajustes = caminhoPixels([[7, 1, 2, 3], [7, 12, 2, 3], [1, 7, 3, 2], [12, 7, 3, 2], [2, 2, 2, 2], [12, 2, 2, 2], [2, 12, 2, 2], [12, 12, 2, 2], [3, 4, 10, 8], [4, 3, 8, 10]], [[6, 6, 4, 4]]);
// Aba Biblioteca (chave 'estante'): livro aberto. Aba Estante (chave 'roteiro'): três cartuchos sobre a tábua.
ICONES16.estante = caminhoPixels([[1, 4, 6, 9], [9, 4, 6, 9], [7, 3, 2, 11]], [[2, 6, 4, 1], [2, 8, 4, 1], [2, 10, 4, 1], [10, 6, 4, 1], [10, 8, 4, 1], [10, 10, 4, 1]]);
ICONES16.roteiro = caminhoPixels([[1, 4, 4, 9], [6, 4, 4, 9], [11, 4, 4, 9], [0, 13, 16, 2]], [[2, 5, 2, 1], [7, 5, 2, 1], [12, 5, 2, 1], [2, 8, 2, 3], [7, 8, 2, 3], [12, 8, 2, 3]]);
const iconeCompartilhar = '<svg class="ico-compartilhar" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/></svg>';
export const icone = (k, cor) => (ICONES16[k] ? `<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="${esc(cor)}" d="${esc(ICONES16[k])}"/></svg>` : `<svg viewBox="0 0 10 10" aria-hidden="true"><path fill="${esc(cor)}" fill-rule="evenodd" d="${esc(ICONES[k])}"/></svg>`);
// Roteiro de estudo (#471): ' · ESTUDO Cálculo I · Engenharia · 2027.1' para o subtítulo; vazio no roteiro de leitura.
const rotuloEstudo = (r) => (r.tipo === 'estudo' ? ' · ' + t('app.roteiro.estudo_tag') + ' ' + [r.materia, r.curso, r.semestre].filter(Boolean).join(' · ') : '');
const nomeRoteiro = (r) => r.nome || t('app.roteiro.sem_nome');
// Pedaços visuais comuns (#498): ícone num quadradinho, estado vazio com desenho e bandeira do país.
const ico = (k, cor) => `<span class="ico">${icone(k, cor)}</span>`;
const vazio = (k, cor, texto) => `<div class="vazio">${icone(k, cor)}<p class="fraco">${esc(texto)}</p></div>`;
const bandeira = (c) => (/^[A-Za-z]{2}$/.test(c || '') ? String.fromCodePoint(...[...c.toUpperCase()].map((x) => 127397 + x.charCodeAt(0))) : '');
const tileIco = (k, cor, rot, v, cls = '', frase = '') => `<div class="tile com-icone"${frase ? ` style="--cartao:${esc(cor)}"` : ''}>${ico(k, cor)}<div><p class="rot">${esc(rot)}</p><b${cls ? ` class="${esc(cls)}"` : ''}>${esc(v)}</b>${frase ? `<small class="frase">${esc(frase)}</small>` : ''}</div></div>`;
// Capa real (exceção à regra #150, Issue #506): só a imagem do Open Library, só pelo endereço dele, que o banco já filtrou (capa_para_mostrar).
// "?default=false" faz o Open Library responder 404 em vez de uma imagem vazia: aí a imagem cai (app.js) e vale a capa gerada.
const URL_CAPA = /^https:\/\/covers\.openlibrary\.org\/[\w\-./]+(\?default=false)?$/;   // o endereço guardado pode já vir com ?default=false (#740)
// Capa do Google Books (autorizada pelo Rodrigo, com crédito e link na ficha): também só pelo endereço, nunca guardada nem repassada.
const URL_CAPA_GOOGLE = /^https:\/\/books\.google\.com\/books\/content\?[\w\-=&.%]+$/;
export const capaReal = (l) => (l && typeof l.capa === 'string' && (URL_CAPA.test(l.capa) || URL_CAPA_GOOGLE.test(l.capa)) ? l.capa : null);
const capaImg = (l) => (capaReal(l) ? `<img class="capa-img" src="${esc(URL_CAPA.test(capaReal(l)) ? capaReal(l).replace(/\?default=false$/, '') + '?default=false' : capaReal(l))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : '');
// O que a tela das páginas do Reader precisa do livro: capa, cor e se a pessoa digitou o total.
export const visualDoLivro = (E, capaExtra = () => null) => (id) => {
  const l = D.livro(E, id), url = capaReal(l) ?? (l?.capa_pessoal === 'sem' ? null : capaReal({ capa: capaExtra(id) }));
  return { url: url && URL_CAPA.test(url) ? url.replace(/\?default=false$/, '') + '?default=false' : url, cor: corDe(id), editadas: l?.paginas_editadas === true };
};
const capaTexto = l => `<span class="capa-texto"><b>${esc(l.titulo.toUpperCase())}</b>${l.autor ? `<em>${esc(l.autor)}</em>` : ''}</span>`;
export const capaMini = (id, w = 46, h = 64, l = null, comTitulo = false) => `<span class="capa-mini${capaReal(l) ? ' com-foto' : ''}" style="${esc(w ? `width:${w}px;height:${esc(h)}px;` : '')}background:${esc(corDe(id))}">${capaReal(l) ? `<span class="espera-fk mini" aria-hidden="true">${BARRAS_FK}</span>` : comTitulo && l ? `<b class="capa-tit" aria-hidden="true">${esc(l.titulo)}</b>` : ''}${capaImg(l)}</span>`;

export function dadosCartucho(E, r, textos) {
  const e = r.estado_app, c = r.cartucho, fav = E.citacoes.find((x) => x.roteiro_id === r.id && x.favorita);
  return { semente: c.semente, especie: especie(c.especie), estado: c.estado, numero: c.numero, roteiro: nomeRoteiro(r), materia: r.tipo === 'estudo' ? r.materia || '' : '', pessoa: E.pessoa.nome,
    livros: e.livros.length, paginas: e.painel.paginasRoteiro, paises: e.livros.filter((l) => l.status !== 'a_ler').map(D.paisDoMapa).filter(Boolean),
    paisesTotal: new Set(e.livros.map(D.paisDoMapa).filter(Boolean)).size, tema: c.tema || 'aventura', data: c.data, citacao: fav && fav.texto,
    lingua: textos.lingua, textos: textos.catalogo };
}

// Ajustes à vista (#1260): engrenagem fixa no canto direito do cabeçalho de toda tela, em todo aparelho. Acesa (amarelo) quando a tela é a de Ajustes.
const engrenagem = (acesa) => `<button class="engrenagem${acesa ? ' acesa' : ''}" data-acao="sub" data-arg="ajustes"${acesa ? ' aria-current="page"' : ''} aria-label="${esc(t('app.ajustes.atalho'))}" title="${esc(t('app.ajustes.atalho_dica'))}">${icone('ajustes', acesa ? '#ffd23f' : '#c9c2ff')}</button>`;
// A marca leva ao início (#1359). Atalho do painel do administrador (#1359): ícone próprio, só para quem o servidor confirmou como admin.
const marcaInicio = (miolo) => `<button class="marca-inicio" data-acao="ir" data-arg="painel" aria-label="${esc(t('app.geral.inicio'))}" title="${esc(t('app.geral.inicio'))}">${miolo}</button>`;
const atalhoAdmin = () => (ehAdmin() ? `<a class="engrenagem atalho-admin" href="admin.html" aria-label="${esc(t('app.uso.atalho_admin'))}" title="${esc(t('app.uso.atalho_admin'))}">${icone('admin', '#ffd23f')}</a>` : '');   // dourado, a cor de destaque do app (como a engrenagem acesa)
export function topo(E, titulo, sub, voltar, emAjustes = false) {
  if (forma === 'web' && voltar === 'mais') voltar = null;   // na web, Mural, Notas, Conquistas e Ajustes estão no menu
  return `<header class="topo"><div class="t">${voltar ? `<button class="voltar" data-acao="${voltar === 'recebidos' ? 'bloqueios_voltar' : voltar === 'ajustes' ? 'sub' : 'ir'}" data-arg="${esc(voltar)}" aria-label="${esc(t(voltar === 'recebidos' ? 'app.bloqueados.voltar' : 'app.geral.voltar'))}">‹</button>` : marcaInicio(EMBLEMA)}
    <div><h1>${esc(titulo)}</h1>${sub ? `<small>${esc(sub)}</small>` : ''}</div></div>
    <div class="acoes"><button class="ajuda" id="ajuda" data-acao="ajuda" aria-label="${esc(t('app.tutorial.abrir'))}" title="${esc(t('app.tutorial.abrir'))}">?</button>
    ${forma === 'web' ? '' : consoleChip(E) + contaChip(E)}${atalhoAdmin()}${engrenagem(emAjustes)}</div></header>`;   // na web o botão fica na barra lateral: o console cobre o canto de cima
}

// Menu. Celular: a barra de baixo (o estojo ou a aba Console primeiro, e o Mais com Mural, Notas, Conquistas e Ajustes).
// Web: a barra lateral com tudo à vista; o console fica fixo à direita e, guardado, vira o estojo no fim do menu.
const MAIS = ['mural', 'notas', 'conquistas', 'retrospectiva', 'ajustes'];
const itemMenu = (k, sel, E) => (k === 'console' && E ? itemConsole(E, sel, { icone, esc, t }) : `<button role="tab" data-acao="${MAIS.includes(k) ? 'sub' : 'ir'}" data-arg="${k}" aria-selected="${esc(sel)}">${icone(k, sel ? '#ffd23f' : '#9d97d9')}<span>${esc(t('app.abas.' + k))}</span></button>`);
export const botaoEstojo = () => `<button class="estojo" data-acao="tirar_console" aria-label="${esc(t('app.estojo.tirar'))}" title="${esc(t('app.estojo.tirar'))}">${icone('estojo', '#ffd23f')}<span><b>${esc(t('app.estojo.console'))}</b>${esc(t('app.estojo.no_estojo'))}</span></button>`;
// Folha de licenças (#309): as fontes e bibliotecas que o app usa, com a licença de cada uma. Lista em docs/LICENCAS.md.
export const FONTES_LICENCA = ['Inter', 'Russo One', 'Silkscreen', 'Press Start 2P', 'Bangers', 'Nunito', 'Crimson Pro'];
export function licencas() {
  return `<h2 data-janela="licencas">${esc(t('app.licencas.titulo'))}</h2><p class="fraco">${esc(t('app.licencas.texto'))}</p>
    <section class="cartao"><p class="rot">${esc(t('app.licencas.fontes'))}</p><p class="fraco">${FONTES_LICENCA.map(esc).join(', ')}</p><p class="fraco">${esc(t('app.licencas.ofl'))}</p></section>
    <section class="cartao"><p class="rot">${esc(t('app.licencas.bibliotecas'))}</p><p class="fraco">${esc(t('app.licencas.telegram'))}</p></section>
    <section class="cartao"><p class="rot">${esc(t('app.licencas.leitura.titulo'))}</p><p class="fraco">${esc(t('app.licencas.leitura.texto'))}</p>${t('app.licencas.leitura.itens').split('\n').map((l) => `<p class="fraco">${esc(l)}</p>`).join('')}</section>
    <p class="fraco">${esc(t('app.licencas.sons'))}</p>
    <button class="btn cheio" data-acao="fechar">${esc(t('app.geral.voltar'))}</button>`;
}
// Folha "Seus dados" (#412): onde ficam, quem mais recebe, por quanto tempo e como ver ou apagar. Prazos de docs/privacidade/retencao_provedores.md
// (consultados em 05/12/2026). Marcada como versão de teste enquanto o texto jurídico não é revisado (#310).
export function privacidadeFolha(E) {
  const lingua = ['pt', 'en', 'es'].includes(E && E.pessoa && E.pessoa.lingua) ? E.pessoa.lingua : 'pt';
  return `<h2 data-janela="privacidade">${esc(t('app.privacidade.titulo'))}</h2><p class="fraco">${esc(t('app.privacidade.selo'))}</p>
    <section class="cartao"><p class="rot">${esc(t('app.privacidade.onde_t'))}</p><p class="fraco">${esc(t('app.privacidade.onde'))}</p></section>
    <section class="cartao"><p class="rot">${esc(t('app.privacidade.quem_t'))}</p><p class="fraco">${esc(t('app.privacidade.quem'))}</p></section>
    <section class="cartao"><p class="rot">${esc(t('app.privacidade.prazo_t'))}</p>${['supabase', 'lixeira', 'gemini', 'telegram', 'resend'].map((k) => `<p class="fraco">${esc(t('app.privacidade.p_' + k))}</p>`).join('')}<p class="fraco">${esc(t('app.privacidade.prazo_nota'))}</p></section>
    <section class="cartao"><p class="rot">${esc(t('app.privacidade.pedir_t'))}</p><p class="fraco">${esc(t('app.privacidade.pedir'))}</p>${E && E.fonte === 'banco' ? `<button class="btn sec sm" data-acao="apagar_abrir">${esc(t('app.apagar.botao'))}</button>` : ''}</section>
    <p class="fraco"><a href="https://flipkin.com.br/privacidade.html?lang=${esc(lingua)}" target="_blank" rel="noopener">${esc(t('app.privacidade.politica'))}</a></p>
    <button class="btn cheio" data-acao="fechar">${esc(t('app.geral.voltar'))}</button>`;
}
// Folha de confirmação para apagar a conta (#178): avisa que não tem volta, lembra de exportar e pede a palavra de confirmação.
// Adicionar e-mail à conta do Telegram (#626): digita, recebe o link, toca. Depois dá para entrar também pelo e-mail, na mesma conta.
export function emailFolha(em) {
  return `<h2>${esc(t('app.email.titulo'))}</h2><p class="fraco">${esc(em.enviado ? t('app.email.enviado', { email: em.email }) : t('app.email.explica'))}</p>
    ${em.enviado ? '' : `<label class="campo"><span class="rot">${esc(t('app.perfil.email'))}</span><input class="lcdin" data-campo="em_email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="254" value="${esc(em.email || '')}" ${em.fazendo ? 'disabled' : ''}></label>
    <button class="btn cheio" data-acao="email_enviar" ${em.fazendo ? 'disabled aria-busy="true"' : ''}>${esc(t(em.fazendo ? 'app.espera.enviando' : em.erro ? 'app.espera.tentar' : 'app.email.enviar'))}</button>`}
    <button class="btn discreto cheio" data-acao="fechar">${esc(t(em.enviado ? 'app.email.fechar' : 'app.apagar.cancelar'))}</button>`;
}
// Senha opcional (#1254): campo com medidor de 4 níveis e motivo em texto. O app.js repinta o medidor sem redesenhar a folha (o foco fica no campo).
export function senhaFolha(sn, trocar) {
  // Campo oculto com o e-mail da conta: o gerenciador de senhas guarda a senha nova junto do usuário certo (não é lido por leitor de tela).
  return `<h2>${esc(t(sn.recuperar ? 'app.senha.nova_titulo' : sn.cadastro ? 'app.senha.cadastro_titulo' : (trocar || sn.trocar) ? 'app.senha.trocar' : 'app.senha.definir'))}</h2>${sn.cadastro ? `<p class="fraco">${esc(t('app.senha.cadastro_explica'))}</p>` : ''}<p class="fraco">${esc(t('app.senha.explica'))}</p>
    <input type="text" name="username" class="sn-oculto" autocomplete="username" aria-label="${esc(t('app.senha.usuario'))}" value="${esc(sn.email || '')}" readonly tabindex="-1" aria-hidden="true">
    ${sn.pedirAtual ? `<label class="campo"><span class="rot">${esc(t('app.senha.atual'))}</span><input class="lcdin" id="snAtual" data-campo="sn_atual" name="current-password" type="password" autocomplete="current-password" maxlength="200"${sn.fazendo ? ' disabled' : ''}></label>` : ''}
    <label class="campo" id="snCampo"><span class="rot">${esc(t('app.senha.campo'))}</span>
      <span class="sn-wrap"><input class="lcdin" id="snInput" data-campo="sn_senha" name="new-password" type="${sn.ver ? 'text' : 'password'}" autocomplete="new-password" enterkeyhint="done" autocapitalize="off" spellcheck="false" maxlength="200" aria-describedby="snTxt" value="${esc(sn.senha || '')}" ${sn.fazendo ? 'disabled' : ''}>
      <button type="button" class="sn-ver" data-acao="senha_ver" aria-pressed="${sn.ver ? 'true' : 'false'}"${sn.fazendo ? ' disabled' : ''}>${esc(t('app.senha.mostrar'))}</button></span></label>
    <div class="sn-barra" id="snBarra" aria-hidden="true" data-nivel=""><i></i><i></i><i></i><i></i></div>
    <p class="fraco sn-txt" id="snTxt" role="status" aria-live="polite"><span id="snIc" class="sn-ic" aria-hidden="true"></span><span id="snTx"></span></p>
    ${SE_htmlSairOutros(sn, t, esc)}
    <button class="btn cheio" id="snSalvar" data-acao="senha_salvar" disabled>${esc(t(sn.fazendo ? 'app.senha.salvando' : 'app.senha.salvar'))}</button>
    <button class="btn discreto cheio" data-acao="fechar">${esc(t('app.senha.cancelar'))}</button>`;
}
export function confirmarEntradaFolha(google = false) {
  return `<h2>${esc(t(google ? 'app.cad.volta_google_titulo' : 'app.cad.trocar_titulo'))}</h2>
    <p id="trocarTexto">${esc(t(google ? 'app.cad.volta_google_texto' : 'app.cad.trocar_texto'))}</p>
    <button type="button" class="btn cheio" data-acao="fechar">${esc(t(google ? 'app.cad.volta_google_cancelar' : 'app.cad.manter_conta'))}</button>
    <button type="button" class="btn sec cheio" id="aceitarLink">${esc(t(google ? 'app.cad.volta_google_aceitar' : 'app.cad.aceitar_link'))}</button>`;
}
export function apagarFolha(E, ap) {
  return `<h2>${esc(t('app.apagar.titulo'))}</h2><p class="forte">${esc(t('app.apagar.aviso'))}</p>
    <p class="fraco">${esc(t('app.apagar.exporte'))}</p>
    <label class="campo"><span class="rot">${esc(t('app.apagar.instrucao', { palavra: t('app.apagar.palavra') }))}</span><input class="lcdin" data-campo="ap_palavra" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" value="${esc((ap && ap.palavra) || '')}" ${ap && ap.fazendo ? 'disabled' : ''}></label>
    ${ap?.pedirAtual ? `<label class="campo"><span class="rot">${esc(t('app.senha.atual'))}</span><input class="lcdin" id="apAtual" type="password" name="current-password" autocomplete="current-password" maxlength="200"${ap.fazendo ? ' disabled' : ''}></label>` : ''}
    <button class="btn perigo cheio" data-acao="apagar_confirmar" ${ap && ap.fazendo ? 'disabled aria-busy="true"' : ''}>${esc(t(ap?.fazendo ? 'app.apagar.excluindo' : 'app.apagar.confirmar'))}</button>
    <button class="btn discreto cheio" data-acao="fechar">${esc(t('app.apagar.cancelar'))}</button>`;
}
// Selo do nível (#525): escudo em pixel art com o número, uma cor por faixa (estilo patente de jogo retrô) e um enfeite a mais a cada faixa,
// para não depender só da cor. O número e o nome da faixa também vão em texto.
const FAIXAS = [[999, 'arcoiris', '#ff6fae', '#7a2a5c'], [700, 'ametista', '#b07cff', '#4b2a8a'], [400, 'rubi', '#e8453c', '#7a1a14'], [200, 'safira', '#3a7be8', '#143a7a'],
  [100, 'esmeralda', '#2fbf71', '#11602f'], [50, 'ouro', '#ffd23f', '#8a6a00'], [25, 'prata', '#d7dbe6', '#6a7084'], [10, 'bronze', '#d08a4e', '#6a3a14'], [1, 'cinza', '#9a96b8', '#4a4670']];
export const faixaDoNivel = (n) => FAIXAS.find(([min]) => n >= min) || FAIXAS[FAIXAS.length - 1];
export function seloNivel(n, tam = 30) {
  const nivel = Math.max(1, Math.min(999, Math.round(Number(n) || 1))), [, id, cor, borda] = faixaDoNivel(nivel), i = FAIXAS.length - 1 - FAIXAS.findIndex((f) => f[1] === id);
  const arco = id === 'arcoiris', fill = arco ? 'url(#fkArco)' : cor, dig = String(nivel).length;
  return `<svg class="selo-nivel" width="${tam}" height="${Math.round(tam * 1.14)}" viewBox="0 0 14 16" role="img" aria-label="${esc(t('app.nivel.selo', { n: nivel, faixa: t('app.nivel.faixa.' + id) }))}" shape-rendering="crispEdges">
    ${arco ? '<defs><linearGradient id="fkArco" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6fae"/><stop offset=".35" stop-color="#ffd23f"/><stop offset=".7" stop-color="#4fd2b0"/><stop offset="1" stop-color="#7a8cff"/></linearGradient></defs>' : ''}
    <path d="M1 2h12v7h-1v2h-1v1h-1v1H9v1H8v1H6v-1H5v-1H4v-1H3v-1H2V9H1z" fill="${esc(fill)}" stroke="${esc(borda)}" stroke-width="1" stroke-linejoin="miter"/>
    ${i >= 2 ? '<rect x="6" y="0" width="2" height="2" fill="#fdfaf0" stroke="' + esc(borda) + '" stroke-width=".5"/>' : ''}${i >= 4 ? '<rect x="1" y="0" width="2" height="2" fill="' + esc(cor) + '" stroke="' + esc(borda) + '" stroke-width=".5"/><rect x="11" y="0" width="2" height="2" fill="' + esc(cor) + '" stroke="' + esc(borda) + '" stroke-width=".5"/>' : ''}${i >= 6 ? '<path d="M3 3h8v6H3z" fill="none" stroke="#fdfaf0" stroke-opacity=".7" stroke-width=".6"/>' : ''}
    <text x="7" y="${dig > 2 ? 9.4 : 9.8}" text-anchor="middle" font-size="${dig > 2 ? 4.2 : dig > 1 ? 5.4 : 6.4}" style="font-family:var(--pixel)" fill="#14122e">${nivel}</text></svg>`;
}
// O botão da conta, no canto de cada tela: selo do nível e nome de exibição. Abre o menu da conta.
export function contaChip(E) {
  const nome = E.pessoa.apelido || E.pessoa.nome || '?', nivel = E.nivel ? E.nivel.nivel : 1;
  return `<button class="conta-chip" data-acao="conta_menu" aria-haspopup="dialog" aria-label="${esc(t('app.conta_menu.abrir', { nome }))}">${seloNivel(nivel, 26)}<span class="conta-nome">${esc(nome)}</span><span class="conta-seta" aria-hidden="true">▾</span></button>`;
}
// O menu da conta (folha): quem sou, nível, onde entrei e para onde ir. `conta` = { email, entrada } ou null (ainda carregando ou sem sessão).
export function contaFolha(E, conta, banco = 'teste') {
  const logado = E.fonte === 'banco', nome = E.pessoa.apelido || E.pessoa.nome || '—', n = E.nivel;
  const entrada = conta && conta.entrada ? t('app.conta_menu.entrada_' + conta.entrada) : '';
  const quem = conta ? (conta.email || t('app.conta_menu.entrada_telegram')) : '';
  const seq = D.sequenciaAtual(E);
  // Barra de XP (#611): os pontos deste nível, quanto falta e o que vem a seguir, com a sequência de dias ao lado.
  const xp = n ? (() => {
    const max = n.ate == null, total = max ? 0 : Math.max(1, n.ate - n.de), feitos = max ? 0 : Math.max(0, n.pontos - n.de), pct = max ? 100 : Math.max(0, Math.min(100, Math.round((feitos / total) * 100)));
    return `<div class="xp"><div class="xp-topo"><span class="rot">${esc(t('app.conta_menu.xp'))}</span><b>${esc(max ? t('app.nivel.maximo') : t('app.conta_menu.xp_valor', { feitos: num(feitos), total: num(total) }))}</b></div>
      <div class="barra-nivel xp-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${esc(pct)}" aria-label="${esc(t('app.nivel.titulo'))}"><i style="width:${esc(pct)}%"></i></div>
      <p class="fraco">${esc(max ? t('app.conta_menu.xp_maximo') : t('app.nivel.falta', { falta: num(n.ate - n.pontos), prox: n.nivel + 1 }))}</p></div>
    <div class="conta-stats">${tileIco('chama', '#e85a3c', t('app.painel.sequencia'), t('unidades.dias', { n: num(seq) }, seq))}${tileIco('conquistas', '#ffd23f', t('app.conta_menu.pontos'), num(n.pontos))}${tileIco('mais', '#8f82ff', t('app.conta_menu.proximo'), max ? '—' : num(n.ate))}</div>`;
  })() : '';
  const linha = [...new Set(logado ? [quem, entrada, t('app.conta_menu.ambiente_' + (banco === 'producao' ? 'producao' : 'teste'))].filter(Boolean) : [t('app.conta.exemplo')])];
  return `<div class="conta-topo">${seloNivel(n ? n.nivel : 1, 64)}<div><h2>${esc(nome)}</h2>${n ? `<p class="fraco">${esc(t('app.nivel.valor', { n: n.nivel }))} · ${esc(t('app.nivel.faixa.' + faixaDoNivel(n.nivel)[1]))}</p>` : ''}</div></div>${xp}
    <p class="fraco conta-linha">${esc(linha.join(' · '))}</p>
    <div class="conta-itens">${logado ? `<button class="btn cheio" data-acao="perfil_pagina">${ico('pessoa', 'currentColor')}${esc(t('app.conta_menu.perfil'))}</button>` : ''}
    <div class="conta-duo"><button class="btn sec" data-acao="ajustes_abrir">${ico('ajustes', 'currentColor')}${esc(t('app.conta_menu.ajustes'))}</button>
    <button class="btn sec" data-acao="sair_menu">${ico('sair', 'currentColor')}${esc(t(logado ? 'app.conta.sair' : 'app.conta.entrar'))}</button></div></div>`;
}

// Meu perfil (#572): quem sou, nível com a barra, o que já fiz (números que levam à tela de cada coisa) e dados da conta. Editar abre a folha do perfil.
export function perfilTela(E, conta, banco = 'teste') {
  const p = E.pessoa, n = E.nivel, logado = E.fonte === 'banco', nome = p.apelido || p.nome || '—';
  const lidos = D.todosLivros(E).filter((l) => l.status === 'lido').length;
  const tgOk = !!p.telegram || tg.ligado === true || tg.viaTelegram;   // o Telegram conta como conectado também para quem entrou pelo link do bot
  const entrada = conta && conta.entrada ? t('app.conta_menu.entrada_' + conta.entrada) : '—';
  const quem = conta ? (conta.email || t('app.conta_menu.entrada_telegram')) : '—';
  const cad = p.criado_em ? data(String(p.criado_em).slice(0, 10)) : '—';
  const pct = n ? (n.ate == null ? 100 : Math.max(0, Math.min(100, Math.round(((n.pontos - n.de) / Math.max(1, n.ate - n.de)) * 100)))) : 0;
  // Cartão de maioridade (maioridade_perfil.mjs): data-acao="maior_declarar" e data-acao="maior_retirar".
  const heroi = `<section class="cartao aj-heroi perfil-heroi">${seloNivel(n ? n.nivel : 1, 88)}<div class="aj-quem"><h2>${esc(nome)}</h2>
      ${p.nome && p.apelido && p.nome !== p.apelido ? `<p class="fraco">${esc(p.nome)}</p>` : ''}
      ${n ? `<p class="fraco">${esc(t('app.nivel.valor', { n: n.nivel }))} · ${esc(t('app.nivel.faixa.' + faixaDoNivel(n.nivel)[1]))} · ${esc(t('app.perfil.pontos', { n: num(n.pontos) }))}</p>
      <div class="barra-nivel" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${esc(pct)}" aria-label="${esc(t('app.nivel.titulo'))}"><i style="width:${esc(pct)}%"></i></div>
      <p class="fraco">${esc(n.ate == null ? t('app.nivel.maximo') : t('app.nivel.falta', { falta: n.ate - n.pontos, prox: n.nivel + 1 }))}</p>` : ''}
      ${logado || forma === 'web' ? `<div class="aj-acoes"><button class="btn sm" data-acao="perfil_abrir">${ico('lapis', '#14122e')}${esc(t('app.perfil.editar'))}</button></div>` : ''}</div></section>`;
  const numero = (k, cor, v, rot, acao, arg) => `<button class="pf-num" data-acao="${esc(acao)}" data-arg="${esc(arg)}">${ico(k, cor)}<b>${esc(num(v))}</b><span>${esc(rot)}</span></button>`;
  const numeros = `<div class="pf-nums">${numero('estante', '#7be0a4', lidos, t('app.perfil.livros_lidos'), 'ir', 'estante')}${numero('conquistas', '#ffd23f', E.conquistas.filter((c) => c.ganha).length, t('app.perfil.conquistas'), 'sub', 'conquistas')}${numero('notas', '#9ad0ff', E.notas.length, t('app.perfil.notas'), 'sub', 'notas')}${numero('mural', '#ff9bb0', E.citacoes.length, t('app.perfil.citacoes'), 'sub', 'mural')}</div>`;
  const marca = (cls, svg, rot, extra) => `<div class="aj-linha info"><span class="aj-marca ${esc(cls)}">${svg}</span><span class="aj-txt"><b>${esc(rot)}</b></span><span class="aj-valor">${extra}</span></div>`;
  const dado = (k, rot, val, extra = '') => `<div class="aj-linha info">${ico(k, '#c9c2ff')}<span class="aj-txt"><b>${esc(rot)}</b></span><span class="aj-valor">${extra || esc(val)}</span></div>`;
  const conta_ = `<section class="cartao aj-lista"><p class="rot">${esc(t('app.perfil.conta'))}</p>
      ${logado ? dado('email', t('app.perfil.email'), quem, conta && !conta.email ? `<button class="btn sm" data-acao="email_abrir">${esc(t('app.email.adicionar'))}</button>` : '') + dado('chave', t('app.perfil.entrada'), entrada) + (conta && conta.email ? dado('chave', t('app.senha.rotulo'), '', `<button class="btn sm" data-acao="senha_abrir">${esc(t(SE_chaveRotuloSenha(conta)))}</button>`) : '') + dado('mapa', t('app.perfil.ambiente'), t('app.conta_menu.ambiente_' + (banco === 'producao' ? 'producao' : 'teste'))) + dado('calendario', t('app.perfil.cadastro'), cad) : `<p class="fraco">${esc(t('app.conta.exemplo'))}</p>`}
      ${dado('relogio', t('app.perfil.fuso'), p.fuso || '—')}
      ${p.nascimento ? dado('relogio', t('app.perfil.nascimento'), data(p.nascimento)) : ''}
      ${p.pais || p.cidade ? dado('mapa', t('app.perfil.cidade') + ' · ' + t('app.perfil.pais'), [p.cidade, p.pais].filter(Boolean).join(', ')) : ''}
      ${marca('tg-ico', ICONE_TG, t('app.perfil.telegram'), `<span class="st ${tgOk ? 'on' : 'off'}">${esc(t(tgOk ? 'app.perfil.telegram_sim' : 'app.perfil.telegram_nao'))}</span>`)}
      ${logado && gg.logado && conta ? marca('gg-ico', ICONE_GOOGLE, t('app.perfil.google'), conta.google ? `<span class="st on">${esc(t('app.perfil.google_sim'))}</span>` : conta.email ? `<button class="btn sm btn-g" data-acao="google_juntar" aria-label="${esc(t('app.google.entrar'))}" title="${esc(t('app.google.entrar'))}">${ICONE_GOOGLE}Google</button>` : `<span class="st off">${esc(t('app.perfil.google_nao'))}</span>`) : ''}</section>`;
  return topo(E, t('app.perfil.titulo'), nome, 'mais') + `<div class="miolo aj">${heroi}${cartaoMaioridade(aceiteBruto(), aceiteMenor(), { t, esc, data })}${numeros}
    ${conta_}
    <details class="cartao aj-instalar"><summary><span class="aj-txt"><b>${esc(t('app.perfil.como_pontos'))}</b></span>${chevron}</summary><p class="fraco">${esc(t('app.nivel.regra'))}</p></details>
    <button class="btn cheio sec" data-acao="sub" data-arg="ajustes">${ico('ajustes', '#fff')}${esc(t('app.conta_menu.ajustes'))}</button></div>`;
}

// Nível da pessoa (1 a 999), calculado no banco: número, barra até o próximo e quantos pontos faltam.
export function nivelCartao(n) {
  if (!n) return '';
  const max = n.ate == null, pct = max ? 100 : Math.max(0, Math.min(100, Math.round(((n.pontos - n.de) / Math.max(1, n.ate - n.de)) * 100)));
  return `<section class="cartao nivel"><p class="rot">${esc(t('app.nivel.titulo'))}</p><p class="nivel-num">${esc(t('app.nivel.valor', { n: n.nivel }))}</p>
    <div class="barra-nivel" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${esc(pct)}" aria-label="${esc(t('app.nivel.titulo'))}"><i style="width:${esc(pct)}%"></i></div>
    <p class="fraco">${esc(max ? t('app.nivel.maximo') : t('app.nivel.falta', { falta: n.ate - n.pontos, prox: n.nivel + 1 }))}</p>
    <p class="fraco">${esc(t('app.nivel.regra'))}</p></section>`;
}

// Folha do perfil (só web): nome, idioma, fuso, meta diária e lembrete.
export function perfilFolha(E, pf) {
  const zonas = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : [];
  if (pf.fuso && !zonas.includes(pf.fuso)) zonas.unshift(pf.fuso);
  const n = E.nivel, nome = pf.nome || E.pessoa.nome || '—';
  const aba = Math.max(0, Math.min(2, Number(pf.aba) || 0)), banco = E.fonte === 'banco';
  const campo = (rot, html, largo) => `<label class="campo${largo ? ' largo' : ''}"><span class="rot">${esc(rot)}</span>${html}</label>`;
  const abas = [['lapis', '#ffd23f', 'app.perfil.aba_voce'], ['mapa', '#7be0a4', 'app.perfil.aba_lugar'], ['alvo', '#ff8a6b', 'app.perfil.aba_rotina']];
  const painel = (i, dica, miolo) => `<div class="pf-painel${i === aba ? ' on' : ''}" role="tabpanel" id="pfp${esc(i)}" aria-labelledby="pfa${esc(i)}" data-painel="${esc(i)}"><p class="fraco pf-dica">${esc(t(dica))}</p><div class="pf-grade">${miolo}</div></div>`;
  return `<div class="pf-cab">${seloNivel(n ? n.nivel : 1, 56)}<div><h2>${esc(t('app.perfil.titulo'))}</h2><p class="fraco">${esc(nome)}</p></div></div>
    <div class="pf-abas" role="tablist" aria-label="${esc(t('app.perfil.titulo'))}">${abas.map(([k, cor, rot], i) => `<button role="tab" id="pfa${i}" aria-controls="pfp${i}" aria-selected="${i === aba}" data-acao="pf_aba" data-arg="${i}"><span class="pf-n">${ico(k, cor)}</span><b>${esc(t(rot))}</b></button>`).join('')}</div>
    ${painel(0, 'app.perfil.dica_voce', campo(t('app.perfil.nome'), `<input class="lcdin" data-campo="pf_nome" aria-label="${esc(t('app.perfil.nome'))}" maxlength="60" value="${esc(pf.nome)}">`, !banco)
      + (banco ? campo(t('app.perfil.nascimento'), `<input class="lcdin" data-campo="pf_nascimento" aria-label="${esc(t('app.perfil.nascimento'))}" type="date" min="1900-01-01" autocomplete="bday" value="${esc(pf.nascimento || '')}">`) : '')
      + (banco ? caixaMaioridade(aceiteBruto(), aceiteMenor(), { t, esc }) : '')
      + (banco ? `<label class="campo largo"><span class="rot">${esc(t('app.perfil.apelido'))}</span><input class="lcdin" data-campo="pf_apelido" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="pf_apelido_msg" value="${esc(pf.apelido || '')}"><small id="pf_apelido_msg" class="fraco" role="status">${esc(t('app.perfil.apelido_dica'))}</small></label>` : '')
      + `<div class="campo largo"><span class="rot">${esc(t('app.ajustes.lingua'))}</span>${escolhaLingua(pf.lingua, 'pf_lingua')}</div>`)}
    ${painel(1, 'app.perfil.dica_lugar', (banco ? campo(t('app.perfil.cidade'), `<input class="lcdin" data-campo="pf_cidade" aria-label="${esc(t('app.perfil.cidade'))}" maxlength="80" autocomplete="address-level2" value="${esc(pf.cidade || '')}">`)
        + campo(t('app.perfil.pais'), `<input class="lcdin" data-campo="pf_pais" aria-label="${esc(t('app.perfil.pais'))}" maxlength="60" autocomplete="country-name" value="${esc(pf.pais || '')}">`) : '')
      + campo(t('app.perfil.fuso'), `<select class="lcdin" data-campo="pf_fuso" aria-label="${esc(t('app.perfil.fuso'))}">${zonas.map((z) => `<option value="${esc(z)}"${z === pf.fuso ? ' selected' : ''}>${esc(z)}</option>`).join('')}</select>`, true))}
    ${painel(2, 'app.perfil.dica_rotina', `<div class="campo largo"><span class="rot">${esc(t('app.perfil.tempo_dia'))}</span>${escolhaMeta(pf.meta, 'pf_meta_rapida')}<input class="lcdin" data-campo="pf_meta" type="number" min="5" max="480" inputmode="numeric" aria-label="${esc(t('app.perfil.tempo_dia'))}" placeholder="${esc(t('app.perfil.sem_tempo'))}" value="${esc(pf.meta)}"><small class="fraco">${esc(t('app.perfil.tempo_dia_dica'))}</small></div>`
      + campoLembrete({ t, esc, lembrete: pf.lembrete, tgOk: !!E.pessoa.telegram || tg.ligado === true || !!tg.viaTelegram }))}
    <div class="pf-pe"><button class="btn discreto" data-acao="pf_aba" data-arg="${aba - 1}" data-nav="volta"${aba === 0 ? ' hidden' : ''}>${esc(t('app.geral.voltar'))}</button>
      <button class="btn" data-acao="pf_aba" data-arg="${esc(aba + 1)}" data-nav="proximo"${aba === 2 ? ' hidden' : ''}>${esc(t('app.perfil.proximo'))}</button>
      <button class="btn pf-salvar" data-acao="pf_salvar" data-nav="salvar"${aba === 2 ? '' : ' hidden'}>${esc(t('app.perfil.salvar'))}</button></div>`;
}
// Folha de importação (web e celular, com os dados conectados): escolher o arquivo, ver a prévia, confirmar.
export function importar(E, imp) {
  const m = imp.msg, pre = imp.pre;
  const pergunta = !!(pre && imp.lido && imp.lido.semEstado && pre.novos.length);
  const faltaEstado = pergunta && imp.estado !== 'lido' && imp.estado !== 'quero';
  const escolha = pergunta ? `<p class="rot" id="impEstadoPergunta" tabindex="-1">${esc(t('app.importar.estado_pergunta'))}</p>
      <div class="seg" role="radiogroup" aria-labelledby="impEstadoPergunta">${['lido', 'quero'].map((k) => `<button type="button" role="radio" aria-checked="${imp.estado === k}" tabindex="${(imp.estado === k || (faltaEstado && k === 'lido')) ? 0 : -1}" data-acao="importar_estado" data-arg="${k}"${imp.fazendo ? ' disabled' : ''}>${esc(t('app.importar.estado_' + k))}</button>`).join('')}</div>
      ${faltaEstado ? `<p class="fraco" id="impEstadoFalta" role="status">${esc(t('app.importar.estado_falta'))}</p>` : ''}` : '';
  return `<h2>${esc(t('app.importar.titulo'))}</h2><p class="fraco">${esc(t('app.importar.explica'))}</p>
    ${imp.anterior ? `<p role="status">${esc(imp.anterior.nome)} · ${esc(t('app.espera.enviando'))}</p>` : ''}
    <div class="campo"><span class="rot">${esc(t('app.importar.arquivo'))}</span>
      <label class="btn arquivo-escolha${imp.fazendo || imp.lendo ? ' desl' : ''}"${imp.lendo ? ' aria-busy="true"' : ''}><input id="arquivoImportar" type="file" accept=".csv,text/csv,text/plain" aria-describedby="arquivoNome"${imp.fazendo || imp.lendo ? ' disabled' : ''}>${esc(t('app.importar.escolher'))}</label>
      <span class="fraco arquivo-nome" id="arquivoNome" aria-live="polite">${esc(imp.nome || t('app.importar.nenhum'))}</span></div>
    ${imp.lendo ? esperaFk(t('app.espera.lendo')) : ''}${imp.falha ? `<p class="forte" role="alert">${esc(t('app.espera.falhou_ler'))}</p><button class="btn cheio" data-acao="importar_reler">${esc(t('app.espera.tentar'))}</button>` : ''}
    ${m ? `<p class="forte" role="alert">${esc(t('app.importar.' + m))}</p>` : ''}
    ${pre ? `<section class="cartao"><p class="rot">${esc(imp.nome)}</p>
      <p class="forte">${esc(t('app.importar.entram', { n: num(pre.novos.length) }, pre.novos.length))}</p>
      ${escolha}
      ${faltaEstado ? '' : `<p class="fraco">${esc(t('app.importar.lidos_quero', { lidos: num(pre.lidos), quero: num(pre.quero), lendo: num(pre.lendo || 0) }))}</p>`}
      ${!faltaEstado && pre.semData ? `<p class="fraco">${esc(t('app.importar.sem_data', { n: num(pre.semData) }, pre.semData))}</p>` : ''}
      ${!faltaEstado && pre.paginasAmbiguas ? `<p class="fraco">${esc(t('app.importar.paginas_ambigua', { n: num(pre.paginasAmbiguas) }, pre.paginasAmbiguas))}</p>` : ''}
      ${pre.existentes ? `<p class="fraco">${esc(t('app.importar.existentes', { n: num(pre.existentes) }, pre.existentes))}</p>` : ''}
      ${imp.lido.repetidos ? `<p class="fraco">${esc(t('app.importar.repetidos', { n: num(imp.lido.repetidos) }, imp.lido.repetidos))}</p>` : ''}
      ${imp.lido.ignorados ? `<p class="fraco">${esc(t('app.importar.ignorados', { n: num(imp.lido.ignorados) }, imp.lido.ignorados))}</p>` : ''}
      ${imp.lido.invalidos ? `<p class="fraco">${esc(t('app.importar.invalidos', { n: num(imp.lido.invalidos) }, imp.lido.invalidos))}</p>` : ''}
      ${imp.lido.truncado ? `<p class="fraco">${esc(t('app.importar.truncado', { n: num(imp.lido.itens.length) }))}</p>` : ''}
      <p class="fraco">${esc(t('app.importar.desfazer'))}</p></section>
      <button class="btn cheio" data-acao="importar_aplicar" ${faltaEstado ? 'aria-describedby="impEstadoFalta"' : ''} ${pre.novos.length && !imp.anterior && !imp.fazendo && !faltaEstado ? '' : 'disabled'}>${esc(imp.fazendo ? t('app.importar.andamento', { feito: num(imp.feito || 0), total: num(pre.novos.length) }) : t('app.importar.confirmar', { n: num(pre.novos.length) }, pre.novos.length))}</button>` : ''}`;
}
// Retrospectiva do ano (só web): o que foi lido, quanto, e o que ficou guardado no mural. Só lê o que o app já tem.
export function anosDaRetrospectiva(E) {
  const anos = new Set([E.hoje.slice(0, 4)]);
  D.todosLivros(E).forEach((l) => l.fim && anos.add(l.fim.slice(0, 4)));
  E.roteiros.forEach((r) => (r.estado_app.leituras || []).forEach((x) => x.dia && anos.add(x.dia.slice(0, 4))));
  E.citacoes.concat(E.notas).forEach((x) => x.dia && anos.add(x.dia.slice(0, 4)));
  return [...anos].sort().reverse();
}
export function retrospectiva(E, anoEscolhido, celular = false, diarioReader = false) {
  const anos = anosDaRetrospectiva(E), ano = anos.includes(String(anoEscolhido)) ? String(anoEscolhido) : anos[0];
  const doAno = D.todosLivros(E).filter((l) => l.status === 'lido' && l.fim && l.fim.startsWith(ano));
  const lidos = doAno.filter((l) => !D.doPassado(E, l)), informados = doAno.filter((l) => D.doPassado(E, l));   // concluídos na plataforma × leituras do passado
  const leituras = D.sessoes(E).filter((l) => l.dia && l.dia.startsWith(ano));
  const porMes = {}; leituras.forEach((l) => { const m = l.dia.slice(5, 7); porMes[m] = (porMes[m] || 0) + Math.max(0, l.sessao || 0); });
  const paginas = Object.values(porMes).reduce((a, b) => a + b, 0), dias = new Set(leituras.map((l) => l.dia)).size;
  const melhor = Object.entries(porMes).sort((a, b) => b[1] - a[1])[0];
  const maior = [...lidos].sort((a, b) => b.paginas - a.paginas)[0];
  const contar = (f) => Object.entries(lidos.reduce((o, l) => { const k = f(l); if (k) o[k] = (o[k] || 0) + 1; return o; }, {})).sort((a, b) => b[1] - a[1]);
  const autor = contar((l) => l.autor)[0], paises = D.paisesVistos(doAno);
  const citacoes = E.citacoes.filter((c) => c.dia && c.dia.startsWith(ano)), notas = E.notas.filter((n) => n.dia && n.dia.startsWith(ano));
  const tit = (id) => (D.livro(E, id) || {}).titulo || '';
  const tile = (rot, v, k, cor) => tileIco(k, cor, rot, v);
  const semAno = !doAno.length && !paginas && !citacoes.length && !notas.length;
  const lista = (ls, rot, nota) => `<section class="cartao"><p class="rot">${esc(rot)}</p>${nota ? `<p class="fraco">${esc(nota)}</p>` : ''}<div class="lista-2">${ls.join('')}</div></section>`;
  const linha = (l, fim) => `<div class="item"><span class="lombada" style="background:${esc(corDe(l.livro_id))}"></span><span style="flex:1">${esc(l.titulo)}</span><span class="fraco">${esc(fim)}</span></div>`;
  const porFim = (a, b) => a.fim.localeCompare(b.fim);
  const r = { ano, anos, vazio: semAno, divisao: t('app.retro.divisao', { ano, no: num(lidos.length), antes: num(informados.length) }),
    cartoes: [{ rot: t('app.retro.terminados'), valor: num(doAno.length), icone: 'estante', cor: '#ffd23f' }, { rot: t('app.estatisticas.paginas'), valor: num(paginas), icone: 'pagina', cor: '#8f82ff' }, { rot: t('app.estatisticas.dias'), valor: num(dias), icone: 'calendario', cor: '#4fae32' }, { rot: t('app.estatisticas.paises'), valor: num(paises.length), icone: 'mapa', cor: '#3aa6e8' }],
    fases: [melhor && { rot: t('app.retro.melhor_mes'), texto: data(`${ano}-${melhor[0]}-15`, 'mesano'), sub: t('unidades.paginas', { n: num(melhor[1]) }, melhor[1]) },
      maior && { rot: t('app.retro.maior'), texto: maior.titulo, sub: t('unidades.paginas', { n: num(maior.paginas) }, maior.paginas) },
      autor && { rot: t('app.retro.autor'), texto: autor[0], sub: t('app.estatisticas.livros_n', { n: num(autor[1]) }, autor[1]) }].filter(Boolean),
    informados: informados.length ? [...informados].sort(porFim).map((l) => linha(l, t('app.retro.informado'))) : null,
    lidos: lidos.length ? [...lidos].sort(porFim).map((l) => linha(l, data(l.fim, 'curta'))) : null,
    mural: { resumo: t('app.retro.citacoes', { n: num(citacoes.length) }, citacoes.length) + ' · ' + t('app.retro.notas', { n: num(notas.length) }, notas.length), citacoes: citacoes.filter((c) => c.favorita).slice(0, 3).map((c) => ({ texto: c.texto, livro: tit(c.livro_id) })) } };
  return topo(E, t('app.retro.titulo'), t('app.retro.sub', { ano }), celular ? 'mais' : undefined) + `<div class="miolo estat fliper retro${celular ? ' retro-cel' : ''}">${corpoRetro(r, { vazio: (x) => vazio('retrospectiva', '#8f82ff', x), tile, lista })}
    ${diarioReader ? `<button type="button" id="diarioReaderAbrir" class="btn sec cheio" data-acao="reader_diario" data-arg="${esc(ano)}">${esc(t('app.retro.diario.titulo'))}</button>` : ''}
  </div>`;
}
// Estado do console, sempre à vista (pedido do Rodrigo, 06/12): no estojo, sem pilhas, desligado ou ligado.
const estadoConsole = (E) => (!E.console.usar ? 'guardado' : !E.console.pilhas ? 'sem_pilhas' : E.console.ligado ? 'ligado' : 'desligado');
const consoleChip = (E) => { const e = estadoConsole(E); const sit = situacaoConsole(); const nome = t(chaveChip(e, sit)); return `<div class="cons-estado" data-estado="${esc(estadoChip(e, sit))}" role="status" title="${esc(nome)}">${estadoChip(e, sit) === 'sem_pilhas' ? iconePilha() : '<i aria-hidden="true"></i>'}<span>${esc(nome)}</span></div>`; };
export function abas(E, aba, sub) {
  const sel = (k) => (MAIS.includes(k) ? aba === 'mais' && sub === k : aba === k);
  if (forma === 'web') {
    return marcaInicio(logoHtml('sem_lema', { lado: true }))
      + ['painel', 'estante', 'roteiro', 'mapa', 'estatisticas'].map((k) => itemMenu(k, sel(k))).join('') + '<hr>'
      + ['mural', 'notas', 'conquistas', 'retrospectiva'].map((k) => itemMenu(k, sel(k))).join('')
      + `<div class="nav-fim">${consoleChip(E)}${contaChip(E)}${E.console.usar ? '' : botaoEstojo()}</div>`;
  }
  return (E.console.usar ? itemMenu('console', aba === 'console', E) : botaoEstojo())
    + ['painel', 'estante', 'roteiro', 'mapa'].map((k) => itemMenu(k, sel(k))).join('')
    + `<button role="tab" data-acao="ir" data-arg="mais" aria-selected="${aba === 'mais'}">${icone('mais', aba === 'mais' ? '#ffd23f' : '#9d97d9')}<span>${esc(t('app.abas.mais'))}</span></button>`;
}

// ---------- PAINEL ----------
const semRoteiro = (E, titulo, recebidos = 0) => topo(E, titulo, '') + `<div class="miolo">${cartuchoAviso(E, recebidos)}<section class="cartao"><p class="forte">${esc(t('app.painel.sem_roteiro'))}</p><p class="fraco">${esc(t('app.painel.sem_roteiro_texto'))}</p></section><button class="btn cheio" data-acao="novo">${esc(t('app.roteiro.novo'))}</button>${E.fonte === 'banco' && E.cartuchos ? `<button class="btn cheio sec" data-acao="receber_abrir">${esc(t('app.receber.botao'))}</button>` : ''}</div>`;

// Metas por dia, mês e ano (#363, #1818): o desenho está em metas_tela.mjs; aqui só o ícone do convite.
import { metasCartao as cartaoDasMetas } from './metas_tela.mjs?v=f118a1a';
export { metasFolha } from './metas_tela.mjs?v=f118a1a';
export const metasCartao = (E) => cartaoDasMetas(E, ico('alvo', '#ffd23f'));
function perguntaRecuo(livro) {
  const p = livro.paginas_aparelho;
  // Livro lido fica em 100% sem pergunta; o servidor já some com ela quando o aparelho passa da posição.
  if (!p?.confirmacao_pendente || livro.status === 'lido' || !(p.pos_bp_aparelho < p.pos_bp)) return '';
  const titulo = livro.titulo;
  const escolha = (lado, bp) => {
    const pct = num(bp / 100);
    return `<div class="recuo-opcao"><p>${esc(t('app.recuo.origem_' + lado))}</p>
      <button type="button" class="btn sec recuo-escolha recuo-${lado === 'servidor' ? 'manter' : 'voltar'}" data-acao="resolver_recuo" data-arg="${esc(livro.livro_id + ':' + p.versao + ':' + lado)}" aria-label="${esc(t('app.recuo.' + lado + '_rotulo', { pct, titulo }))}">${esc(t('app.recuo.' + lado, { pct }))}</button></div>`;
  };
  return `<section class="cartao recuo-aviso" role="status" aria-live="polite">
    <div class="recuo-texto"><p class="recuo-legenda">${esc(t('app.recuo.pergunta'))}</p><p class="recuo-titulo">${esc(titulo)}</p></div>
    <div class="recuo-acoes">${escolha('servidor', p.pos_bp)}${escolha('aparelho', p.pos_bp_aparelho)}</div>
  </section>`;
}
function percentualLivro(l) {
  return l.paginas_aparelho?.pos_bp != null ? l.paginas_aparelho.pos_bp / 100 : Math.round((l.progresso || 0) * 100);
}
// O Reader mostra só os pontos percentuais completos. A barra e a confirmação de recuo mantêm os centésimos.
const percentualVisivel = (livro) => num(Math.floor(percentualLivro(livro))) + '%';
function paginaDeLivro(livro) {
  const p = livro.paginas_aparelho;
  const pct = p?.pos_bp != null ? percentualVisivel(livro) : '';
  if (pct && (!p.total_paginas || !p.pagina_atual)) return esc(pct);
  const pagina = t(p?.total_estimado ? 'app.painel.pagina_estimada' : 'app.painel.pagina_de', {
    pagina: num(p?.pagina_atual ?? livro.pagina_atual ?? 0), total: num(p?.total_paginas ?? livro.paginas),
  });
  return esc(pct ? `${pct} · ${pagina}` : pagina);
}
// Peças do Painel, iguais com e sem roteiro (#2228).
const lendoCartao = (lendo) => `<button class="cartao linha largo lendo-agora${lendo.status === 'lendo' ? ' em-leitura' : ''}" data-acao="livro" data-arg="${esc(lendo.livro_id)}">${capaMini(lendo.livro_id, 0, 0, lendo)}
      <div class="lendo-txt"><p class="rot etiqueta-lendo">${esc(t(lendo.status === 'lendo' ? 'app.painel.lendo_agora' : 'app.painel.proximo'))}</p><p class="forte">${esc(lendo.titulo)}</p>
      <p class="fraco">${paginaDeLivro(lendo)}</p><div class="barra"><i style="width:${esc(percentualLivro(lendo))}%"></i></div></div></button>`;
const tileSequencia = (seq) => tileIco('chama', '#e85a3c', t('app.painel.sequencia'), t('unidades.dias', { n: num(seq) }, seq), 'amarelo', t(seq ? 'app.painel.frase_seq' : 'app.painel.frase_seq0'));
const tileHoje = (hojePag, rotulo = 'app.painel.hoje') => tileIco('pagina', '#8f82ff', t(rotulo), t('unidades.paginas', { n: num(hojePag) }, hojePag), '', t('app.painel.frase_hoje'));
const semanaCartao = (E, sem, partilhar, rotulo = 'app.painel.semana') => { const max = Math.max(1, ...sem), dias = diasDaSemana(E.hoje); return `<section class="cartao"><div class="linha esp"><p class="rot">${esc(t(rotulo))}</p>${partilhar ? `<button class="btn partilhar sm" data-acao="compartilhar">${iconeCompartilhar}<span>${esc(t('app.compartilhar.botao'))}</span></button>` : ''}</div><div class="barras">${sem.map((v, i) => `<div><em>${v ? num(v) : ''}</em><span style="height:${v ? `max(5px, calc((100% - 40px) * ${(v / max).toFixed(3)} + 3px))` : '3px'}" class="${i === 6 ? 'hoje' : ''}"></span><small>${esc(dias[i])}</small></div>`).join('')}</div></section>`; };
// Sem roteiro (#2228): toda leitura conta. O livro em leitura mexido por último, o convite no lugar do roteiro, sequência, hoje, metas e semana.
// O dia de recebimento já está no fuso da conta. Não o converta para o fuso do navegador.
export function dataReader(dia) {
  return new Date(dia + 'T00:00:00Z').toLocaleDateString(localeAtual(), { timeZone: 'UTC' });
}
function painelSemRoteiro(E, recebidos, avisoDia) {
  const ultima = new Map(); for (const l of D.sessoes(E)) if (String(l.dia) > (ultima.get(l.livro_id) || '')) ultima.set(l.livro_id, String(l.dia));
  const lendo = D.todosLivros(E).filter((l) => l.status === 'lendo').sort((a, b) => (ultima.get(b.livro_id) || '').localeCompare(ultima.get(a.livro_id) || ''))[0];
  const contSem = D.contadasNoPresente(E), pag = contSem ? { hoje: contSem.total[6], semana: contSem.total } : D.paginasDaSemana(E, D.sessoes(E));
  return topo(E, t('app.painel.titulo'), '') + `<div class="miolo painel">${avisoDia}
    <div class="par par-topo">${lendo ? lendoCartao(lendo) : ''}<section class="cartao convite-roteiro"><p class="forte">${esc(t('app.painel.sem_roteiro'))}</p><p class="fraco">${esc(t('app.painel.sem_roteiro_texto'))}</p>
      <div class="convite-botoes"><button class="btn cheio${lendo ? ' sec' : ''}" data-acao="novo">${esc(t('app.roteiro.novo'))}</button>${E.fonte === 'banco' && E.cartuchos ? `<button class="btn cheio ${lendo ? 'discreto' : 'sec'}" data-acao="receber_abrir">${esc(t('app.receber.botao'))}</button>` : ''}</div></section></div>
    <div class="grade2">${tileSequencia(D.sequenciaAtual(E))}${tileHoje(pag.hoje, 'app.painel.hoje_simples')}</div>
    ${cartuchoAviso(E, recebidos)}
    <div class="par par-baixo">${metasCartao(E)}${semanaCartao(E, pag.semana, false, 'app.painel.semana_simples')}</div>
  </div>`;
}
const SITUACAO_META = {
  Adiantado: 'adiantado', 'No ritmo': 'no_ritmo', Atrasado: 'atrasado',
  'Concluído': 'concluido', 'Prazo vencido': 'prazo_vencido', 'Sem registros': 'sem_registros',
  adiantado: 'adiantado', no_ritmo: 'no_ritmo', atrasado: 'atrasado',
  concluido: 'concluido', prazo_vencido: 'prazo_vencido', sem_registros: 'sem_registros',
};
export const situacaoMeta = (s) => (SITUACAO_META[s] ? t('meta.situacao.' + SITUACAO_META[s]) : (s || '—'));

export function painel(E, recebidos = 0, item = null) {
  let avisoDia = '';
  if (item) {
    const titulo = D.livro(E, item.livro_id)?.titulo || t('app.dia_reader.livro');
    const bloqueio = item.enviando ? 'disabled' : '';
    avisoDia = `<section class="cartao aj-cx" aria-labelledby="perguntaDiaReader" aria-busy="${!!item.enviando}">
      <h2 class="rot" id="perguntaDiaReader">${esc(t('app.dia_reader.pergunta'))}</h2>
      <p class="forte">${esc(titulo)}</p>
      <p class="fraco">${esc(t('app.dia_reader.chegada', { dia: dataReader(item.recebido) }))}</p>
      <label class="campo"><span class="rot">${esc(t('app.dia_reader.campo'))}</span>
        <input class="lcdin" id="diaReader" type="date" required min="${esc(item.desde)}" max="${esc(item.recebido)}" value="${esc(item.dia ?? item.recebido)}" ${bloqueio}>
      </label>
      ${item.erro ? `<p role="alert">${esc(item.erro)}</p>` : ''}
      <div class="aj-botoes">
        <button class="btn sm" data-acao="dia_reader_confirmar" ${bloqueio}>${esc(t('app.dia_reader.confirmar'))}</button>
        <button class="btn sec sm" data-acao="dia_reader_ignorar" ${bloqueio}>${esc(t('app.dia_reader.ignorar'))}</button>
      </div></section>`;
  }
  if (!D.vivos(E).length) return painelSemRoteiro(E, recebidos, avisoDia);
  const r = D.noConsole(E), e = r.estado_app, p = e.painel, lendo = e.livros.find((l) => l.status === 'lendo') || e.livros.find((l) => l.status === 'a_ler');
  const metaAtrasada = SITUACAO_META[p.situacao] === 'atrasado';
  const pct = Math.round((p.pct || 0) * 100), { semana: sem, hoje: hojePag } = semanaDoRoteiro(E, r);
  const pet = D.petLigado(E), esp = especie(r.cartucho.especie);
  const polvo = globalThis.document?.title === '[TESTE] FlipKin' && !r.cartucho.no_console;
  const nomePet = (e.pet && e.pet.nome && String(e.pet.nome).trim()) || (esp && (esp.nome[E.pessoa.lingua] || esp.nome.pt)) || '';
  const faltaPag = Math.max(0, (p.paginasRoteiro || 0) - (p.lidas || 0)), faltaLiv = Math.max(0, (p.livrosTotal || 0) - (p.livrosLidos || 0));
  return topo(E, t('app.painel.titulo'), nomeRoteiro(r)) + `<div class="miolo painel">${avisoDia}${cartaoPetDados()}<div class="par par-topo">
    ${lendo ? lendoCartao(lendo) : ''}
    <section class="cartao heroi linha roteiro-sec" style="gap:16px"><svg class="anel" width="112" height="112" viewBox="0 0 92 92" role="img" aria-label="${esc(t('app.painel.pct_roteiro', { pct }))}"><circle cx="46" cy="46" r="38" stroke="rgba(255,255,255,0.12)" stroke-width="11" fill="none"/><circle cx="46" cy="46" r="38" stroke="#ffd23f" stroke-width="11" fill="none" stroke-dasharray="${(2.388 * pct).toFixed(1)} 999" transform="rotate(-90 46 46)"/><text x="46" y="53" text-anchor="middle" font-family="Russo One" font-size="21" fill="#fff">${pct}%</text></svg>
      <div><p class="rot">${esc(t('app.painel.roteiro'))}</p><p class="forte">${esc(t('app.painel.livros_de', { lidos: num(p.livrosLidos), total: num(p.livrosTotal) }))}</p>
      <p class="fraco">${esc(t('app.painel.paginas_de', { lidas: num(p.lidas), total: num(p.paginasRoteiro) }))}</p>
      <p class="fraco">${p.previsao ? esc(t('app.painel.termina_em', { data: data(p.previsao) })) : esc(t('app.painel.comece'))}</p>
      ${faltaLiv || faltaPag ? `<p class="faltam">${esc(t('app.painel.faltam', { paginas: t('unidades.paginas', { n: num(faltaPag) }, faltaPag), livros: t('unidades.livros', { n: num(faltaLiv) }, faltaLiv) }))}</p>` : ''}</div></section>
</div>
    <div class="grade2">
      ${tileSequencia(p.sequencia || 0)}
      ${tileHoje(hojePag)}
      ${tileIco('relogio', '#3aa6e8', t('app.painel.ritmo'), t('unidades.paginas_por_dia', { n: num(Math.round(p.media || 0)) }), '', t('app.painel.frase_ritmo'))}
      ${tileIco('calendario', metaAtrasada ? '#ff9277' : '#4fae32', t(r.tipo === 'estudo' ? 'app.painel.prova' : 'app.painel.meta') + (p.meta ? ' · ' + data(p.meta, 'curta') : ''), situacaoMeta(p.situacao), metaAtrasada ? 'meta-atrasada' : 'verde', t(metaAtrasada ? 'app.painel.frase_meta_atraso' : 'app.painel.frase_meta'))}
    </div>
    ${cartuchoAviso(E, recebidos)}
    <div class="par par-baixo">
    ${metasCartao(E)}
    ${semanaCartao(E, sem, true)}
    </div>
    ${faixaPixel(E, { esc, t, nomePet })}
    ${E.console.usar && pet && forma !== 'web' ? `<button class="lcdtira" data-acao="ir" data-arg="console"><canvas class="mini-lcd" width="88" height="64"></canvas><span><b>${polvo ? esc(t('cartucho.polvo_nome')) : esc(nomePet + ' · ' + (esp.fases[e.pet.nFase || 0].nome[E.pessoa.lingua] || esp.fases[e.pet.nFase || 0].nome.pt))}</b><span>${esc(t('app.painel.abrir_console'))}</span></span></button>` : ''}
    <nav class="pn-colecao" aria-label="${esc(t('app.painel.colecao'))}">${[['conquistas', '#ffd23f', E.conquistas.filter((c) => c.ganha).length, 'app.perfil.conquistas', 'conquistas'], ['notas', '#9ad0ff', E.notas.length, 'app.perfil.notas', 'notas'], ['mural', '#ff9bb0', E.citacoes.length, 'app.perfil.citacoes', 'mural']].map(([k, cor, v, rot, arg]) => `<button data-acao="sub" data-arg="${arg}">${ico(k, cor)}<b>${esc(num(v))}</b><span>${esc(t(rot))}</span></button>`).join('')}</nav>
  </div>`;
}

// ---------- ESTANTE ----------
const normalizarBuscaLivro = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export function estante(E, { filtro = 'todos', busca = '', vista = 'capas', ordem = 'titulo', dir = 1, sel = [], recebidos = 0 } = {}) {
  const ls = D.todosLivros(E), c = D.contagem(E), q = normalizarBuscaLivro(busca);
  const cel = forma !== 'web';
  const vinculos = new Map((E.vinculosWing?.livros || []).map((l) => [l.id, l]));
  const mostrar = (filtro === 'desejo' ? E.desejos.map((l) => ({ ...l, status: 'desejo' })) : ls.filter((l) => filtro === 'todos' || l.status === filtro)).filter((l) => !q || normalizarBuscaLivro(l.titulo + ' ' + l.autor).includes(q));
  return topo(E, t('app.estante.titulo'), t('app.estante.sub', { n: num(c.todos), lidos: num(c.lido) })) + `<div class="miolo estante">
    ${[...ls, ...E.desejos].map(perguntaRecuo).join('')}
    ${cartuchoAviso(E, recebidos)}
    ${E.fonte === 'banco' ? atalhoPaginasReader(E.vinculosWing, visualDoLivro(E)) : ''}
    ${cel ? buscaComMais({ busca, iconeBusca: icone('estante', '#c9c2ff'), iconeMais: icone('adicionar', 'currentColor'), comConta: E.fonte === 'banco' }) : `<div class="est-topo-cx"><div class="est-topo-web"><label class="busca">${icone('estante', '#c9c2ff')}<input data-campo="busca" aria-label="${esc(t('app.estante.buscar'))}" placeholder="${esc(t('app.estante.buscar'))}" value="${esc(busca)}" autocomplete="off"></label>
    ${alternadorVista(vista)}${E.fonte === 'banco' ? `<button class="btn sm sec" data-acao="bib_abrir">${ico('adicionar', 'currentColor')}${esc(t('app.biblioteca.adicionar'))}</button>` : ''}</div></div>`}
    <div class="busca-livros-resultados">
    ${chipsSituacao(filtro, c, !cel)}
    ${filtro === 'desejo' && E.fonte === 'banco' ? `<div class="linha" style="gap:8px;margin:8px 0"><input class="lcdin" data-campo="desejo_titulo" aria-label="${esc(t('app.desejos.placeholder'))}" maxlength="200" style="flex:1" placeholder="${esc(t('app.desejos.placeholder'))}" autocomplete="off"><button class="btn sm" data-acao="desejo_add">${esc(t('app.desejos.adicionar'))}</button></div>` : ''}
    ${!mostrar.length ? vazio('estante', '#8f82ff', t('app.estante.vazio')) : forma === 'web' && vista === 'tabela' ? tabelaEstante(E, mostrar, ordem, dir, sel, vinculos)
      : `<div class="capas${cel ? ' capas-cel' : ''}">${mostrar.map((l) => `<button class="capa" data-acao="livro" data-arg="${esc(l.livro_id)}" aria-label="${esc([l.titulo, l.autor, rotuloVinculoWing(vinculos.get(l.livro_id), E.vinculosWing)].filter(Boolean).join(' — '))}"><div class="c${capaReal(l) ? ' com-foto' : ''}" style="background:${esc(corDe(l.livro_id))}">${capaImg(l)}${capaTexto(l)}${l.status === 'lendo' ? `<i class="prog" style="width:${esc(percentualLivro(l))}%"></i>` : ''}</div>${cel ? legendaCapa(l, selo(l)) : selo(l)}${seloWing(vinculos.get(l.livro_id), E.vinculosWing)}<span class="dica" aria-hidden="true"><b>${esc(l.titulo.toUpperCase())}</b>${l.autor ? `<i>${esc(l.autor)}</i>` : ''}</span></button>`).join('')}</div>${mostrar.some(capaReal) ? `<p class="fraco credito-capas">${esc(t('app.capas.credito'))} <a href="https://openlibrary.org" target="_blank" rel="noopener noreferrer">Open Library</a></p>` : ''}`}
    </div>
  </div>`;
}
// A estante como tabela (só web): ordena pela coluna clicada; clicar de novo inverte.
const COLUNAS = ['titulo', 'autor', 'status', 'paginas', 'progresso', 'pais', 'roteiro'];
function tabelaEstante(E, ls, ordem, dir, sel, vinculos) {
  const rot = (l) => (l.rot ? nomeRoteiro(D.roteiro(E, l.rot)) : '—');
  const val = { titulo: (l) => l.titulo, autor: (l) => l.autor, status: (l) => t('app.estante.selo.' + (l.status === 'lendo' ? 'lendo' : l.status)), paginas: (l) => l.paginas || 0,
    progresso: (l) => l.paginas_aparelho?.pos_bp ?? ((l.progresso || 0) * 10000), pais: (l) => D.paisDoMapa(l) || '', roteiro: rot };
  const linhas = ls.slice().sort((a, b) => { const x = val[ordem](a), y = val[ordem](b); return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * dir; });
  const ids = linhas.filter((l) => l.status !== 'desejo').map((l) => l.livro_id);
  const lote = sel.length ? `<div class="lote" role="region" aria-label="${esc(t('app.estante.lote_n', { n: num(sel.length) }, sel.length))}"><b>${esc(t('app.estante.lote_n', { n: num(sel.length) }, sel.length))}</b><span class="rot">${esc(t('app.estante.lote_marcar'))}</span>${STATUS_LOTE.map((k) => `<button class="chip" data-acao="lote" data-arg="${k}">${esc(t('app.estante.filtro.' + k))}</button>`).join('')}<button class="btn sec sm" data-acao="sel_limpar">${esc(t('app.estante.lote_limpar'))}</button></div>` : '';
  return lote + `<div class="tabela"><table><thead><tr><th class="sel"><input type="checkbox" data-acao="sel_todos" data-arg="${esc(ids.join(','))}" ${ids.length && ids.every((i) => sel.includes(i)) ? 'checked' : ''} aria-label="${esc(t('app.estante.selecionar_todos'))}"></th>${COLUNAS.map((k) => `<th aria-sort="${ordem === k ? (dir > 0 ? 'ascending' : 'descending') : 'none'}"><button data-acao="ordenar" data-arg="${k}">${esc(t('app.estante.col_' + k))}${ordem === k ? (dir > 0 ? ' ▲' : ' ▼') : ''}</button></th>`).join('')}</tr></thead>
    <tbody>${linhas.map((l) => `<tr data-acao="livro" data-arg="${esc(l.livro_id)}" tabindex="0"${sel.includes(l.livro_id) ? ' class="marcada"' : ''}><td class="sel">${l.status === 'desejo' ? '' : `<input type="checkbox" data-acao="sel" data-arg="${esc(l.livro_id)}" ${sel.includes(l.livro_id) ? 'checked' : ''} aria-label="${esc(t('app.estante.selecionar', { titulo: l.titulo }))}">`}</td><td class="tit"><span class="lombada" style="background:${esc(corDe(l.livro_id))}"></span>${esc(l.titulo)}</td><td>${esc(l.autor)}</td><td>${selo(l)}${seloWing(vinculos.get(l.livro_id), E.vinculosWing)}</td>
      <td class="num">${num(l.paginas || 0)}</td><td><div class="barra fina"><i style="width:${esc(percentualLivro(l))}%"></i></div></td><td>${esc(D.paisDoMapa(l) || '—')}${D.paisDoMapa(l) ? marcaPaisIA(l) : ''}</td><td>${esc(rot(l))}</td></tr>`).join('')}</tbody></table></div>`;
}
function selo(l) {
  const cor = { lido: '#4fae32', lendo: '#ffd23f', pausado: '#3aa6e8', a_ler: '#1d1b3a', abandonado: '#5a5878', desejo: '#e85a3c' }[l.status];
  const txt = l.status === 'lendo' ? `▶ ${percentualVisivel(l)}` : t('app.estante.selo.' + l.status);
  return cor ? `<span class="selo" style="background:${esc(cor)};${['lendo', 'lido', 'pausado', 'desejo'].includes(l.status) ? 'color:#14122e' : ''}">${esc(txt)}</span>` : '';
}
// Sinopse (#628): inteira, mas recolhida num trecho com degradê e um botão V para abrir; texto curto aparece todo, sem botão.
const SINOPSE_CURTA = 240;
function sinopseCaixa(texto) {
  const longa = String(texto).length > SINOPSE_CURTA || String(texto).includes('\n');
  return `<div class="sinopse-caixa${longa ? ' recolhida' : ''}"><p class="sinopse" style="white-space:pre-line;font-size:14px;line-height:1.45">${esc(texto)}</p>${longa
    ? `<button class="sinopse-mais" data-acao="sinopse_abrir" aria-expanded="false" aria-label="${esc(t('app.livro.sinopse_expandir'))}" data-aria-abrir="${esc(t('app.livro.sinopse_expandir'))}" data-aria-fechar="${esc(t('app.livro.sinopse_recolher'))}"><svg viewBox="0 0 16 10" width="16" height="10" aria-hidden="true" shape-rendering="crispEdges"><path d="M1 1h2v2h2v2h2v2h2V5h2V3h2V1h2v2h-2v2h-2v2h-2v2H7V9H5V7H3V5H1z" fill="currentColor"/></svg></button>` : ''}</div>`;
}
// Folha "Não é essa capa" (#628): busca, até 10 opções (miniaturas pelo endereço) e "Deixar sem capa". `c` = { id, busca, carregando, ok, opcoes, pessoal }.
export function capaOpcoes(c) {
  const nomeFonte = (f) => t(f === 'openlibrary' ? 'app.livro.fonte_openlibrary' : 'app.livro.fonte_google');
  const lista = c.carregando ? esperaFk(t('app.livro.capa_carregando'))
    : !c.ok ? `<p class="fraco">${esc(t('app.livro.capa_falha'))}</p>`
    : !c.opcoes.length ? `<p class="fraco">${esc(t('app.livro.capa_nenhuma'))}</p>`
    : `<div class="capa-opcoes">${c.opcoes.map((o, i) => `<button class="capa-opcao" data-acao="capa_pick" data-arg="${i}" aria-label="${esc(t('app.livro.capa_usar', { fonte: nomeFonte(o.fonte) }))}"><img src="${esc(o.url + (CAPA_OL_ID.test(o.url) ? '?default=false' : ''))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><small>${esc(nomeFonte(o.fonte))}</small></button>`).join('')}</div>`;
  return `<h2>${esc(t('app.livro.capa_titulo'))}</h2><p class="fraco">${esc(t('app.livro.capa_pessoal'))}</p>
    <div class="linha" style="gap:8px;margin:8px 0"><input class="lcdin" id="capa-busca" value="${esc(c.busca)}" maxlength="200" aria-label="${esc(t('app.livro.capa_busca'))}" data-campo="capa_busca"><button class="btn sm" data-acao="capa_buscar">${esc(t('app.livro.capa_buscar'))}</button></div>
    ${lista}
    <button class="btn sec cheio" data-acao="capa_sem">${esc(t('app.livro.capa_sem'))}</button>
    ${c.pessoal ? `<button class="btn sec cheio" data-acao="capa_auto">${esc(t('app.livro.capa_auto'))}</button>` : ''}
    <button class="btn discreto cheio" data-acao="fechar">${esc(t('app.ajuda.fechar'))}</button>`;
}
const CAPA_OL_ID = /^https:\/\/covers\.openlibrary\.org\//;
// Ano, sinopse e a fonte com link (#537), no lugar que a ficha reservou. `f` é o resultado da ação ficha ({ ano, sinopse, fonte, link } ou { erro }).
export function fichaExtra(f) {
  if (!f || f.erro) return '';
  const credCapa = f.capa && /^https:\/\//.test(String(f.capa_link || '')) ? `<p class="fraco">${esc(t('app.livro.capa_fonte', { fonte: '\u0000' })).replace('\u0000', `<a href="${esc(f.capa_link)}" target="_blank" rel="noopener noreferrer">${esc(t(f.capa_fonte === 'openlibrary' ? 'app.livro.fonte_openlibrary' : 'app.livro.fonte_google'))}</a>`)}</p>` : '';
  const ano = (f.ano ? `<p class="fraco">${esc(t(f.ano_ia ? 'app.livro.ano_ia' : 'app.livro.ano', { ano: f.ano }))}</p>` : '') + (f.paginas ? `<p class="fraco">${esc(t('app.livro.paginas_ia', { n: num(f.paginas) }))}</p>` : '');
  if (!f.sinopse) return ano + `<p class="fraco">${esc(t(f.ia_consultada ? 'app.livro.sinopse_vazia_ia' : 'app.livro.sinopse_vazia'))} ${avisoAceite('ia')}</p>` + credCapa;
  const nome = esc(t('app.livro.fonte_' + (f.fonte === 'google' ? 'google' : f.fonte === 'ia' ? 'ia' : 'openlibrary')));
  const fonte = /^https:\/\//.test(String(f.link || '')) ? `<a href="${esc(f.link)}" target="_blank" rel="noopener noreferrer">${nome}</a>` : nome;
  const chaveFonte = f.sinopse_traduzida_ia ? 'app.livro.fonte_traduzida_ia' : 'app.livro.fonte';
  return ano + `<p class="rot" style="margin-top:8px">${esc(t('app.livro.sinopse_titulo'))}</p>${sinopseCaixa(f.sinopse)}
    <p class="fraco">${esc(t(chaveFonte, { fonte: '\u0000' })).replace('\u0000', fonte)}</p>${credCapa}${f.resumo_ia && f.fonte !== 'ia' ? `<p class="rot" style="margin-top:8px">${esc(t('app.livro.resumo_ia'))}</p><p class="sinopse" style="white-space:pre-line;font-size:14px;line-height:1.45">${esc(f.resumo_ia)}</p><p class="fraco">${esc(t('app.livro.resumo_ia_aviso'))}</p>` : ''}`;
}
// "(estimado pela IA)" ao lado do país (#817): só quando o país do autor veio da IA (ficha ou lote); some se veio da planilha, de quem
// escolheu ou do administrador. l.pais pode ser o lugar da história (sem país do autor): aí não há marca.
export const paisDaIA = (l) => !!(l && l.pais_autor && l.pais_autor_fonte === 'ia');
const marcaPaisIA = (l) => (paisDaIA(l) ? ` <span class="fraco pais-ia">${esc(t('app.livro.pais_ia'))}</span>` : '');
// País do autor (#578, #801, #905): a IA preenche sozinha e ninguém escolhe país na ficha. Com país, a ficha só mostra bandeira e nome (com a marca da IA), igual para todos, inclusive o administrador:
// corrigir país é decisão da Administração (moderação, busca por título ou autor), não da ficha.
function paisAutorCampo(E, l) {
  if (E.fonte !== 'banco') return '';
  const lg = E.pessoa.lingua, atual = l.pais_autor ? String(l.pais_autor) : '', cod = codigoDePais(atual) || '';
  // A bandeira vai em aria-hidden (o leitor de tela lê só o nome); sem bandeira, o espaço some pelo trim. O grupo tem nome "País atual".
  const bandeira = bandeiraDe(cod), selo = bandeira ? `<span aria-hidden="true">${esc(bandeira)}</span>` : '';
  const valor = t('app.livro.pais_atual', { bandeira: selo, pais: esc(cod ? nomePaisDe(cod, lg) : atual) }).trim();
  if (atual) return `<section class="cartao"><p class="rot">${esc(t('app.livro.pais_titulo'))}</p><p class="fraco" role="group" aria-label="${esc(t('app.livro.pais_atual_rotulo'))}">${valor}${marcaPaisIA(l)}</p></section>`;
  // Sem país (#905): texto neutro, sem campo. Com o aceite de IA ligado, a IA já está buscando: "Buscando o país…" até ela responder ou falhar
  // (o app.js tira o bloco data-pais-espera). Sem aceite, só o texto neutro.
  const espera = aceiteEstado('ia').ativo === true ? `<div data-pais-espera aria-live="polite">${esperaFk(t('app.livro.pais_carregando'))}</div>` : '';
  return `<section class="cartao"><p class="rot">${esc(t('app.livro.pais_titulo'))}</p><p class="fraco">${esc(t('app.livro.pais_sem'))}</p>${espera}</section>` + conviteIA();
}
// Autor e páginas no alto da ficha (#890): só o que existe. Sem autor não sobra o ponto; sem páginas (0 ou ausente, como no desejo só com título)
// não aparece "0 páginas" (a estimativa da IA, quando vem, entra abaixo, com o rótulo de estimativa).
export function cabecalhoLivro(l) {
  const autor = String(l.autor || '').trim(), n = !l.paginas_aparelho?.total_estimado && +l.paginas > 0 ? +l.paginas : 0;
  if (autor && n) return `<p class="fraco">${esc(t('app.livro.autor_paginas', { autor, n: num(n) }))}</p>`;
  if (autor) return `<p class="fraco">${esc(autor)}</p>`;
  return n ? `<p class="fraco">${esc(t('unidades.paginas', { n: num(n) }, n))}</p>` : '';
}
export function fichaLivro(E, id) {
  const l = D.livro(E, id); if (!l) return '';
  const r = l.rot ? D.roteiro(E, l.rot) : null, n = E.notas.filter((x) => x.livro_id === id).length + E.citacoes.filter((x) => x.livro_id === id).length;
  const banco = E.fonte === 'banco', capa = capaMini(id, 78, 106, l, true), conclusao = l.status && conclusaoDoLivro(E, id);
  const grupo = (...partes) => { const html = partes.filter(Boolean).join(''); return html ? `<div class="ficha-grupo">${html}</div>` : ''; };
  // A ordem da ficha (#2274): o livro, a leitura, o Reader, notas e país, e por último o que se usa pouco.
  return `<div class="ficha-folha">` + grupo(`<div class="linha" style="align-items:flex-start;gap:16px">${banco ? `<span class="capa-aviso-caixa">${capa}<button class="capa-aviso" data-acao="capa_errada" data-arg="${esc(id)}" aria-label="${esc(t('app.livro.capa_errada'))}">!<span class="dica" aria-hidden="true">${esc(t('app.livro.capa_errada'))}</span></button></span>` : capa}
    <div class="ficha-cab"><h2>${esc(l.titulo)}</h2>${cabecalhoLivro(l)}
    <div data-ficha="${esc(id)}">${banco ? esperaFk(t('app.livro.sinopse_carregando')) : ''}</div>
    <p class="fraco">${r ? esc(t('app.livro.no_roteiro', { nome: nomeRoteiro(r) })) : esc(t('app.livro.avulso'))}</p>
    ${l.paginas_aparelho || (l.pagina_atual != null && l.paginas > 0) ? `<div class="barra" style="margin-top:8px"><i style="width:${esc(percentualLivro(l))}%"></i></div><p class="fraco">${paginaDeLivro(l)}</p>` : ''}</div></div>`,
    perguntaRecuo(l))
  + grupo(l.status ? `<div class="seg seg-status">${['lendo', 'pausado', 'a_ler', 'lido', 'abandonado'].map((k) => `<button aria-pressed="${l.status === k}" data-acao="status" data-arg="${esc(id)}:${k}">${ico({ lendo: 'play', pausado: 'pausa', a_ler: 'marcador', lido: 'ok', abandonado: 'parar' }[k], 'currentColor')}<span>${esc(t('app.estante.selo.' + k))}</span></button>`).join('')}</div>
    ${conclusao ? `<button class="btn pri cheio" data-acao="conclusao_celebrar" data-id="${esc(conclusao.conclusao_id)}">${esc(t('app.conclusao_reader.celebrar'))}</button>` : ''}
    <button class="btn${conclusao ? ' sec' : ''} cheio" data-acao="registrar" data-arg="${esc(id)}">${ico('adicionar', 'currentColor')}${esc(t('app.livro.registrar'))}</button>` : '')
  + grupo(cartaoVinculoWing(E.vinculosWing?.livros.find((v) => v.id === id), E.vinculosWing), banco ? paginasNaFicha(id, E.vinculosWing) : '')
  + grupo(n ? `<p class="fraco">${esc(t('app.livro.notas', { n: num(n) }, n))}</p>` : '', paisAutorCampo(E, l), banco && l.status ? revisaoBloco(l, !!l.pais_autor) : '')
  + grupo(banco && l.status ? `<button class="btn sec cheio" data-acao="ciclos_abrir" data-arg="${esc(id)}">${esc(t('app.ciclos.titulo'))}</button>` : '',
    banco && l.status ? `<button class="btn destrutivo cheio" data-acao="bib_remover_abrir" data-arg="${esc(id)}">${esc(t('app.biblioteca.remover'))}</button>` : '',
    banco && E.desejos.some((x) => x.livro_id === id) ? `<button class="btn destrutivo cheio" data-acao="desejo_tirar_abrir" data-arg="${esc(id)}">${esc(t('app.desejos.tirar'))}</button>` : '') + '</div>';
}

const ICO_CICLO = {
  lido: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
  lendo: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  pausado: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
  abandonado: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
  inicio: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="10 8 16 12 10 16 10 8"/></svg>',
  fim: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
  andamento: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>',
  sessoes: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  lixo: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
  escudo: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
};
function linhasDataCiclo(ciclo, resultado) {
  const data = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString(localeAtual(), { timeZone: 'UTC' });
  if ((resultado === 'lendo' || resultado === 'pausado') && ciclo.inicio && !ciclo.fim) {
    return `<p class="ciclo-linha">${ICO_CICLO.andamento}<span>${esc(t('app.ciclos.em_andamento_desde', { inicio: data(ciclo.inicio) }))}</span></p>`;
  }
  if (!ciclo.inicio && !ciclo.fim) {
    return `<p class="ciclo-linha">${ICO_CICLO.andamento}<span>${esc(t('app.ciclos.sem_inicio_fim'))}</span></p>`;
  }
  const pIni = ciclo.inicio ? t('app.ciclos.comecou_em', { inicio: data(ciclo.inicio) }) : t('app.ciclos.sem_inicio');
  const pFim = ciclo.fim ? t('app.ciclos.terminou_em', { fim: data(ciclo.fim) }) : t('app.ciclos.sem_fim');
  return `<p class="ciclo-linha">${ICO_CICLO.inicio}<span>${esc(pIni)}</span></p><p class="ciclo-linha">${ICO_CICLO.fim}<span>${esc(pFim)}</span></p>`;
}
function resumoCiclo(ciclo, comContagem = true) {
  const resultado = ['lido', 'lendo', 'pausado', 'abandonado'].includes(ciclo.resultado) ? ciclo.resultado : 'abandonado';
  const chip = `<span class="ciclo-chip ${esc(resultado)}">${ICO_CICLO[resultado]}<span>${esc(t('app.estante.selo.' + resultado))}</span></span>`;
  const datas = linhasDataCiclo(ciclo, resultado);
  const cont = `<p class="ciclo-contagens">${ICO_CICLO.sessoes}<span>${esc(t('app.ciclos.registros', { sessoes: num(ciclo.sessoes), paginas: num(ciclo.paginas) }))}</span></p>`;
  return comContagem ? `${chip}${datas}${cont}` : `${chip}${datas}`;
}
export function ciclosFolha(livro, estado) {
  const voltar = `<button type="button" class="folha-voltar" data-acao="livro" data-arg="${esc(livro.livro_id)}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span>${esc(t('app.geral.voltar'))}</span></button>`;
  return `${voltar}<h2>${esc(t('app.ciclos.titulo'))}</h2><p class="forte ciclo-livro">${esc(livro.titulo)}</p>
    <div class="ciclos-lista" data-historico-ciclos aria-busy="${esc(estado.carregando)}">
      ${estado.carregando ? esperaFk(t('app.ciclos.carregando')) : estado.erro
        ? `<p role="alert">${esc(t('app.ciclos.falhou'))}</p><button class="btn sec cheio" data-acao="ciclos_abrir" data-arg="${esc(livro.livro_id)}">${esc(t('app.ciclos.tentar'))}</button>`
        : estado.ciclos.map((c) => `<section class="cartao"><div id="ciclo-${esc(c.id)}">${resumoCiclo(c, false)}</div><div class="ciclo-rodape"><p class="ciclo-contagens">${ICO_CICLO.sessoes}<span>${esc(t('app.ciclos.registros', { sessoes: num(c.sessoes), paginas: num(c.paginas) }))}</span></p><button type="button" class="btn-ciclo-apagar" data-acao="ciclo_escolher" data-arg="${esc(c.id)}" aria-label="${esc(t('app.ciclos.desfazer'))}" aria-describedby="ciclo-${esc(c.id)}">${ICO_CICLO.lixo}<span>${esc(t('app.ciclos.apagar_curto'))}</span></button></div></section>`).join('') || `<p class="fraco">${esc(t('app.ciclos.vazio'))}</p>`}
    </div>`;
}
export function cicloConfirmarFolha(livro, ciclo, ultimoLido = false) {
  const some = t('app.ciclos.confirma_some') + (ultimoLido ? ' ' + t('app.ciclos.confirma_volta_ler') : '');
  return `<h2>${esc(t('app.ciclos.desfazer'))}</h2><p class="forte ciclo-livro">${esc(livro.titulo)}</p>
    <div class="cartao">${resumoCiclo(ciclo, true)}</div>
    <p class="ciclo-aviso">${ICO_CICLO.lixo}<span>${esc(some)}</span></p>
    <p class="ciclo-aviso fica">${ICO_CICLO.escudo}<span>${esc(t('app.ciclos.confirma_fica'))}</span></p>
    <button class="btn perigo cheio" data-acao="ciclo_desfazer">${esc(t('app.ciclos.confirma_apagar'))}</button>
    <button class="btn discreto cheio" data-acao="fechar">${esc(t('app.geral.cancelar'))}</button>`;
}

// ---------- AJUDA DA TELA (#588): o [?] abre a ajuda da tela em que a pessoa está; "Em todas as telas" fecha com o que vale em qualquer uma ----------
// Valores dos textos da ajuda (Issue #944): o prazo da lixeira sai da mesma constante que a lixeira usa.
export const varsAjuda = () => ({ dias: num(D.DIAS_NA_LIXEIRA) });
export function ajudaFolha(tela, item) {
  const descricao = item => t('app.ajuda.item.' + item + '.d', varsAjuda()) +
    (typeof document !== 'undefined' && document.title === '[TESTE] FlipKin' && item === 'j_pet' ? ' ' + t('console.ajuda_off') : '');
  const itens = (ids) => ids.map((i) => `<div class="ajuda-item"><p class="forte">${esc(t('app.ajuda.item.' + i + '.t'))}</p><p class="fraco">${esc(descricao(i))}</p></div>`).join('');
  if (item && itensDaTela(tela).includes(item)) {
    const titulo = t('app.ajuda.item.' + item + '.t');
    return `<div class="ajuda-cab"><h2>${esc(t('app.ajuda.titulo_ajuda', { tela: titulo }))}</h2><button type="button" class="btn discreto sm" data-acao="fechar">${esc(t('app.ajuda.sair'))}</button></div><p>${esc(descricao(item))}</p>`;
  }
  return `<div class="ajuda-cab"><h2>${esc(t('app.ajuda.titulo_ajuda', { tela: t('app.ajuda.tela.' + tela + '.t') }))}</h2><button type="button" class="btn discreto sm" data-acao="fechar">${esc(t('app.ajuda.sair'))}</button></div><p class="fraco">${esc(t('app.ajuda.tela.' + tela + '.intro'))}</p>
    ${itens(itensDaTela(tela))}<p class="rot" style="margin-top:12px">${esc(t('app.ajuda.em_todas'))}</p>${itens(AJUDA_GLOBAIS.filter((i) => i !== 'g_admin' || ehAdmin()))}
    <button class="btn cheio" data-acao="passeio_ver">${esc(t('app.ajuda.passeio'))}</button>`;
}

// ---------- CARTUCHOS COMPARTILHADOS (#443) ----------
const MODOS_CARTUCHO = ['vazio', 'atual', 'completo'];
export const TRECHO_MAX = 280, TRECHOS_MAX = 30;                // iguais aos do servidor (cartucho_montar_pacote)
// Notas e citações do roteiro que a pessoa pode pôr no pacote, item a item: só texto, nunca foto; trecho longo (acima de 280) não vai.
export const trechosDoRoteiro = (E, rotId) => [...E.citacoes.map((x) => ({ ...x, tipo: 'citacao' })), ...E.notas.map((x) => ({ ...x, tipo: 'nota' }))]
  .filter((x) => x.roteiro_id === rotId && String(x.texto || '').trim());
// Só o que a pessoa marcou como compartilhável sai da conta (docs/PRINCIPIOS.md); o servidor confere de novo.
const soMarcados = (lista) => lista.filter((x) => x.compartilhavel === true);
const trechosEscolhidos = (c) => (c.trechos || []).length;
function trechosSecao(E, c) {
  const todos = trechosDoRoteiro(E, c.rot); if (!todos.length) return '';
  const lista = soMarcados(todos);
  if (!lista.length) return `<p class="rot">${esc(t('app.cartucho.trechos_titulo'))}</p><p class="fraco">${esc(t('app.cartucho.trechos_nenhum_marcado'))}</p>`;
  const esc_ = new Set(c.trechos || []), cheio = esc_.size >= TRECHOS_MAX;
  const itens = lista.map((x) => { const k = x.tipo + ':' + x.id, longo = String(x.texto).length > TRECHO_MAX, on = esc_.has(k), l = D.livro(E, x.livro_id) || { titulo: '', autor: '' };
    return `<button class="item trecho" aria-pressed="${esc(on)}" data-acao="cart_trecho" data-arg="${esc(k)}" ${longo || (cheio && !on) ? 'disabled' : ''}><span class="rot">${esc(t('app.cartucho.trecho_' + x.tipo))} · ${esc(l.titulo)}${l.autor ? ' · ' + esc(l.autor) : ''}${x.pagina ? ' · ' + esc(t('app.notas.pagina', { n: num(x.pagina) })) : ''}</span>
      <span style="flex:1">${esc(String(x.texto).slice(0, 140))}${String(x.texto).length > 140 ? '…' : ''}${longo ? ' ' + esc(t('app.cartucho.trecho_longo', { max: num(TRECHO_MAX) })) : ''}</span><span class="check ${on ? 'ok' : ''}">${on ? '✓' : ''}</span></button>`; }).join('');
  return `<p class="rot">${esc(t('app.cartucho.trechos_titulo'))}</p><p class="fraco">${esc(t('app.cartucho.trechos_explica', { max: num(TRECHO_MAX) }))}</p>${lista.length < todos.length ? `<p class="fraco">${esc(t('app.cartucho.trechos_so_marcados'))}</p>` : ''}
    <div class="trechos" style="max-height:220px;overflow:auto">${itens}</div>
    <p class="fraco">${esc(t('app.cartucho.trechos_n', { n: num(trechosEscolhidos(c)), max: num(TRECHOS_MAX) }))}</p>`;
}
// O que vai no pedido ao servidor: ids separados por tipo.
export const trechosParaEnvio = (c) => ({ notas: (c.trechos || []).filter((k) => k.startsWith('nota:')).map((k) => k.slice(5)), citacoes: (c.trechos || []).filter((k) => k.startsWith('citacao:')).map((k) => k.slice(8)) });
// Os trechos que vieram no pacote, para quem abre a caixa: só texto curto, com a obra e o autor.
export function trechosRecebidos(pk) {
  const por = new Map((pk.livros || []).map((l) => [l.edicao_id, l]));
  const itens = (pk.trechos || []).map((x) => { const l = por.get(x.edicao_id) || {};
    return `<blockquote class="citacao"><p class="rot">${esc(t('app.cartucho.trecho_' + (x.tipo === 'nota' ? 'nota' : 'citacao')))}</p><p>${esc(String(x.texto || '').slice(0, TRECHO_MAX))}</p><p class="fraco">${esc([l.autor, l.titulo].filter(Boolean).join(' · '))}${x.pagina ? ' · ' + esc(t('app.notas.pagina', { n: num(x.pagina) })) : ''}</p></blockquote>`; }).join('');
  return itens ? `<p class="rot">${esc(t('app.cartucho.trechos_recebidos'))}</p>${itens}` : '';
}
// Interruptor "pode compartilhar" da nota e da citação (#831): só com o banco (cartucho é coisa da conta). Desabilitado, com o motivo
// escrito, quando o trecho passa de 280 caracteres ou falta o livro (o servidor recusa do mesmo jeito); quem já está marcada sempre pode desmarcar.
export const motivoNaoCompartilha = (x) => (!x.livro_id ? 'sem_livro' : String(x.texto || '').length > TRECHO_MAX ? 'longo' : '');
export function interruptorCompartilhar(E, x, tipo) {
  if (!E || E.fonte !== 'banco') return '';
  const on = x.compartilhavel === true, motivo = on ? '' : motivoNaoCompartilha(x), id = `comp-${tipo}-${x.id}`;
  return `<div class="comp-linha"><button type="button" class="comp-chave" role="switch" id="${esc(id)}" aria-checked="${esc(on)}" aria-describedby="${esc(id)}-d" data-acao="trecho_comp" data-arg="${esc(tipo + ':' + x.id)}" ${motivo ? 'disabled' : ''}><i aria-hidden="true"></i><span>${esc(t('app.compartilhar_trecho.rotulo'))}</span></button>
    <p class="fraco" id="${esc(id)}-d">${esc(motivo ? t('app.compartilhar_trecho.nao_' + motivo, { max: num(TRECHO_MAX) }) : t('app.compartilhar_trecho.fixo'))}</p></div>`;
}
// Aviso da primeira marcação (a pessoa pode dispensar de vez; vale na conta). Confirmar marca o trecho.
export function compartilharAvisoFolha(E, tipo, id) {
  return `<h2>${esc(t('app.compartilhar_trecho.aviso_titulo'))}</h2><p>${esc(t('app.compartilhar_trecho.aviso_texto', { max: num(TRECHO_MAX) }))}</p>
    <p class="fraco" role="note">${esc(t('app.compartilhar_trecho.fixo'))}</p>
    <div class="linha" style="gap:10px"><button class="btn discreto sm" data-acao="fechar" data-foco style="flex:1">${esc(t('app.geral.cancelar'))}</button><button class="btn sm" data-acao="trecho_comp_ok" data-arg="${esc(tipo + ':' + id)}" style="flex:1">${esc(t('app.compartilhar_trecho.aviso_ok'))}</button></div>`;
}
// Cartão no fim da tela do roteiro (só com o banco): enviar este cartucho, abrir os Recebidos e ver o código de amigo.
const botaoLixo = (rotId) => `<button class="btn sm destrutivo" data-acao="lixeira_abrir" data-arg="${esc(rotId)}">${ico('lixeira', 'currentColor')}${esc(t('app.lixeira.jogar'))}</button>`;
// Sem o recurso de cartuchos liberado, o jogar no lixo ainda precisa estar à vista: um cartão só com ele.
export const lixoCartao = (rotId) => `<section class="cartao"><div class="linha" style="gap:8px;flex-wrap:wrap">${botaoLixo(rotId)}</div></section>`;
export const cartuchosCartao = (E, rotId, recebidos) => (E.fonte !== 'banco' || !E.cartuchos ? '' : `<section class="cartao"><p class="rot">${esc(t('app.cartucho.titulo'))}</p>
  <div class="linha" style="gap:8px;flex-wrap:wrap"><div class="cart-par"><button class="btn sm partilhar" data-acao="cart_enviar_abrir" data-arg="${esc(rotId)}">${iconeCompartilhar}<span>${esc(t('app.cartucho.enviar'))}</span></button>${botaoLixo(rotId)}</div>
  <button class="btn sm sec" data-acao="cart_recebidos">${esc(t('app.cartucho.recebidos'))}${recebidos ? ` (${num(recebidos)})` : ''}</button>
  <button class="btn sm sec" data-acao="cart_codigo">${esc(t('app.cartucho.codigo_botao'))}</button></div></section>`);
// Aviso no painel: só aparece quando há cartucho esperando.
const ENVELOPE = '<svg viewBox="0 0 56 56" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false"><g class="corpo"><rect x="6" y="20" width="44" height="30" rx="4"/><path d="M6 24l22 14 22-14"/></g><rect class="cartuchinho" x="16" y="8" width="18" height="16" rx="2"/><path class="cartuchinho" d="M20 14h10"/></svg>';
// O aviso de cartucho recebido (#1635): envelope com cartuchinho e selo com a contagem; leva aos Recebidos. A animação (css .aviso-chegou) roda uma vez por desenho.
let avisoAnimadoPara = 0;   // a animação roda uma vez para cada contagem; redesenhar a tela não a repete
const chegou = (n) => { const novo = n !== avisoAnimadoPara; avisoAnimadoPara = n; return novo ? ' aviso-chegou' : ''; };
export const cartuchoAviso = (E, recebidos) => (E.fonte !== 'banco' || !E.cartuchos || !recebidos ? '' : `<button class="cartao linha largo aviso-recebido${esc(chegou(recebidos))}" data-acao="cart_recebidos" aria-label="${esc(t('app.cartucho.recebidos_aria', { n: num(recebidos) }))}"><span class="envelope" aria-hidden="true">${ENVELOPE}<span class="selo">${esc(num(recebidos))}</span></span><span class="texto"><span class="forte">${esc(t('app.cartucho.recebidos_n', { n: num(recebidos) }, recebidos))}</span><span class="fraco">${esc(t('app.cartucho.recebidos_toque'))}</span></span></button>`);
const dataCurta = (iso) => { const d = new Date(iso); return Number.isNaN(+d) ? '' : d.toLocaleDateString(localeAtual(), { day: '2-digit', month: '2-digit' }); };
export function enviarCartucho(E, c) {
  const r = D.roteiro(E, c.rot); if (!r) return '';
  const concluido = r.cartucho.estado === 'concluido';
  return `<h2>${esc(t('app.cartucho.enviar'))}</h2><p class="fraco">${esc(nomeRoteiro(r))}</p><p class="fraco">${esc(t('app.cartucho.enviar_explica'))}</p>
    <label class="campo"><span class="rot">${esc(t('app.cartucho.campo_codigo'))}</span>${campoCodigoHtml({ campo: 'cart_codigo', valor: c.codigo })}</label>
    <div class="seg" style="flex-direction:column;align-items:stretch">${MODOS_CARTUCHO.map((k) => `<button aria-pressed="${c.modo === k}" data-acao="cart_modo" data-arg="${k}" ${k === 'completo' && !concluido ? 'disabled' : ''}>${esc(t('app.cartucho.modo_' + k))}</button>`).join('')}</div>
    ${trechosSecao(E, c)}
    <button class="btn cheio" data-acao="cart_enviar">${esc(t('app.cartucho.enviar_botao'))}</button>
    <button class="btn cheio partilhar" data-acao="cart_link">${iconeCompartilhar}<span>${esc(t('app.cartucho.link_botao'))}</span></button>
    <button class="btn sm" data-acao="cart_links">${esc(t('app.cartucho.links_botao'))}</button>`;
}
export const linkFolha = (url, expira) => `<h2>${esc(t('app.cartucho.link_titulo'))}</h2><p class="fraco">${esc(t('app.cartucho.link_explica'))}</p>
  <label class="campo"><input class="lcdin" readonly data-campo="cart_url" value="${esc(url)}" aria-label="${esc(t('app.cartucho.link_titulo'))}"></label>
  <p class="fraco">${esc(t('app.cartucho.link_valido', { data: dataCurta(expira), usos: 0, max: 5 }))}</p>
  <button class="btn cheio" data-acao="cart_link_copiar" data-arg="${esc(url)}">${esc(t('app.cartucho.link_copiar'))}</button>
  <button class="btn cheio partilhar" data-acao="cart_link_enviar" data-arg="${esc(url)}">${iconeCompartilhar}<span>${esc(t('app.cartucho.link_compartilhar'))}</span></button>`;
export const linksFolha = (lista) => `<h2>${esc(t('app.cartucho.links_titulo'))}</h2>${lista.length ? lista.map((x) => `<section class="cartao"><p class="forte">${esc(x.nome || '')}</p>
  <p class="fraco">${esc(t('app.cartucho.link_valido', { data: dataCurta(x.expira_em), usos: num(x.usos), max: num(x.usos_max) }))}</p>
  <button class="btn sm" data-acao="cart_link_cancelar_abrir" data-arg="${esc(x.id)}">${esc(t('app.cartucho.link_cancelar'))}</button></section>`).join('') : `<p class="fraco">${esc(t('app.cartucho.links_vazio'))}</p>`}`;

export const meuCodigo = (codigo) => `<h2>${esc(t('app.cartucho.codigo_titulo'))}</h2><p class="fraco">${esc(t('app.cartucho.codigo_explica'))}</p>
  <p class="forte amarelo" style="font-size:28px;letter-spacing:4px;text-align:center" aria-label="${esc(codigo.split('').join(' '))}">${esc(codigo)}</p>`;
export const recebidosFolha = (lista) => `<h2>${esc(t('app.cartucho.recebidos'))}</h2>${lista.length ? lista.map((x) => `<section class="cartao"><p class="forte">${esc(x.nome || '')}</p>
  <p class="fraco">${esc(t('app.cartucho.de', { nome: x.de_nome || t('app.cartucho.anonimo') }))} · ${esc(t('app.cartucho.livros_n', { n: num(x.livros) }))}</p>
  <button class="btn sm" data-acao="cart_abrir" data-arg="${esc(x.id)}">${esc(t('app.cartucho.abrir'))}</button></section>`).join('') : `<p class="fraco">${esc(t('app.cartucho.recebidos_vazio'))}</p>`}
  <div class="bloq-entrada"><button class="btn sm discreto" data-acao="sub" data-arg="bloqueios">${esc(t('app.bloqueados.abrir'))}</button></div>`;

const primeiro = (n) => String(n || '').trim().split(/\s+/)[0] || '';
// A caixa de papelão com fita (Recebidos). O cartucho dentro é o de verdade: o pet e a semente já vêm sorteados no pacote, e é esse que a pessoa guarda.
export function caixaFolha(E, c, textos, aberta) {
  const pk = c.pacote || {}, estado = pk.estado_arte === 'em_andamento' ? 'andamento' : (pk.estado_arte || 'vazio');
  const livros = pk.livros || [], de = c.de_nome || t('app.cartucho.anonimo');
  const svg = cartucho({ semente: pk.semente || 1, especie: especie(pk.especie), estado, numero: 0, roteiro: String(pk.nome || '').slice(0, 60), pessoa: E.pessoa.nome || '',
    livros: livros.length, paginas: livros.reduce((a, l) => a + (+l.paginas || 0), 0), paises: [], paisesTotal: 0, tema: 'aventura', data: null, citacao: null,
    lingua: textos.lingua, textos: textos.catalogo });
  return `<h2>${esc(t('app.cartucho.caixa_titulo'))}</h2>
    <div class="cx-palco${aberta ? ' saiu' : ''}" id="cxPalco"><div class="cx-brilho"></div><div class="cx-faiscas" aria-hidden="true"></div>
      <div class="cx-cart" aria-label="${esc(pk.nome || '')}">${svg}</div>
      <div class="cx-caixa${aberta ? ' rasgada aberta' : ''}" aria-hidden="${esc(aberta)}"><div class="cx-corpo"></div><div class="cx-fita-v"></div>
        <div class="cx-etiqueta"><b>${esc(t('app.cartucho.caixa_de'))}</b>${esc(primeiro(de))}<b>${esc(t('app.cartucho.caixa_para'))}</b>${esc(primeiro(E.pessoa.nome))}</div>
        <div class="cx-aba e"></div><div class="cx-aba d"></div><div class="cx-fita-t"></div></div></div>
    <p class="fraco" style="text-align:center">${esc(t('app.cartucho.de', { nome: primeiro(de) }))} · ${esc(pk.nome || '')} · ${esc(t('app.cartucho.livros_n', { n: num(livros.length) }))}</p>
    ${aberta ? trechosRecebidos(pk) : ''}
    ${aberta ? `<div class="linha" style="gap:8px;flex-wrap:wrap"><button class="btn sm" data-acao="cart_aceitar" data-arg="${esc(c.id)}">${esc(t('app.cartucho.guardar'))}</button>
      <button class="btn sm destrutivo" data-acao="cart_recusar" data-arg="${esc(c.id)}">${esc(t('app.cartucho.recusar'))}</button>
      <button class="btn sm destrutivo" data-acao="cart_bloquear" data-arg="${esc(c.id)}">${esc(t('app.cartucho.bloquear'))}</button>
      <button class="btn sm discreto" data-acao="cart_recebidos">${esc(t('app.cartucho.caixa_depois'))}</button></div>
      <button class="btn sm discreto alvo44" data-acao="cart_denunciar_abrir" data-arg="${esc(c.id)}">${esc(t('app.denuncia.botao'))}</button>`
    : `<button class="btn cheio" data-acao="cart_caixa_abrir" id="cxAbrir">${esc(t('app.cartucho.caixa_abrir'))}</button>
      <button class="btn sec cheio" data-acao="cart_som" aria-pressed="${c.som !== false}">${esc(t(c.som !== false ? 'app.cartucho.caixa_som_on' : 'app.cartucho.caixa_som_off'))}</button>`}`;
}

// ---------- ROTEIRO ----------
export function roteiroTela(E, rotId, textos, recebidos = 0) {
  // Sem roteiro vivo, a lixeira só aparece se houver apagados (#934): vazia, ela some.
  if (!D.vivos(E).length) return semRoteiro(E, t('app.roteiro.titulo'), recebidos).replace(/<\/div>$/, (D.naLixeira(E).length ? lixeiraLink(E) : '') + '</div>');
  const sel = D.roteiro(E, rotId), r = (sel && !sel.lixeira_em ? sel : null) || D.noConsole(E), e = r.estado_app, p = e.painel, pilhas = E.console.pilhas;
  const romanos = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  const caixa = (rot, valor, amarela) => `<span class="caixinha${amarela ? ' amarela' : ''}"><span>${esc(rot)}</span><b>${esc(valor)}</b></span>`;
  return topo(E, t('app.roteiro.titulo'), t('app.roteiro.sub', { nome: nomeRoteiro(r), n: num(e.livros.length) }) + rotuloEstudo(r)) + `<div class="miolo roteiro${pilhas ? ' com-cartuchos' : ''}">
    ${pilhas ? `<div class="cartuchos">${D.vivos(E).map((x) => `<button aria-pressed="${x.id === r.id}" data-acao="rot" data-arg="${esc(x.id)}">${cartucho(dadosCartucho(E, x, textos))}${esc(nomeRoteiro(x).toUpperCase())}${x.cartucho.no_console ? `<span class="selo-atual">${esc(t('app.roteiro.atual'))}</span>` : ''}</button>`).join('')}</div>`
      : `<div class="chips">${D.vivos(E).map((x) => `<button class="chip" aria-pressed="${x.id === r.id}"${x.id === r.id ? ' aria-current="true"' : ''} data-acao="rot" data-arg="${esc(x.id)}">${esc(nomeRoteiro(x).toUpperCase())}${x.cartucho.no_console ? ` · ${esc(t('app.roteiro.atual'))}` : ''}</button>`).join('')}</div>`}
    ${lixeiraLink(E)}
    <div class="linha" style="gap:8px">${caixa(t('app.roteiro.termina'), p.previsao ? data(p.previsao) : r.cartucho.estado === 'concluido' ? t('app.roteiro.concluido') : '—', true)}${caixa(t(r.tipo === 'estudo' ? 'app.roteiro.prova' : 'app.roteiro.meta'), p.meta ? data(p.meta) : '—')}${caixa(t('app.roteiro.precisa'), p.necessarias ? t('unidades.paginas_por_dia', { n: num(Math.ceil(p.necessarias)) }) : '—')}</div>
    <div class="secoes">${D.secoes(r).map((s, k) => `<section class="cartao"><div class="linha secao"><span class="romano">${romanos[k] || k + 1}</span><span class="forte">${esc(s.nome || t('app.roteiro.livros'))}</span><span class="pct">${Math.round((s.lidas / (s.total || 1)) * 100)}%</span></div>
      <div class="barra fina"><i style="width:${Math.round((s.lidas / (s.total || 1)) * 100)}%"></i></div>
      ${s.livros.map(({ l, i }) => `<div class="item ${esc(l.status)}" data-lid="${esc(l.livro_id)}"><span class="lombada" style="background:${esc(corDe(l.livro_id))}"></span><button class="titulo-livro" data-acao="livro" data-arg="${esc(l.livro_id)}">${esc(l.titulo)}</button>${l.forma && l.forma !== 'livro' ? `<span class="rot">${esc(t('app.forma.' + l.forma))}</span>` : ''}
        ${l.pag_de ? `<span class="fraco">${esc(t('app.roteiro.intervalo', { de: num(l.pag_de), ate: num(l.pag_ate), lidas: num(l.lidas_int), total: num(l.total_int) }))}</span>` : ''}<span class="fraco">${l.status === 'lido' && l.fim ? esc(t('app.roteiro.lido_em', { mes: data(l.fim, 'mes') })) : l.status === 'lendo' ? Math.round(l.progresso * 100) + '%' : ''}</span>
        ${l.status === 'a_ler' && r.cartucho.estado !== 'concluido' ? `<button class="mv" data-mv="-1" data-acao="mover" data-arg="${esc(r.id)}:${esc(i)}:-1" aria-label="${esc(t('app.novo.sobe', { titulo: l.titulo }))}">▲</button><button class="mv" data-mv="1" data-acao="mover" data-arg="${esc(r.id)}:${esc(i)}:1" aria-label="${esc(t('app.novo.desce', { titulo: l.titulo }))}">▼</button>` : ''}
        <span class="check ${l.status === 'lido' ? 'ok' : ''}">${l.status === 'lido' ? '✓' : l.status === 'lendo' ? '▶' : ''}</span></div>`).join('')}</section>`).join('')}</div>
    ${E.fonte === 'banco' && r.tipo === 'estudo' || forma === 'web' || !r.cartucho.no_console ? `<div class="linha" style="gap:10px">${E.fonte === 'banco' && r.tipo === 'estudo' ? `<button class="btn sm sec" data-acao="revisao" data-arg="${esc(r.id)}">${esc(t('app.revisao.abrir'))}</button>` : ''}${forma === 'web' ? `<button class="btn sm sec" data-acao="editar_roteiro" data-arg="${esc(r.id)}">${esc(t('app.editor.editar'))}</button>` : ''}${!r.cartucho.no_console ? `<button class="btn sm" data-acao="instalar" data-arg="${esc(r.id)}" style="flex:1">${esc(t('app.roteiro.instalar'))}</button>` : ''}</div>` : ''}
    <div class="novo-roteiro-primario"><button class="btn cheio${!r.cartucho.no_console ? ' sec' : ''}" data-acao="novo">${esc(t('app.roteiro.novo'))}</button></div>
    ${cartuchosCartao(E, r.id, recebidos) || lixoCartao(r.id)}
  </div>`;
}
// Lixeira de roteiros (#518): fica 60 dias e depois é apagada de vez; Restaurar traz o roteiro de volta.
const lixeiraIcone = (cheia) => `<svg class="lixeira-ico${cheia ? ' cheia' : ''}" width="40" height="40" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="#1d1b3a" d="M6 1h4v1h3v1H3V2h3z"/><path fill="${cheia ? '#c9c2ff' : '#ece9ff'}" d="M4 4h8l-1 10H5z"/><path fill="#1d1b3a" d="M4 4h1l1 10H5zM11 4h1l-1 10h-1z" opacity=".35"/>${cheia ? '<path fill="#ffd23f" d="M5 3h2v1H5zM8 2h2v2H8z"/><path fill="#e85a3c" d="M9 3h2v1H9z"/>' : ''}<path fill="#1d1b3a" d="M7 6h1v6H7zM9 6h1v6H9z" opacity=".5"/></svg>`;
// A lixeira fica logo abaixo da estante: vazia quando não há roteiro nela, cheia quando há (como no Windows e no Mac).
// Sempre com o rótulo "Lixeira" ao lado do ícone (#934). Sem roteiro vivo, só aparece se houver apagados (ver roteiroTela).
const lixeiraLink = (E) => { const n = D.naLixeira(E).length; return `<div class="lixeira-linha"><button class="lixeira-btn" data-acao="lixeira_ver" aria-label="${esc(n ? t('app.lixeira.abrir', { n: num(n) }) : t('app.lixeira.titulo'))}"><span class="lixeira-ic">${lixeiraIcone(n > 0)}${n ? `<span class="lixeira-n">${num(n)}</span>` : ''}</span><span class="lixeira-rot">${esc(t('app.lixeira.titulo'))}</span></button></div>`; };
export function lixeiraConfirmar(E, rotId) {
  const r = D.roteiro(E, rotId); if (!r) return '';
  const atual = r.cartucho.no_console && D.vivos(E).length > 1;
  const livros = r.estado_app.livros.filter((l) => l.status === 'a_ler').length;
  return `<h2>${esc(t('app.lixeira.confirmar_titulo'))}</h2><p class="forte">${esc(nomeRoteiro(r))}</p>
    <p class="fraco">${esc(atual ? t('app.lixeira.atual_aviso') : t('app.lixeira.confirmar_texto', { livros: t('unidades.livros', { n: livros }, livros), dias: num(D.DIAS_NA_LIXEIRA) }))}</p>
    ${atual ? '' : `<button class="btn perigo cheio" data-acao="lixeira_ok" data-arg="${esc(rotId)}">${esc(t('app.lixeira.colocar'))}</button>`}
    <button class="btn discreto cheio" data-acao="fechar">${esc(t('app.lixeira.cancelar'))}</button>`;
}
export function lixeiraFolha(E) {
  const l = D.naLixeira(E);
  return `<h2 data-janela="lixeira">${esc(t('app.lixeira.titulo'))}</h2><p class="fraco">${esc(t('app.lixeira.explica', { dias: num(D.DIAS_NA_LIXEIRA) }))}</p>
    ${l.length ? l.map((r) => `<section class="cartao"><p class="forte">${esc(nomeRoteiro(r))}</p><p class="fraco">${esc(t('app.lixeira.restam', { n: num(D.diasRestantes(r, E.hoje)) }))}</p>
      <div class="linha" style="gap:8px"><button class="btn sm" data-acao="lixeira_restaurar" data-arg="${esc(r.id)}" style="flex:1">${esc(t('app.lixeira.restaurar'))}</button>
      <button class="btn sm destrutivo" data-acao="lixeira_apagar_abrir" data-arg="${esc(r.id)}" style="flex:1">${esc(t('app.lixeira.apagar_de_vez'))}</button></div></section>`).join('') : `<p class="fraco">${esc(t('app.lixeira.vazia'))}</p>`}
    <button class="btn discreto cheio" data-acao="fechar">${esc(t('app.lixeira.fechar'))}</button>`;
}
export function lixeiraApagarFolha(E, ap) {
  const r = D.roteiro(E, ap.id); if (!r) return '';
  return `<h2>${esc(t('app.lixeira.apagar_titulo'))}</h2><p class="forte">${esc(nomeRoteiro(r))}</p><p class="fraco">${esc(t('app.lixeira.apagar_texto'))}</p>
    <label class="campo"><span class="rot">${esc(t('app.lixeira.apagar_instrucao', { palavra: t('app.lixeira.palavra') }))}</span><input class="lcdin" data-campo="lx_palavra" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" value="${esc(ap.palavra || '')}" ${ap.fazendo ? 'disabled' : ''}></label>
    <button class="btn perigo cheio" data-acao="lixeira_apagar_ok" ${ap.fazendo ? 'disabled' : ''}>${esc(t('app.lixeira.apagar_de_vez'))}</button>
    <button class="btn discreto cheio" data-acao="lixeira_ver">${esc(t('app.lixeira.cancelar'))}</button>`;
}
// Aviso do Instalar (#518): só na primeira troca; "Não avisar de novo" vale neste aparelho.
// Capinha do cartucho (#587): a folha de detalhe mostra o cartucho numa capinha. Sem encarte, a capinha é transparente e abre direto por dentro
// (a ficha do roteiro no bolso, o cartucho na bandeja). Com encarte (uma das quatro artes da landing): Frente, Verso e Aberta, com a capa e a
// contracapa desenhadas pelo app. A posição fica no data-pose do .capinha (app.js troca sem redesenhar); o resto é CSS.
const CAPINHA_POSES = ['frente', 'verso', 'aberta'];
export function dadosCapinha(E, r, textos) {
  const base = dadosCartucho(E, r, textos), e = r.estado_app, p = e.painel || {}, livros = e.livros || [];
  const lidasPag = p.lidas || 0, total = p.paginasRoteiro || 0;
  return { semente: String(r.cartucho.semente), estilo: r.cartucho.encarte, roteiro: base.roteiro, materia: base.materia, pessoa: base.pessoa, numero: base.numero,
    lingua: textos.lingua, textos: textos.catalogo,
    livros: livros.map((l) => ({ titulo: l.titulo, status: l.status, progresso: l.progresso, cor: corDe(l.livro_id) })),
    pct: Math.round((p.pct || 0) * 100), lidas: p.livrosLidos || 0, paginasLidas: lidasPag, paginasTotal: total, previsao: p.previsao ? data(p.previsao) : '' };
}
export function capinha(E, r, textos, { pose = 'aberta', escolhendo = false, dica = false } = {}) {
  const c = r.cartucho, enc = ESTILOS.includes(c.encarte) ? c.encarte : null, d = dadosCapinha(E, r, textos), lingua = textos.lingua;
  const atual = CAPINHA_POSES.includes(pose) && enc ? pose : 'aberta', nome = nomeRoteiro(r), semente = String(c.semente);
  const lendo = (r.estado_app.livros || []).find((l) => l.status === 'lendo');
  const pet = especie(c.especie).nome[lingua] || especie(c.especie).nome.pt;
  const capas = enc ? `<div class="cp-capas">${d.livros.slice(0, 5).map((l) => `<span><i style="background:${esc(l.cor)}"></i><small>${esc(l.status === 'lido' ? t('cartucho.encarte.lido') : l.status === 'lendo' ? Math.round((l.progresso || 0) * 100) + '%' : l.status === 'a_ler' ? t('cartucho.encarte.a_ler') : '')}</small></span>`).join('')}</div>` : '';
  const ficha = `<p class="rot">${esc(t('app.capinha.ficha'))}</p><h3 class="cp-titulo">${esc(nome)}</h3>
    <span class="cp-chip ${enc ? 'com' : 'sem'}">${esc(t(enc ? 'app.capinha.com_encarte' : 'app.capinha.sem_encarte'))}</span>${enc ? '' : `<p class="fraco">${esc(t('app.capinha.sem_encarte_dica'))}</p>`}
    <div class="cp-linhas"><p>${esc(t('app.capinha.pet', { nome: pet }))}</p>
      ${lendo ? `<p>${esc(t('app.capinha.lendo_agora', { titulo: lendo.titulo, pagina: num(lendo.pagina_atual || 0), total: num(lendo.paginas || 0) }))}</p>` : ''}
      <p>${esc(t('app.capinha.livros_paginas', { lidos: num(d.lidas), livros: num(d.livros.length), lidas: num(d.paginasLidas), total: num(d.paginasTotal) }))}</p>
      <div class="barra fina"><i style="width:${esc(d.pct)}%"></i></div>
      <p class="fraco">${esc(d.previsao ? t('app.capinha.termina', { pct: d.pct, data: d.previsao }) : t('app.capinha.sem_previsao', { pct: d.pct }))}</p></div>${capas}`;
  // Cena 3D (#778): base com bandeja, lombada, degrau do dedo na lateral direita; tampa com a capa, o encarte interno e os prendedores.
  // Abrir e fechar: o degrau tem uma zona (de frente e de lado) que mostra o círculo com o mouse em cima; todas usam a ação capinha_pose.
  const zona = (cls, arg, rotulo, aria, extra = '') => `<button type="button" class="${esc(cls)}" data-acao="capinha_pose" data-arg="${arg}" aria-label="${esc(aria)}"${extra}><span class="cp3-cir"><b>${esc(rotulo)}</b></span></button>`;
  const rAbrir = t('app.capinha.abrir'), rFechar = t('app.capinha.fechar'), aAbrir = t('app.capinha.abrir_aria'), aFechar = t('app.capinha.fechar_aria');
  const serie = t('cartucho.serie', { n: d.numero });
  const virar = (cls, arte) => `<div class="cp3-f ${esc(cls)}"><span class="cp3-arte">${arte}</span><button type="button" class="cp-virar" data-acao="capinha_virar" aria-label="${esc(t('app.capinha.virar'))}"></button><i class="cp3-brilho"></i></div>`;
  const cena = `<div class="cp3-caixa">
      ${enc ? zona('cp3-zona cp3-zf-fechar', 'frente', rFechar, aFechar) + zona('cp3-zlado cp3-zl-abrir', 'aberta', rAbrir, aAbrir, ' tabindex="-1"') + zona('cp3-zlado cp3-zl-fechar', 'frente', rFechar, aFechar, ' tabindex="-1"') : ''}
      <div class="cp3-f cp3-bv">${enc ? `<span class="cp3-arte">${encarteVerso(d)}</span><i class="cp3-brilho"></i>` : ''}</div>
      <div class="cp3-f cp3-be" aria-hidden="true">${lombadaHtml({ nome, serie })}</div>
      <div class="cp3-f cp3-bd" aria-hidden="true"><i class="cp3-ent"></i></div><div class="cp3-f cp3-bt"></div><div class="cp3-f cp3-bb"></div>
      <div class="cp3-f cp3-bf"><i class="cp3-degrau" aria-hidden="true"></i><div class="cp3-bandeja" role="group" aria-label="${esc(serie)}"><i class="cp3-ribs" aria-hidden="true"></i>
        <div class="cp3-nicho"><i class="cp3-orelha e t"></i><i class="cp3-orelha e i"></i><i class="cp3-orelha d t"></i><i class="cp3-orelha d i"></i><div class="cp3-cart">${cartucho(dadosCartucho(E, r, textos))}</div><div class="cp3-selo">${esc(serie)}</div></div></div></div>
      <div class="cp3-tampa">
        ${enc ? virar('cp3-tfora', encarteFrente(d)) : ''}
        <div class="cp3-f cp3-tdentro"><section class="cp3-papel" aria-label="${esc(t('app.capinha.ficha'))}"><i class="cp3-clip c1" aria-hidden="true"></i><i class="cp3-clip c2" aria-hidden="true"></i><i class="cp3-clip c3" aria-hidden="true"></i><i class="cp3-clip c4" aria-hidden="true"></i><div class="cp3-ficha">${ficha}</div></section></div>
        <div class="cp3-f cp3-tl"></div><div class="cp3-f cp3-tr"></div><div class="cp3-f cp3-tt"></div><div class="cp3-f cp3-tb"></div>
        ${enc ? zona('cp3-zona cp3-zf-abrir', 'aberta', rAbrir, aAbrir) : ''}
      </div></div>`;
  const palco = `<div class="cp3-palco" style="--h:${esc(matizDoPlastico(enc))}"><div class="cp3-sombra"></div><div class="cp3-escala"><div class="cp3-persp"><div class="cp3-flutua"><div class="cp3-cena">${cena}</div></div></div></div></div>`;
  const posicoes = enc ? `<div class="cp-pos" role="group" aria-label="${esc(t('app.capinha.posicao'))}">${CAPINHA_POSES.map((k) => `<button type="button" class="btn sec sm" data-acao="capinha_pose" data-arg="${k}" aria-pressed="${k === atual}">${esc(t('app.capinha.' + k))}</button>`).join('')}</div>
    ${CAPINHA_POSES.map((k) => `<p class="fraco cp-dica" data-d="${k}">${esc(t('app.capinha.dica_' + k))}</p>`).join('')}` : '';
  const escolha = escolhendo ? `<div class="cp-escolha"><p class="rot">${esc(t('app.capinha.escolher'))}</p><div class="cp-artes">${ESTILOS.map((k) => `<button type="button" class="cp-arte${k === enc ? ' atual' : ''}" data-acao="encarte_definir" data-arg="${k}" aria-pressed="${k === enc}"><span class="cp-mini">${arteSvg(k, semente, { titulo: t('app.capinha.arte.' + k) })}</span><span>${esc(t('app.capinha.arte.' + k))}</span></button>`).join('')}</div>
      <button type="button" class="btn discreto cheio" data-acao="encarte_cancelar">${esc(t('app.capinha.cancelar'))}</button></div>`
    : `<div class="cp-acoes"><button type="button" class="btn ${enc ? 'sec ' : ''}sm" data-acao="encarte_escolher">${esc(t(enc ? 'app.capinha.trocar' : 'app.capinha.criar'))}</button>${enc ? `<button type="button" class="btn sec sm" data-acao="encarte_definir" data-arg="nenhum">${esc(t('app.capinha.tirar'))}</button>` : ''}</div>`;
  return `<div class="capinha" data-rot="${esc(r.id)}" data-pose="${esc(atual)}"${dica && enc && atual === 'frente' ? ' data-dica="1"' : ''} role="group" aria-label="${esc(t('app.capinha.aria', { nome }))}">${palco}${posicoes}${escolha}</div>`;
}
// Folha de detalhe do roteiro (#518): o roteiro só para ler, com o Instalar fixo no rodapé. Cartucho concluído é edição especial:
// a arte inteira do FlipKin (gerada pelo app, nunca imagem de terceiros) e o selo. Já lido: "Voltar a este roteiro".
// Página do cartucho (#634): a capinha grande, como no desenho aprovado (capa 312x524, aberta 680x524), a coluna "Neste roteiro" com as
// ações e, abaixo, as seções com os livros. Substitui a janela pequena. Sem encarte, só a posição Aberta.
export function cartuchoPagina(E, rotId, textos, opcoes = {}, recebidos = 0) {
  const r = D.roteiro(E, rotId); if (!r || r.lixeira_em) return '';
  const e = r.estado_app, p = e.painel, especial = r.cartucho.estado === 'concluido', atual = !!r.cartucho.no_console;
  const romanos = ['I', 'II', 'III', 'IV', 'V', 'VI'], lendo = e.livros.find((l) => l.status === 'lendo') || e.livros.find((l) => l.status === 'a_ler');
  const colunaAcoes = `<section class="cp-col" aria-label="${esc(t('app.cartucho_pg.neste'))}"><p class="rot">${esc(t('app.cartucho_pg.neste'))}</p>
    ${lendo ? `<button class="btn" data-acao="registrar" data-arg="${esc(lendo.livro_id)}">${esc(t('app.cartucho_pg.continuar'))}</button>` : ''}
    <button class="btn sec" data-acao="cartucho_livros">${esc(t('app.cartucho_pg.ver_livros'))}</button>
    ${podeAdicionarAoRoteiro(E, r) ? `<button class="btn sec" data-acao="rot_add_abrir" data-arg="${esc(r.id)}">${esc(t('app.novo.add_livro'))}</button>` : ''}
    ${forma === 'web' ? `<button class="btn sec" data-acao="editar_roteiro" data-arg="${esc(r.id)}">${esc(t('app.editor.editar'))}</button>` : ''}
    ${E.fonte === 'banco' && E.cartuchos ? `<button class="btn partilhar" data-acao="cart_enviar_abrir" data-arg="${esc(r.id)}">${iconeCompartilhar}<span>${esc(t('app.cartucho.enviar'))}</span></button>` : ''}
    ${atual ? `<p class="cp-atual">${esc(t('app.roteiro.atual'))}</p>` : `<button class="btn cheio" data-acao="instalar" data-arg="${esc(r.id)}">${ico('baixar', 'currentColor')}<span class="inst-txt">${esc(t(especial ? 'app.roteiro.voltar_a_este' : 'app.cartucho_pg.colocar'))}</span></button>`}
    <span class="so-leitor" role="status" data-inst-status></span>
    <p class="fraco cp-nota">${esc(t('app.cartucho_pg.nota'))}</p></section>`;
  const secoes = D.secoes(r).map((sc, k) => `<section class="cartao"><div class="linha secao"><span class="romano">${romanos[k] || k + 1}</span><span class="forte">${esc(sc.nome || t('app.roteiro.livros'))}</span><span class="pct">${Math.round((sc.lidas / (sc.total || 1)) * 100)}%</span></div>
      <div class="barra fina"><i style="width:${Math.round((sc.lidas / (sc.total || 1)) * 100)}%"></i></div>
      ${sc.livros.map(({ l }) => `<div class="item ${esc(l.status)}"><span class="lombada" style="background:${esc(corDe(l.livro_id))}"></span><button class="titulo-livro" data-acao="livro" data-arg="${esc(l.livro_id)}">${esc(l.titulo)}</button>
        ${l.paginas ? `<span class="fraco">${esc(t('unidades.paginas', { n: num(l.paginas) }, l.paginas))}</span>` : ''}<span class="fraco">${l.status === 'lendo' ? Math.round(l.progresso * 100) + '%' : ''}</span>
        <span class="check ${l.status === 'lido' ? 'ok' : ''}">${l.status === 'lido' ? '✓' : l.status === 'lendo' ? '▶' : ''}</span></div>`).join('')}</section>`).join('');
  return topo(E, nomeRoteiro(r), t('app.roteiro.sub', { nome: nomeRoteiro(r), n: num(e.livros.length) }) + rotuloEstudo(r), 'roteiro') + `<div class="miolo cartucho-pg">
    <div class="cp-topo"><div class="cp-lado">${capinha(E, r, textos, opcoes)}${especial ? `<div class="capa-grande"><span class="selo-especial">${esc(t('app.roteiro.edicao_especial'))}</span></div>` : ''}</div>${colunaAcoes}</div>
    <p class="fraco">${esc(t('app.roteiro.termina'))}: ${esc(p.previsao ? data(p.previsao) : especial ? t('app.roteiro.concluido') : '—')}</p>
    <div class="secoes" id="cpLivros">${secoes}</div>
    <div class="linha" style="gap:10px">${E.fonte === 'banco' && r.tipo === 'estudo' ? `<button class="btn sm sec" data-acao="revisao" data-arg="${esc(r.id)}">${esc(t('app.revisao.abrir'))}</button>` : ''}</div>
    ${cartuchosCartao(E, r.id, recebidos) || lixoCartao(r.id)}
  </div>`;
}
// Estante vazia: receber um cartucho colando o link ou o código que a pessoa recebeu.
export const receberFolha = (c) => `<h2>${esc(t('app.receber.titulo'))}</h2><p class="fraco">${esc(t('app.receber.explica'))}</p>
  <label class="campo"><span class="rot">${esc(t('app.receber.campo'))}</span><input class="lcdin" data-campo="rc_texto" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc((c && c.texto) || '')}"></label>
  <button class="btn cheio" data-acao="receber_ok">${esc(t('app.receber.abrir'))}</button>
  <button class="btn cheio sec" data-acao="cart_codigo">${esc(t('app.cartucho.codigo_botao'))}</button>
  <button class="btn cheio discreto" data-acao="fechar">${esc(t('app.geral.voltar'))}</button>`;
export function instalarFolha(E, rotId) {
  const novo = D.roteiro(E, rotId), atual = D.noConsole(E);
  if (!novo) return '';
  return `<h2>${esc(t('app.roteiro.instalar_titulo'))}</h2><p class="forte">${esc(nomeRoteiro(novo))}</p>${novo.cartucho.estado === 'concluido' ? `<span class="selo-especial">${esc(t('app.roteiro.edicao_especial'))}</span>` : ''}
    <p class="fraco">${esc(globalThis.document?.title === '[TESTE] FlipKin' && !atual?.cartucho?.no_console
      ? t('app.roteiro.instalar_polvo') : t('app.roteiro.instalar_texto', { atual: nomeRoteiro(atual) }))}</p>
    <label class="campo marca"><input type="checkbox" data-campo="inst_nao_avisar"> <span>${esc(t('app.roteiro.instalar_nao_avisar'))}</span></label>
    <button class="btn cheio" data-acao="instalar_ok" data-arg="${esc(rotId)}">${esc(t('app.roteiro.instalar_confirmar'))}</button>
    <button class="btn discreto cheio" data-acao="fechar">${esc(t('app.roteiro.instalar_cancelar'))}</button>`;
}
// Tipo do roteiro (#471): leitura ou estudo; o estudo pede a matéria e aceita curso e semestre. `pre` é 'novo' ou 'ed'.
const camposEstudo = (o, pre) => `<div class="campo"><span class="rot">${esc(t('app.novo.tipo'))}</span><div class="linha tipos-roteiro">
    ${['leitura', 'estudo'].map((k) => `<button class="chip" data-acao="${pre}_tipo" data-arg="${k}" aria-pressed="${o.tipo === k}">${esc(t('app.novo.tipo_' + k))}</button>`).join('')}</div></div>
  ${o.tipo === 'estudo' ? `<label class="campo"><span class="rot">${esc(t('app.novo.materia'))}</span><input class="lcdin" data-campo="${pre}_materia" maxlength="60" placeholder="${esc(t('app.novo.materia_exemplo'))}" value="${esc(o.materia || '')}"></label>
    <label class="campo"><span class="rot">${esc(t('app.novo.curso'))}</span><input class="lcdin" data-campo="${pre}_curso" maxlength="60" value="${esc(o.curso || '')}"></label>
    <label class="campo"><span class="rot">${esc(t('app.novo.semestre'))}</span><input class="lcdin" data-campo="${pre}_semestre" maxlength="20" placeholder="${esc(t('app.novo.semestre_exemplo'))}" value="${esc(o.semestre || '')}"></label>` : ''}`;
// Mural de revisão (#475): só leitura, só o que a pessoa marcou ou gravou, por unidade. `m` vem de app_mural_revisao.
export function muralRevisao(E, m) {
  const unidades = (m && m.unidades) || [];
  return `<h2>${esc(t('app.revisao.titulo'))}</h2><p class="fraco">${esc(t('app.revisao.texto'))}</p>
    ${unidades.length ? unidades.map((u) => `<section class="cartao"><p class="rot">${esc(u.unidade || t('app.roteiro.livros'))}</p>${u.livros.map((l) => `<p class="forte">${esc(l.titulo)}</p>${l.itens.map((i) => `<div class="item"><span class="rot">${esc(t('app.revisao.' + i.tipo))}${i.pagina ? ' · ' + esc(t('app.revisao.pagina', { n: num(i.pagina) })) : ''}</span><span style="flex:1">${esc(i.texto)}</span></div>`).join('')}`).join('')}</section>`).join('')
      : `<p class="fraco">${esc(t('app.revisao.vazio'))}</p>`}`;
}
const podeAdicionarAoRoteiro = (E, r) => E.fonte === 'banco' && r.cartucho.estado !== 'concluido';
// Editor do roteiro (só na web): nome, prazo, incluir livros avulsos e tirar livros que ainda não foram começados.
export function editarRoteiro(E, ed) {
  const r = D.roteiro(E, ed.id); if (!r) return '';
  const banco = E.fonte === 'banco', livros = r.estado_app.livros, concluido = r.cartucho.estado === 'concluido';
  const avulsos = banco ? D.todosLivros(E).filter((l) => !l.rot && l.status === 'a_ler') : [];
  const podeTirar = banco && !concluido && livros.length > 1;
  return `<h2>${esc(t('app.editor.titulo'))}</h2>
    <label class="campo"><span class="rot">${esc(t('app.novo.nome'))}</span><input class="lcdin" data-campo="ed_nome" maxlength="60" value="${esc(ed.nome)}"></label>
    <label class="campo"><span class="rot">${esc(t(ed.tipo === 'estudo' ? 'app.novo.prazo_prova' : 'app.novo.prazo'))}</span><input class="lcdin" data-campo="ed_prazo" type="date" value="${esc(ed.prazo || '')}"></label>
    ${banco ? camposEstudo(ed, 'ed') : ''}
    ${banco && ed.tipo === 'estudo' && ed.unidades ? `<p class="rot">${esc(t('app.editor.unidades'))}</p><p class="fraco">${esc(t('app.editor.unidades_texto'))}</p>${livros.map((l) => { const u = ed.unidades[l.livro_id] || {}; return `<div class="item" style="flex-wrap:wrap"><span style="flex:1 1 100%">${esc(l.titulo)} <span class="fraco">${esc(t('app.editor.paginas', { n: num(l.paginas) }))}</span></span>
      <input class="lcdin" style="flex:2 1 120px" data-campo="ed_u:${esc(l.livro_id)}:unidade" maxlength="60" placeholder="${esc(t('app.editor.unidade'))}" aria-label="${esc(t('app.editor.unidade'))}" value="${esc(u.unidade || '')}">
      <input class="lcdin" style="flex:1 1 70px" data-campo="ed_u:${esc(l.livro_id)}:de" inputmode="numeric" placeholder="${esc(t('app.editor.pag_de'))}" aria-label="${esc(t('app.editor.pag_de'))}" value="${esc(u.de || '')}">
      <input class="lcdin" style="flex:1 1 70px" data-campo="ed_u:${esc(l.livro_id)}:ate" inputmode="numeric" placeholder="${esc(t('app.editor.pag_ate'))}" aria-label="${esc(t('app.editor.pag_ate'))}" value="${esc(u.ate || '')}"></div>`; }).join('')}` : ''}
    ${banco && !concluido ? `<p class="rot">${esc(t('app.editor.incluir'))}</p>${avulsos.length ? avulsos.map((l) => `<label class="item"><input type="checkbox" data-acao="ed_marcar" data-arg="${esc(l.livro_id)}" ${ed.incluir.includes(l.livro_id) ? 'checked' : ''}><span style="flex:1">${esc(l.titulo)}</span><span class="fraco">${esc(t('app.editor.paginas', { n: num(l.paginas) }))}</span></label>`).join('') : `<p class="fraco">${esc(t('app.editor.sem_avulsos'))}</p>`}` : ''}
    ${podeTirar ? `<p class="rot">${esc(t('app.editor.tirar'))}</p>${livros.filter((l) => l.status === 'a_ler').map((l) => `<div class="item"><span style="flex:1">${esc(l.titulo)}</span><button class="btn sm destrutivo" data-acao="ed_tirar_abrir" data-arg="${esc(l.livro_id)}">${esc(t('app.editor.tirar_botao'))}</button></div>`).join('') || `<p class="fraco">${esc(t('app.editor.nada_a_tirar'))}</p>`}` : ''}
    ${podeAdicionarAoRoteiro(E, r) ? `<button class="btn sec" data-acao="ed_add_abrir" data-arg="${esc(r.id)}">${esc(t('app.novo.add_livro'))}</button>` : ''}
    <button class="btn cheio" data-acao="ed_salvar">${esc(t('app.editor.salvar'))}</button>`;
}
// Adicionar livro no passo "Livros" (#624, #1582): "Não achou?" abre a busca na internet e "Escrever na mão". Só com conta (banco) e fora do roteiro de estudo.
function adicionarLivroCartao(E, novo, semCapas) {
  if (E.fonte !== 'banco' || novo.tipo === 'estudo') return '';
  const a = novo.achar || {}, q = novo.busca.trim(), m = a.manual;
  const aberto = !!(a.aberto || semCapas || a.carregando || a.erro || m || a.lista);
  const campo = (c, rot, v, extra = '') => `<label class="campo"><span class="rot">${esc(t('app.novo.' + rot))}</span><input class="lcdin" data-campo="novo_add_${esc(c)}" ${extra} value="${esc(v || '')}"></label>`;
  const avisos = m?.avisarDadosFaltantes ? [!m.autor && 'add_sem_autor', !m.paginas && 'add_sem_pag'].filter(Boolean) : [];
  const avisoDados = avisos.length ? `<p class="fraco" role="status">${esc(avisos.map((chave) => t('app.novo.' + chave)).join(' · '))}</p>` : '';
  const tentar = a.demora || a.erro;
  const estado = a.carregando ? `<p class="fraco" role="status">${esc(t('app.novo.add_buscando'))}</p>${a.demora ? `<p class="fraco" role="status">${esc(t('app.novo.demora'))}</p>` : ''}`
    : a.erro && !m ? `<p class="fraco" role="alert">${esc(t('app.novo.add_erro'))}</p>` : '';
  const botaoBuscar = `<button class="btn discreto sm cheio" data-acao="nv_buscar" ${a.carregando && !a.demora ? 'disabled aria-busy="true"' : !tentar && q.length < 2 ? 'disabled' : ''}>${esc(t(a.carregando && !a.demora ? 'app.novo.add_buscando' : tentar ? 'app.novo.add_tentar' : 'app.novo.add_buscar'))}</button>`;
  const manual = m ? `${avisoDados}<div class="add-pilha">${campo('titulo', 'add_nome', m.titulo, 'maxlength="200"')}${campo('autor', 'add_autor', m.autor, 'maxlength="120"')}${campo('paginas', 'add_paginas', m.paginas, 'inputmode="numeric"')}
    <button class="btn sm sec cheio" data-acao="nv_manual_add">${esc(t('app.novo.add_adicionar'))}</button><button class="btn discreto sm cheio" data-acao="nv_manual_fechar">${esc(t('app.novo.add_cancelar'))}</button></div>`
    : `${estado}<div class="add-pilha">${botaoBuscar}<button class="btn discreto sm cheio" data-acao="nv_manual">${esc(t('app.novo.add_manual'))}</button></div>`;
  const itens = Array.isArray(a.lista) && !m ? a.lista.map((c, i) => {
    const detalhes = [c.autor || t('app.novo.add_sem_autor'), c.paginas > 0 ? t('app.novo.add_pag', { n: num(c.paginas) }) : t('app.novo.add_sem_pag')];
    const adicionar = t('app.novo.add_adicionar');
    return `<li class="item"><span class="lombada" aria-hidden="true" style="background:${esc(corDe(c.isbn13 || c.titulo))}"></span>
      <span class="novo-resultado-titulo"><b>${esc(c.titulo)}</b><br><span class="fraco">${esc(detalhes.join(' · '))}</span></span>
      <button class="btn sm sec" data-acao="nv_add" data-arg="${i}" aria-label="${esc(adicionar + ' — ' + c.titulo)}">${esc(adicionar)}</button></li>`;
  }) : null;
  const lista = itens?.length ? `<ul class="novo-resultados" role="list">${itens.join('')}</ul>`
    : itens ? `<p class="fraco">${esc(t('app.novo.add_nada'))}</p>` : '';
  return `<button class="btn discreto sm add-mais" data-acao="nv_nao_achou" aria-expanded="${aberto}" aria-controls="addMais">${esc(t('app.novo.nao_achou'))}</button>
    <div id="addMais" class="add-opcoes" ${aberto ? '' : 'hidden'}>${manual}${lista}</div>`;
}

// Indicador de progresso (#938): os três passos com nome, sempre à vista.
const trilhaNovo = (passo) => `<ol class="trilha" aria-label="${esc(t('app.novo.trilha_rotulo'))}">${['nome', 'livros', 'revisar'].map((k, i) => `<li class="${i + 1 < passo ? 'feito' : i + 1 === passo ? 'atual' : ''}"${i + 1 === passo ? ' aria-current="step"' : ''}><i></i><span>${i + 1} · ${esc(t('app.novo.trilha_' + k))}</span></li>`).join('')}</ol>`;
const avisoRascunho = (passo) => `<div class="rascunho-aviso" role="status"><b class="tag">${esc(t('app.novo.rascunho_tag'))}</b><span>${esc(t(passo === 3 ? 'app.novo.rascunho_aviso3' : 'app.novo.rascunho_aviso'))}</span></div>`;
const nomeSecao = (s) => s.nome || t('app.novo.sec_sem_nome');
const paginasDe = (l) => l.paginas > 0 ? ' · ' + t('unidades.paginas', { n: num(l.paginas) }, l.paginas) : '';
// A lista "No seu roteiro": um grupo por seção, com ▲ ▼ (44 px), Mover para…, Remover e Renomear. Sem arrastar.
const listaDoRoteiro = (E, novo) => {
  const gs = R.grupos(novo), multi = gs.length > 1;
  const setas = (id) => R.podeMover(novo, id, -1) || R.podeMover(novo, id, 1);
  return `<div class="linha esp"><p class="rot">${esc(t('app.novo.no_roteiro'))}</p><span class="rot amarelo">${esc(t('app.novo.n_livros_cx', { n: num(novo.livros.length) }, novo.livros.length))}</span></div>
    ${novo.livros.some((l) => setas(l.id)) ? `<p class="fraco">${esc(t('app.novo.dica_ordem'))}</p>` : ''}
    ${gs.map((g, i) => `<section class="cartao grupo" data-sec="${esc(g.id)}"><div class="linha esp grupo-topo"><span class="rot amarelo">${esc(nomeSecao(g))}</span><span class="rot">${esc(t('app.novo.n_livros', { n: num(g.livros.length) }, g.livros.length))}</span>
        <button class="btn sm discreto" data-acao="n_sec_renomear" data-arg="${esc(g.id)}" aria-label="${esc(t('app.novo.sec_folha_renomear') + ': ' + nomeSecao(g))}">${esc(t('app.novo.sec_renomear'))}</button></div>
      ${g.livros.length ? g.livros.map((l) => `<div class="item novo-item" data-lid="${esc(l.id)}"><span class="lombada" style="background:${esc(corDe(l.id))}"></span><span class="novo-tit"><b>${esc(l.titulo)}</b>${esc(paginasDe(l))}<span class="novo-links">${multi ? `<button class="btn sm sec" data-acao="n_mover_abrir" data-arg="${esc(l.id)}">${esc(t('app.novo.mover_para'))}</button>` : ''}<button class="btn sm destrutivo" data-acao="n_remover" data-arg="${esc(l.id)}" aria-label="${esc(t('app.novo.remover_livro', { titulo: l.titulo }))}">${esc(t('app.novo.remover'))}</button></span></span>
        ${setas(l.id) ? `<button class="mv" data-mv="-1" data-acao="nmover" data-arg="${esc(l.id)}:-1" aria-label="${esc(t('app.novo.sobe', { titulo: l.titulo }))}" ${R.podeMover(novo, l.id, -1) ? '' : 'disabled'}>▲</button><button class="mv" data-mv="1" data-acao="nmover" data-arg="${esc(l.id)}:1" aria-label="${esc(t('app.novo.desce', { titulo: l.titulo }))}" ${R.podeMover(novo, l.id, 1) ? '' : 'disabled'}>▼</button>` : ''}</div>`).join('')
        : `<p class="fraco">${esc(t(multi ? 'app.novo.sec_vazia' : 'app.novo.vazio_roteiro'))}</p>`}
      <div class="linha grupo-pe"><button class="btn sm ${novo.livros.length || i ? 'sec' : 'cheio'}" data-acao="n_add_abrir" data-arg="${esc(g.id)}">${esc(t('app.novo.add_livro'))}</button>${multi && !g.livros.length ? `<button class="btn sm destrutivo" data-acao="n_sec_remover" data-arg="${esc(g.id)}">${esc(t('app.novo.sec_remover'))}</button>` : ''}</div></section>`).join('')}
    <button class="btn cheio discreto" data-acao="n_sec_nova">${esc(t('app.novo.sec_nova'))}</button>`;
};
export function novoRoteiro(E, novo, textos) {
  if (novo.criado) {
    const r = D.roteiro(E, novo.criado);
    return topo(E, t('app.novo.criado'), r ? nomeRoteiro(r) : '', 'roteiro') + `<div class="miolo novo-wizard">
      <div id="sorteio" class="sorteio">${r ? cartucho(dadosCartucho(E, r, textos)) : ''}</div>
      <button class="btn cheio" data-acao="ver_novo" data-arg="${esc(novo.criado)}">${esc(t('app.novo.ver'))}</button></div>`;
  }
  R.organizar(novo);
  const passos = ['nome', 'livros', 'confira'], cab = topo(E, t('app.novo.titulo'), t('app.novo.passo', { n: novo.passo, total: 3, nome: t('app.novo.passo_' + passos[novo.passo - 1]) }), 'roteiro') + `<div class="novo-faixa">${avisoRascunho(novo.passo)}${trilhaNovo(novo.passo)}</div>`;
  if (novo.passo === 1) return cab + `<div class="miolo novo-wizard">
    <label class="campo"><span class="rot">${esc(t('app.novo.nome'))}</span><input class="lcdin" data-campo="novo_nome" maxlength="60" placeholder="${esc(t('app.novo.nome_exemplo'))}" value="${esc(novo.nome)}"></label>
    <label class="campo"><span class="rot">${esc(t(novo.tipo === 'estudo' ? 'app.novo.prazo_prova' : 'app.novo.prazo'))}</span><input class="lcdin" data-campo="novo_prazo" type="date" value="${esc(novo.prazo)}"></label>
    ${E.fonte === 'banco' ? camposEstudo(novo, 'novo') : ''}
    <button class="btn cheio" data-acao="passo" data-arg="2">${esc(t('app.novo.escolher'))}</button></div>`;
  if (novo.passo === 2) return cab + `<div class="miolo novo-wizard">${listaDoRoteiro(E, novo)}
    </div>
    <div class="rodape-fixo novo-rodape"><button class="btn discreto" data-acao="passo" data-arg="1">${esc(t('app.geral.voltar'))}</button><button class="btn cheio" data-acao="passo" data-arg="3" ${novo.livros.length ? '' : 'disabled'}>${esc(t('app.novo.revisar'))}</button></div>`;
  const pags = novo.livros.reduce((s, l) => s + l.paginas, 0), dias = Math.max(1, Math.round((new Date(novo.prazo) - new Date(E.hoje)) / 864e5));
  const totais = { livros: t('unidades.livros', { n: num(novo.livros.length) }, novo.livros.length), paginas: t('unidades.paginas', { n: num(pags) }, pags) };
  return cab + `<div class="miolo novo-wizard">
    <section class="cartao"><p class="rot">${esc(t('app.novo.resumo'))}</p><p class="forte">${esc(novo.nome || t('app.roteiro.sem_nome'))}</p><p class="fraco">${esc(novo.prazo && Number.isFinite(dias) ? t('app.novo.resumo_linha', { ...totais, data: data(novo.prazo), ritmo: num(Math.ceil(pags / dias)) }) : t('app.novo.resumo_sem_prazo', totais))}</p>
      ${R.grupos(novo).filter((g) => g.livros.length).map((g) => `<p class="rot amarelo" style="margin-top:10px">${esc(nomeSecao(g))}</p>${g.livros.map((l) => `<p class="resumo-livro">${esc(l.titulo)}<span class="fraco">${esc(paginasDe(l))}</span></p>`).join('')}`).join('')}</section>
    ${E.console.pilhas ? `<div class="aviso-lcd"><b>${esc(t('app.novo.ovo_titulo'))}</b>${esc(t('app.novo.ovo_texto'))}</div>` : ''}
    </div>
    <div class="rodape-fixo novo-rodape"><button class="btn discreto" data-acao="passo" data-arg="2">${esc(t('app.geral.voltar'))}</button><button class="btn cheio" data-acao="criar" id="criarBtn">${esc(t(E.console.pilhas ? 'app.novo.criar_cartucho' : 'app.novo.criar'))}</button></div>`;
}
// Folha "Adicionar livro" (#938): busca na estante, busca na internet ou escrita na mão, e o item de estudo; entra no fim da seção escolhida.
export function novoAdicionarFolha(E, novo) {
  R.organizar(novo);
  const q = normalizarBuscaLivro(novo.busca), est = D.todosLivros(E).filter((l) => l.status !== 'lido' && (E.fonte !== 'banco' || !l.rot))   // no banco, só os avulsos entram num roteiro novo
    .map((l) => ({ id: l.livro_id, titulo: l.titulo, autor: l.autor, paginas: l.paginas, pais: l.pais }));
  const cat = novo.roteiro ? [] : E.catalogo.filter((c) => !est.some((x) => x.id === c.id));
  const lista = (q ? [...est, ...cat].filter((l) => normalizarBuscaLivro(l.titulo + ' ' + l.autor).includes(q)) : est).filter((l, i, a) => a.findIndex((x) => x.id === l.id) === i);
  const sec = novo.secoes.find((s) => s.id === novo.alvo) || novo.secoes[novo.secoes.length - 1];
  const banco = E.fonte === 'banco', mostradas = lista.slice(0, 9), roteiro = !!novo.roteiro;
  const capas = mostradas.map((l) => { const on = novo.livros.some((x) => x.id === l.id), rot = t(on ? 'app.novo.desmarcar' : 'app.novo.marcar', { titulo: l.titulo });
    return `<button class="capa${on ? ' marcada' : ''}" ${roteiro ? 'data-acao="rot_add_livro"' : 'data-acao="escolher"'} data-arg="${esc(l.id)}"${roteiro ? '' : ` aria-pressed="${esc(on)}"`} aria-label="${esc(roteiro ? t('app.novo.add_adicionar') + ' — ' + l.titulo : rot)}"><div class="c" style="background:${esc(corDe(l.id))}">${capaTexto(l)}</div>${on ? '<span class="selo" style="background:#4fae32">✓</span>' : ''}</button>`; }).join('');
  const vazio = !lista.length ? `<p class="fraco add-aviso">${esc(t(q ? 'app.novo.add_nenhuma' : 'app.novo.add_vazia'))}</p>` : '';
  return `<div class="add-corpo"><div class="add-cab"><h2>${esc(t('app.novo.add_folha_titulo'))}</h2>${roteiro ? '' : `<span class="rot amarelo">${esc(t('app.novo.n_livros_cx', { n: num(novo.livros.length) }, novo.livros.length))}</span>`}</div>
    ${roteiro ? '' : `<p class="fraco">${esc(t('app.novo.add_em', { secao: nomeSecao(sec) }))}</p>`}<p class="fraco">${esc(t('app.novo.add_passo'))}</p>
    <label class="busca add-busca">${icone('estante', '#c9c2ff')}<input data-campo="novo_busca" aria-label="${esc(t('app.novo.buscar'))}" placeholder="${esc(t('app.novo.buscar'))}" value="${esc(novo.busca)}" autocomplete="off"></label>
    <div class="busca-livros-resultados"><div class="add-grade"${novo.achar?.carregando ? ' aria-busy="true"' : ''}>
    ${lista.length ? `<p class="rot">${esc(t(novo.busca ? 'app.novo.resultados' : 'app.novo.da_estante'))}</p><div class="capas add-capas">${capas}</div>` : `${q ? `<p class="rot">${esc(t('app.novo.resultados'))}</p>` : ''}${vazio}`}
    ${lista.length > 9 ? `<p class="fraco add-aviso">${esc(t('app.novo.mais_capas', { n: 9, total: num(lista.length) }))}</p>` : ''}
    ${adicionarLivroCartao(E, novo, !lista.length)}
    ${banco && novo.tipo === 'estudo' && novo.item ? `<section class="cartao"><p class="rot">${esc(t('app.novo.item_titulo'))}</p><p class="fraco">${esc(t('app.novo.item_texto'))}</p>
      <div class="seg">${['apostila', 'lista', 'artigo'].map((f) => `<button aria-pressed="${novo.item.forma === f}" data-acao="item_forma" data-arg="${esc(f)}">${esc(t('app.forma.' + f))}</button>`).join('')}</div>
      <label class="campo"><span class="rot">${esc(t('app.novo.item_nome'))}</span><input class="lcdin" data-campo="novo_item_titulo" maxlength="200" value="${esc(novo.item.titulo)}"></label>
      <label class="campo"><span class="rot">${esc(t('app.novo.item_autor'))}</span><input class="lcdin" data-campo="novo_item_autor" maxlength="120" value="${esc(novo.item.autor)}"></label>
      <label class="campo"><span class="rot">${esc(t('app.novo.item_paginas'))}</span><input class="lcdin" data-campo="novo_item_paginas" inputmode="numeric" value="${esc(novo.item.paginas)}"></label>
      <button class="btn sm sec" data-acao="item_criar">${esc(t('app.novo.item_criar'))}</button></section>` : ''}
    ${banco && !roteiro ? `<p class="fraco">${esc(t('app.novo.add_nota'))}</p>` : ''}
    </div></div>
    <div class="rodape-fixo add-rodape"><button class="btn cheio" data-acao="fechar">${esc(t('app.novo.add_pronto'))}</button></div></div>`;
}
export function novoMoverFolha(novo, livroId) {
  const l = novo.livros.find((x) => x.id === livroId); if (!l) return '';
  return `<h2>${esc(t('app.novo.mover_titulo'))}</h2><p class="fraco">${esc(l.titulo)}</p>
    ${novo.secoes.map((s) => `<button class="btn cheio sec" data-acao="n_mover_para" data-arg="${esc(livroId)}:${esc(s.id)}" ${s.id === l.sec ? 'disabled' : ''}>${esc(nomeSecao(s))}${s.id === l.sec ? ' ' + esc(t('app.novo.mover_aqui')) : ''}</button>`).join('')}
    <button class="btn cheio discreto" data-acao="fechar">${esc(t('app.geral.cancelar'))}</button>`;
}
// Renomear uma seção (ed.id) ou criar uma nova (ed.id nulo). `ed.erro` é 'vazio' | 'longo' | 'repetido'.
export function novoSecaoFolha(ed) {
  return `<h2>${esc(t(ed.id ? 'app.novo.sec_folha_renomear' : 'app.novo.sec_folha_nova'))}</h2>
    <label class="campo"><span class="rot">${esc(t('app.novo.sec_nome'))}</span><input class="lcdin" data-campo="novo_sec_nome" maxlength="60" placeholder="${esc(t('app.novo.sec_exemplo'))}" value="${esc(ed.nome)}" ${ed.erro ? 'aria-invalid="true" aria-describedby="sec-erro"' : ''}></label>
    ${ed.erro ? `<p class="fraco erro-campo" id="sec-erro" role="alert">${esc(t('app.novo.sec_erro_' + ed.erro))}</p>` : ''}
    <button class="btn cheio" data-acao="n_sec_salvar">${esc(t('app.geral.salvar'))}</button>
    <button class="btn cheio discreto" data-acao="fechar">${esc(t('app.geral.cancelar'))}</button>`;
}
// Sair do fluxo com rascunho: o rascunho já está guardado; a pessoa escolhe ficar, sair guardando ou descartar.
export function novoSairFolha() {
  return `<h2>${esc(t('app.novo.sair_titulo'))}</h2><p class="fraco">${esc(t('app.novo.sair_texto'))}</p>
    <button class="btn cheio" data-acao="fechar">${esc(t('app.novo.sair_ficar'))}</button>
    <button class="btn cheio discreto" data-acao="n_sair_sair">${esc(t('app.novo.sair_sair'))}</button>
    <button class="btn cheio destrutivo" data-acao="n_sair_descartar_abrir">${esc(t('app.novo.sair_descartar'))}</button>`;
}
// Ao começar um roteiro novo com rascunho guardado neste aparelho.
export function novoRascunhoFolha(r) {
  const n = r.novo;
  return `<h2>${esc(t('app.novo.rasc_titulo'))}</h2><p class="fraco">${esc(t('app.novo.rasc_resumo', { nome: n.nome || t('app.roteiro.sem_nome'), livros: t('app.novo.n_livros', { n: num(n.livros.length) }, n.livros.length), passo: n.passo }))}</p>
    ${r.perdidos ? `<p class="fraco">${esc(t('app.novo.rasc_perdidos', { n: num(r.perdidos) }, r.perdidos))}</p>` : ''}
    <button class="btn cheio" data-acao="n_rasc_continuar">${esc(t('app.novo.rasc_continuar'))}</button>
    <button class="btn cheio destrutivo" data-acao="n_rasc_descartar">${esc(t('app.novo.rasc_descartar'))}</button>`;
}

// ---------- MAPA ----------
export function mapa(E, filtro = 'todos', marcas = []) {
  filtro = filtroMapaValido(filtro);
  const base = passaporteDoFiltro(E, filtro), { vistos, planejados } = aplicarMarcas(base, marcas), semPais = D.todosLivros(E).filter(l => D.conclusoesDoLivro(E, l) > 0 && !D.paisDoMapa(l)).length;
  const nomePais = (c) => { try { return new Intl.DisplayNames([E.pessoa.lingua], { type: 'region' }).of(c); } catch (e) { return c; } };
  const total = base.vistos.length + base.planejados.length, pct = total ? Math.round((base.vistos.length / total) * 100) : 0, mostrados = vistos.length + planejados.length;
  // Cada país do passaporte é um botão (#865): abre a folha com os livros que o marcaram.
  const pais = (p, visto) => `<button class="pais${visto ? '' : ' nao'}" data-acao="mapa_pais" data-arg="${esc(p)}" aria-haspopup="dialog"><span class="bandeira" aria-hidden="true">${esc(bandeira(p)) || esc(p)}</span><b>${esc(nomePais(p))}</b><small>${esc(visto ? t('app.estante.selo.lido') : t('app.mapa.no_roteiro'))}</small></button>`;
  if (filtro === 'roteiro' && !temRoteiro(E)) return topo(E, t('app.mapa.titulo'), t('app.mapa.sub')) + `<div class="miolo">${chipsMapa(filtro)}${vazioRoteiro()}</div>`;
  return topo(E, t('app.mapa.titulo'), t('app.mapa.sub')) + `<div class="miolo">${chipsMapa(filtro)}
    <section class="cartao heroi linha" style="gap:16px">${ico('mapa', '#ffd23f')}<div style="flex:1"><p class="rot">${esc(t('app.mapa.paises'))}</p><b class="grande">${base.vistos.length}/${total}</b>
      <div class="barra" role="img" aria-label="${esc(pct)}%"><i style="width:${esc(pct)}%"></i></div></div></section>
    ${semPais ? `<p class="fraco">${esc(t('app.mapa.sem_pais', { n: num(semPais) }, semPais))}</p>` : ''}
    <section class="cartao mundo-cartao">${mundoSvg(vistos, planejados, paisDoFuso(E.pessoa.fuso), t('app.mapa.mundo_alt', { lidos: num(base.vistos.length), total: num(total) }))}
      <p class="mundo-leg"><span><i class="l"></i>${esc(t('app.mapa.leg_lido'))}</span><span><i class="r"></i>${esc(t('app.mapa.leg_roteiro'))}</span><span><i class="o"></i>${esc(t('app.mapa.leg_outro'))}</span>${paisDoFuso(E.pessoa.fuso) ? `<span><i class="c"></i>${esc(t('app.mapa.leg_casa'))}</span>` : ''}</p></section>
    <p class="rot">${esc(t('app.mapa.passaporte'))}</p>
    ${chipsMarcas(marcas)}
    ${avisoNadaMarcado(mostrados, marcas)}
    <div class="paises">${vistos.map(p => pais(p, true)).join('')}${planejados.map(p => pais(p, false)).join('')}</div>
  </div>`;
}

// A folha de um país do Mapa (#865): os livros cujo AUTOR é de lá, lidos primeiro. Cada um abre a ficha. O pino "VOCÊ" (o seu país,
// pelo fuso) não é leitura: só aparece aqui como aviso, quando o país é o seu e ainda não há livro dele.
export function mapaPais(E, c) {
  const cod = String(c || '').toUpperCase(), ls = D.livrosDoPais(E, cod);
  const lidos = ls.filter(l => l.status === 'lido'), roteiro = ls.filter(l => l.status !== 'lido');
  let nome = cod;
  try { nome = new Intl.DisplayNames([E.pessoa.lingua], { type: 'region' }).of(cod) || cod; } catch (e) { /* código cru */ }
  const { viagens, dias, cidades } = D.viagemDoPais(E, ls);
  const casa = paisDoFuso(E.pessoa.fuso) === cod;
  const grupo = (livros, titulo) => livros.length ? `<section><h3>${esc(t(titulo))}</h3>
    <div class="mapa-livros">${livros.map(l => {
      const status = ['lido', 'lendo', 'pausado', 'abandonado'].includes(l.status) ? l.status : 'a_ler';
      return `<button type="button" class="livro-linha" data-acao="livro" data-arg="${esc(l.livro_id)}">
        ${capaMini(l.livro_id, 40, 56, l)}
        <span class="mapa-livro-texto"><b>${esc(l.titulo)}</b>${l.autor ? `<small>${esc(l.autor)}</small>` : ''}</span>
        <span class="mapa-livro-selo ${esc(status)}"><span aria-hidden="true">${status === 'lido' ? '✓' : '▸'}</span> ${esc(t('app.estante.selo.' + status))}</span>
      </button>`;
    }).join('')}</div></section>` : '';
  const resumo = t('app.mapa.pais_resumo', {
    lidos: t('app.mapa.pais_lidos', { n: num(lidos.length) }, lidos.length),
    aler: t(roteiro.every(l => l.status === 'a_ler') ? 'app.mapa.pais_aler' : 'app.mapa.pais_no_roteiro', { n: num(roteiro.length) }),
  });
  return `<header class="mapa-folha-cab">
      <div class="mapa-folha-alca" aria-hidden="true"></div>
      <div class="mapa-folha-titulo"><h2 id="mapaPaisTitulo" tabindex="-1"><span aria-hidden="true">${esc(bandeira(cod))}</span> ${esc(nome)}</h2>
        <button type="button" class="mapa-folha-fechar" data-acao="fechar" aria-label="${esc(t('app.mapa.pais_fechar'))}">×</button></div>
    </header>
    <div class="mapa-folha-corpo">
      <p class="mapa-pais-resumo"><b>${esc(resumo)}</b></p>
      <p class="fraco mapa-pais-nota">${esc(t('app.mapa.pais_nota'))}</p>
      <dl class="mapa-viagem">
        <div><dt>${esc(t('app.mapa.viagens'))}</dt><dd>${esc(num(viagens))}</dd></div>
        <div><dt>${esc(t('app.mapa.dias_com_leitura'))}</dt><dd>${esc(num(dias))}</dd></div>
      </dl>
      <section class="mapa-cidades"><h3>${esc(t('app.mapa.cidades_das_obras'))}</h3>
        ${cidades.length ? `<ul>${cidades.map(cidade => `<li>${esc(cidade)}</li>`).join('')}</ul>` : `<p class="fraco">${esc(t('app.mapa.cidades_vazias'))}</p>`}
      </section>
      ${casa && !viagens ? `<p class="fraco">${esc(t('app.mapa.pais_casa'))}</p>` : ''}
      ${ls.length ? grupo(lidos, 'app.mapa.sec_lidos') + grupo(roteiro, 'app.mapa.sec_roteiro') : `<p class="fraco">${esc(t('app.mapa.pais_vazio'))}</p>`}
    </div>`;
}

// Nome e descrição de uma conquista do banco: os textos do bot (conquistas.itens.<chave>), na língua da pessoa.
const textoConquista = (c, campo) => { if (!c.chave) return null; const k = `conquistas.itens.${c.chave}.${campo}`, v = t(k); return v && v !== k ? v : null; };
const nomeConquista = (c) => textoConquista(c, 'nome') || c.nome;
const descConquista = (c) => textoConquista(c, 'desc') || c.progresso || '';
// Traços na grade de 10 × 10, agrupados pela cor do selo conquistado.
const SELOS_CONQUISTAS = {
  // Ritmo de leitura: pena, corredor, vento, talheres, pista e onda.
  inspirado: ['#ffd23f', 'M1 9h2V7h2V5h2V3h2V1H6v2H4v2H2v2H1z'],
  sprint: ['#ffd23f', 'M7 1h2v2H7zM1 4h3V3h3v2h2v1H6v1H4v2H1V8h2V6h2V5H1zM6 7h2v2H7V8H6z'],
  dia50: ['#ffd23f', 'M1 2h6v1H1zM0 4h9v1H0zM2 6h6v1H2zM1 8h4v1H1z'],
  dia100: ['#ffd23f', 'M1 1h1v2h1V1h1v2h1v2H4v4H2V5H1zM7 1h2v8H7V6H6V3h1z'],
  semana300: ['#ffd23f', 'M3 1h4v1h2v1h1v4H9v1H7v1H3V8H1V7H0V3h1V2h2zM3 3v1H2v2h1v1h4V6h1V4H7V3z'],
  mes1000: ['#ffd23f', 'M0 6h2V5h1V4h1V3h1V2h4v1H7v3h1v1h2v2H0z'],
  // Constância: página, calendário, muda, bigorna, marco, caracol e fim de semana.
  primeira: ['#7be0a4', ICONES.pagina],
  seq7: ['#7be0a4', ICONES.calendario],
  habito21: ['#7be0a4', 'M1 2h3v1h1v1h1V3h1V2h2v2H8v1H6v3h2v1H2V8h2V6H3V5H2V4H1z'],
  seq30: ['#7be0a4', 'M0 2h10v2H9v1H7v1H6v1h2v2H2V7h2V6H3V5H2V4H0z'],
  seq100: ['#7be0a4', 'M1 8h8v1H1zM2 3h1V2h1v5H2V6h1V4H2zM5 2h4v5H5zM6 3v3h2V3z'],
  devagar25: ['#7be0a4', 'M1 4h1V3h4v1h1v3h1V5h1v2h1v2H0V7h1zM3 4v3h3V5H5v1H4V4z'],
  fds4: ['#7be0a4', 'M1 2h8v7H1zM2 4v4h6V4zM3 0h1v3H3zM6 0h1v3H6zM5 5h2v2H5z'],
  // Páginas e livros: pilhas, estantes e encadernações.
  pag1000: ['#9ad0ff', 'M2 1h6v5H2zM3 2v1h4V2zM1 7h8v1H1zM0 9h10v1H0z'],
  pag5000: ['#9ad0ff', 'M4 1h2v2h1v2h1v2h1v2H1V7h1V5h1V3h1zM3 6v1h4V6z'],
  pag10000: ['#9ad0ff', 'M1 2h6v1h2v2h1v3H0V3h1zM2 3v2h1V3zM4 3v2h2V3zM1 8h2v1H1zM7 8h2v1H7z'],
  livro1: ['#9ad0ff', 'M2 1h6v6H3v1h5v1H2zM4 2v3h1V2z'],
  livro5: ['#9ad0ff', 'M0 8h10v1H0zM1 3h1v4H1zM3 2h2v5H3zM6 4h1v3H6zM8 2h1v5H8z'],
  livro10: ['#9ad0ff', 'M0 1h10v8H0zM1 2v2h1V2zM3 2v2h2V2zM6 2v2h3V2zM1 5v3h3V5zM5 5v3h1V5zM7 5v3h2V5z'],
  livro20: ['#9ad0ff', 'M0 1h10v8H0zM1 2v2h8V2zM1 5v3h1V5zM3 5v3h1V5zM5 5v3h2V5zM8 5v3h1V5z'],
  calhamaco: ['#9ad0ff', 'M1 1h8v5H3v2h6v1H2V8H1zM3 2v2h4V2zM4 7h5v1H4z'],
  secao: ['#9ad0ff', 'M0 1h10v2H0zM0 7h10v2H0zM1 4h2v2H1zM4 4h2v2H4zM7 4h2v2H7z'],
  // Horários, retomadas e marcos de leitura.
  madrugador: ['#ffb59d', 'M4 1h2v1H4zM1 2h1v1H1zM8 2h1v1H8zM3 4h4v1h1v2H2V5h1zM0 8h10v1H0z'],
  coruja: ['#ffb59d', 'M1 1h2v1h4V1h2v6H8v1H2V7H1zM2 3v2h2V3zM6 3v2h2V3zM4 6v1h2V6z'],
  almoco: ['#ffb59d', 'M3 2h4v1h1v4H7v1H3V7H2V3h1zM4 4v2h2V4zM0 2h1v6H0zM9 2h1v6H9z'],
  fenix: ['#ffb59d', 'M0 2h1v1h1v1h2V2h1V1h2v2H6v2h2V4h1V3h1v4H8v1H6v1H4V8H2V7H0z'],
  voltaporcima: ['#ffb59d', 'M5 1h2v1h1v1h1v1H7v2H6v1H5v1H2V7H1V5h2v1h2V4H3V3h1V2h1z'],
  relampago: ['#ffb59d', 'M5 0h3v1H7v2H6v1h3v1H8v1H7v1H6v1H5v1H4v1H3V8h1V6H1V5h1V4h1V3h1V2h1z'],
  elefante: ['#ffb59d', 'M1 2h5v1h2v1h1v4h1v1H8V6H7v2H5V7H3v2H1V7H0V4h1zM6 4v1h1V4z'],
  cronometro: ['#ffb59d', ICONES.relogio],
  cronometro10: ['#ffb59d', 'M3 0h4v1H6v1h2v1h1v5H8v1H2V8H1V3h1V2h2V1H3zM3 4v3h4V4H6v2H5V4z'],
  // Escrita, citações e desafios.
  escriba: ['#ff9bb0', ICONES.lapis],
  colecionador: ['#ff9bb0', ICONES.estojo],
  cacador: ['#ff9bb0', ICONES.alvo],
  critico: ['#ff9bb0', 'M1 1h8v6H5v1H4v1H3V7H1zM3 3v1h4V3zM3 5v1h3V5z'],
  desafio: ['#ff9bb0', 'M0 8h10v1H0zM1 5h2V4h1V3h1V2h1v2h1v1h2v2H1z'],
  desafio3: ['#ff9bb0', ICONES.conquistas],
  // Viagens: cúpula, bússola, passaporte, globo, rosa dos ventos, ampulheta e vaso.
  russa: ['#c9c2ff', 'M4 0h2v2h1v1h1v1h1v2H8v1H6v2h3v1H1V9h3V7H2V6H1V4h1V3h1V2h1z'],
  explorador: ['#c9c2ff', 'M3 0h4v1h2v2h1v4H9v2H7v1H3V9H1V7H0V3h1V1h2zM3 6v2h2V7h1V6h1V3H5v1H4v2z'],
  paises5: ['#c9c2ff', 'M1 0h8v10H1zM2 2v6h1V2zM5 3v1H4v2h1v1h2V6h1V4H7V3z'],
  paises10: ['#c9c2ff', ICONES.globo],
  continentes: ['#c9c2ff', 'M4 0h2v3h1v1h3v2H7v1H6v3H4V7H3V6H0V4h3V3h1z'],
  seculos5: ['#c9c2ff', 'M1 0h8v1H8v2H7v1H6v2h1v1h1v2h1v1H1V9h1V7h1V6h1V4H3V3H2V1H1zM3 1v1h4V1zM3 8v1h4V8z'],
  antigo: ['#c9c2ff', 'M3 1h4v1H6v2h2v1h1v3H8v1H2V8H1V5h1V4h2V2H3zM3 5v1h4V5z'],
};

function medalhaConquista(c) {
  const [cor, caminho] = Object.hasOwn(SELOS_CONQUISTAS, c.chave)
    ? SELOS_CONQUISTAS[c.chave]
    : ['#ffd23f', ICONES.marcador];
  const icone = !c.chave && c.marca
    ? esc(c.marca)
    : `<svg viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${esc(caminho)}"/></svg>`;
  const desc = descConquista(c);
  return `<div class="medalha${c.ganha ? ' ganha' : ''}">
    <div class="ic" style="--cor-selo:${esc(cor)}" aria-hidden="true">${icone}</div>
    <div class="nome">${esc(nomeConquista(c))}</div>
    ${desc ? `<p class="descricao">${esc(desc)}</p>` : ''}
    <small>${esc(c.ganha ? t('app.conquistas.ganha', { data: c.data }) : t('app.conquistas.bloqueada'))}</small>
  </div>`;
}
// ---------- MAIS ----------
export function mais(E, sub, estado = {}) {
  if (sub === 'mural') return mural(E, estado.filtroMural || 'todas');
  if (sub === 'perfil') return perfilTela(E, estado.conta || null, estado.banco || 'teste');
  if (sub === 'notas') return topo(E, t('app.notas.titulo'), t('app.notas.sub', { n: num(E.notas.length) }, E.notas.length), 'mais') + `<div class="miolo fliper">${corpoNotas(E, { livro: (id) => D.livro(E, id), cor: corDe, nota: notaHtml, comp: (n) => interruptorCompartilhar(E, n, 'nota'), vazio: (x) => vazio('notas', '#8f82ff', x) })}</div>`;
  if (sub === 'conquistas') return topo(E, t('app.conquistas.titulo'), t('app.conquistas.sub'), 'mais') + `<div class="miolo fliper">${corpoConquistas(E, { medalha: medalhaConquista, vazio: (x) => vazio('conquistas', '#ffd23f', x) })}</div>`;
  if (sub === 'ajustes') return ajustes(E);
  if (sub === 'aparelhos') {
    const estadoWing = estado.pareamentoWing;
    const origem = forma !== 'web' && estado.aparelhosOrigem === 'mais' ? 'mais' : 'ajustes';   // quem veio do Mais volta ao Mais (#2361)
    return topo(E, t('app.pareamento.titulo'), t(`app.${origem}.titulo`), origem, origem === 'ajustes') +
      `<div class="miolo aj wing-pareamento">${telaPareamentoWing(estadoWing, icone)}</div>`;
  }
  if (sub === 'bloqueios') return topo(E, t('app.bloqueados.titulo'), subBloqueios(estado.bloqueios), 'recebidos') + `<div class="miolo">${telaBloqueios(estado.bloqueios)}</div>`;   // #2223
  if (sub === 'retrospectiva') return retrospectiva(E, estado.ano, forma !== 'web', estado.diarioReader);
  if (sub === 'estatisticas') return estatisticas(E, forma !== 'web');
  return topo(E, t('app.mais.titulo'), E.pessoa.nome) + menuMais(E, forma === 'web', icone, E.fonte === 'banco');
}
// Mural (#810): a citação tem texto fixo (palavra do autor). No cartão: favoritar (estrela) e "opções" (cor e apagar); a cor
// também vai em texto para leitor de tela; "p." só quando a posição é número, nada quando está vazia.
const corCit = (c) => normalizarCor(c.cor);   // #1441: { cor, hex, nome }: a fita usa .hex (com contraste garantido)
const nomeDaCor = (n) => t('app.mural.cor_nome.' + (n.nome || 'personalizada'));
export function posicaoCitacao(c) {
  if (c.pagina != null && c.pagina !== '' && Number.isFinite(+c.pagina)) return t('app.mural.pagina', { n: num(+c.pagina) });
  return c.posicao ? String(c.posicao) : '';
}
function mural(E, filtro) {
  const ls = E.citacoes.filter((c) => filtro !== 'favoritas' || c.favorita);
  return topo(E, t('app.mural.titulo'), t('app.mural.sub', { n: num(E.citacoes.length) }, E.citacoes.length), 'mais') + `<div class="miolo">
    <div class="chips"><button class="chip" aria-pressed="${filtro === 'todas'}" data-acao="fmural" data-arg="todas">${esc(t('app.mural.todas'))}</button><button class="chip" aria-pressed="${filtro === 'favoritas'}" data-acao="fmural" data-arg="favoritas">${esc(t('app.mural.favoritas'))}</button></div>
    ${!ls.length ? vazio('mural', '#ffd23f', t('app.mural.vazio')) : ''}<div class="mural-grade">${ls.map((c) => {
      const l = D.livro(E, c.livro_id) || { titulo: '' }, cor = corCit(c), pos = posicaoCitacao(c), nomeCor = nomeDaCor(cor);
      return `<figure class="papel"><span class="fita" style="background:${esc(cor.hex)}" aria-hidden="true"></span><blockquote>${esc(c.texto)}</blockquote><figcaption><span>${esc(l.titulo.toUpperCase())}${pos ? esc(' · ' + pos) : ''}<span class="so-leitor"> · ${esc(t('app.mural.cor_rotulo', { cor: nomeCor }))}</span></span><span class="papel-acoes"><button class="estrela" data-acao="fav" data-arg="${esc(c.id)}" aria-pressed="${!!c.favorita}" aria-label="${esc(t('app.mural.favorita'))}">${c.favorita ? '★' : '☆'}</button><button class="papel-mais" data-acao="cit_opcoes" data-arg="${esc(c.id)}" aria-label="${esc(t('app.mural.opcoes'))}" title="${esc(t('app.mural.opcoes'))}"><span aria-hidden="true">⋯</span> <span class="papel-mais-rotulo">${esc(t('app.mural.opcoes_rotulo'))}</span></button></span></figcaption></figure>`;
    }).join('')}</div>
    <button class="convite" data-acao="nova" data-arg="citacao">📷 <span class="fraco">${esc(t('app.mural.foto'))}</span></button></div>`;
}
// Opções de uma citação: o texto aparece como está (não se edita), a cor (com o nome) e apagar.
export function citacaoFolha(E, cit) {
  const c = E.citacoes.find((x) => x.id === cit.id); if (!c) return `<p class="fraco">${esc(t('app.mural.sumiu'))}</p>`;
  const l = D.livro(E, c.livro_id) || { titulo: '' }, cor = corCit(c), pos = posicaoCitacao(c);
  // #1441: o miolo rola; "Excluir citação" fica fixo no pé da folha (resolve o corte da #1376).
  return `<div class="cit-opc"><div class="cit-rolar"><h2>${esc(t('app.mural.opcoes_titulo'))}</h2>
    <figure class="papel cit-previa"><span class="fita" style="background:${esc(cor.hex)}" aria-hidden="true"></span><blockquote>${esc(c.texto)}</blockquote><figcaption><span>${esc(l.titulo.toUpperCase())}${pos ? esc(' · ' + pos) : ''}</span></figcaption></figure>
    <p class="fraco">${esc(t('app.mural.texto_fixo'))}</p>
    ${interruptorCompartilhar(E, c, 'citacao')}
    <p class="rot">${esc(t('app.mural.cor_titulo'))}</p>
    ${seletorCorHtml(cor.cor, 'cit_cor')}</div>
    <div class="cit-pe"><button class="btn destrutivo" data-acao="cit_apagar_abrir">${esc(t('app.mural.apagar'))}</button></div></div>`;
}
// Confirmação de apagar: não dá para desfazer; o botão só acende depois da espera (app.js conta os segundos).
export function citacaoApagarFolha(E, cit, segundos) {
  return `<h2>${esc(t('app.mural.apagar_titulo'))}</h2><p class="fraco" role="alert">${esc(t('app.mural.apagar_texto'))}</p>
    <div class="linha" style="gap:10px"><button class="btn discreto sm" data-acao="fechar" data-foco style="flex:1">${esc(t('app.geral.cancelar'))}</button><button class="btn sm perigo" data-acao="cit_apagar_ok" style="flex:1" disabled>${esc(t('app.mural.apagar_espera', { n: num(segundos) }))}</button></div>`;
}
const naoAvisarInstalarE = (E) => E.fonte === 'banco' ? ((E.pessoa && E.pessoa.avisos_dispensados) || []).includes('instalar_roteiro') : (() => { try { return localStorage.getItem('flipkin.nao_avisar_instalar') === '1'; } catch (e) { return false; } })();
// Painel de uso do dono (#574): só aparece quando o servidor devolveu os números (só para o e-mail do dono).
const reais = (c) => (Number(c || 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function cartaoPainel() {
  const p = painelDono; if (!p) return '';
  const linha = (k, v, c) => `<p class="fraco">${esc(t('app.uso.' + k, v, c))}</p>`;
  return `<section class="cartao" data-painel="1"><p class="rot">${esc(t('app.uso.titulo'))}</p>
    ${linha('ativas', { n7: num(p.ativas_7d), n30: num(p.ativas_30d), n: num(p.pessoas) }, p.pessoas)}
    ${linha('novas', { n7: num(p.novas_7d), n30: num(p.novas_30d) })}
    ${linha('retencao', { n: num(p.com_30_dias_ativas), total: num(p.com_30_dias) })}
    ${linha('ia', { reais: reais(p.ia && p.ia.custo_mes_centavos), audios: num(p.ia && p.ia.audios_7d), fotos: num(p.ia && p.ia.fotos_7d) })}
    <p class="fraco">${esc(t('app.uso.so_numeros'))}</p><a class="btn sm" href="admin.html">${esc(t('app.uso.abrir_admin'))}</a></section>`;
}
const chevron = '<span class="aj-seta" aria-hidden="true">›</span>';
// Uma linha de lista: ícone num quadradinho, título, explicação curta e a seta. `perigo` pinta de coral (sair, desconectar).
const linhaAcao = (k, titulo, desc, acao, arg = '', perigo = false) => `<button class="aj-linha${perigo ? ' perigo' : ''}" data-acao="${acao}"${arg ? ` data-arg="${esc(arg)}"` : ''}>${ico(k, perigo ? '#ff8a73' : '#c9c2ff')}<span class="aj-txt"><b>${esc(titulo)}</b>${desc ? `<small>${esc(desc)}</small>` : ''}</span>${chevron}</button>`;
const linhaInfo = (k, titulo, valor, id = '') => `<div class="aj-linha info">${ico(k, '#c9c2ff')}<span class="aj-txt"><b>${esc(titulo)}</b></span><span class="aj-valor"${id ? ` id="${esc(id)}"` : ''}>${esc(valor)}</span></div>`;
const METAS = [0, 15, 30, 45, 60, 90];
const LINGUAS_BANDEIRA = [['pt', '🇧🇷', 'Português'], ['en', '🇺🇸', 'English'], ['es', '🇪🇸', 'Español']];
export const escolhaLingua = (atual, acao) => `<div class="aj-lingua" role="group" aria-label="${esc(t('app.ajustes.lingua'))}">${LINGUAS_BANDEIRA.map(([k, f, n]) => `<button aria-pressed="${atual === k}" data-acao="${acao}" data-arg="${k}"><span class="bd" aria-hidden="true">${f}</span><span>${n}</span></button>`).join('')}</div>`;
export const escolhaMeta = (atual, acao) => `<div class="aj-metas" role="group" aria-label="${esc(t('app.perfil.tempo_dia'))}">${METAS.map((m) => `<button aria-pressed="${esc(Number(atual || 0) === m)}" data-acao="${acao}" data-arg="${esc(m)}">${esc(m ? t('app.ajustes.min', { min: m }) : t('app.perfil.sem_tempo'))}</button>`).join('')}</div>`;
// Animações (#776): interruptor por aparelho; o estado vem do armazenamento + pedido do sistema.
function cartaoTela() {
  const ligadas = animacoesLigadas(globalThis.localStorage, !!(globalThis.matchMedia && globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches));
  const sons = sonsLigados(globalThis.localStorage);
  return `<section class="cartao aj-lista"><p class="rot">${esc(t('app.ajustes.g_tela'))}</p>
      <button class="aj-linha" role="switch" aria-checked="${esc(ligadas)}" data-acao="animacoes_alternar">${ico('chama', '#c9c2ff')}<span class="aj-txt"><b>${esc(t('app.ajustes.animacoes'))}</b><small>${esc(t('app.ajustes.animacoes_texto'))}</small><small>${esc(t(ligadas ? 'app.ajustes.animacoes_on' : 'app.ajustes.animacoes_off'))}</small></span><span class="sw" aria-hidden="true"><i></i></span></button>
      <button class="aj-linha" role="switch" aria-checked="${esc(sons)}" data-acao="sons_alternar">${ico('chama', '#c9c2ff')}<span class="aj-txt"><b>${esc(t('app.ajustes.sons'))}</b><small>${esc(t('app.ajustes.sons_texto'))}</small><small>${esc(t(sons ? 'app.ajustes.sons_on' : 'app.ajustes.sons_off'))}</small></span><span class="sw" aria-hidden="true"><i></i></span></button></section>`;
}
function ajustes(E) {
  if (ajCarregando) return `<div class="miolo">${esperaTela({ lingua: E.pessoa.lingua, texto: t('app.ajustes.carregando'), busy: true })}</div>`;
  const c = E.console, banco = E.fonte === 'banco', n = E.nivel, nome = E.pessoa.apelido || E.pessoa.nome || '—';
  const petSt = !c.pilhas ? ['none', 'app.ajustes.st_pet_none', 'app.ajustes.pet_sem_pilhas'] : c.ligado ? ['on', 'app.ajustes.st_pet_on', 'app.ajustes.pet_ligado'] : ['off', 'app.ajustes.st_pet_off', 'app.ajustes.pet_desligado'];
  const pct = n ? (n.ate == null ? 100 : Math.max(0, Math.min(100, Math.round(((n.pontos - n.de) / Math.max(1, n.ate - n.de)) * 100)))) : 0;
  const assistente = asPendente ? `<section class="cartao aj-cx" id="cartaoAssistente"><div class="aj-cab"><p class="rot">${esc(t('app.ajustes.assistente.t'))}</p></div><p class="fraco">${esc(t('app.ajustes.assistente.d'))}</p>
      <div class="aj-botoes"><button class="btn sm" data-acao="assistente_continuar">${esc(t('app.ajustes.assistente.continuar'))}</button><button class="btn discreto sm" data-acao="assistente_concluir_abrir">${esc(t('app.ajustes.assistente.concluir'))}</button></div></section>` : '';
  const maioridade = banco && typeof aceiteBruto()?.maior_declarado === 'boolean' ? `
      <label class="aj-linha" style="min-height:44px"><input type="checkbox" id="declaracaoMaioridade" aria-describedby="declaracaoMaioridadeAjuda"
        ${aceiteBruto().maior_declarado ? 'checked' : ''} ${aceiteMenor() ? 'disabled' : ''}>
        <span class="aj-txt"><b>${esc(t('app.maioridade.declarar'))}</b></span></label>
      <p class="fraco" id="declaracaoMaioridadeAjuda">${esc(t('app.maioridade.ajuda'))}</p>` : '';
  const heroi = `<section class="cartao aj-heroi">${seloNivel(n ? n.nivel : 1, 76)}<div class="aj-quem"><h2>${esc(nome)}</h2>
      <p class="fraco">${esc(banco ? (n ? t('app.nivel.valor', { n: n.nivel }) + ' · ' + t('app.nivel.faixa.' + faixaDoNivel(n.nivel)[1]) : '') : t('app.conta.exemplo'))}</p>
      ${n && banco ? `<div class="barra-nivel" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${esc(pct)}" aria-label="${esc(t('app.nivel.titulo'))}"><i style="width:${esc(pct)}%"></i></div><p class="fraco">${esc(n.ate == null ? t('app.nivel.maximo') : t('app.nivel.falta', { falta: n.ate - n.pontos, prox: n.nivel + 1 }))}</p>` : ''}
      <div class="aj-acoes"><button class="btn sm" data-acao="sub" data-arg="perfil">${ico('lapis', '#14122e')}${esc(t('app.perfil.abrir'))}</button><button class="btn sec sm" data-acao="sair">${ico('sair', 'currentColor')}${esc(t(banco ? 'app.conta.sair' : 'app.conta.entrar'))}</button></div></div></section>`;
  const interruptor = typeof document !== 'undefined' && document.title === '[TESTE] FlipKin'
    ? `<section class="cartao aj-lista"><p class="rot">${esc(t('console.titulo_console'))}</p>
      <button class="aj-linha" role="switch" aria-checked="${!!(c.usar && c.pilhas && c.ligado)}" data-acao="mostrar_console">
        ${ico('console', '#c9c2ff')}<span class="aj-txt"><b>${esc(t('console.mostrar_console'))}</b></span><span class="sw" aria-hidden="true"><i></i></span>
      </button></section>` : '';
  const pet = interruptor + (semPilhas(E) ? cartaoPetSemPilhas(especie(c.especie).nome[E.pessoa.lingua] || especie(c.especie).nome.pt, { esc, t }) : `<section class="cartao aj-cx"><div class="aj-cab"><span class="ico">${icone('console', '#c9c2ff')}</span><p class="rot">${esc(t('app.ajustes.pet'))}</p><span class="st ${esc(petSt[0])}">${esc(t(petSt[1]))}</span></div>
      <p class="fraco">${esc(t(petSt[2]))}</p>
      <div class="aj-botoes"><button class="btn sm" data-acao="ir" data-arg="console">${esc(t('app.ajustes.abrir_console'))}</button>${c.pilhas ? `<button class="btn destrutivo sm" data-acao="tirar">${esc(t('app.ajustes.tirar_pilhas'))}</button>` : ''}</div></section>`);
  const dados = `<section class="cartao aj-lista"><p class="rot">${esc(t('app.ajustes.dados'))}</p>${banco
      ? `<p class="fraco">${esc(t('app.ajustes.fonte_banco'))}</p>${painelDono ? `<p class="fraco">${esc(t('app.ajustes.fonte_banco_adm', { banco: t('app.ajustes.banco_' + (E.banco || 'teste')) }))}</p>` : ''}${linhaAcao('baixar', t('app.ajustes.exportar'), t('app.ajustes.exportar_texto'), 'exportar')}${E.chave_app ? linhaAcao('cadeado', t('app.chave_app.linha'), t('app.chave_app.linha_texto'), 'chave_anular_abrir', '', true) : ''}${linhaAcao('subir', t('app.importar.botao'), t('app.importar.texto_ajustes'), 'importar_abrir')}`   // um só botão para desconectar: o do topo (#1364); exportar e importar também no celular (#2005, #2389)
      : `<p class="fraco">${esc(t('app.ajustes.fonte_exemplo'))}</p>${linhaAcao('sair', t('app.ajustes.recomecar'), '', 'recomecar', '', true)}`}</section>`;
  const avisoInstalar = naoAvisarInstalarE(E);
  const sobre = `<section class="cartao aj-lista"><p class="rot">${esc(t('app.ajustes.g_sobre'))}</p>
      <a class="aj-linha" href="mailto:contato@flipkin.com.br">${ico('email', '#c9c2ff')}<span class="aj-txt"><b>${esc(t('app.ajustes.contato'))}</b><small>${esc(t('app.ajustes.contato_texto'))}</small></span>${chevron}</a>
      <a class="aj-linha" href="mailto:compliance@flipkin.com.br">${ico('cadeado', '#c9c2ff')}<span class="aj-txt"><b>${esc(t('app.ajustes.compliance'))}</b><small>${esc(t('app.ajustes.compliance_texto'))}</small></span>${chevron}</a>
      ${linhaAcao('cadeado', t('app.privacidade.titulo'), t('app.privacidade.botao'), 'privacidade')}${linhaAcao('info', t('app.licencas.titulo'), t('app.licencas.botao'), 'licencas')}
      <button class="aj-linha" role="switch" aria-checked="${esc(!avisoInstalar)}" data-acao="aviso_instalar_alternar">${ico('sino', '#c9c2ff')}<span class="aj-txt"><b>${esc(t('app.aviso.titulo'))}</b><small>${esc(t('app.aviso.instalar_texto'))}</small></span><span class="sw" aria-hidden="true"><i></i></span></button>
      ${painelDono ? `<button class="aj-linha" id="bDiagApp" data-acao="diag_copiar">${ico('info', '#c9c2ff')}<span class="aj-txt"><b>${esc(t('app.ajustes.diag'))}</b><small>${esc(t('app.ajustes.diag_texto'))}</small></span>${chevron}</button>
      <textarea id="diagTxtApp" class="aj-diag" readonly hidden rows="6" aria-label="${esc(t('app.ajustes.diag_caixa'))}"></textarea>` : ''}
      ${linhaInfo('mais', t('app.ajustes.versao'), 'v' + VERSAO_APP, 'versaoDoApp')}
      <details class="aj-instalar"><summary>${ico('baixar', '#c9c2ff')}<span class="aj-txt"><b>${esc(t('app.instalar.titulo'))}</b></span>${chevron}</summary><p class="fraco">${esc(t('app.instalar.texto'))}</p></details></section>`;
  return topo(E, t('app.ajustes.titulo'), nome, 'mais', true) + `<div class="miolo aj">
    ${heroi}
    ${maioridade ? `<section class="cartao aj-lista">${maioridade}</section>` : ''}
    ${assistente}
    <div class="aj-grade">
      ${banco ? cartaoAparelhoAjustes(aparelhosWing, icone) + pet : ''}
      <section class="cartao aj-cx"><div class="aj-cab"><span class="ico">${icone('globo', '#c9c2ff')}</span><p class="rot">${esc(t('app.ajustes.lingua'))}</p></div>${escolhaLingua(E.pessoa.lingua, 'lingua')}</section>
      ${metasCartao(E)}
      ${cartaoTelegram()}
      ${cartaoGoogle()}
      ${banco ? '' : pet}
    </div>
    ${cartaoTela()}
    ${banco ? cartaoRecursos() : ''}
    ${cartaoPainel()}
    ${dados}
    ${sobre}</div>`;
}

// ---------- REGISTRAR (sem pet e sem Telegram) ----------
export function registro(E, reg) {
  const opcoes = D.paraRegistrar(E); if (reg.livro && !opcoes.some((o) => o.livro_id === reg.livro)) { const l = D.livro(E, reg.livro); if (l) opcoes.unshift(l); }
  const l = D.livro(E, reg.livro); if (!l) return `<h2>${esc(t('app.registro.titulo'))}</h2><p class="fraco">${esc(t('app.registro.sem_livro'))}</p><button type="button" class="btn" data-acao="ir" data-arg="estante">${esc(t('app.registro.ir_biblioteca'))}</button>`;
  return `<h2>${esc(t('app.registro.titulo'))}</h2>
    <div class="chips reg-livros">${opcoes.map((x) => `<button class="chip" aria-pressed="${x.livro_id === reg.livro}" data-acao="reglivro" data-arg="${esc(x.livro_id)}" aria-label="${esc(x.titulo)}"><span class="reg-titulo">${esc(x.titulo.toUpperCase())}</span></button>`).join('')}<button class="chip" data-acao="ir" data-arg="estante">${esc(t('app.registro.outro'))}</button></div>
    <p class="fraco">${esc(t('app.registro.estava', { pagina: num(l.pagina_atual || 0), total: num(l.paginas) }))}</p>
    ${l.paginas > 0 ? `<div class="reg-campos"><label class="reg-c"><span>${esc(t('app.registro.pagina'))}</span><input data-campo="pagina" id="pagReg" type="number" inputmode="numeric" min="0" max="${esc(l.paginas)}" value="${esc(reg.pagina)}"></label><span class="reg-igual" aria-hidden="true">=</span><label class="reg-c reg-pct"><span>${esc(t('app.registro.porcentagem'))}</span><span class="reg-caixa"><input data-campo="pct" id="pctReg" type="number" inputmode="decimal" min="0" max="100" value="${esc(pctDePagina(reg.pagina, l.paginas) ?? '')}"><b aria-hidden="true">%</b></span></label></div>
    <p class="fraco centro" id="pctAviso" role="alert"></p>`
      : `<p class="fraco">${esc(t('app.registro.sem_total'))}</p><div class="reg-campos"><label class="reg-c"><span>${esc(t('app.registro.pagina'))}</span><input data-campo="pagina" id="pagReg" type="number" inputmode="numeric" min="0" value="${esc(reg.pagina)}"></label></div><p class="fraco centro" id="pctAviso" role="alert"></p>`}
    <div class="reg-passos"><button class="redondo" data-acao="pag" data-arg="-1" aria-label="${esc(t('app.registro.menos'))}">−</button><button class="redondo" data-acao="pag" data-arg="1" aria-label="${esc(t('app.registro.mais'))}">+</button></div>
    <div class="chips centro reg-atalhos"><button class="chip" data-acao="maispag" data-arg="10">+10</button>${l.paginas > 0 ? `<button class="chip" data-acao="fimlivro">${esc(t('app.registro.fim'))}</button>` : ''}</div>
    <p class="rot" id="regQuando">${esc(t('app.registro.quando'))}</p>
    <div class="seg reg-dia" role="group" aria-labelledby="regQuando">${['hoje', 'ontem', 'outro'].map((k) => `<button aria-pressed="${reg.dia === k}" data-acao="dia" data-arg="${k}">${esc(t('app.registro.dia_' + k))}</button>`).join('')}</div>
    ${reg.dia === 'outro' ? `<label class="campo"><span class="rot">${esc(t('app.registro.data'))}</span><input class="lcdin" data-campo="reg_data" id="regData" type="date" min="${DATA_MINIMA}" max="${esc(E.hoje)}" value="${esc(reg.data || '')}"></label>` : ''}
    <p class="fraco centro" id="regResumo" aria-live="polite"></p>
    <div class="linha reg-acoes"><button class="btn cheio" data-acao="salvar">${esc(t('app.geral.salvar'))}</button></div>`;
}
export function registroCorrecao(atual, pagina) {
  return `<h2>${esc(t('app.registro.corrigir_acao'))}</h2>
    <p>${esc(t('app.registro.corrigir_pergunta', { atual: num(atual), pagina: num(pagina) }))}</p>
    <button class="btn cheio" data-acao="reg_corrigir">${esc(t('app.registro.corrigir_acao'))}</button>
    <button class="btn discreto cheio" data-acao="fechar">${esc(t('app.geral.cancelar'))}</button>`;
}
export function resumoRegistro(E, reg, pagina, permiteCorrecao = false) {
  const l = D.livro(E, reg.livro); if (!l) return '';
  const n = pagina - (l.pagina_atual || 0), tem = temTotal(l.paginas);
  if (n > 0) return tem ? t('app.registro.resumo', { paginas: t('unidades.paginas', { n: num(n) }, n), pct: pctDePagina(pagina, l.paginas) }) + (pagina >= l.paginas ? ' · ' + t('app.registro.termina') : '') : t('unidades.paginas', { n: num(n) }, n);
  if (n < 0 && permiteCorrecao) return t('app.registro.corrigir_pergunta', { atual: num(l.pagina_atual), pagina: num(pagina) });
  return t(n === 0 ? 'app.registro.igual' : podeCorrigir(reg) ? 'app.registro.menor' : 'app.registro.menor_outro_dia');
}

// ---------- NOVA CITAÇÃO OU NOTA ----------
// A nota abre o editor (#811). A citação nasce só da foto (#812): três passos sem rolagem (foto, marcar, conferir).
export function novaNota(E, nova) {
  const livros = D.todosLivros(E).filter((l) => l.status !== 'a_ler');
  if (!livros.length && !nova.id) return `<h2>${esc(t(nova.tipo === 'citacao' ? 'app.nova.citacao' : 'app.nova.nota'))}</h2><p class="fraco">${esc(t('app.nova.sem_livro'))}</p><button type="button" class="btn" data-acao="ir" data-arg="estante">${esc(t('app.registro.ir_biblioteca'))}</button>`;
  if (nova.tipo !== 'citacao') return notaEditor(E, nova, livros);
  return citacaoFoto(E, nova, livros);
}

// ---------- CITAÇÃO POR FOTO (#812, etapa 2a) ----------
// O estado da foto (nova.foto) é montado em app.js com o motor (leitura_foto.mjs + citacao_foto.mjs, carregados só aqui).
// A foto (canvas) nunca passa por esta função: app.js põe o canvas no lugar de #cfFoto depois de desenhar.
// nova.foto.vista: { texto, n, caracteres, teto, longo, podeConcluir, pedacos: [{ t, duvida }], ajustes, duvidas }.
const passoCf = (n, chave) => cfCabecalho(n, t('app.cfoto.' + chave)).replace('</h2></div>', '</h2>' + cfTopoBotao(n) + '</div>');   // #1765: Cancelar (passo 2) e Voltar (passo 3)
export function cfMarcasSvg(cf, previa, sobre) {
  const sel = previa || cf.marcadas, ps = (cf.linhas || []).flatMap((l) => l.palavras);
  return ps.map((p) => {
    const c = p.caixa, on = sel.has(p.id), era = cf.marcadas.has(p.id), cls = on ? (previa && !era ? 'previa' : 'on') : previa && era ? 'tirando' : sobre === p.id ? 'sobre' : '';
    return `<rect class="${esc(cls)}" x="${c.x - 2}" y="${c.y - 2}" width="${esc(c.w + 4)}" height="${esc(c.h + 4)}" rx="3"></rect>${on ? `<line x1="${c.x - 2}" x2="${esc(c.x + c.w + 2)}" y1="${esc(c.y + c.h + 3)}" y2="${esc(c.y + c.h + 3)}"></line>` : ''}`;
  }).join('');
}
export function cfLista(cf) {
  const foco = cf.foco ?? (cf.linhas[0] && cf.linhas[0].palavras[0].id);
  return `<div class="cf-lista" role="group" aria-label="${esc(t('app.cfoto.lista'))}" aria-describedby="cfListaDica cfListaTeclas">${cf.linhas.map((l) => `<p class="cf-linha">${l.palavras.map((p) => `<button class="cf-pal${cf.marcadas.has(p.id) ? ' on' : ''}${cf.ancora === p.id ? ' ancora' : ''}" data-acao="cf_palavra" data-arg="${esc(p.id)}" aria-pressed="${esc(cf.marcadas.has(p.id))}" tabindex="${p.id === foco ? 0 : -1}">${esc(p.texto)}</button>`).join(' ')}</p>`).join('')}</div>`;
}
// A IA (#812, etapa 2b): opcional. O botão diz que conta no limite do dia; a tela própria avisa para onde a foto vai antes de enviar.
export const IA_FOTOS_POR_DIA = IA_POR_DIA;
const iaBotao = () => iaBotaoHtml(icone('faisca', 'currentColor'));
export function iaTela(cf) {
  const ia = cf.ia;
  const cab = passoCf(0, 't_ia');
  if (ia.estado === 'enviando') return `<div class="cf cf-passo-ia">${cab}<div class="cf-meio"><div class="voz-caixa transcrevendo" aria-busy="true"><p class="voz-estado" role="status" aria-live="polite"><span class="roda" aria-hidden="true"></span><span class="pontos" aria-hidden="true"><i></i><i></i><i></i></span><span>${esc(t('app.cfoto.ia_enviando'))}</span></p></div></div>
    <div class="cf-botoes cf-rodape"><button class="btn discreto sm" data-acao="cf_ia_cancelar">${esc(t('app.geral.cancelar'))}</button></div></div>`;
  if (ia.estado === 'conta' || ia.estado === 'ligada') return iaContaHtml(ia);
  if (ia.estado === 'erro') {
    const c = ['desligada', 'menor', 'declaracao', 'consentimento', 'limite', 'teto', 'vazio', 'longa', 'leitura', 'rede', 'sessao'].includes(ia.codigo) ? ia.codigo : 'leitura';
    const de_novo = ['consentimento', 'leitura', 'rede'].includes(c), outra = ['vazio', 'longa', 'leitura', 'limite', 'teto', 'desligada', 'menor'].includes(c);
    return `<div class="cf cf-passo-ia">${cab}<div class="cf-meio">${iaAlertaHtml('', t('app.cfoto.ia_erro.' + c, { max: num(ia.max || (c === 'longa' ? 1000 : IA_FOTOS_POR_DIA)) }))}</div>
      <div class="cf-botoes cf-rodape"><button class="btn discreto sm" data-acao="cf_ia_cancelar">${esc(t('app.cfoto.ia_voltar'))}</button>${outra ? `<button class="btn sec sm" data-acao="cf_outra">${esc(t('app.cfoto.outra_foto'))}</button>` : ''}${de_novo ? `<button class="btn sm" data-acao="cf_ia_aviso">${esc(t('app.voz.tentar'))}</button>` : ''}</div></div>`;
  }
  return avisoIaHtml(ia, IA_FOTOS_POR_DIA);
}
export function citacaoFoto(E, nova, livros) {
  const cf = nova.foto || { passo: 'foto' }, v = cf.vista || { texto: '', n: 0, pedacos: [], ajustes: [], duvidas: [] };
  const seletor = `<label class="campo"><span class="rot">${esc(t('app.nova.livro'))}</span><select class="lcdin" data-campo="nova_livro">${livros.map((l) => `<option value="${esc(l.livro_id)}" ${l.livro_id === nova.livro ? 'selected' : ''}>${esc(l.titulo)}</option>`).join('')}</select></label>`;
  const comIA = cf.temFoto && ['ruim', 'vazia', 'leitor'].includes(cf.erro);   // a foto ainda está na memória: a IA pode tentar
  const msg = cf.erro ? t('app.cfoto.erro_' + (['ruim', 'vazia', 'leitor', 'imagem', 'grande'].includes(cf.erro) ? cf.erro : 'leitor')) : '';
  const erro = cf.erro ? `<div class="voz-caixa erro cf-erro" role="alert"><p>${esc(msg)}</p>${cf.passo === 'foto' ? `<div class="voz-botoes"><label class="btn sm cf-arquivo"><input type="file" accept="image/*" data-campo="cf_arquivo" title="">${esc(t('app.cfoto.tentar_de_novo'))}</label>${comIA ? iaBotao() : ''}</div>` : ''}</div>` : '';
  if (cf.retomar) return retomarHtml();   // #1765: há rascunho guardado
  if (cf.ia) return iaTela(cf);
  if (cf.guia != null) return guiaHtml(cf.guia, t('app.ajuda.item.' + ['u_foto', 'u_marcar', 'u_conferir'][cf.guia] + '.d', varsAjuda()));   // o guia da primeira visita (#1443); o [?] o reabre
  if (cf.passo === 'foto') {
    const lendo = cf.lendo ? `<div class="cf-lendo" aria-live="polite">${esperaFk(t('app.cfoto.etapa.' + (['interpretando', 'concluido'].includes(cf.etapa) ? cf.etapa : 'preparando')))}</div>` : '';
    return `<div class="cf cf-passo-foto">${passoCf(1, 'titulo')}<div class="cf-meio">${seletor}
      <div class="cf-dicas"><p class="fraco">${esc(t('app.cfoto.foto_texto'))}</p> <p class="fraco">${esc(t('app.cfoto.grifo_dica'))}</p></div>
      ${erro}${lendo}</div>
      <div class="cf-botoes cf-rodape">
        <label class="btn cf-arquivo${cf.lendo ? ' desl' : ''}"><input type="file" accept="image/*" capture="environment" data-campo="cf_arquivo" title=""${cf.lendo ? ' disabled' : ''}>${esc(t('app.cfoto.tirar'))}</label>
        <label class="btn sec cf-arquivo${cf.lendo ? ' desl' : ''}"><input type="file" accept="image/*" data-campo="cf_arquivo" title=""${cf.lendo ? ' disabled' : ''}>${esc(t('app.cfoto.galeria'))}</label>
      </div></div>`;
  }
  if (cf.passo === 'marcar') {
    const vista = cf.lista ? cfLista(cf) : `<div class="cf-palco" id="cfPalco"><div class="cf-foto" id="cfFoto" role="img" aria-label="${esc(t('app.cfoto.foto_alt'))}"><div class="cf-quadro" id="cfQuadro"><svg id="cfMarcas" viewBox="0 0 ${esc(cf.largura)} ${esc(cf.altura)}" preserveAspectRatio="none" aria-hidden="true">${cfMarcasSvg(cf)}</svg></div></div></div>`;
    return comSair(cfMarcarHtml(cf, v, { cab: passoCf(2, 'titulo'), erro, vista, ia: comIA ? iaBotao() : '' }), cf);
  }
  const ajustes = (cf.textoIA != null ? [] : v.ajustes).map((a) => `<li>${esc(a.tipo === 'hifen' ? t('app.cfoto.ajuste_hifen', { palavras: a.palavras.join(', ') }) : a.tipo === 'versiculo' ? t('app.cfoto.ajuste_versiculo', { n: num(a.n) }, a.n) : t('app.cfoto.ajuste_corte'))}</li>`).join('');
  return `<div class="cf cf-passo-conferir">${passoCf(3, 'titulo')}<div class="cf-meio">${erro}
    <div class="campo"><span class="rot" id="cfCaixaRot">${esc(t('app.cfoto.caixa'))}</span>
      ${cf.textoIA == null && cf.linhas && cf.marcadas.size && v.janela ? previaHtml(cf, v) : ''}<blockquote class="cf-caixa"${cf.textoIA == null && cf.linhas && cf.marcadas.size && v.janela ? ' hidden' : ''} aria-labelledby="cfCaixaRot" aria-describedby="cfConta">${v.pedacos.map((p) => (p.duvida ? `<mark class="cf-duvida" title="${esc(t('app.cfoto.duvida_uma'))}">${esc(p.t)}</mark>` : esc(p.t))).join('')}</blockquote>
      <small class="fraco contador${v.longo ? ' erro' : ''}" id="cfConta" role="status">${esc(v.longo ? t('app.cfoto.longa', { n: num(v.caracteres), max: num(v.teto) }) : t('app.nova.contador', { n: num(v.caracteres), max: num(v.teto) }))}</small></div>
    ${cf.textoIA != null ? `<p class="fraco cf-nota cf-ia-nota">${esc(t('app.cfoto.ia_lido'))}</p>` : v.duvidas.length ? `<p class="fraco cf-nota">${esc(t('app.cfoto.duvida'))}</p>` : ''}
    ${cf.textoIA != null && cf.linhas && cf.marcadas.size ? `<button class="btn discreto sm cf-ia-btn" data-acao="cf_ia_voltar">${esc(t('app.cfoto.ia_voltar_leitura'))}</button>` : ''}
    ${ajustes ? `<details class="fraco cf-ajustes"><summary>${esc(t('app.cfoto.ajustes_n', { n: num(v.ajustes.length) }, v.ajustes.length))}</summary><ul>${ajustes}</ul></details>` : ''}
    ${v.podeConcluir ? `<section class="cf-mural" aria-labelledby="cfMuralRot"><p class="rot" id="cfMuralRot">${esc(t('app.mural.mural_bloco'))}</p>
      <figure class="papel cit-previa cf-previa"><span class="fita" style="background:${esc(normalizarCor(nova.cor).hex)}" aria-hidden="true"></span><blockquote>${esc(v.texto || '')}</blockquote></figure>
      <p class="rot cf-mural-t">${esc(t('app.mural.cor_titulo'))}</p>${seletorCorHtml(nova.cor, 'cf_cor')}</section>` : ''}
    <label class="campo"><span class="rot">${esc(t('app.nova.posicao'))}</span><input class="lcdin" data-campo="nova_pagina" type="text" maxlength="40" autocomplete="off" value="${esc(nova.pagina || '')}"></label></div>
    <div class="cf-botoes cf-rodape cf-rodape-conferir"><button class="btn discreto sm" data-acao="cf_refazer">${esc(t('app.cfoto.refazer'))}</button>
      <button class="btn sm" data-acao="cf_concluir"${v.podeConcluir ? '' : ' disabled'}>${esc(t('app.cfoto.salvar'))}</button></div></div>`;
}
// ---------- NOTA: voz e editor (#811) ----------
// Uma folha só: o livro, a voz (falar ou "Prefiro escrever"), o editor com as abas Escrever e Ver e o Guardar. A mesma folha
// abre a nota já guardada para editar (nova.id). O áudio só existe na memória desta folha, até a transcrição dar certo.
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// O botão de gravar (ou Parar) mora na barra do editor, ao lado de B, I e U; vozNota traz só o que aparece abaixo do campo.
// #927: com a voz impedida pelo estado que o app já tem, o botão fica aria-disabled e o motivo aparece sob a barra.
export function motivoVoz(nova) {
  if (!nova || nova.id) return null;
  const v = nova.voz;
  if (v && ['preparando', 'gravando', 'pausado', 'escrevendo'].includes(v.estado)) return null;
  if (nova.vozSemConta) return { codigo: 'sem_conta' };
  if (aceiteLido() && aceiteMenor()) return { codigo: 'menor' };
  if (nova.vozSemSuporte) return { codigo: 'sem_suporte' };
  if (nova.micNegado) return { codigo: 'microfone' };
  if (aceiteLido()) {
    const faltam = ['voz', 'ia'].filter((k) => aceiteEstado(k).ativo !== true || aceiteEstado(k).precisa_renovar);
    if (faltam.length) return { codigo: 'aceite', faltam };
  }
  return null;
}
function textoMotivoVoz(m) {
  if (m.codigo === 'sem_conta') return t('app.voz.sem_conta');
  if (m.codigo === 'menor') return t('app.voz.erro.menor');
  if (m.codigo === 'sem_suporte') return t('app.voz.erro.sem_suporte');
  if (m.codigo === 'microfone') return t('app.voz.motivo.microfone');
  const chave = m.faltam.length === 2 ? 'ambos' : m.faltam[0];
  return t('app.voz.motivo.aceite', { o_que: t('app.voz.motivo.aceite_' + chave) });
}
export function vozMotivoHtml(nova) {
  const m = motivoVoz(nova);
  if (!m) return `<p class="ed-aviso voz-motivo" id="voz_motivo" role="status" aria-live="polite" hidden></p>`;
  return `<p class="ed-aviso voz-motivo" id="voz_motivo" role="status" aria-live="polite" tabindex="-1"><span class="ed-i" aria-hidden="true">${icone('info', '#c9cfa0')}</span><span>${esc(textoMotivoVoz(m))}</span></p>`;
}
export function vozBotao(nova) {
  const v = nova.voz, parar = v && (v.estado === 'gravando' || v.estado === 'pausado');
  if (v && v.estado === 'escrevendo') return `<button type="button" class="btn ed-voz" disabled aria-busy="true"><span class="roda" aria-hidden="true"></span><span>${esc(t('app.voz.escrevendo'))}</span></button>`;
  if (parar) return `<button type="button" class="btn ed-voz parar" data-acao="voz_pronto"><span class="mic parar-ico" aria-hidden="true"></span><span>${esc(t('app.voz.parar'))}</span></button>`;
  const m = motivoVoz(nova);
  return `<button type="button" class="btn ed-voz" data-acao="voz"${m ? ' aria-disabled="true" aria-describedby="voz_motivo"' : ''}><span class="mic" aria-hidden="true">${icone('microfone', 'currentColor')}</span><span>${esc(t('app.voz.falar'))}</span></button>`;
}
export function vozNota(nova) {
  const v = nova.voz, aviso = `<p class="fraco voz-aviso">${esc(t('app.voz.aviso'))}</p>`;
  const escrever = `<button class="btn sec sm" data-acao="voz_escrever">${esc(t('app.voz.escrever'))}</button>`;
  if (!v) return '';
  if (v.estado === 'aceite') return vozAceiteHtml(v);
  if (v.estado === 'preparando') return `<div class="voz-caixa" aria-busy="true"><p class="voz-estado" role="status"><span class="voz-ponto" aria-hidden="true"></span>${esc(t('app.voz.preparando'))}</p>
    <div class="voz-botoes"><button class="btn discreto sm" data-acao="voz_cancelar">${esc(t('app.geral.cancelar'))}</button></div></div>`;
  if (v.estado === 'gravando' || v.estado === 'pausado') {
    const pausado = v.estado === 'pausado';
    return `<div class="voz-caixa ${pausado ? 'pausado' : 'gravando'}"><p class="voz-estado"><span role="status"><span class="voz-ponto" aria-hidden="true"></span>${esc(t(pausado ? 'app.voz.pausado' : 'app.voz.gravando'))}</span> <b id="vozTempo">${mmss(v.segundos || 0)}</b> <span class="fraco">/ ${mmss(v.max || 60)}</span></p><div class="voz-ondas" aria-hidden="true">${'<i></i>'.repeat(5)}</div>${aviso}
      <div class="voz-botoes"><button class="btn discreto sm" data-acao="voz_cancelar">${esc(t('app.geral.cancelar'))}</button><button class="btn sec sm" data-acao="voz_pausar">${esc(t(pausado ? 'app.voz.continuar' : 'app.voz.pausar'))}</button></div></div>`;
  }
  if (v.estado === 'escrevendo') return `<div class="voz-caixa transcrevendo" aria-busy="true"><p class="voz-estado" role="status" aria-live="polite"><span class="roda" aria-hidden="true"></span><span class="pontos" aria-hidden="true"><i></i><i></i><i></i></span><span>${esc(t('app.voz.escrevendo'))}</span></p>${v.demora ? `<p class="voz-aviso">${esc(t('app.voz.demorando'))}</p>
    <div class="voz-botoes"><button class="btn discreto sm" data-acao="voz_parar_espera">${esc(t('app.geral.cancelar'))}</button></div>` : ''}</div>`;
  const codigo = ['microfone', 'sem_suporte', 'transcricao', 'longa', 'vazio', 'limite', 'teto', 'desligada', 'menor', 'sessao'].includes(v.codigo) ? v.codigo : 'transcricao';
  const tentar = v.blob && (codigo === 'transcricao' || codigo === 'sessao') ? 'voz_reenviar' : ['microfone', 'vazio', 'transcricao'].includes(codigo) ? 'voz' : '';
  return `<div class="voz-caixa erro"><p role="status">${esc(t('app.voz.erro.' + codigo, { max: num(v.max || (codigo === 'longa' ? TETO_NOTA : 30)) }))}</p>${/^[a-z0-9_]{1,24}$/.test(String(v.motivo || '')) && v.motivo !== 'ok' ? `<p class="fraco voz-codigo">${esc(t(LUGAR_OK.test(String(v.lugar || '')) ? 'app.voz.erro_codigo_lugar' : 'app.voz.erro_codigo', { motivo: v.motivo, lugar: v.lugar }))}</p>` : ''}
    <div class="voz-botoes">${tentar === 'voz_reenviar' ? `<button class="btn sm" data-acao="voz_reenviar">${esc(t('app.voz.tentar'))}</button>` : tentar ? `<button class="btn sm" data-acao="voz">${esc(t('app.voz.tentar'))}</button>` : ''}${escrever}</div></div>`;
}
export function notaEditor(E, nova, livros) {
  const vazio = !String(nova.texto || '').trim(), longa = String(nova.texto || '').trim().length > TETO_NOTA;   // o teto conta o markdown gravado
  const marca = (k, tag) => `<button type="button" class="btn sec ed-marca" data-acao="ed_fmt" data-arg="${k}" aria-pressed="false" aria-label="${esc(t('app.nova.' + k))}" title="${esc(t('app.nova.' + k))}"><${tag}>${tag.toUpperCase()}</${tag}></button>`;
  return `<h2>${esc(t(nova.id ? 'app.nova.editar' : 'app.nova.nota'))}</h2>
    <label class="campo"><span class="rot">${esc(t('app.nova.livro'))}</span><select class="lcdin" data-campo="nova_livro"${nova.id ? ' disabled' : ''}>${livros.map((l) => `<option value="${esc(l.livro_id)}" ${l.livro_id === nova.livro ? 'selected' : ''}>${esc(l.titulo)}</option>`).join('')}</select></label>
    <div class="campo"><span class="rot" id="nova_rot">${esc(t('app.nova.sua_nota'))}</span><div class="lcdin ed-caixa"><div class="ed-barra" role="toolbar" aria-label="${esc(t('app.nova.formatar'))}">${marca('negrito', 'b')}${marca('italico', 'i')}${marca('sublinhado', 'u')}${nova.id ? '' : vozBotao(nova)}</div>${nova.id ? '' : vozMotivoHtml(nova)}${nova.id || (nova.voz && nova.voz.estado === 'aceite') || (motivoVoz(nova) || {}).codigo !== 'aceite' ? '' : `<button type="button" class="btn sec sm voz-ver-aceite" data-acao="voz_ver_aceite">${esc(t('app.voz.motivo.ver_aceites'))}</button>`}<div class="ed-campo" id="ed_campo" data-campo="nova_texto" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="nova_rot" aria-describedby="nova_aviso" spellcheck="true" autocapitalize="sentences" enterkeyhint="enter" data-vazio="${esc(t('app.nova.escreva'))}">${htmlDoCampo(lerMd(nova.texto || ''))}</div></div></div>
    ${nova.id ? '' : vozNota(nova)}
    <label class="campo"><span class="rot">${esc(t('app.nova.pagina'))}</span><input class="lcdin" data-campo="nova_pagina" type="number" inputmode="numeric" value="${esc(nova.pagina || '')}"${nova.id ? ' disabled' : ''}></label>
    <p class="ed-aviso${longa ? ' erro' : ''}" id="nova_aviso" role="status"${vazio || longa ? '' : ' hidden'}>${vazio || longa ? `<span class="ed-i" aria-hidden="true">${icone('info', '#c9cfa0')}</span><span>${esc(vazio ? t('app.nova.guardar_vazio') : t('app.nova.nota_longa', { n: num(String(nova.texto).trim().length), max: num(TETO_NOTA) }))}</span>` : ''}</p>
    <button class="btn cheio ed-salvar" data-acao="salvar_nova"${vazio || longa ? ' disabled' : ''}>${esc(t('app.geral.salvar'))}</button>
    ${nova.id ? `<button class="btn destrutivo cheio ed-excluir" data-acao="nota_apagar_abrir">${esc(t('app.nova.excluir'))}</button>` : ''}`;
}
// Confirmação de excluir a nota: apaga de vez, sem desfazer; o botão só acende depois da espera (app.js conta os segundos). Cancelar volta ao editor.
export function notaApagarFolha(E, nova, segundos) {
  return `<h2>${esc(t('app.nova.excluir_titulo'))}</h2><p class="fraco" role="alert">${esc(t('app.nova.excluir_texto'))}</p>
    <div class="linha" style="gap:10px"><button class="btn discreto sm" data-acao="nota_apagar_voltar" style="flex:1">${esc(t('app.geral.cancelar'))}</button><button class="btn sm perigo" data-acao="nota_apagar_ok" style="flex:1" disabled>${esc(t('app.nova.excluir_espera', { n: num(segundos) }))}</button></div>`;
}
export function confirmarTirar() {
  return `<h2>${esc(t('app.pilhas.tirar_titulo'))}</h2><p class="fraco">${esc(t('app.pilhas.tirar_texto'))}</p>
    <div class="linha" style="gap:10px"><button class="btn discreto sm" data-acao="fechar" data-foco style="flex:1">${esc(t('app.geral.cancelar'))}</button><button class="btn sm perigo" data-acao="tirar_sim" style="flex:1">${esc(t('app.ajustes.tirar_pilhas'))}</button></div>`;
}

// ---------- ESTATÍSTICAS (só web) ----------
// Números de toda a leitura: páginas por mês (as leituras registradas; um livro lido sem registros conta no mês em que
// terminou), países e autores. Cartão principal, estado vazio e gráficos: o desenho está em estatisticas_tela.mjs (#1623).
export function estatisticas(E, celular = false) {
  const ls = D.todosLivros(E), lidos = ls.filter((l) => l.status === 'lido'), hoje = E.hoje, passados = D.lidosDoPassado(E).length;
  const leituras = D.sessoes(E);
  const meses = [...Array(12)].map((_, i) => { const d = new Date(hoje.slice(0, 7) + '-15T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() - (11 - i)); return d.toISOString().slice(0, 7); });
  const porMes = Object.fromEntries(meses.map((m) => [m, 0]));
  for (const l of leituras) if (l.dia && porMes[l.dia.slice(0, 7)] != null) porMes[l.dia.slice(0, 7)] += Math.max(0, l.sessao || 0);
  const conta = (f) => Object.entries(lidos.reduce((o, l) => { const k = f(l); if (k) o[k] = (o[k] || 0) + 1; return o; }, {})).sort((a, b) => b[1] - a[1]);
  const paises = conta(D.paisDoMapa), autores = conta((l) => l.autor).slice(0, 6);
  const nomePais = (c) => { try { return new Intl.DisplayNames([E.pessoa.lingua], { type: 'region' }).of(c); } catch (e) { return c; } };
  const paginas = leituras.reduce((s, l) => s + Math.max(0, l.sessao || 0), 0), dias = new Set(leituras.map((l) => l.dia)).size;
  const seq = D.sequenciaAtual(E);
  const corpo = celular ? resumoEstatisticas : corpoEstatisticas;
  return topo(E, t('app.estatisticas.titulo'), t('app.estatisticas.sub'), celular ? 'mais' : '') + `<div class="miolo estat">${corpo({ lidos: lidos.length, paginas, dias, paises, autores, porMes, meses, hoje, passados, seq }, { tile: (rot, v, k, cor) => tileIco(k, cor, rot, v), icone, bandeira, nomePais })}</div>`;
}
