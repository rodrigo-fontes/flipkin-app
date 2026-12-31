// FlipKin · o app. Guarda o estado, desenha a tela da aba atual e trata os cliques (data-acao) e campos (data-campo).
import { folhaDiarioReader } from './diario_reader.mjs?v=c60c16e';
import * as D from './dados.js?v=c60c16e';
import * as T from './telas.js?v=c60c16e';
import { buscarComAviso } from './adicionar-busca.mjs?v=c60c16e';
import { metasDe, rascunhoDasMetas, validarAba, metasCom, resumoDaMeta, PERIODOS } from './metas_tela.mjs?v=c60c16e';
import { sincronizarCampoCodigo } from './campo_codigo.mjs?v=c60c16e';
import { aparelhosAtivos, aparelhosVisiveis, pendente, avisoDoPareamento, codigoWingValido, normalizarCodigoWing, novoAparelhoConectado } from './pareamento-wing.mjs?v=c60c16e';
import { folhaVinculosWing } from './vinculos-wing.mjs?v=c60c16e';
import { criarFluxoVinculosWing } from './vinculos-wing-fluxo.mjs?v=c60c16e';
import { atualizarAndamento, folhaPaginasReader, salvarPaginasDaFicha } from './paginas-reader.mjs?v=c60c16e';
import { criarFluxoPaginasReader } from './paginas-reader-fluxo.mjs?v=c60c16e';
import { criarFichasReader } from './fichas-reader.mjs?v=c60c16e';
import { consultarDiarioReader, conferirAparelho, confirmarAparelho, listarAparelhos, revogarAparelho, salvarVinculosWing, buscarEdicaoWing, criarFichaWing, completarFichasWing } from './banco.js?v=c60c16e';
import { carregarTextos, catalogoAtual, data as dataNaLingua, t, linguaAtual, num } from './textos.js?v=c60c16e';
import { logoHtml } from '../marca/logo.mjs?v=c60c16e';
import * as CR from './conclusao_reader.mjs?v=c60c16e';
import { esperaTela } from './espera_tela.mjs?v=c60c16e';
import { cartuchosLiberados } from './recursos.mjs?v=c60c16e';
import { apelidoValido } from './apelido.mjs?v=c60c16e';
import { ACAO_STATUS, acaoDoStatus } from './status_livro.mjs?v=c60c16e';
import { linguaDoNavegador, faltaSobreVoce, conferirApelidoNoBanco, apelidoSemResposta, apelidoVermelho } from './sobre_voce.mjs?v=c60c16e';
import { codigoDeFalha, lugarDoErro, marcar as marcarPonto } from './falha_codigo.mjs?v=c60c16e';
import { abrirCaixa } from './caixa.mjs?v=c60c16e';
import { criarBiblioteca } from './biblioteca_livro.mjs?v=c60c16e';
import { inserir, lerDom, htmlDoCampo, paraMd, marcar, noNaPosicao, MARCAS, TETO_NOTA } from './editor.mjs?v=c60c16e';
import { nivelDoVolume, alturas } from './ondas.mjs?v=c60c16e';
import { alturaCoberta, rolagemParaVer } from './rolagem.mjs?v=c60c16e';
import * as RR from './roteiro_rascunho.mjs?v=c60c16e';
import { nomeAoCriarRoteiro } from './nome_roteiro_novo.mjs?v=c60c16e';
import { rotaDe, lerRota } from './rotas.mjs?v=c60c16e';
import { alternarMarca } from './mapa_filtro.mjs?v=c60c16e';
import { $, esc, circularTab, isolarFundo, abrirFolha, fecharFolha as fecharFolhaUi, folhaAberta, aviso, avisoComAcao, dica, tirarDica, som, definirSons } from './ui.js?v=c60c16e';
import { acionarChave, acordarConsole, usarAdmin as usarAdminConsole, usarGuardado, iniciarConsole, mostrarConsole, esconderConsole, tirarPilhas, alinharConsole, sincronizarCartucho, trocarCartucho, trocaNoConsole, relerEstadoDoConsole, quadro, LARGURA } from './console.js?v=c60c16e';
import { ESPECIES } from '../../pets/especies.mjs?v=c60c16e';
import { cartucho, cascoDe, rotulo, rotuloPolvo } from '../../cartucho/rotulo.mjs?v=c60c16e';
import { emTutorial, iniciarTutorial as mostrarTutorial, jaViu } from './tutorial.js?v=c60c16e';
import * as Estojo from './estojo.js?v=c60c16e';
import * as C from './conta.js?v=c60c16e';
import * as SN from './senha.mjs?v=c60c16e';
import { dadosDaImagem, gerarPng, compartilharPng } from './compartilhar.mjs?v=c60c16e';
import { ALTURA as ALTURA_PET } from '../../pets/motor.mjs?v=c60c16e';
import * as CONF from './confirmacao.mjs?v=c60c16e';
import { destaqueConfirmacao } from './confirmacao.mjs?v=c60c16e';
import { lerPlanilha, previa, emLotes, indiceJaTem, aplicarEstado, LIMITE_BYTES } from './importar.js?v=c60c16e';
import { paginaDePct, paginaForaDoLimite, pctDePagina, pctValido, temTotal } from './registro_pct.mjs?v=c60c16e';
import { podeCorrigir, quandoDoRegistro } from './registro_dia.mjs?v=c60c16e';
import { telaDaAjuda, textoAjudaTela } from './ajuda.mjs?v=c60c16e';
import * as GE from './google_entrada.mjs?v=c60c16e';
import { consumirMaior, acoesGoogle, perguntarNaVolta } from './google_idade.mjs?v=c60c16e';
import * as SE from './senha_entrada.mjs?v=c60c16e';
import { retangulosDoQuadro } from './mini.mjs?v=c60c16e';
import { animacoesLigadas, guardarAnimacoes, aplicarAnimacoes } from './animacoes.mjs?v=c60c16e';
import { ajustarCapinhas, reiniciarGiro, ligarArrasto, dicaPendente, marcarDica } from './capinha3d.mjs?v=c60c16e';
import { textoDiagnostico, copiarTexto, contadorDeFalhas } from './diagnostico.mjs?v=c60c16e';
import { sonsLigados, guardarSons, criarSom, somAntesDoMicrofone } from './sons.mjs?v=c60c16e';
import { passosDaTela } from './guia.mjs?v=c60c16e';
import { ligarTelegramFolha } from './ligar_telegram.mjs?v=c60c16e';
import { criarFluxoChave } from './chave_app.mjs?v=c60c16e';
import { precisaAvisoPolitica, marcarAvisoPolitica, avisoPoliticaFolha, urlPolitica } from './aviso_politica.mjs?v=c60c16e';
import { precisaNovidades, marcarNovidadesVista, novidadesFolha, ativarModalNovidades } from './novidades.mjs?v=c60c16e';
import { criarPrimeiraVisita, janelaDaFolha, marcarVista, passosDaJanela } from './primeira_visita.mjs?v=c60c16e';
import * as GF from './guia_foto.mjs?v=c60c16e';
import { montarAlcas } from './citacao_foto_alcas.mjs?v=c60c16e';
import { RECURSO_FOTO_IA, ofereceIA, motivoIaNaoOferecida, aceitouIA, chaveFallback } from './foto_ia_padrao.mjs?v=c60c16e';
import * as AS from './assistente.js?v=c60c16e';
import * as CC from './cad_carregando.mjs?v=c60c16e';
import { normalizarCor, corValida } from './cor_citacao.mjs?v=c60c16e';
import { pintarSeletor } from './cor_citacao_tela.mjs?v=c60c16e';
import { criarSalvador, statusCorHtml } from './cor_salvar.mjs?v=c60c16e';
import { abrirPainel, fecharPainel, usarPainel, escolherPronta, ligarPainel } from './cor_painel.mjs?v=c60c16e';
import { novaDenuncia, corpoDaDenuncia, resultadoDaDenuncia, denunciaFolha } from './denuncia.mjs?v=c60c16e';
import { listaDeBloqueados, novosBloqueios } from './bloqueados.mjs?v=c60c16e';
import { pedirRevisao, carregarRevisoes, redesenharBloco } from './revisao.js?v=c60c16e';
import { destacarMovido } from './mover_feedback.mjs?v=c60c16e';
import { bloqueadosCartucho, desbloquearCartucho, denunciarCartucho, trocarEncarte, chaveDoLink, guardarChave, lerChave, esquecerChave, anularChave, buscarEstado, estadoMudou, mudarConsole, resolverRecuo, registrarLeitura, corrigirLeitura, mudarLivro, chamarAcao, fichaDoLivro, limparFichas, completarCapasDoBanco, capasOpcoesDoBanco, escolherCapaNoBanco, painelDeUso, consentimentosDoBanco, mudarConsentimento, adiarPetDados, transcreverNota, lerFotoIA, editarNota, anotar, favoritar, corCitacao, marcarCompartilhavel, apagarCitacaoNoBanco, apagarNotaNoBanco, listarCiclos, desfazerCiclo, moverLivro, mudarDesejo, mudarMetas, importarLivros, trocarApelido, apelidoLivre, editarPerfilNoBanco, editarCadastroNoBanco, declararMaioridade, editarRoteiroNoBanco, mudarTipoRoteiro, mudarUnidadeLivro, criarItem, buscarLivros, criarLivro, removerLivro, lerRevisao, incluirNoRoteiro, tirarDoRoteiro, criarRoteiroNoBanco, avisoDispensar, avisoReligar, roteiroParaLixeira, roteiroRestaurar, roteiroApagar, exportarDados, codigoDeAmigo, enviarCartucho, cartuchosRecebidos, aceitarCartucho, recusarCartucho, verCartucho, criarLinkCartucho, abrirLinkCartucho, linksCartucho, cancelarLinkCartucho } from './banco.js?v=c60c16e';
import { lembrarDeclaracao } from './maioridade_perfil.mjs?v=c60c16e';
import { perdeuAcesso, retiravel } from './maioridade_pedido.mjs?v=c60c16e';

const vistaInicial = () => ({ ma: null, desejo: '', aba: 'painel', sub: null, abaAntes: 'painel', rot: null, filtro: 'todos', busca: '', vista: 'capas', ordem: 'titulo', dir: 1, filtroMural: 'todas', filtroMapa: 'todos', marcasMapa: [], sel: [], ed: null, imp: null, pf: null, ano: null, reg: null, novo: null, nova: null, cad: null, lx: null, capa: { pose: 'frente', escolhendo: false } });
const V = vistaInicial();
let textos = { lingua: 'pt', catalogo: {} };
// Duas formas de ter conta: a chave do app de hoje (só quem já tem) ou a sessão de quem entrou por e-mail (Issue #268).
// A tela de espera (livro que folheia + logo) vem de espera_tela.mjs.
function comRenovacao(a) {
  if (a?.sessao) a.renovar = async () => {
    // A renovação da consulta pode terminar depois de sair. Só a sessão ativa persiste.
    const conta = geracaoConta;
    return C.renovar(a, undefined, localStorage, () => conta === geracaoConta && a === acesso);
  };
  return a;
}
function donoDoAcesso(a) {
  if (!a) return 'exemplo';
  if (a.chave) return a.dono || null;
  const sub = C.contaDaSessao(a);
  return sub && a.banco ? a.banco + ':' + sub : null;
}
const bancoPedido = C.lerLink().banco || null;
const entradaPorLink = ({ entrar, google }) => !!(entrar || google);
const chaveNoLink = chaveDoLink();
const trocaPorChave = (a) => !!(a && chaveNoLink && (a.chave !== chaveNoLink.chave || a.banco !== chaveNoLink.banco));
function abrirAcesso() {
  // lerChave() persiste a credencial do link. Compare antes de adotar dados antigos.
  const guardado = lerChave(null) || C.lerSessao();
  // Um fragmento de entrada não pode alterar a chave ou o banco antes da confirmação.
  if (entradaPorLink(C.lerLink()) || trocaPorChave(guardado)) return { atual: comRenovacao(guardado), mudou: false };
  const atual = lerChave() || comRenovacao(C.lerSessao());
  return { atual, mudou: atual?.banco !== guardado?.banco || atual?.chave !== guardado?.chave };
}
let { atual: acesso, mudou: trocouNoLink } = abrirAcesso();
// O iframe precisa instalar os controles antes do evento load. Reutilize o
// resumo já calculado pelo app apenas enquanto a chave e o banco coincidirem.
window.donoChaveConsole = () => {
  if (!acesso?.chave || !acesso.dono) return null;
  const salvo = lerChave(null);
  return salvo?.chave === acesso.chave && salvo.banco === acesso.banco ? acesso.dono : null;
};
const outroBanco = !entradaPorLink(C.lerLink()) && !trocaPorChave(acesso) && acesso && bancoPedido && acesso.banco !== bancoPedido;
let E = D.exemplo();
E.especies = ESPECIES.map((e) => e.id);
const CHAVE_TG_SAIR_OUTROS = 'flipkin.tg_sair_outros';
const tgEstado = { ligado: null, esperando: false, desde: 0, sairOutrosPendente: false }; let tgTimer = null, demoraTimer = null;
let tgPedindo = false, tgDesligando = false, ggConectando = false, tgCancelaAbrir = null;   // tgPedindo: o código está sendo pedido (toque duplo não gera outro); tgCancelaAbrir: cancela o plano B (t.me) (#1079)
function marcaDonoTg(a) {
  const dono = a && (a.sessao || a.dono) ? donoDoAcesso(a) : null;
  if (!dono || dono === 'exemplo') return null;
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < dono.length; i++) {
    const c = dono.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
  }
  return h1.toString(36) + '.' + h2.toString(36);
}
function gravarTgSairOutros(pendente, a = acesso) {
  const m = pendente && a?.sessao ? marcaDonoTg(a) : null;
  tgEstado.sairOutrosPendente = !!m;
  try {
    if (m) localStorage.setItem(CHAVE_TG_SAIR_OUTROS, m);
    else localStorage.removeItem(CHAVE_TG_SAIR_OUTROS);
  } catch { /* sem armazenamento */ }
}
function sincronizarTgSairOutros(a = acesso) {
  const m = marcaDonoTg(a);
  if (!m) { tgEstado.sairOutrosPendente = false; return; }
  let salvo = null;
  try { salvo = localStorage.getItem(CHAVE_TG_SAIR_OUTROS); } catch { /* sem armazenamento */ }
  if (salvo && (!a?.sessao || salvo !== m)) {
    try { localStorage.removeItem(CHAVE_TG_SAIR_OUTROS); } catch { /* sem armazenamento */ }
    tgEstado.sairOutrosPendente = false;
    return;
  }
  tgEstado.sairOutrosPendente = salvo === m;
}
sincronizarTgSairOutros();
// Depois de redesenhar, devolve o foco ao switch (o desenhar troca o DOM) quando o foco foi parar no corpo.
let focoVolta = null, voltarConfirmacao = null;
function abrirConfirmacaoFolha(html, aoVoltar) {
  if (folhaAberta()) {
    const f = $('#folha'), anterior = document.createDocumentFragment();
    const scroll = f.scrollTop, foco = document.activeElement;
    anterior.append(...f.childNodes);
    voltarConfirmacao = () => {
      if (aoVoltar) aoVoltar();
      f.replaceChildren(anterior);
      if (f.contains(foco)) foco.focus({ preventScroll: true });
      else f.focus({ preventScroll: true });
      f.scrollTop = scroll;
    };
  }
  abrirFolha(html);
}
let soltarInertesNovidades = null;
// Confirmação antes de apagar ou desligar (#1184): Manter, Esc e o toque fora voltam ao que estava aberto.
function confirmar(acao, arg, manter) {
  const f = $('#folha'), opener = document.activeElement, tinhaFolha = folhaAberta();
  abrirConfirmacaoFolha(CONF.confirmacaoFolha(t, esc, acao, arg), () => CONF.desmarcarAlerta(f));
  if (!tinhaFolha) voltarConfirmacao = () => { fecharFolha(); if (opener && opener.isConnected) opener.focus({ preventScroll: true }); };
  CONF.marcarAlerta(f);
  const seguro = f.querySelector('[data-foco]');
  if (manter) seguro.textContent = manter;
  seguro.focus();
}
// Folha que depende de uma busca (#1202): a espera aparece na hora; falha oferece Tentar de novo; fechar durante a busca não reabre.
let seqEspera = 0;
async function folhaComEspera(acao, arg, buscar) {
  if (!comBanco() || gravando) return; gravando = true;
  const conta = geracaoConta, atual = () => conta === geracaoConta;   // resposta de conta já encerrada é descartada (#2432)
  const n = ++seqEspera, aqui = () => atual() && folhaAberta() && !!$(`#folha [data-espera="${n}"]`);
  abrirFolha(T.esperaFolha(n));
  try { const html = await buscar(atual); if (aqui()) abrirFolha(html); }
  catch (e) { if (aqui()) abrirFolha(CONF.erroFolha(t, esc, acao, arg, e && e.codigo === 'chave' ? 'app.ajustes.chave_recusada' : (e && e.chaveMsg) || 'app.espera.falhou')); }
  finally { gravando = false; }
}
const fecharFolha = (voltar) => {
  const camada = voltarConfirmacao; voltarConfirmacao = null;
  if (voltar && camada) { camada(); return; }
  const eraAvisoOuNovidades = !!$('#folha.on [data-janela="aviso_politica"], #folha.on [data-janela="conclusao_reader"], #folha.on [data-janela="novidades"]');
  const eraPreviaNovidades = !!$('#folha.on [data-janela="aviso_politica"], #folha.on [data-janela="conclusao_reader"]');
  V.adicionarAoRoteiro = null;
  V.historicoCiclos = null;
  const id = focoVolta; focoVolta = null;
  soltarInertesNovidades?.();
  fecharFolhaUi();
  if (voltar && id) { const el = $('#' + id); if (el) el.focus(); }
  else if (eraAvisoOuNovidades) focarAposRecuo();
  if (eraPreviaNovidades) setTimeout(() => { V.novidadesMostrada = false; conferirNovidades(); }, 0);
  if (V.ligarTg) setTimeout(oferecerLigarTelegram, 0);   // depois das Novidades, que têm a vez
};
// Depois da pergunta de recuo sumir (#1675): o foco vai ao título da folha ou da tela, nunca fica no nada.
function focarAposRecuo() {
  const el = $('#folha.on h2') || $('#tela h1') || $('#tela h2') || $('#tela');
  if (!el) return;
  el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true });
}
// Ao abrir a ficha do livro com a pergunta, o foco inicial é a opção segura (manter a posição marcada).
const focarManter = () => { const b = $('#folha [data-acao="resolver_recuo"][data-arg$=":servidor"]'); if (b) b.focus({ preventScroll: true }); };
const focarChave = (k) => { const el = $('#cx-' + k); if (el && (!document.activeElement || document.activeElement === document.body || !document.body.contains(document.activeElement) || document.activeElement.id === 'cx-' + k)) el.focus(); };
const pararAbrirTelegram = () => { if (tgCancelaAbrir) { tgCancelaAbrir(); tgCancelaAbrir = null; } };
// Com a chave do banco, as mudanças do console (pilhas, ligar e hibernar, usar, cartucho encaixado) vão para o banco,
// na ordem certa; o resto ainda fica só neste aparelho (Issue #135). Sem chave, tudo fica no aparelho.
let noBanco = null, pedido = null, fila = Promise.resolve(), filaFalhou = false, falhaDoConsole = null, falhasDoConsole = 0;
const CAMPO_DA_ACAO = { pilhas: 'pilhas', ligar: 'ligado', usar: 'usar', encaixar: 'encaixado' };
// Código curto da falha do console (nunca a mensagem): http_<status>, <código do servidor> ou o motivo de rede; lista fechada de caracteres.
const codigoDaFalhaDoConsole = (e) => { const m = e && /^[a-z0-9_]{1,24}$/.test(String(e.motivo || '')) ? e.motivo : e && e.status ? 'http_' + e.status : e && /^[a-z0-9_]{1,24}$/.test(String(e.codigo || '')) ? e.codigo : codigoDeFalha('console', e); return 'enc_' + m.slice(0, 20); };
const retrato = () => ({ pilhas: E.console.pilhas, ligado: E.console.ligado, usar: E.console.usar,
  encaixado: (E.roteiros.find((r) => r.cartucho.no_console) || {}).id || null });
function sincronizar() {
  if (E.fonte !== 'banco' || !acesso || !noBanco) return;
  if (!pedido) pedido = { ...noBanco };
  const agora = retrato(), antes = pedido, mudas = [];
  if (agora.pilhas !== antes.pilhas) mudas.push(['pilhas', agora.pilhas]);
  if (agora.ligado !== (antes.ligado && agora.pilhas) && agora.pilhas) mudas.push(['ligar', agora.ligado]);
  if (agora.usar !== antes.usar) mudas.push(['usar', agora.usar]);
  if (agora.encaixado !== antes.encaixado) mudas.push(['encaixar', agora.encaixado]);
  if (!mudas.length) return;
  pedido = { ...agora };   // último estado pedido ao banco (na hora): a volta ao valor original durante uma requisição em voo também é enviada
  falhaDoConsole = null;
  // #1219: noBanco = último gravado; se uma mudança falha, pedido volta para noBanco e a próxima tentativa a reenvia.
  const conta = geracaoConta, atual = acesso;
  fila = fila.then(async () => {
    for (const [a, v] of mudas) {
      if (conta !== geracaoConta) return;
      await mudarConsole(atual, a, v);
      if (conta !== geracaoConta) return;
      noBanco = { ...noBanco, [CAMPO_DA_ACAO[a]]: v };
    }
  })
      .catch((e) => { if (conta !== geracaoConta) return; pedido = { ...noBanco }; filaFalhou = true; falhasDoConsole += 1; falhaDoConsole = codigoDaFalhaDoConsole(e); aviso(t('app.banco.console_falhou') + ' ' + t('app.erro_tela.codigo', { codigo: falhaDoConsole }), 'erro'); });
}
const salvar = () => { D.salvar(E, localStorage, donoDoAcesso(acesso)); sincronizar(); };
const CHAVE_NAO_AVISAR = 'flipkin.nao_avisar_instalar';
// Na conta (banco) a escolha vale em todos os aparelhos (pessoa.avisos_dispensados); sem conta fica só neste aparelho (#518).
const naoAvisarInstalar = () => {
  if (E.fonte === 'banco') return ((E.pessoa && E.pessoa.avisos_dispensados) || []).includes('instalar_roteiro');
  try { return localStorage.getItem(CHAVE_NAO_AVISAR) === '1'; } catch (e) { return false; }
};
async function guardarNaoAvisar(dispensar) {
  if (E.fonte === 'banco' && comBanco()) {
    const x = await (dispensar ? avisoDispensar : avisoReligar)(acesso, { aviso: 'instalar_roteiro' });
    if (x.erro) { aviso(t('app.aviso.falhou'), 'erro'); return false; }
    const l = new Set((E.pessoa && E.pessoa.avisos_dispensados) || []); if (dispensar) l.add('instalar_roteiro'); else l.delete('instalar_roteiro');
    E.pessoa.avisos_dispensados = [...l]; return true;
  }
  try { if (dispensar) localStorage.setItem(CHAVE_NAO_AVISAR, '1'); else localStorage.removeItem(CHAVE_NAO_AVISAR); } catch (e) { /* sem armazenamento */ }
  return true;
}
async function gravarCompartilhavel(tipo, id, valor) {
  if (gravando) return; gravando = true;
  try {
    const r = await marcarCompartilhavel(acesso, { tipo, id, valor });
    if (r.erro) return aviso(t(r.erro === 'trecho_longo' ? 'app.compartilhar_trecho.nao_longo' : r.erro === 'trecho_sem_obra' ? 'app.compartilhar_trecho.nao_sem_livro' : 'app.banco.registro_falhou', { max: num(T.TRECHO_MAX) }), 'erro');
    await reler(); if (V.cit && tipo === 'citacao') abrirFolha(T.citacaoFolha(E, V.cit));
    aviso(t(valor ? 'app.compartilhar_trecho.marcou' : 'app.compartilhar_trecho.desmarcou'));
  } catch (e) { falhou(e); } finally { gravando = false; }
}
const nomeDe = (r) => (r && r.nome) || t('app.roteiro.sem_nome');
// A arte do rótulo do roteiro no cartucho de trás do console (a mesma da estante).
const rotuloDo = (r) => {
  const d = T.dadosCartucho(E, r, textos);
  return { svg: rotulo(d), casco: cascoDe({ semente: d.semente, especie: d.especie, estado: d.estado }) };
};
// O Polvo usa o encaixe nulo que a API já aceita. Ele não é um roteiro da estante.
const cartuchoPolvo = () => ({ id: null, nome: t('cartucho.polvo_nome') });
const rotuloEOpts = (r) => {
  if (r.id === null) return [rotuloPolvo(textos.catalogo), { casco: null, rotuloAria: t('app.console.cartucho_polvo_aria') }];
  const x = rotuloDo(r); return [x.svg, { casco: x.casco }];
};
const cartuchoDoVerso = () => {
  if (!E || !E.console || !E.console.pilhas || (!E.console.ligado && document.title !== '[TESTE] FlipKin')) return { svg: '', visivel: false, rotuloAria: '' };
  // Sem cartucho encaixado o verso é o polvo, mesmo com roteiro vivo (#1720, #2246). noConsole cai no primeiro roteiro e não serve aqui.
  const r = D.vivos(E).find((x) => x.cartucho && x.cartucho.no_console) || null;
  if (r) return { ...rotuloDo(r), visivel: true, rotuloAria: t('app.console.cartucho_roteiro_aria', { nome: nomeDe(r) }) };
  return { svg: rotuloPolvo(textos.catalogo), casco: null, visivel: true, rotuloAria: t('app.console.cartucho_polvo_aria') };
};
function sincronizarCartuchoDoConsole() { try { const c = cartuchoDoVerso(); sincronizarCartucho(c.svg, c); } catch (e) { /* o console segue com o cartucho que tem */ } }
let instalando = false;
// Espera (#1202): o botão fica desabilitado com "Instalando…" (região viva fixa) até o desenhar(); um segundo toque não faz nada.
async function instalarRoteiro(id, repetindo = false) {
  if (instalando) return;
  const padrao = document.title === '[TESTE] FlipKin' && id === null && repetindo;
  if (!padrao && !D.roteiro(E, id)) return;
  instalando = true;
  const bt = document.querySelector(`[data-acao="instalar"][data-arg="${CSS.escape(id)}"]`), st = document.querySelector('[data-inst-status]');
  if (bt) { bt.disabled = true; bt.setAttribute('aria-busy', 'true'); bt.classList.add('instalando'); const tx = bt.querySelector('.inst-txt'); if (tx) tx.textContent = t('app.roteiro.instalando'); }
  if (st) st.textContent = t('app.roteiro.instalando');
  // Espera longa (#1248): passados 5 s, o aviso diz que ainda está em andamento (nada de silêncio).
  const lento = setTimeout(() => { const s2 = document.querySelector('[data-inst-status]'); if (s2) s2.textContent = t('app.roteiro.instalando_lento', { nome: nomeDe(D.roteiro(E, id)) }); }, ESPERA_INSTALAR_MS);
  await new Promise((r) => setTimeout(r, 0));   // deixa o estado aparecer antes do desenhar()
  try {
    // Repetir de verdade (#1248): o banco pode ter gravado apesar do erro. Relê o que ficou e só então decide.
    if (repetindo && E.fonte === 'banco') { await fila; if (await lerDoBanco()) desenhar(); }
    const atual = D.noConsole(E);
    const antes = document.title === '[TESTE] FlipKin' && !atual?.cartucho?.no_console ? cartuchoPolvo() : atual;
    const novo = padrao ? cartuchoPolvo() : D.roteiro(E, id);
    if (!novo || !antes) return;
    if (antes.id === id) {
      if (repetindo) { relerEstadoDoConsole('cartucho'); desenhar(); aviso(t('app.roteiro.agora_sim', { nome: nomeDe(novo) }), 'ok'); }
      return;
    }
    await instalarRoteiroJa(id, antes, novo, repetindo); devolverFocoAposInstalar();
  } finally { clearTimeout(lento); instalando = false; }
}
const ESPERA_INSTALAR_MS = 5000;
// Foco (#1208): o desenhar() troca o botão (que estava desabilitado) e o foco iria para o corpo. Volta à região viva, se tiver texto, ou ao botão que sobrou.
function devolverFocoAposInstalar() {
  const st = document.querySelector('[data-inst-status]');
  if (st && st.textContent.trim()) { st.setAttribute('tabindex', '-1'); st.focus(); return; }
  const alvo = document.querySelector('.cp-col .btn:not([disabled])') || document.querySelector('#tela .btn:not([disabled])');
  if (alvo) alvo.focus();
}
// Troca o cartucho (local) e espera o `encaixar` ser gravado (fila). Só então o console relê o estado e o pet vira o do cartucho novo (#1209).
// Sem conta/banco a fila já está vazia: só o rótulo troca. Falhou: volta ao anterior e deixa "Tentar de novo" (sem aviso de sucesso falso).
async function encaixarEEsperar(de, para) {
  filaFalhou = false;
  D.porNoConsole(E, para.id); V.rot = para.id; trocaNoConsole(true); const troca = trocarCartucho(...rotuloEOpts(para)); salvar();
  await fila;
  if (!filaFalhou) { Promise.resolve(troca).then(() => relerEstadoDoConsole('cartucho')); return true; }   // o boot começa depois da animação da troca (#1250)
  D.porNoConsole(E, de.id); V.rot = de.id; trocaNoConsole(false); trocarCartucho(...rotuloEOpts(de));
  if (E.fonte === 'banco' && await lerDoBanco()) desenhar();   // o banco é quem manda: relê o que ficou de fato
  return false;
}
const textoFalhaInstalar = (r) => t('app.roteiro.falhou', { nome: nomeDe(r) }) + (falhaDoConsole ? ' ' + t('app.erro_tela.codigo', { codigo: falhaDoConsole }) : '');
async function instalarRoteiroJa(id, antes, novo, repetindo = false) {
  if (!(await encaixarEEsperar(antes, novo))) {
    desenhar(); avisoComAcao(textoFalhaInstalar(novo), t('app.roteiro.tentar_instalar'), () => instalarRoteiro(id, true), 'erro'); return;
  }
  desenhar();   // o console faz a animação da troca
  const dados = { nome: nomeDe(novo) };
  const sucesso = antes.id === null ? t('app.roteiro.instalado_polvo', dados) : t(repetindo ? 'app.roteiro.agora_sim' : 'app.roteiro.instalado', dados);
  avisoComAcao(sucesso, t('app.roteiro.desfazer'), async () => {
    if (instalando) return; instalando = true;
    try {
      const atual = novo.id === null ? novo : D.noConsole(E), volta = D.roteiro(E, antes.id) || antes;
      if (await encaixarEEsperar(atual, volta)) { desenhar(); aviso(t('app.roteiro.desfeito', { nome: nomeDe(volta) }), 'ok'); }
      else { desenhar(); avisoComAcao(textoFalhaInstalar(volta), t('app.roteiro.tentar_instalar'), () => instalarRoteiro(antes.id, true), 'erro'); }
    } finally { instalando = false; }
  }, 'ok');
}

async function trocarLingua(l) {
  const lingua = await carregarTextos(l); textos = { lingua, catalogo: catalogoAtual() };
  E.pessoa.lingua = lingua;
  if (acesso || pronto || exemploEscolhido()) salvar();
  desenhar();
}

// ---------- desenho ----------
// Web (tela larga) ou celular: o mesmo app, em duas formas. Na web, o console fica fixo à direita quando em uso.
const LARGA = matchMedia('(min-width: 1100px)');
const naWeb = () => LARGA.matches;
function sincronizarSomConsole(web = naWeb()) {
  const visivel = web ? !document.body.classList.contains('console-recolhido') : V.aba === 'console';
  usarGuardado(!E.console.usar || !!V.cad || !visivel);
}
let dicaWeb = true, ocupado = false;
LARGA.addEventListener('change', () => { if (V.aba === 'console' && naWeb()) V.aba = V.abaAntes || 'painel'; desenhar(); });

// Até a entrada ser decidida (login guardado, link ou tela de cadastro) nada de app desenhado: antes, sem login, o app aparecia
// com dados de exemplo por um instante e só depois vinha a tela de entrada (relato do Rodrigo, 06/12).
let pronto = false;
let telaChave = null, telaHtml = null;
// O menu mínimo e o cartão de erro da tela (#931): só texto e botões que já existem (ir), com o código da falha (ponto + tipo do erro, nunca a mensagem).
const menuMinimo = () => ['painel', 'roteiro'].map((k) => `<button role="tab" data-acao="ir" data-arg="${k}">${esc(t('app.erro_tela.' + k))}</button>`).join('');
function telaDeErro(e) {
  const codigo = codigoDeFalha('tela_' + String(V.aba || '').replace(/[^a-z]/g, ''), e);
  return `<div class="miolo"><section class="cartao" role="alert"><p class="forte">${esc(t('app.erro_tela.titulo'))}</p><p class="fraco">${esc(t('app.erro_tela.texto'))}</p>
    <p class="fraco">${esc(t('app.erro_tela.codigo', { codigo }))}</p></section>
    <button class="btn cheio" data-acao="ir" data-arg="roteiro">${esc(t('app.erro_tela.roteiro'))}</button>
    <button class="btn sec" data-acao="ir" data-arg="painel">${esc(t('app.erro_tela.painel'))}</button></div>`;
}
function injetarAvisoSairOutrosTg(html) {
  if (!tgEstado.sairOutrosPendente || tgEstado.ligado || !acesso || !acesso.sessao || !html.includes('id="cartaoTelegram"')) return html;
  const rot = t(tgDesligando ? 'app.conexao.desconectando' : 'app.tg.tentar_de_novo');
  const extra = `<div class="aviso-lcd" id="tgSairOutrosAviso" role="alert">${esc(t('app.tg.sair_outros_falhou'))}</div>`
    + `<button type="button" class="btn sm" id="tgSairOutrosTentar" data-acao="tg_desligar"${tgDesligando ? ' aria-busy="true" disabled' : ''}>${esc(rot)}</button>`;
  const i = html.indexOf('id="cartaoTelegram"'), f = html.indexOf('</section>', i);
  return f > i ? html.slice(0, f) + extra + html.slice(f) : html;
}
function desenhar(manterRolagem = false) {
  if (!pronto) return;
  atualizarPilula();
  const rolagem = manterRolagem ? $('#tela').scrollTop : 0;   // mexer na ordem não pode levar a pessoa de volta ao topo
  sincronizarCartuchoDoConsole();   // o cartucho de trás do console é sempre o instalado
  T.usarGoogle({ logado: !!(acesso && acesso.sessao), vinculado: contaInfo ? contaInfo.google === true : null, email: contaInfo ? contaInfo.email : null, conectando: ggConectando });
  T.usarAssistente(!!(AS.lerPasso() && AS.cancelado()));
  T.usarTelegram({ logado: !!(acesso && acesso.sessao), ligado: tgEstado.ligado, esperando: tgEstado.esperando, viaTelegram: !!(acesso && !acesso.sessao && comBanco()), conectando: tgPedindo, desligando: tgDesligando });
  const web = naWeb(); T.usarForma(web ? 'web' : 'celular'); document.body.classList.toggle('web', web);
  if (web && V.aba === 'console') V.aba = V.abaAntes || 'painel';
  if (!web && V.aba === 'estatisticas') { V.aba = 'mais'; V.sub = 'estatisticas'; }
  // Rede de segurança (#931): o menu é desenhado antes da tela e, se a montagem dele falhar, sobra um menu mínimo; assim o app nunca fica sem saída.
  try { $('#abas').innerHTML = T.abas(E, V.aba, V.sub); } catch (e) { $('#abas').innerHTML = menuMinimo(); }
  $('#guardarConsole').lastChild.textContent = t('app.estojo.guardar');
  document.body.classList.toggle('aba-console', !web && V.aba === 'console');
  $('#registrar').classList.toggle('oculto', ((V.aba === 'roteiro' && V.sub === 'cartucho') && !web) || (V.aba === 'roteiro' && V.sub === 'novo' && !web) || (V.aba === 'console' && !E.console.pilhas));
  $('#registrar').lastChild.textContent = t('app.registro.botao');
  sincronizarSomConsole(web);
  if (V.aba === 'console' && !V.cad) { $('#tela').style.display = 'none'; mostrarConsole(); return; }
  // Uma leitura assíncrona pode redesenhar o painel durante o passeio. Só o
  // próprio tutorial fecha seus controles junto com o véu que segura os cliques.
  if (!emTutorial()) tirarDica();
  $('#tela').style.display = '';
  if (V.cad) esconderConsole();   // entrada/cadastro aberto: sem console nem a dica 'Sem pilhas' por cima
  else if (web && E.console.usar) { mostrarConsole(dicaWeb); dicaWeb = false; } else esconderConsole();
  document.body.classList.toggle('com-console', web && E.console.usar);
  let html;
  try { html = { painel: () => T.painel(E, recebidosN(), V.diasReader?.itens[0]), estante: () => T.estante(E, { ...V, recebidos: recebidosN() }), roteiro: () => (V.sub === 'novo' ? T.novoRoteiro(E, V.novo, textos) : V.sub === 'cartucho' && T.cartuchoPagina(E, V.rot, textos, V.capa, recebidosN()) ? T.cartuchoPagina(E, V.rot, textos, V.capa, recebidosN()) : T.roteiroTela(E, V.rot, textos, recebidosN())),
    mapa: () => T.mapa(E, V.filtroMapa, V.marcasMapa), estatisticas: () => T.estatisticas(E), mais: () => T.mais(E, V.sub, { ...V, conta: contaInfo, banco: bancoDoLink(), diarioReader: Boolean(acesso?.sessao) }) }[V.aba](); }
  catch (e) { V.rot = null; html = telaDeErro(e); }
  if (leituraFalhou && !V.cad) html = `<div class="aviso-leitura" role="alert">${esc(t('app.banco.falhou'))}</div>` + html;   // qualquer falha ao montar a tela do meio vira um cartão com saída, e o roteiro atual inválido é esquecido
  html = injetarAvisoSairOutrosTg(html);
  // Sem tremida (#770): Perfil e Ajustes recebem várias leituras assíncronas (Telegram, uso, conta, aceites) e cada uma redesenhava a tela inteira,
  // piscando e voltando ao topo. HTML idêntico não troca nada; na mesma tela (fora da Estante, onde filtrar volta ao topo) a rolagem fica onde estava.
  const chaveTela = V.aba + '|' + V.sub, mesmaTela = chaveTela === telaChave && V.aba !== 'estante';
  if (chaveTela === telaChave && html === telaHtml) pintarMini();
  else {
    const tela = $('#tela'), topo = tela.scrollTop, ativo = document.activeElement;
    const idFoco = ativo?.id && tela.contains(ativo) ? ativo.id : '';
    if (chaveTela !== telaChave || !trocarResultadosDaBusca(tela, html)) tela.innerHTML = html;
    tela.scrollTop = manterRolagem ? rolagem : mesmaTela ? topo : 0;
    pintarMini();
    const volta = idFoco && document.getElementById(idFoco);
    if (volta && document.activeElement !== volta) volta.focus({ preventScroll: true });   // #908: devolve o foco depois de leituras assíncronas
  }
  telaChave = chaveTela; telaHtml = html;
  ajustarCapinhas();
  const cDica = document.querySelector('.capinha[data-dica]');   // a dica de abrir (#803) pulsa algumas vezes e não volta
  if (cDica) setTimeout(() => { marcarDica(localStorage); V.capa.dica = false; cDica.removeAttribute('data-dica'); }, 6500);
  if (V.aba === 'estante') { completarCapas(); fichasReader.rodar(); }
  guardarRascunho();
  pv().tela();   // primeira visita à tela: o guia abre sozinho (#1392)
}
// Guia da primeira visita (#1392): tela e janelas; nunca por cima do passeio geral, de outro guia, do assistente ou do cadastro.
// O guia fica acima do cadastro ou da folha. A saída extra também fecha o guia.
let liberarGuia;
function iniciarTutorial(passos, aoFim, opcoes = {}) {
  liberarGuia?.();
  const origem = document.activeElement;
  const liberar = isolarFundo('.tut-veu, .tut-holofote, .tut-x, .tut-dica');
  const tab = e => circularTab(e, $('#app'), '.tut-x, .tut-dica button');
  document.addEventListener('keydown', tab, true);
  liberarGuia = () => {
    liberarGuia = null;
    document.removeEventListener('keydown', tab, true);
    liberar();
    const alvo = $('#cad [data-campo="cad_email"]') || origem;
    if (alvo?.isConnected) alvo.focus({ preventScroll: true });
  };
  const extra = opcoes.extra;
  mostrarTutorial(passos, () => { liberarGuia(); aoFim?.(); }, extra
    ? { ...opcoes, extra: { ...extra, fn: () => { liberarGuia(); extra.fn(); } } } : opcoes);
}
let PV = null;
const pv = () => PV || (PV = criarPrimeiraVisita({ t: (k) => t(k, T.varsAjuda()), passosDaTela, iniciarTutorial, rotuloFim: () => t('app.ajuda.entendi'), folhaAberta,
  ocupado: () => emTutorial() || !jaViu() || !!V.as || !!V.cad || V.aba === 'console' || !!document.querySelector('.tut-dica, #asDestaque'), telaAtual: () => (pronto ? telaDaAjuda(V.aba, V.sub) : null),
  passosDoPasso: (n, tt, doc) => AS.passosDoGuia(n, tt, doc), passoAtual: () => (V.as ? V.as.passo : V.cad ? V.cad.passo : null), ocupadoPasso: () => emTutorial() || !!document.querySelector('.tut-dica, #asDestaque') }));
document.addEventListener('flipkin:folha', () => pv().folha());
// Ajustes (#1118): a primeira abertura espera as quatro leituras (teto de 4 s) e desenha uma vez; nunca prende a tela.
let ajAbertos = false;
function esperarAjustes(leituras, teto = 4000) {
  let timer; const limite = new Promise((r) => { timer = setTimeout(r, teto); });
  return Promise.race([Promise.allSettled(leituras), limite]).then(() => {
    clearTimeout(timer);
    V.ajCarregando = false; T.usarAjCarregando(false);
    if (V.sub === 'ajustes') desenhar(true);
  });
}
// Rotas no endereço (#878): cada tela tem um #/…; ir() grava, o Voltar (popstate) chama ir() sem gravar de novo. Nunca vai dado pessoal no endereço.
function gravarRota(aba = V.aba, sub = V.sub) {
  const h = rotaDe(aba, sub); if (h === null || location.hash === h) return;
  try { history.pushState(null, '', location.pathname + location.search + h); } catch (e) { /* sem histórico */ }
}
let rotaGuardada = null;   // a rota do endereço quando a entrada (cadastro, exemplo) ainda estava na frente
const aplicarRotaGuardada = () => { const r = rotaGuardada; rotaGuardada = null; if (r) ir(r.aba, r.sub); };
addEventListener('popstate', () => {
  if (!pronto || V.cad) return;
  if (folhaAberta()) {
    ACOES.fechar();
    if (V.aba === 'console') gravarRota(V.abaAntes, V.subAntes);
    else gravarRota();
    return;
  }
  const r = lerRota(location.hash) || (/^#?$/.test(location.hash) ? { aba: 'painel', sub: null } : null); if (!r || (r.aba === V.aba && r.sub === V.sub)) return;
  ir(r.aba, r.sub, false, true);
  if (rotaDe(V.aba, V.sub) !== location.hash) { try { history.replaceState(null, '', location.pathname + location.search + (rotaDe(V.aba, V.sub) || '')); } catch (x) { /* sem histórico */ } }   // ir() recusou (rascunho a confirmar): o endereço volta a dizer a tela real
});
function ir(aba, sub = null, forcar = false, semRota = false) {
  const saindoDoNovo = V.novo && V.aba === 'roteiro' && V.sub === 'novo' && !(aba === 'roteiro' && sub === 'novo');
  if (saindoDoNovo && !forcar && !V.novo.criado && RR.comConteudo(V.novo)) { V.saida = { aba, sub }; abrirFolha(T.novoSairFolha()); return; }   // com rascunho, pede confirmação (#938)
  if (saindoDoNovo) V.novo = null;
  if (sub !== 'ajustes') T.usarDestaqueAceite(null);   // o destaque do recurso vale só para a ida direta a Ajustes (#908)
  pararConsultaPareamento();
  if (sub !== 'aparelhos') V.pareamentoWing = null;
  else if (V.sub !== 'aparelhos') V.aparelhosOrigem = V.aba === 'mais' && !V.sub ? 'mais' : 'ajustes';   // para onde o voltar leva (#2361)
  pararAbrirTelegram();   // sair da tela cancela o plano B (t.me) de um código ainda não usado (#1079)
  fecharFolha();
  if (aba === 'estante' && V.aba !== 'estante') limparFichas();   // a ficha guardada vale enquanto a estante fica aberta; reabrir a estante consulta de novo (#750)
  if (aba === 'console' && !E.console.usar) { D.usarConsole(E, true); salvar(); }
  if (aba === 'console' && V.aba !== 'console') { V.abaAntes = V.aba; V.subAntes = V.sub; }
  const primeiraAj = sub === 'ajustes' && !ajAbertos && comBanco() && !!acesso;
  if (sub === 'ajustes') ajAbertos = true;
  if (sub === 'bloqueios' && V.sub !== 'bloqueios') V.bloqDe = V.aba === 'console' || V.sub === 'novo' ? null : { aba: V.aba, sub: V.sub };   // Voltar reabre os Recebidos sobre esta tela
  V.aba = aba; V.sub = sub;
  if (!semRota) gravarRota();
  if (primeiraAj) { V.ajCarregando = true; T.usarAjCarregando(true); }
  desenhar();
  if (sub === 'ajustes') {
    const leituras = [lerTelegram(), lerPainel(), lerConta(), lerAceites(), lerAparelhosWing()];
    if (primeiraAj) esperarAjustes(leituras);
  }
  if (aba === 'painel') { consultarDiasReader(); T.usarPetDadosAdiado(petDadosAdiadoAinda()); lerAceites(); }   // cartão do pet com dados da conta (#1190)
  if (sub === 'perfil') lerConta();
  if (sub === 'aparelhos') abrirPareamentoWing();
  if (sub === 'bloqueios') lerBloqueios();
}
// Bloqueios (#2223): lê a lista ao abrir a subtela e no Tentar de novo; sem banco, a lista é vazia.
async function lerBloqueios() {
  const v = V.bloqueios = novosBloqueios(), conta = geracaoConta; desenhar(true);
  try { v.lista = comBanco() ? listaDeBloqueados(await bloqueadosCartucho(acesso)) : []; } catch { v.erro = true; }
  if (V.bloqueios === v && V.sub === 'bloqueios' && conta === geracaoConta) desenhar(true);
}
// Opções e escolha de capa (#628). Se a pessoa fechou a folha ou abriu outro livro enquanto isso, nada acontece.
async function buscarOpcoesDeCapa() {
  const c = V.capaOpc; if (!c) return;
  try { const r = await capasOpcoesDoBanco(acesso, c.id, c.busca); if (V.capaOpc !== c) return; c.ok = !!r.ok; c.opcoes = Array.isArray(r.opcoes) ? r.opcoes : []; }
  catch { if (V.capaOpc !== c) return; c.ok = false; c.opcoes = []; }
  c.carregando = false;
  if (document.querySelector('#folha #capa-busca')) abrirFolha(T.capaOpcoes(c));
}
async function gravarCapa(url, sem) {
  const c = V.capaOpc; if (!c) return;
  try { await escolherCapaNoBanco(acesso, c.id, url, sem); } catch { aviso(t('app.livro.capa_falha'), 'erro'); return; }
  limparFichas(c.id);   // a ficha guardada diz qual capa é a da pessoa: com a capa nova ela precisa ser lida de novo
  V.capaOpc = null; fecharFolha(); await reler(true); ACOES.livro(c.id); aviso(t('app.livro.capa_ok'), 'ok');
}
// Capas da estante (#628): livros sem capa (ou com a imagem que não carregou) são completados pelo servidor, poucos por vez e em segundo plano.
// Cada livro é tentado uma vez a cada 3 dias neste aparelho; livro que nenhuma fonte tem fica com a capa gerada.
const CAPAS_TENTADAS = 'flipkin.capas.tentadas3';   // 3: a v1.4.7 passou a completar livros com capa guardada que o app não mostra (#730), então os sem capa são tentados de novo
const TRES_DIAS = 3 * 24 * 3600 * 1000;
const capasQuebradas = new Set();
let completandoCapas = false;
const lerTentadas = () => { try { const o = JSON.parse(localStorage.getItem(CAPAS_TENTADAS) || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
const gravarTentadas = (o) => { try { localStorage.setItem(CAPAS_TENTADAS, JSON.stringify(o)); } catch { /* sem armazenamento: tenta de novo na próxima visita */ } };
async function completarCapas() {
  if (completandoCapas || !comBanco()) return;
  const tentadas = lerTentadas(), agora = Date.now();
  const ids = D.todosLivros(E).filter((l) => l.livro_id && (!T.capaReal(l) || capasQuebradas.has(l.livro_id)) && !(tentadas[l.livro_id] > agora - TRES_DIAS)).map((l) => l.livro_id).slice(0, 4);
  if (!ids.length) return;
  completandoCapas = true;
  for (const id of ids) tentadas[id] = agora;
  gravarTentadas(tentadas);
  try {
    const r = await completarCapasDoBanco(acesso, ids, linguaAtual());
    for (const id of ids) capasQuebradas.delete(id);
    if (r && r.guardadas > 0) await reler(true);
  } catch {
    const t2 = lerTentadas(); for (const id of ids) delete t2[id]; gravarTentadas(t2);   // falha de rede não conta como tentativa
    completandoCapas = false; return;
  }
  completandoCapas = false;
  if (V.aba === 'estante') setTimeout(completarCapas, 1500);   // os que sobraram; cada livro só é tentado uma vez, então termina
}
// Painel de uso (#574): só o dono recebe os números; para os demais o servidor responde como ação desconhecida e o cartão não aparece.
let painelLido = false;
async function lerPainel() {
  if (!comBanco() || !acesso || !acesso.sessao || painelLido) return;   // pela chave antiga o servidor nem responde (#2370)
  painelLido = true;
  const conta = geracaoConta;
  try {
    const p = await painelDeUso(acesso);
    if (conta !== geracaoConta) return;   // saiu da conta enquanto lia: nada de admin volta à tela (#1358)
    T.usarPainel(p); usarAdminConsole(T.ehAdmin());
    if ((T.ehAdmin() || V.sub === 'ajustes') && !V.ajCarregando) desenhar(true);
  } catch { if (conta === geracaoConta) { T.usarPainel(null); usarAdminConsole(false); } }
}
// Aceites dos recursos opcionais (#689): lidos do banco ao abrir os Ajustes (e depois de cada mudança); nada depende do Telegram.
let aceitesLidos = false, filaAceiteConsole = [], geracaoConta = 0;
let pediuMaioridade = false;
async function lerAceites(forcar = false) {
  if (!comBanco() || !acesso || (aceitesLidos && !forcar)) return;
  aceitesLidos = true;
  const conta = geracaoConta;   // resposta que chega depois de sair da conta é descartada (#1358)
  try {
    const r = await consentimentosDoBanco(acesso);
    if (conta !== geracaoConta) return;
    T.usarAceites(r && r.recursos ? r : false);
    T.usarPetDadosAdiado(petDadosAdiadoAinda());
    // Quem já usava voz, IA ou memória e ficou sem maioridade confirmada (#2216): o app pede a declaração, uma vez por sessão.
    if (!pediuMaioridade && perdeuAcesso(r).length) { pediuMaioridade = true; aviso(t('app.recursos.maior_perdeu'), 'neutro'); }
  } catch { if (conta !== geracaoConta) return; T.usarAceites(false); aceitesLidos = false; }
  if (V.sub === 'ajustes' && !V.ajCarregando) desenhar(true);
  else if (V.aba === 'painel') desenhar(true);   // o cartão do pet com dados da conta (#1190) depende do aceite
  else if (notaNovaNaFolha()) redesenharNova();
}
// "Agora não" do cartão do pet com dados (#1190) fica na conta (#1194), para não voltar em outro aparelho: o banco guarda a data e a conta de adiamentos
// (5 dias na primeira vez; 30 dias a partir da segunda) e devolve junto com os aceites.
function focarTituloPainel() { const h = document.querySelector('#tela h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
function petDadosAdiadoAinda() {
  const r = T.aceiteLido() ? T.aceiteBruto() : null;
  return !!(r && r.pet_dados_adiado_ate && Date.now() < Date.parse(r.pet_dados_adiado_ate));
}
// Desligar a chave antiga do app (#2370): quem entrou por ela sai deste aparelho; quem tem login continua onde está.
const fluxoChave = criarFluxoChave({ t, esc, acesso: () => acesso, geracao: () => geracaoConta, anular: anularChave, conta: () => contaInfo, abrirFolha: (h) => abrirFolha(h),
  focar: () => { const f = $('#folha [data-foco]'); if (f) f.focus(); },
  aoAnular: (porChave) => {
    fecharFolha();
    if (porChave) ACOES.sair(); else { esquecerChave(); E.chave_app = false; desenhar(true); }
    aviso(t(porChave ? 'app.chave_app.feito_sair' : 'app.chave_app.feito'), 'ok');
  } });
// Quem é a conta (e-mail e forma de entrada), para o menu da conta e para Meu perfil; busca uma vez por sessão.
function lerConta() {
  if (contaInfo || !comBanco()) return Promise.resolve();
  const geracao = geracaoConta;
  return C.minhaConta(acesso).then((c) => { if (geracao !== geracaoConta) return; contaInfo = c; if (V.aba === 'mais' && (V.sub === 'perfil' || (V.sub === 'ajustes' && !V.ajCarregando))) desenhar(true); }).catch(() => { /* sem a conta, a página segue sem e-mail */ });
}
// O pet pequeno na tira de LCD do Painel (o mesmo motor da tela de pontos).
// Só desenha com a aba à vista (#846): o timer para quando a aba fica escondida e volta quando ela aparece.
let tMini = 0, timerMini = 0, polvoMini;
if (document.title === '[TESTE] FlipKin') {
  // O módulo opcional acompanha a versão do app e só existe no ambiente de teste.
  const sprite = new URL('../../pets/polvo.mjs', import.meta.url);
  sprite.search = new URL(import.meta.url).search;
  import(sprite.href).then(({ POLVO }) => { polvoMini = POLVO; pintarMini(); }).catch(() => {});
}
function pintarMini() {
  const telas = document.querySelectorAll('.mini-lcd'); if (!telas.length) return;
  const r = D.noConsole(E);
  const polvo = document.title === '[TESTE] FlipKin' && !r?.cartucho?.no_console;
  const esp = polvo ? polvoMini : r && T.especie(r.cartucho.especie);
  if (!esp) return;
  const buf = quadro(esp, !polvo && E.console.pilhas ? r.estado_app.pet.nFase || 0 : 0, 'parado', tMini % 12);
  const retangulos = retangulosDoQuadro(buf, LARGURA);
  telas.forEach((cv) => {
    const c = cv.getContext('2d');
    c.fillStyle = '#c9cfa0'; c.fillRect(0, 0, 88, 64); c.fillStyle = '#2f3a1f';
    for (const [x, y, w, h] of retangulos) c.fillRect(x, y, w, h);
  });
  tMini++;
}
function ligarMini() { if (!timerMini && !document.hidden) timerMini = setInterval(pintarMini, 500); }
function pararMini() { clearInterval(timerMini); timerMini = 0; }
document.addEventListener('visibilitychange', () => (document.hidden ? pararMini() : ligarMini()));
ligarMini();

// ---------- registro ----------
function abrirRegistro(livroId, dia = 'hoje', data = '') {
  const op = D.paraRegistrar(E), id = livroId || (op[0] && op[0].livro_id), l = id && D.livro(E, id);
  V.reg = { livro: id, dia, data, pagina: l ? Math.min(l.paginas, (l.pagina_atual || 0) + 10) : 0 };
  mostrarRegistro();
}
function mostrarRegistro() { abrirFolha(T.registro(E, V.reg)); atualizarResumo(); }
// Trocar o dia preserva o campo editado, inclusive se o valor ainda for inválido.
function refazerRegistro() {
  const bruto = $('#pagReg')?.value;
  const percentual = V.reg.origem === 'pct' ? $('#pctReg')?.value : undefined;
  mostrarRegistro();
  const pag = $('#pagReg'), pct = $('#pctReg');
  if (pag && bruto !== undefined) {
    pag.value = bruto;
    if (pct && percentual !== undefined) { pct.value = percentual; sincronizarRegistro('pct'); }
    else sincronizarRegistro('pag');
  }
  validarDataRegistro();
}
// Página e % ligados (#1256): quem a pessoa mexe manda; o outro campo acompanha. % fora de 0 a 100 mostra o aviso e não salva.
function sincronizarRegistro(origem) {
  const pag = $('#pagReg'), pct = $('#pctReg'), aviso = $('#pctAviso'), l = V.reg && D.livro(E, V.reg.livro); if (!pag) return;
  const salvarBtn = $('#folha [data-acao="salvar"]');
  const marca = (el, on) => { if (!el) return; if (on) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); };
  const comTotal = !!(pct && l && temTotal(l.paginas));
  V.reg.origem = origem;
  let pctRuim = false;
  if (comTotal && origem === 'pct') {
    pctRuim = pct.value !== '' && pctValido(pct.value) === null;
    if (!pctRuim) { const p = paginaDePct(pct.value, l.paginas, l.pagina_atual || 0); if (p !== null) pag.value = p; }
  } else if (comTotal && origem === 'pag' && !paginaForaDoLimite(pag.value, l.paginas)) {
    const c = pctDePagina(pag.value, l.paginas); pct.value = c === null ? '' : c;
  }
  // página fora de 0 até o total: aviso e Salvar parado, sem mexer no % (#1256)
  const pagRuim = !!l && paginaForaDoLimite(pag.value, l.paginas);
  if (aviso) aviso.textContent = pctRuim ? t('app.registro.pct_invalido') : pagRuim ? (comTotal ? t('app.registro.pag_invalida', { total: l.paginas }) : t('app.registro.pag_invalida_sem_total')) : '';
  marca(pct, pctRuim); marca(pag, pagRuim);
  if (salvarBtn) salvarBtn.disabled = pctRuim || pagRuim;
  if (pctRuim || pagRuim) return;
  V.reg.pagina = +pag.value; atualizarResumo();
}
// OUTRO DIA (#2228): sem data o aviso só aparece ao salvar; data no futuro avisa na hora.
function validarDataRegistro(aoSalvar = false) {
  const campo = $('#regData'); if (!campo) return;
  const { erro } = quandoDoRegistro(V.reg, E.hoje);
  if (erro !== 'futura' && !(aoSalvar && erro)) { limparErro(campo); campo.removeAttribute('aria-describedby'); return; }
  marcarErro('#regData', t('app.registro.data_' + erro), aoSalvar);
  campo.closest('.campo').querySelector('.hint-erro').id = 'dataAviso'; campo.setAttribute('aria-describedby', 'dataAviso');
}
function atualizarResumo() { const el = $('#regResumo'); if (el) el.textContent = T.resumoRegistro(E, V.reg, +$('#pagReg').value, comBanco() && podeCorrigir(V.reg)); }
// O pet que come é o do cartucho encaixado, com livro do roteiro dele ou avulso (a regra de pet_estado); livro de outro roteiro não o alimenta (#2228).
function avisoSalvo(livroId, n, marco, dia) {
  const l = D.livro(E, livroId), r = l && D.petLigado(E) ? D.quemCome(E, l) : null, pag = t('unidades.paginas', { n }, n);
  const texto = dia && dia !== E.hoje ? t('app.registro.salvo_em', { paginas: pag, data: dataNaLingua(dia, 'curta') }) : r ? t('app.registro.salvo_pet', { paginas: pag, pet: T.especie(r.cartucho.especie).nome[linguaAtual()] }) : t('app.registro.salvo', { paginas: pag });
  // a meta do ano cruzou 50%, 75% ou 100% neste registro (#383): o banco manda o marco, o app só comemora
  const m = marco && [50, 75, 100].includes(Number(marco.marco)) ? t('app.registro.meta_ano_' + marco.marco) : '';
  aviso(m ? texto + ' ' + m : texto, 'ok');
}
const comBanco = () => E.fonte === 'banco' && !!acesso;
let filaMover = Promise.resolve(), pendentesMover = 0;
let leituraFalhou = false;   // a última leitura da conta falhou: faixa no topo da tela, até uma leitura dar certo (#1272)
let sessaoCaiu = false;   // a sessão guardada foi recusada: a entrada explica (#436)
// Nome de exibição no cadastro (opcional, #1155): a regra na hora e "em uso" depois de uma pausa; em uso impede avançar e traz sugestões livres logo abaixo do campo.
// c.ap = { v, estado: 'livre' | 'em_uso' | 'rede' | 'sem_conta', sug: [...] } guarda o resultado do nome conferido; vale só enquanto c.apelido === v.
function pintarApelidoCad() {
  const msg = $('#cadApelidoMsg'), sug = $('#cadApelidoSug'), c = V.cad; if (!msg || !c) return;
  const v = c.apelido || '', ap = c.ap && c.ap.v === v ? c.ap : null, lab = msg.closest('.campo'), inp = $('[data-campo="cad_apelido"]');
  const ruim = apelidoVermelho(v, ap && ap.estado);   // falha técnica (rede, sem_conta) fica neutra: o nome é conferido de novo ao salvar (#1253)
  if (lab) lab.classList.toggle('erro', !!ruim);
  if (inp) { if (ruim) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid'); }
  msg.textContent = (ruim ? '⚠ ' : '') + t(!v ? 'app.perfil.apelido_dica' : !apelidoValido(v) ? 'app.perfil.apelido_invalido' : !ap ? 'app.perfil.apelido_conferindo' : ap.estado === 'livre' ? 'app.perfil.apelido_livre' : ap.estado === 'sem_conta' ? 'app.cad.apelido_sera_conferido' : ap.estado === 'rede' ? 'app.cad.apelido_sem_conferir' : 'app.perfil.apelido_em_uso');
  if (sug) sug.innerHTML = ap && ap.estado === 'em_uso' && ap.sug && ap.sug.length ? `<p class="fraco">${esc(t('app.cad.apelido_sugestoes'))}</p><div class="seg">${ap.sug.map((n) => `<button type="button" data-acao="cad_sugestao" data-arg="${esc(n)}" aria-label="${esc(t('app.cad.apelido_usar', { nome: n }))}">${esc(n)}</button>`).join('')}</div>` : '';
}
async function consultarApelidoCad(v) {
  const c = V.cad; if (!c) return;
  if (!(acesso && acesso.sessao)) { c.ap = { v, estado: 'sem_conta', sug: [] }; pintarApelidoCad(); return; }   // sem conta ainda não há como conferir: fica "não conferido" (dica neutra, não bloqueia); quem confere é a criação da conta
  const ap = await conferirApelidoNoBanco(v, (n) => apelidoLivre(acesso, { apelido: n }));
  if (!V.cad || V.cad !== c || c.apelido !== v) return;
  c.ap = ap; pintarApelidoCad();
}
function conferirApelidoCad() {
  const c = V.cad; if (!c) return;
  clearTimeout(apelidoTimer);
  const v = c.apelido || '';
  pintarApelidoCad();
  if (!v || !apelidoValido(v) || (c.ap && c.ap.v === v && !apelidoSemResposta(c.ap.estado))) return;
  apelidoTimer = setTimeout(() => consultarApelidoCad(v), 450);
}
// Continuar do passo "Sobre você": destaca em vermelho o que falta (nome, idade, nome de exibição inválido ou em uso). Devolve true se pode avançar.
// Nome que não pôde ser conferido (rede, servidor) não segura: segue com a dica neutra e a criação da conta confere de novo.
async function validarSobreVoce() {
  const c = V.cad, v = c.apelido || '';
  if (c.menorConfirmado) return false;   // #2152: depois de confirmar "menor" não há volta para "adulto" nesta sessão
  if (v && apelidoValido(v) && !(c.ap && c.ap.v === v && !apelidoSemResposta(c.ap.estado))) {   // sem resposta ainda (ou falha técnica): confere de novo de verdade
    clearTimeout(apelidoTimer);
    const bt = $('#cad [data-acao="cad_passo"][data-arg="3"]'), msg0 = $('#cadApelidoMsg');
    if (bt) { bt.setAttribute('aria-busy', 'true'); bt.disabled = true; }
    if (msg0) msg0.textContent = t('app.perfil.apelido_conferindo');
    try { await consultarApelidoCad(v); } finally { const b2 = $('#cad [data-acao="cad_passo"][data-arg="3"]'); if (b2) { b2.removeAttribute('aria-busy'); b2.disabled = false; } }
    if (!V.cad || V.cad !== c) return false;
  }
  c.tentou = true;   // a partir daqui os erros destacados sobrevivem ao redesenho do passo (troca de língua ou de idade)
  const ap = c.ap && c.ap.v === v ? c.ap : null, falta = faltaSobreVoce(c, ap && ap.estado);
  if (!falta.length) return true;   // falha técnica na conferência não trava: o campo é opcional e o banco confere ao salvar (#1253)
  let foco = true;
  if (falta.includes('nome')) { marcarErro('[data-campo="cad_nome"]', t('app.cad.falta_nome'), foco); foco = false; }
  if (falta.includes('apelido')) { pintarApelidoCad(); const i = $('[data-campo="cad_apelido"]'); if (i) { if (foco) i.focus({ preventScroll: true }); } foco = false; }
  if (falta.includes('idade')) { const d = $('#cad [data-alvo="idade"]'); if (d) { d.classList.add('erro'); let h = d.querySelector('.hint-erro'); if (!h) { h = document.createElement('small'); h.className = 'hint-erro'; h.id = 'cadIdadeErro'; d.appendChild(h); } h.setAttribute('role', 'alert'); h.textContent = t(c.idade === 'menor' ? 'app.cad.menor_texto' : 'app.cad.falta_idade'); if (foco) { const b = d.querySelector('button'); if (b) b.focus({ preventScroll: true }); } } }
  return false;
}
function pfMostrarAba(i) {
  const pf = V.pf, f = $('#folha'); if (!pf || !f) return;
  i = Math.max(0, Math.min(2, i)); pf.aba = i;
  f.querySelectorAll('.pf-painel').forEach((el) => el.classList.toggle('on', Number(el.dataset.painel) === i));
  f.querySelectorAll('.pf-abas [role="tab"]').forEach((el, k) => el.setAttribute('aria-selected', String(k === i)));
  const nav = (k) => f.querySelector(`[data-nav="${k}"]`);
  nav('volta').hidden = i === 0; nav('volta').dataset.arg = String(i - 1);
  nav('proximo').hidden = i === 2; nav('proximo').dataset.arg = String(i + 1);
  nav('salvar').hidden = i !== 2;
  const campo = f.querySelector(`.pf-painel[data-painel="${i}"] input, .pf-painel[data-painel="${i}"] select`); if (campo && i !== 2) campo.focus({ preventScroll: true });
}
let gravando = false, salto = null, contaInfo = null, apelidoTimer = null;
// Confere o nome de exibição enquanto a pessoa digita: a regra na hora, e "em uso" no banco depois de uma pausa.
// Erro de campo: contorno vermelho e dica embaixo do próprio campo (aria-invalid + role=alert); some assim que a pessoa mexe nele.
// Medidor de senha (#1254): repinta barra, texto, contorno do campo e o botão sem redesenhar a folha (o foco fica no campo).
const dadosSenha = () => ({ email: contaInfo && contaInfo.email, nome: E.pessoa && (E.pessoa.nome || '') });
function pintarSenha() {
  const sn = V.sn, barra = $('#snBarra'); if (!sn || !barra) return;
  const av = SN.avaliarSenha(sn.senha, dadosSenha(), sn.motor), r = SN.resumoSenha(av, sn.senha);
  barra.querySelectorAll('i').forEach((el, i) => el.classList.toggle('on', r.nivel != null && i <= r.nivel));
  barra.dataset.tom = r.tom; barra.dataset.nivel = r.nivel == null ? '' : String(r.nivel);
  // O texto só é lido de novo quando a CHAVE do estado muda; mudar só o "faltam n" atualiza o texto com a região viva calada.
  const tx = $('#snTxt'), ic = $('#snIc'), tt = $('#snTx'), msg = t(r.chave, { n: r.n });
  if (tx && tt && tt.textContent !== msg) {
    const muda = tx.dataset.chave !== r.chave;
    if (!muda) tx.setAttribute('aria-live', 'off');
    tx.dataset.chave = r.chave; tx.dataset.tom = r.tom; ic.textContent = r.icone; tt.textContent = msg;
    if (!muda) setTimeout(() => tx.setAttribute('aria-live', 'polite'), 0);
  }
  const campo = $('#snCampo'), input = $('#snInput'), ruim = r.vermelho || !!sn.erroServidor;
  if (campo) campo.classList.toggle('erro', ruim);
  if (input) { if (ruim) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); }
  const b = $('#snSalvar'); if (b) { b.disabled = !av.ok || sn.fazendo; b.textContent = t(sn.fazendo ? 'app.senha.salvando' : 'app.senha.salvar'); }
}
function marcarErro(seletor, msg, foco = true) {
  const el = $(seletor), lab = el && el.closest('.campo'); if (!el || !lab) return aviso(msg, 'erro');
  lab.classList.add('erro'); el.setAttribute('aria-invalid', 'true');
  let h = lab.querySelector('.hint-erro, small[id$="_msg"]');
  if (!h) { h = document.createElement('small'); h.className = 'hint-erro'; lab.appendChild(h); }
  h.setAttribute('role', 'alert'); h.textContent = msg; if (foco) el.focus({ preventScroll: true });
}
function limparErro(el) {
  const lab = el && el.closest ? el.closest('.campo') : null; if (!lab || !lab.classList.contains('erro')) return;
  lab.classList.remove('erro'); el.removeAttribute('aria-invalid'); const h = lab.querySelector('.hint-erro'); if (h) h.remove();
}
function conferirApelido() {
  const msg = $('#pf_apelido_msg'), pf = V.pf; if (!msg || !pf) return;
  clearTimeout(apelidoTimer);
  const v = pf.apelido || '';
  if (v === (pf.apelidoAntes || '')) { msg.textContent = t('app.perfil.apelido_dica'); const l0 = msg.closest('.campo'); if (l0) l0.classList.remove('erro'); return; }
  const lab = msg.closest('.campo'), campoAp = lab && lab.querySelector('input'), vermelho = (on) => { if (!lab) return; lab.classList.toggle('erro', on); if (campoAp) { if (on) campoAp.setAttribute('aria-invalid', 'true'); else campoAp.removeAttribute('aria-invalid'); } };
  if (!apelidoValido(v)) { vermelho(true); msg.textContent = t('app.perfil.apelido_invalido'); return; }
  vermelho(false); msg.textContent = t('app.perfil.apelido_conferindo');
  apelidoTimer = setTimeout(async () => {
    try { const r = await apelidoLivre(acesso, { apelido: v }); if (!V.pf || V.pf.apelido !== v) return; vermelho(!(r && r.livre)); msg.textContent = t(r && r.livre ? 'app.perfil.apelido_livre' : 'app.perfil.apelido_em_uso'); }
    catch (e) { /* sem rede: o banco confere de novo ao salvar */ }
  }, 400);
}
let recebidos = [];   // cartuchos esperando abrir (só com o banco); lidos junto com o estado
const recebidosN = () => recebidos.length;
// Em segundo plano a falha vira lista vazia; com a folha sendo aberta (propagar) o erro sobe, para ela oferecer Tentar de novo (#1202).
async function lerRecebidos(propagar) {
  if (!E.cartuchos) { recebidos = []; return; }
  const conta = geracaoConta;
  try {
    const r = await cartuchosRecebidos(acesso);
    if (conta === geracaoConta) recebidos = r?.pendentes || [];
  } catch (e) { if (conta !== geracaoConta) return; if (propagar) throw e; recebidos = []; }
}
// Com a chave, o registro vale no banco (as regras do bot); o app relê o estado e mostra o que o banco calculou.
async function confirmarCorrecaoLeitura(livro, pagina, folha) {
  const r = await corrigirLeitura(acesso, { livro, pagina });
  if (!r.versao) {
    const msg = r.erro === 'pagina_correcao_invalida'
      ? t('app.registro.correcao_invalida', { pagina: r.anterior }) : t('app.banco.registro_falhou');
    return aviso(msg, 'erro');
  }
  if (!folhaAberta() || V.reg !== folha || +$('#pagReg')?.value !== pagina) return;
  folha.correcao = { livro, pagina, versao: r.versao };
  abrirConfirmacaoFolha(T.registroCorrecao(r.atual, pagina), () => { delete folha.correcao; });
}
async function salvarCorrecaoLeitura() {
  const correcao = V.reg?.correcao;
  if (gravando || !correcao) return;
  gravando = true;
  try {
    const res = await corrigirLeitura(acesso, correcao);
    if (!res.ok) {
      fecharFolha(true);
      return aviso(t(res.erro === 'leitura_mudou' ? 'app.registro.correcao_mudou' : 'app.banco.registro_falhou'), 'erro');
    }
    V.reg = null; fecharFolha(); await fila;
    if (await lerDoBanco()) desenhar();
    aviso(t('app.registro.correcao_feita'), 'ok');
  } catch (e) { falhou(e); } finally { gravando = false; }
}
async function salvarRegistroBanco(livroId, pagina, { quando, dia }) {
  if (gravando) return; gravando = true;
  try {
    const folha = V.reg, corrige = podeCorrigir(folha);
    if (corrige && pagina < (D.livro(E, livroId)?.pagina_atual ?? 0)) return await confirmarCorrecaoLeitura(livroId, pagina, folha);
    const r = await registrarLeitura(acesso, { livro: livroId, pagina, quando, confirmado: !!(salto && salto.livro === livroId && salto.pagina === pagina) });
    if (r.erro === 'pagina_menor' && !corrige) return aviso(t('app.registro.menor_outro_dia'), 'erro');
    if (r.erro === 'data_futura' || r.erro === 'data_invalida') return aviso(t(r.erro === 'data_futura' ? 'app.registro.data_futura' : 'app.registro.data_falta'), 'erro');
    if (r.erro === 'pagina_menor') return await confirmarCorrecaoLeitura(livroId, pagina, folha);
    if (r.erro === 'pagina_maior_que_livro') return aviso(t('app.banco.pagina_maior', { total: r.total }), 'erro');
    if (r.erro === 'salto_suspeito') { salto = { livro: livroId, pagina }; return aviso(t('app.banco.salto', { paginas: r.paginas }), 'erro'); }
    if (r.erro) return aviso(t('app.banco.registro_falhou'), 'erro');
    salto = null; V.reg = null; fecharFolha(); await fila;
    if (await lerDoBanco()) desenhar();
    avisoSalvo(livroId, r.sessao, r.meta_ano_marco, dia);
  } catch (e) { falhou(e); } finally { gravando = false; }
}
function salvarRegistro() {
  const livroId = V.reg.livro, pagina = +$('#pagReg').value, q = quandoDoRegistro(V.reg, E.hoje);
  if (q.erro) return validarDataRegistro(true);
  if (comBanco()) return salvarRegistroBanco(livroId, pagina, q);
  const res = D.registrar(E, { livroId, pagina, dia: q.dia });
  if (res.erro === 'igual') return aviso(t('app.registro.nada_novo'), 'erro');
  if (res.erro === 'menor') return aviso(t(podeCorrigir(V.reg) ? 'app.registro.menor' : 'app.registro.menor_outro_dia'), 'erro');
  if (res.erro) return;
  salvar(); V.reg = null; fecharFolha(); desenhar(); avisoSalvo(livroId, res.n, null, q.dia);
}
// Status do livro no banco (regras em status_livro.mjs, #1607): lendo → comecar abre o ciclo; "a ler" só confirma ou explica o motivo.
async function mudarStatusBanco(id, status) {
  const d = acaoDoStatus(status, (D.livro(E, id) || {}).status);
  if (d.ja) return aviso(t('app.banco.ja_a_ler'), 'ok');
  if (d.erro) return aviso(t(d.erro === 'volta_a_ler' ? 'app.banco.volta_a_ler' : 'app.banco.status_nao'), 'erro');
  try {
    const r = await mudarLivro(acesso, id, d.acao);
    if (r.erro === 'ja_pausado') return aviso(t('app.banco.ja_pausado'), 'ok');
    if (r.erro) return aviso(t(r.erro === 'nada_pausado' || r.erro === 'nao_esta_lendo' ? 'app.banco.status_nao' : 'app.banco.registro_falhou'), 'erro');
    fecharFolha(); await fila;
    if (await lerDoBanco()) desenhar();
    aviso(t('app.estante.atualizada'), 'ok');
  } catch (e) { falhou(e); }
}

// Depois de gravar no banco: espera o console, relê o estado e redesenha.
async function recusarEntrega(id, bloquear) {
  if (!comBanco() || gravando) return; gravando = true;
  try {
    const r = await recusarCartucho(acesso, { entrega: id, bloquear });
    await lerRecebidos(); desenhar();
    if (recebidos.length) abrirFolha(T.recebidosFolha(recebidos)); else fecharFolha();
    aviso(t(r.erro ? 'app.cartucho.nao_achou' : bloquear ? 'app.cartucho.bloqueado' : 'app.cartucho.recusado'), 'erro');
  } catch (e) { falhou(e); } finally { gravando = false; }
}
// Grava a unidade e o intervalo só dos livros que mudaram em relação ao estado (#473). Devolve { ok } ou o primeiro { erro }.
async function gravarUnidades(ed) {
  const r = D.roteiro(E, ed.id); let ult = { ok: true };
  for (const l of r.estado_app.livros) {
    const u = ed.unidades[l.livro_id]; if (!u) continue;
    const antes = [l.secao || '', l.pag_de ? String(l.pag_de) : '', l.pag_ate ? String(l.pag_ate) : ''], agora = [u.unidade.trim(), u.de, u.ate];
    if (antes.join('|') === agora.join('|')) continue;
    ult = await mudarUnidadeLivro(acesso, { livro: l.livro_id, unidade: agora[0] || null, de: agora[1] ? +agora[1] : null, ate: agora[2] ? +agora[2] : null });
    if (ult.erro) return ult;
  }
  return ult;
}
// #2347 · O servidor agrupa por livro e dia de chegada. A escolha só vive nesta sessão.
function diaPendenteReader() {
  if (!acesso?.sessao || acesso.chave || !comBanco() || V.diasReader?.conta !== geracaoConta) return null;
  return V.diasReader.itens[0] || null;
}
async function consultarDiasReader() {
  if (!acesso?.sessao || acesso.chave || !comBanco() || V.aba !== 'painel' || V.cad || diaPendenteReader()?.enviando) return;
  const anterior = diaPendenteReader();
  const consulta = V.diasReader = { conta: geracaoConta, itens: V.diasReader?.itens || [] };
  try {
    const lista = await chamarAcao(acesso, 'reader_dias_pendentes');
    if (consulta !== V.diasReader || consulta.conta !== geracaoConta || !Array.isArray(lista)) return;
    const itens = lista.map(({ livro_id, desde, recebido }) => ({ livro_id, desde, recebido }));
    // Uma sincronização não troca a pergunta sob o dedo nem apaga uma data escolhida.
    const i = anterior ? itens.findIndex(x => x.livro_id === anterior.livro_id && x.recebido === anterior.recebido) : -1;
    if (i >= 0) {
      const [mesmoLivro] = itens.splice(i, 1);
      itens.unshift({ ...anterior, ...mesmoLivro });
    }
    consulta.itens = itens;
    if (V.aba === 'painel' && !V.cad && (anterior || itens.length)) desenhar(true);
  } catch { /* Sem rede, preserve a pergunta. A próxima leitura do Painel tenta de novo. */ }
}
document.addEventListener('input', e => {
  if (e.target.id !== 'diaReader') return;
  const item = diaPendenteReader();
  if (item && !item.enviando) item.dia = e.target.value;
});
async function responderDiaReader(contar) {
  const item = diaPendenteReader(), campo = $('#diaReader');
  if (!item || item.enviando || !campo || V.aba !== 'painel' || V.cad) return;
  if (contar && !campo.reportValidity()) return;
  const dia = contar ? campo.value : null;
  const envio = V.diasReader = { conta: geracaoConta, itens: V.diasReader.itens };
  const atual = () => envio === V.diasReader && envio.conta === geracaoConta;
  item.enviando = true; item.erro = ''; desenhar(true);
  try {
    const r = await chamarAcao(acesso, 'reader_dia_confirmar', { livro_id: item.livro_id, recebido: item.recebido, dia });
    if (!atual()) return;
    if (r?.erro === 'dia_invalido') {
      item.desde = r.desde; item.dia = r.ate;
      item.erro = t('app.dia_reader.intervalo', { desde: T.dataReader(r.desde), ate: T.dataReader(r.ate) });
      return;
    }
    const resolvido = r?.erro === 'nao_encontrado';
    if (!resolvido && r?.ok !== true) throw new Error('dia_reader');
    envio.itens.shift();
    if (V.aba === 'painel') desenhar(true);
    aviso(t(resolvido ? 'app.dia_reader.resolvido' : r.contado ? 'app.dia_reader.contado' : 'app.dia_reader.descartado'));
    await fila;
    if (atual() && await lerDoBanco()) desenhar(true);
  } catch {
    if (atual()) item.erro = t('app.dia_reader.falha');
  } finally {
    item.enviando = false;
    if (atual() && V.aba === 'painel') desenhar(true);
  }
}

async function reler(manterRolagem = false) { await fila; if (await lerDoBanco()) desenhar(manterRolagem); }

// Sincronia automática entre dispositivos (sem botão): ao voltar para a tela, ao voltar a rede e de tempos em tempos com a tela à vista.
// Em silêncio (sem aviso se falhar) e sem atrapalhar: não roda gravando, com folha aberta, editando campo, roteiro novo/editor ou sem sessão pronta.
const SINCRONIA_MIN = 30000, SINCRONIA_CICLO = 120000;
let sincEm = 0, sincSinal = null, sincRodando = false;
const sincFalhas = contadorDeFalhas(localStorage, 'sincronia falhou', 3);   // #1895: 3 falhas seguidas entram no diagnóstico (sem aviso na tela)
const semVez = () => gravando || document.hidden || !!$('#folha.on') || V.novo || V.ed || V.cad
  || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
async function sincAuto(forcar = false) {
  if (!comBanco() || sincRodando || semVez() || (!forcar && Date.now() - sincEm < SINCRONIA_MIN)) return false;
  sincRodando = true; sincEm = Date.now();
  const sessao = acesso, estado = E, pendentes = fila;
  const podeAtualizar = () => acesso === sessao && E === estado && fila === pendentes && !semVez();
  try {
    await pendentes;
    if (!podeAtualizar()) return false;
    let r = await estadoMudou(sessao, sincSinal);
    sincFalhas.ok();
    // Sem ETag o GET condicional não entrega o pacote (#848): relê o estado completo. O servidor vence (#2217, #2246).
    if (!r.estado && !r.igual) {
      const saida = {};
      r = { estado: await buscarEstado(sessao, undefined, saida), hash: saida.hash || r.hash || null, igual: false };
    }
    // Se a tela ficou ocupada, guarde a revisão anterior e tente de novo no próximo ciclo.
    // A lista de dias do Reader é uma consulta à parte, mesmo quando o estado responde 304.
    if (r.igual && V.aba === 'painel' && podeAtualizar()) consultarDiasReader();
    if (!r.estado || !podeAtualizar()) return false;
    const cartOk = cartuchosLiberados(), rec = cartOk ? await cartuchosRecebidos(sessao).catch(() => null) : null;
    if (!podeAtualizar()) return false;
    aplicarEstadoDoBanco(r.estado, r.hash, cartOk, rec);
    desenhar(true);
    return true;
  } catch (e) {
    if (acesso !== sessao) return false;
    if (e.codigo === 'sessao') { encerrarAcesso('sessao'); return false; }
    if (e.codigo === 'chave' && sessao.chave) return tentarSessaoSalva();
    sincFalhas.falhou(codigoDeFalha('sinc', e));
  } finally { sincRodando = false; }
  return false;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) sincAuto(); });
window.addEventListener('online', () => sincAuto(true));
window.addEventListener('focus', () => sincAuto());
setInterval(() => sincAuto(true), SINCRONIA_CICLO);
// Outra aba gravou o estado ou o switch: relê o servidor na hora (e de novo depois, se a gravação ainda estava em voo).
let sincOutraAba = 0;
window.addEventListener('storage', (ev) => {
  if (!ev || (ev.key !== 'flipkin.estado' && ev.key !== 'traca.ligada')) return;
  sincAuto(true);
  clearTimeout(sincOutraAba);
  sincOutraAba = setTimeout(() => sincAuto(true), 1500);
});
const avisoEnvioBloqueado = () => aviso(t('app.denuncia.envio_bloqueado.titulo') + ' ' + t('app.denuncia.envio_bloqueado.texto'), 'erro');   // #1758: sem "Tentar de novo"
const falhou = (e) => aviso(t(e && e.codigo === 'chave' ? 'app.ajustes.chave_recusada' : 'app.banco.registro_falhou'), 'erro');

// ---------- roteiro novo ----------
// Rascunho (#938): guardado neste aparelho a cada mudança; o roteiro só nasce em "Criar roteiro".
const novoModelo = () => ({ passo: 1, nome: '', prazo: '', livros: [], secoes: RR.secoesIniciais(), busca: '', tipo: 'leitura', materia: '', curso: '', semestre: '', item: null });
const acharParaRascunho = (id) => { const b = D.livro(E, id) || E.catalogo.find((x) => x.id === id); return b ? { titulo: b.titulo, autor: b.autor, paginas: b.paginas, pais: b.pais } : null; };
// A tela pode fechar e reabrir antes da resposta. Só a cópia enviada pertence a este pedido.
let criacaoPendente = null;
function copiaDoRascunho() {
  try { return localStorage.getItem('flipkin.rascunho.roteiro.v1'); } catch { return null; }
}
function guardarRascunho() {
  const n = V.novo;
  if (!n || n.criando || n.criado || V.aba !== 'roteiro' || V.sub !== 'novo') return;
  n.copiaSalva = RR.guardar(localStorage, n, Date.now(), donoDoAcesso(acesso)) ? copiaDoRascunho() : null;
}
// Redesenha a tela e a folha "Adicionar livro" sem perder a rolagem nem trocar o campo em uso.
const selecaoDeLivros = () => V.adicionarAoRoteiro || V.novo;
const focarBuscaAdicionar = () => $('#folha [data-campo="novo_busca"]')?.focus({ preventScroll: true });
function reabrirAdicionar() {
  const folha = $('#folha'), st = folha.scrollTop, sg = $('.add-grade', folha)?.scrollTop, html = T.novoAdicionarFolha(E, selecaoDeLivros());
  if (!trocarResultadosDaBusca(folha, html)) abrirFolha(html);
  folha.scrollTop = st; const g = $('.add-grade', folha); if (g && sg) g.scrollTop = sg;
}
function redesNovo() { desenhar(true); if (selecaoDeLivros()?.folha && $('#folha.on')) reabrirAdicionar(); }
const livroDoCatalogo = (id) => { const l = D.livro(E, id), c = E.catalogo.find((x) => x.id === id), b = l || c; return b ? { id, titulo: b.titulo, autor: b.autor, paginas: b.paginas, pais: b.pais } : null; };
function abrirAdicaoAoRoteiro(id, voltarAoEditor) {
  const r = D.roteiro(E, id);
  if (!comBanco() || gravando || !r || r.cartucho.estado === 'concluido') return;
  const n = V.adicionarAoRoteiro = { ...novoModelo(), tipo: r.tipo || 'leitura', roteiro: id, folha: true, voltarAoEditor };
  abrirFolha(T.novoAdicionarFolha(E, n)); focarBuscaAdicionar();
}
async function incluirLivroExistente(n, livro) {
  const r = await incluirNoRoteiro(acesso, { roteiro: n.roteiro, livros: [livro] });
  await reler();
  if (r.erro) {
    if (V.adicionarAoRoteiro === n) reabrirAdicionar();
    return aviso(t('app.editor.recusado'), 'erro');
  }
  if (V.adicionarAoRoteiro !== n) return;
  if (n.voltarAoEditor) {
    V.ed.incluir = V.ed.incluir.filter((id) => id !== livro);
    V.ed.unidades[livro] = { unidade: '', de: '', ate: '' };
    fecharFolha();
    abrirFolha(T.editarRoteiro(E, V.ed));
  } else fecharFolha(true);
  aviso(t('app.novo.add_feito'), 'ok');
}
// Adicionar livro no passo "Livros" (#624): cria o livro avulso no banco, traz as páginas e a capa da busca e já o escolhe para o roteiro.
async function adicionarLivro(d) {
  const n = selecaoDeLivros(); if (!n || gravando || !comBanco()) return;
  const paginas = +d.paginas;
  if (!String(d.titulo || '').trim()) return marcarErro('[data-campo="novo_add_titulo"]', t('app.novo.item_invalido'));
  if (!Number.isInteger(paginas) || paginas < 1 || paginas > 20000) return marcarErro('[data-campo="novo_add_paginas"]', t('app.novo.item_invalido'));
  gravando = true;
  try {
    const r = await criarLivro(acesso, { titulo: d.titulo.trim(), autor: String(d.autor || '').trim() || null, paginas, isbn13: d.isbn13 || null });
    if (r.erro && r.erro !== 'ja_existe') return aviso(t('app.novo.item_invalido'), 'erro');
    if (n.roteiro && r.livro) return await incluirLivroExistente(n, r.livro);
    await reler();
    if (r.livro) { const l = D.livro(E, r.livro); if (l) RR.adicionarLivro(n, { id: r.livro, titulo: l.titulo, autor: l.autor, paginas: l.paginas, pais: l.pais }, n.alvo); }
    // País do autor pela ficha por IA (#801): o livro novo passa pela mesma ficha (o servidor confere o aceite de IA e só preenche obra sem país).
    if (r.livro) { const l0 = D.livro(E, r.livro); if (l0 && !l0.pais_autor) fichaDoLivro(acesso, r.livro, linguaAtual()).then((f) => { const l = D.livro(E, r.livro); if (f && f.pais_autor_ia && l && !l.pais_autor) { l.pais_autor = f.pais_autor_ia; l.pais = f.pais_autor_ia; l.pais_autor_fonte = 'ia'; const x = V.novo && V.novo.livros.find((y) => y.id === r.livro); if (x) x.pais = f.pais_autor_ia; } }).catch(() => {}); }
    n.achar = null; n.busca = ''; aviso(t(r.erro === 'ja_existe' ? 'app.novo.add_ja_existe' : 'app.novo.add_feito'), r.erro === 'ja_existe' ? 'neutro' : 'ok'); redesNovo();
  } catch (e) { falhou(e); } finally { gravando = false; }
}
function validarMateriaNova() {
  if (V.novo.tipo !== 'estudo' || V.novo.materia.trim()) return true;
  // Rascunhos antigos podem chegar à revisão sem a matéria.
  if (V.novo.passo !== 1) { V.novo.passo = 1; desenhar(); }
  marcarErro('[data-campo="novo_materia"]', t('app.editor.sem_materia'));
  $('[data-campo="novo_materia"]')?.scrollIntoView({ block: 'center' });
  return false;
}
function passoNovo(a) {
  if (!V.novo || V.novo.criado || V.novo.criando) return;
  if (+a > V.novo.passo && !validarMateriaNova()) return;
  V.novo.passo = +a; desenhar();
}
async function criarRoteiro() {
  const novo = V.novo;
  if (!novo || novo.criado || novo.criando || novo.passo !== 3 || !validarMateriaNova()) return;
  let r;
  const nome = nomeAoCriarRoteiro(V.novo.nome, E, t);
  if (comBanco()) {
    if (gravando) return;
    const conta = geracaoConta, copia = novo.copiaSalva;
    criacaoPendente = { novo, copia, conta };
    gravando = novo.criando = true;
    try {
      const res = await criarRoteiroNoBanco(acesso, { nome, prazo: V.novo.prazo || null, livros: V.novo.livros.map((l) => l.id) });
      if (conta !== geracaoConta) return;
      if (res.erro) return aviso(t(res.erro === 'prazo_passado' ? 'app.banco.prazo_passado' : 'app.banco.registro_falhou'), 'erro');
      novo.criado = res.roteiro;
      if (copia && copia === copiaDoRascunho()) {
        RR.descartar(localStorage);
        // A folha do rascunho pode já ter sido fechada (V.rasc fica): nunca fecha outra folha.
        if (V.rasc?.novo === novo) { V.rasc = null; if ($('#folha.on [data-acao=n_rasc_continuar]')) fecharFolha(); }
      }
      for (const g of RR.secoesParaGravar(novo)) { const u = await mudarUnidadeLivro(acesso, g); if (u.erro) { aviso(t('app.banco.registro_falhou'), 'erro'); break; } }   // as seções do passo 2
      if (novo.tipo === 'estudo') {   // #471: o tipo vai logo depois de criar (a matéria é obrigatória no estudo)
        const ti = await mudarTipoRoteiro(acesso, { roteiro: res.roteiro, tipo: 'estudo', materia: novo.materia.trim(), curso: novo.curso.trim() || null, semestre: novo.semestre.trim() || null });
        if (ti.erro) aviso(t('app.banco.registro_falhou'), 'erro');
      }
      await fila; if (!(await lerDoBanco())) return; r = D.roteiro(E, res.roteiro); if (!r) return aviso(t('app.banco.registro_falhou'), 'erro');
    } catch (e) { return falhou(e); } finally {
      criacaoPendente = null;
      gravando = novo.criando = false;
      // Mesmo se a releitura falhar, não oferecer criar novamente um roteiro já gravado.
      if (novo.criado && novo === V.novo && !r) desenhar();
    }
  } else { r = D.criarRoteiro(E, { ...V.novo, nome }); salvar(); novo.criado = r.id; RR.descartar(localStorage); }
  if (novo !== V.novo) return;
  if (!E.console.pilhas) { V.novo = null; V.rot = r.id; asRoteiroSalvo(); ir('roteiro'); return aviso(t('app.novo.criado'), 'ok'); }
  desenhar();
  const caixa = $('#sorteio');
  if (!caixa) return;
  const lacrado = Array.from(caixa.childNodes);
  for (let k = 0; k < 15; k++) {                                   // o sorteio do pet: cartuchos passando, e o lacrado fica
    caixa.innerHTML = cartucho({ ...T.dadosCartucho(E, r, textos), especie: ESPECIES[k % ESPECIES.length], semente: r.cartucho.semente + k });
    await new Promise((ok) => setTimeout(ok, 110));
    if (!caixa.isConnected) return;
  }
  caixa.replaceChildren(...lacrado);
  aviso(t('app.novo.lacrado', { n: String(r.cartucho.numero).padStart(3, '0') }), 'ok');
}

// ---------- notas e citações ----------
const ESPERA_APAGAR = 5000;   // ms: o aviso de apagar citação fica pelo menos 5 s antes de o botão acender (#810)
// Contador de caracteres da citação (teto de 1.000): avisa perto do teto, sem esperar o salvar.
// Guardar só acende com texto; o aviso diz por quê (#811).
function avisoNotaVazia() {
  if (!V.nova || V.nova.tipo !== 'nota') return;
  const n = String(V.nova.texto || '').trim().length, vazio = !n, longa = n > TETO_NOTA, b = $('#folha [data-acao="salvar_nova"]'), msg = $('#nova_aviso');
  if (b) b.disabled = vazio || longa;
  if (msg) {   // cartão com ícone "i" só quando há o que dizer; a região segue no lugar para o leitor de tela anunciar
    const txt = vazio ? t('app.nova.guardar_vazio') : longa ? t('app.nova.nota_longa', { n: num(n), max: num(TETO_NOTA) }) : '';
    if (txt !== (msg.dataset.txt || '')) { msg.dataset.txt = txt; msg.innerHTML = txt ? `<span class="ed-i" aria-hidden="true">${T.icone('info', '#c9cfa0')}</span><span></span>` : ''; if (txt) msg.lastChild.textContent = txt; }
    msg.hidden = !txt; msg.classList.toggle('erro', longa);
  }
}
function contarCitacao() {
  const el = $('#folha [data-contador="nova_texto"]'); if (!el || !V.nova) return;
  const n = String(V.nova.texto || '').length; el.textContent = t('app.nova.contador', { n: num(n), max: num(D.TETO_CITACAO) });
  el.classList.toggle('erro', n > D.TETO_CITACAO);
}
// ---------- nota por voz e editor (#811) ----------
// O áudio só existe na memória desta folha: vai à função plataforma, que devolve o texto, e some quando a nota recebe o texto,
// quando a pessoa cancela ou fecha a folha. Se a transcrição falha, ele fica para "Tentar de novo" sem gravar outra vez.
// As ondas (#891) só leem o volume do microfone (AudioContext + AnalyserNode, sem destino de saída) para mexer nas barras;
// nenhuma amostra é guardada nem enviada. O contexto nasce no gesto do clique (iOS) e fecha junto com o microfone.
const MAX_VOZ_S = 60;
let gravador = null, contextoVoz = null;
// Sons de início e fim da gravação (#912): contexto próprio, criado/retomado no clique; respeita o interruptor Sons de Ajustes.
const somVoz = criarSom({ criarContexto: () => new (globalThis.AudioContext || globalThis.webkitAudioContext)(), ligado: () => sonsLigados(globalThis.localStorage) });
function abrirContextoVoz() {   // chamado direto do clique, antes de qualquer await: no iOS o contexto só toca se nasce no gesto
  if (contextoVoz) return;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
  try { contextoVoz = new AC(); if (contextoVoz.resume) contextoVoz.resume().catch(() => {}); } catch (e) { contextoVoz = null; return; }
  vigiarFolhaVoz();
}
let vigiaFolhaVoz = null;   // um contexto só por vez; se a folha fecha sem gravar (ou parada no aceite), ele fecha junto
function vigiarFolhaVoz() {
  const f = globalThis.MutationObserver && $('#folha'); if (!f || vigiaFolhaVoz) return;
  vigiaFolhaVoz = new MutationObserver(() => {
    if (f.classList.contains('on')) return;
    const v = V.nova && V.nova.voz; if (v && v.estado === 'escrevendo') { v.abortar(); V.nova.voz = null; }   // fechar aborta o envio em curso, mesmo que a folha reabra (#2511)
    if (!gravador && contextoVoz) fecharContextoVoz(contextoVoz);
  });
  vigiaFolhaVoz.observe(f, { attributes: true, attributeFilter: ['class'] });
}
function fecharContextoVoz(c) { if (c === contextoVoz) contextoVoz = null; try { if (c && c.state !== 'closed') c.close().catch(() => {}); } catch (e) { /* já fechado */ } }
const semMovimento = () => !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function capturarBarras() { if (gravador) gravador.barras = [...document.querySelectorAll('#folha .voz-ondas i')]; }
function pararOndas(g) { if (g && g.raf) { cancelAnimationFrame(g.raf); g.raf = 0; } }
function animarOndas(g) {
  pararOndas(g);
  if (!g || !g.analisador || semMovimento()) return;
  const dados = new Uint8Array(g.analisador.fftSize);
  const passo = (agora) => {
    if (gravador !== g || g.rec.state !== 'recording') { g.raf = 0; return; }
    g.analisador.getByteTimeDomainData(dados);
    g.nivel = Math.max(nivelDoVolume(dados), (g.nivel || 0) * 0.85);   // sobe na hora e desce devagar
    const h = alturas(g.nivel, agora);
    (g.barras || []).forEach((b, i) => { if (b.isConnected) b.style.transform = `scaleY(${h[i].toFixed(3)})`; });
    g.raf = requestAnimationFrame(passo);
  };
  g.raf = requestAnimationFrame(passo);
}
let micVoz = null;
function vozSemSuporteAgora() {
  const md = globalThis.navigator && navigator.mediaDevices;
  return !md || !md.getUserMedia || typeof MediaRecorder === 'undefined';
}
async function lerMicVoz() {
  try {
    if (!navigator.permissions || typeof navigator.permissions.query !== 'function') return;
    const s = await navigator.permissions.query({ name: 'microphone' });
    micVoz = s.state;
    s.onchange = () => { micVoz = s.state; atualizarMicNota(); };
  } catch { micVoz = null; }
}
function marcarVozAntes(n) {
  if (!n || n.id || n.tipo === 'citacao') return;
  n.vozSemConta = !comBanco() || !acesso || !acesso.sessao;
  n.vozSemSuporte = vozSemSuporteAgora();
  n.micNegado = micVoz === 'denied';
}
function atualizarMicNota() {
  if (!notaNovaNaFolha() || V.nova.micNegado === (micVoz === 'denied')) return;
  const editando = document.activeElement === campoNota();
  if (editando) lembrarSelecao();
  redesenharNova(editando);
}
function notaNovaNaFolha() {
  return !!(V.nova && !V.nova.id && V.nova.tipo !== 'citacao' && folhaAberta() && $('#folha [data-campo="nova_texto"]'));
}
function marcarAceiteVoz(qual) {
  if (typeof T === 'undefined' || typeof T.usarAceites !== 'function') return;
  const bruto = typeof T.aceiteBruto === 'function' ? T.aceiteBruto() : null;
  const base = bruto && bruto.recursos ? bruto : { recursos: {}, menor: false };
  const atual = (base.recursos && base.recursos[qual]) || {};
  T.usarAceites({ ...base, recursos: { ...base.recursos, [qual]: { ...atual, ativo: true, precisa_renovar: false } } });
}
function redesenharNova(focar = false) {
  if (!V.nova) return;
  marcarVozAntes(V.nova);
  if (V.nova.foto) { V.nova.foto.temFoto = !!fotoCf; V.nova.foto.vista = vistaCf(V.nova.foto); }
  abrirFolha(T.novaNota(E, V.nova));
  capturarBarras();   // o redesenho troca os elementos: as barras novas entram na animação
  if (V.nova.foto) {
    montarFoto();
    if (V.nova.foto.passo === 'conferir' && V.nova.foto.linhas && V.nova.foto.textoIA == null && PVT) PVT.montarPrevia($('#folha'), { cf: V.nova.foto, RF, commit: commitPrevia });   // #1765
    agendarRascunho();
    if (V.nova.foto.sair) {
      const veu = $('#folha .cf-sair-veu');
      if (veu) {
        // circularTab da folha já exclui os controles inertes.
        for (const el of veu.parentElement.children) if (el !== veu) el.inert = true;
        veu.querySelector('[data-foco-cf]').focus({ preventScroll: true });
        return;
      }
    }
    const chavePasso = V.nova.foto.passo + ':' + (V.nova.foto.ia ? V.nova.foto.ia.estado : '') + ':' + V.nova.foto.guia + ':' + !!V.nova.foto.sair + !!V.nova.foto.retomar;
    if (chavePasso !== passoCfVisto) { passoCfVisto = chavePasso; const a = $('#folha [data-foco-cf]'), h = a || $('#cfTitulo'); if (h) { h.focus({ preventScroll: true }); if (a) a.scrollIntoView({ block: 'center' }); } }   // #1651: o aviso da IA ou o interruptor recebem o foco   // o leitor de tela anuncia o passo novo
  }
  if (V.nova.voz && V.nova.voz.estado === 'erro') cartaoDeErroVisivel(true); else folhaSemReserva();
  if (focar) { const c = campoNota(); if (c) { c.focus({ preventScroll: true }); const fim = lerDom(c).doc.s.length, s = V.nova.sel || { ini: fim, fim }; posicionar(c, s.ini, s.fim); } }
}
// O cartão de erro da voz (Gravar de novo, Prefiro escrever) não pode ficar sob o teclado nem sob a barra do iOS (#917):
// fecha o teclado, reserva embaixo o espaço que a janela visível perdeu e rola o cartão para dentro da área visível.
function folhaSemReserva() { const f = $('#folha'); if (f) f.style.paddingBottom = ''; }
function cartaoDeErroVisivel(fechar) {
  const f = $('#folha'), cartao = f && f.querySelector('.voz-caixa.erro'); if (!cartao) return folhaSemReserva();
  if (fechar) { const a = document.activeElement; if (a && f.contains(a) && a !== f && a.blur && (a.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))) a.blur(); }
  const vv = globalThis.visualViewport;
  const coberta = alturaCoberta(innerHeight, vv);
  f.style.paddingBottom = coberta ? `calc(26px + ${coberta}px)` : '';
  const d = rolagemParaVer(cartao.getBoundingClientRect(), vv ? { offsetTop: vv.offsetTop, height: vv.height } : { offsetTop: 0, height: innerHeight });
  if (d) f.scrollTop += d;
}
if (globalThis.visualViewport) { const ajusta = () => { if (V.nova && V.nova.voz && V.nova.voz.estado === 'erro') cartaoDeErroVisivel(false); }; visualViewport.addEventListener('resize', ajusta); visualViewport.addEventListener('scroll', ajusta); }
// ---------- campo editável da nota (#892) ----------
// O campo é um contenteditable com b, i e u de verdade. O que se grava é o markdown (**, *, ++): lerDom lê só texto e as três marcas.
// Colar e soltar entram só como texto puro; Enter vira <br>; desfazer e refazer são os do navegador (execCommand mantém a pilha).
const campoNota = () => $('#folha [data-campo="nova_texto"]');
const selecaoDe = (c) => {
  const sel = globalThis.getSelection && getSelection(); if (!c || !sel || !sel.rangeCount || !c.contains(sel.anchorNode)) return null;
  const r = lerDom(c, [{ no: sel.anchorNode, desloc: sel.anchorOffset }, { no: sel.focusNode, desloc: sel.focusOffset }]).pos;
  return { ini: Math.min(r[0], r[1]), fim: Math.max(r[0], r[1]) };
};
function posicionar(c, ini, fim) {
  const sel = globalThis.getSelection && getSelection(); if (!sel) return;
  const a = noNaPosicao(c, ini), b = noNaPosicao(c, fim), r = document.createRange();
  try { r.setStart(a.no, a.desloc); r.setEnd(b.no, b.desloc); sel.removeAllRanges(); sel.addRange(r); } catch (e) { /* posição fora do campo: o cursor fica onde está */ }
}
function lembrarSelecao() { const c = campoNota(), s = selecaoDe(c); if (s && V.nova) V.nova.sel = s; }
const LISTA_BRANCA = 'b,strong,i,em,u,br,div,p,span';
function sincronizarNota(c) {   // lê o campo, grava o markdown e atualiza o aviso; elemento fora da lista branca (soltou ou o navegador criou) refaz o campo
  if (!V.nova || !c) return;
  const s = selecaoDe(c), { doc } = lerDom(c);
  V.nova.texto = paraMd(doc); if (s) V.nova.sel = s;
  if (c.querySelector(`*:not(${LISTA_BRANCA.split(',').join('):not(')})`)) { const sx = V.nova.sel; c.innerHTML = htmlDoCampo(doc); if (sx) posicionar(c, sx.ini, sx.fim); }
  if (!doc.s && c.firstChild) c.textContent = '';   // sem texto o campo fica vazio de verdade (aparece a dica)
  limparErro(c); avisoNotaVazia(); atualizarBarra(); cursorVisivel(c);
}
function atualizarBarra() {
  for (const b of document.querySelectorAll('#folha .ed-marca')) {
    let on = false; try { on = document.queryCommandState({ negrito: 'bold', italico: 'italic', sublinhado: 'underline' }[b.dataset.arg]); } catch (e) { on = false; }
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
}
function inserirTexto(c, texto) {   // texto puro, linha a linha (a quebra é <br>, nunca um bloco)
  const partes = String(texto || '').replace(/\r\n?/g, '\n').split('\n');
  partes.forEach((p, k) => { if (k) document.execCommand('insertLineBreak'); if (p) document.execCommand('insertText', false, p); });
}
// Teclado aberto: o campo rola até o cursor e, se o teclado cobre o cursor, a folha rola também (visualViewport onde existe).
function cursorVisivel(c) {
  const sel = globalThis.getSelection && getSelection(); if (!c || !sel || !sel.rangeCount || !c.contains(sel.anchorNode)) return;
  const r0 = sel.getRangeAt(0).cloneRange(); r0.collapse(false);
  let r = r0.getBoundingClientRect();
  if (!r.height) { const e = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement; if (!e) return; r = e.getBoundingClientRect(); }
  const cr = c.getBoundingClientRect();
  if (r.bottom > cr.bottom - 4) c.scrollTop += r.bottom - cr.bottom + 8; else if (r.top < cr.top + 4) c.scrollTop -= cr.top - r.top + 8;
  const vv = globalThis.visualViewport, base = vv ? vv.offsetTop + vv.height : innerHeight, f = $('#folha');
  const r2 = (() => { const q = r0.getBoundingClientRect(); return q.height ? q : r; })();
  if (f && r2.bottom > base - 8) f.scrollTop += r2.bottom - base + 16;
}
if (globalThis.visualViewport) visualViewport.addEventListener('resize', () => { const c = campoNota(); if (c && document.activeElement === c) cursorVisivel(c); });
let faixaNota = null;   // a seleção do campo, para o botão acionado pelo teclado ou pelo toque (que podem tirá-la do campo)
let toqueNaBarra = 0;   // instante do último toque num botão B I U: a seleção que o iOS desfaz nesse toque não vale como nova
const noBotaoFmt = (e) => e.target && e.target.closest && e.target.closest('.ed-barra [data-acao="ed_fmt"]');
function guardarFaixa() {
  const c = campoNota(), sel = globalThis.getSelection && getSelection();
  if (c && sel && sel.rangeCount && c.contains(sel.anchorNode)) faixaNota = sel.getRangeAt(0).cloneRange();
}
document.addEventListener('selectionchange', () => {
  if (Date.now() - toqueNaBarra < 700) return;   // o toque no botão não troca a seleção guardada
  const c = campoNota(), sel = globalThis.getSelection && getSelection();
  if (c && sel && sel.rangeCount && c.contains(sel.anchorNode)) { guardarFaixa(); atualizarBarra(); }
});
// O botão não tira o foco nem a seleção do campo. No iOS o preventDefault de mousedown e pointerdown não basta: o toque
// desfaz a seleção antes do clique. Por isso a seleção é guardada no primeiro sinal do toque (touchstart, pointerdown, mousedown),
// e ed_fmt a devolve ao campo antes do execCommand.
for (const ev of ['touchstart', 'pointerdown', 'mousedown']) document.addEventListener(ev, (e) => {
  if (!noBotaoFmt(e)) return;
  if (ev !== 'mousedown' || Date.now() - toqueNaBarra >= 700) guardarFaixa();   // o mousedown do iOS vem depois do toque, com a seleção já desfeita
  toqueNaBarra = Date.now();
  if (ev !== 'touchstart' && e.cancelable) e.preventDefault();
}, { passive: false, capture: true });
document.addEventListener('beforeinput', (e) => {
  const c = e.target.closest && e.target.closest('.ed-campo'); if (!c) return;
  if (e.inputType === 'insertParagraph') { e.preventDefault(); document.execCommand('insertLineBreak'); }
});
document.addEventListener('paste', (e) => {
  const c = e.target.closest && e.target.closest('.ed-campo'); if (!c) return;
  e.preventDefault(); const txt = e.clipboardData && e.clipboardData.getData('text/plain'); if (txt) inserirTexto(c, txt);   // nada de HTML: só o texto
});
for (const ev of ['drop', 'dragover']) document.addEventListener(ev, (e) => { if (e.target.closest && e.target.closest('.ed-campo')) e.preventDefault(); });
const segundosGravados = (g) => (g ? g.acumulado + (g.rec.state === 'recording' ? (Date.now() - g.desde) / 1000 : 0) : 0);
function soltarMicrofone(g) {
  if (!g) return; clearInterval(g.timer); pararOndas(g); fecharContextoVoz(g.contexto); sessaoAudio('auto');
  try { g.stream.getTracks().forEach((x) => x.stop()); } catch (e) { /* já parado */ }
  if (gravador === g) gravador = null;
}
function cancelarGravacao() {
  const g = gravador; if (!g) return fecharContextoVoz(contextoVoz); g.cancelado = true;
  if (g.rec.state !== 'inactive') g.rec.stop(); else soltarMicrofone(g);
}
// Como o console: o iOS só deixa o microfone abrir com a sessão de áudio em play-and-record, e volta a "auto" ao soltar (o som do app sai no alto-falante).
function sessaoAudio(tipo) { try { if (navigator.audioSession && navigator.audioSession.type !== tipo) navigator.audioSession.type = tipo; } catch (e) { /* Safari antigo */ } }
// #2487: depois de uma espera, só se grava, redesenha ou reenvia se a nota e a etapa de voz são as mesmas e o cartão segue na tela.
// Cartão fora da tela (folha fechada ou trocada) vale como recusa: a fala é descartada e nada reabre.
function vozAbandonada(n, etapa) {
  if (V.nova !== n || n.voz !== etapa) return true;   // "Agora não", Cancelar, Escrever, outra nota ou nova tentativa: o que há agora não é deste pedido
  if ($('#folha.on .voz-caixa')) return false;
  n.voz = null; fecharContextoVoz(contextoVoz); return true;
}
async function comecarGravacao() {
  const n = V.nova; if (!n) return;
  const md = globalThis.navigator && navigator.mediaDevices;
  if (!md || !md.getUserMedia || typeof MediaRecorder === 'undefined') { fecharContextoVoz(contextoVoz); n.voz = { estado: 'erro', codigo: 'sem_suporte', motivo: !md || !md.getUserMedia ? 'mic_semapi' : 'rec_semapi' }; return redesenharNova(); }
  const espera = { estado: 'preparando' }; n.voz = espera; redesenharNova();   // sinal na hora: o navegador pode demorar a perguntar do microfone
  let stream;
  try { stream = await somAntesDoMicrofone(somVoz, () => { if (vozAbandonada(n, espera)) throw new Error('abandonada'); sessaoAudio('play-and-record'); return md.getUserMedia({ audio: true }); }); } catch (e) { sessaoAudio('auto'); fecharContextoVoz(contextoVoz); if (!vozAbandonada(n, espera)) { n.voz = { estado: 'erro', codigo: 'microfone', motivo: codigoDeFalha('mic', e) }; redesenharNova(); } return; }
  if (vozAbandonada(n, espera)) { stream.getTracks().forEach((x) => x.stop()); sessaoAudio('auto'); fecharContextoVoz(contextoVoz); return; }   // a pessoa cancelou ou fechou a folha enquanto o microfone abria
  let rec;   // o mesmo gravador do console, que funciona no iPhone: formato e taxa do próprio aparelho, sem mimeType forçado
  try { rec = new MediaRecorder(stream); } catch (e) { stream.getTracks().forEach((x) => x.stop()); sessaoAudio('auto'); fecharContextoVoz(contextoVoz); n.voz = { estado: 'erro', codigo: 'sem_suporte', motivo: codigoDeFalha('rec_criar', e) }; return redesenharNova(); }
  const g = { rec, stream, contexto: null, analisador: null, barras: [], raf: 0, nivel: 0, partes: [], desde: Date.now(), acumulado: 0, timer: null, cancelado: false };
  const gravacao = { estado: 'gravando', segundos: 0, max: MAX_VOZ_S };
  rec.ondataavailable = (e) => { if (e.data && e.data.size) g.partes.push(e.data); };
  rec.onstop = () => {
    soltarMicrofone(g);
    if (g.cancelado || vozAbandonada(n, gravacao)) return;
    somVoz.tocar('fim');   // depois de o microfone ser solto: nunca entra no áudio; a transcrição não espera por ele
    enviarVoz(new Blob(g.partes, { type: (g.partes[0] && g.partes[0].type) || (rec.mimeType || 'audio/webm').split(';')[0] }));   // o tipo do primeiro pedaço, como o console
  };
  rec.onerror = (ev) => { const era = gravador === g; soltarMicrofone(g); if (era && !g.cancelado && !vozAbandonada(n, gravacao)) { n.voz = { estado: 'erro', codigo: 'sem_suporte', motivo: codigoDeFalha('rec_erro', ev && ev.error) }; redesenharNova(); } };
  try { rec.start(); } catch (e) { soltarMicrofone(g); n.voz = { estado: 'erro', codigo: 'sem_suporte', motivo: codigoDeFalha('rec_iniciar', e) }; return redesenharNova(); }   // sem isto o gravador ficava preso e a tela não reagia mais
  gravador = g;
  try {   // ondas: sem o contexto a gravação segue igual, só sem as barras mexendo
    abrirContextoVoz(); g.contexto = contextoVoz;
    if (g.contexto) { g.analisador = g.contexto.createAnalyser(); g.analisador.fftSize = 256; g.contexto.createMediaStreamSource(stream).connect(g.analisador); }
  } catch (e) { g.analisador = null; }
  n.voz = gravacao; redesenharNova(); animarOndas(g);
  g.timer = setInterval(() => {
    if (vozAbandonada(n, gravacao)) return cancelarGravacao();   // a folha fechou ou foi trocada (#2508): solta o microfone e nada é enviado
    const s = segundosGravados(g), el = $('#vozTempo'); n.voz.segundos = s;
    if (el) el.textContent = `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    if (s >= MAX_VOZ_S && rec.state !== 'inactive') rec.stop();
  }, 500);
}
const ESPERA_AVISO_MS = 20000, ESPERA_MIN_MS = 700, ESPERA_MAX_MS = 60000;   // o "escrevendo" fica visível ao menos 0,7 s (o erro não pisca sem a pessoa ver que tentou) e nunca mais de 60 s
// Código curto do porquê da falha, para o cartão de erro (nunca texto livre): o do servidor (lista fechada), senão onde quebrou aqui.
// Sem motivo do banco.js: a conversão do áudio quebrou aqui (e.ponto: audio_ler, audio_decodificar, audio_reamostrar, audio_wav, audio_base64...) ou é erro do próprio app (app_<tipo>); sempre ponto + error.name, nunca "rede".
const motivoDeFalha = (e, passo) => (e && /^[a-z0-9_]{1,24}$/.test(String(e.motivo || '')) ? e.motivo : e && e.status ? 'http_' + e.status : passo === 'audio_wav' ? codigoDeFalha(e && e.ponto && /^[a-z0-9_]+$/.test(e.ponto) ? e.ponto : 'audio_wav', e) : codigoDeFalha('app', e));
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function enviarVoz(blob) {
  const n = V.nova; if (!n || (n.voz && n.voz.estado === 'escrevendo')) return;   // toque duplo não manda duas vezes
  if (vozAbandonada(n, n.voz)) return;   // sem o cartão na tela nada é enviado (#2508)
  const ctl = typeof AbortController === 'function' ? new AbortController() : null, envio = { estado: 'escrevendo', blob, abortar: () => { try { ctl && ctl.abort(); } catch (e) { /* já abortado */ } } }; n.voz = envio; redesenharNova();
  // Depois de ~20 s o estado avisa e oferece Cancelar (#936); o pedido em curso não é repetido nem some a fala.
  const avisoDemora = setTimeout(() => { if (!vozAbandonada(n, envio)) { envio.demora = true; redesenharNova(); } }, ESPERA_AVISO_MS);
  const t0 = Date.now(); let r, passo = 'audio_wav';
  try {
    r = await Promise.race([
      // Folha fechada ou espera cancelada na conversão: nada é enviado (#2511).
      // O Gemini aceita WAV, não o webm/mp4 do MediaRecorder: a nota vai como o console manda (WAV 8 kHz mono, #891). Sem fala o servidor devolve "vazio".
      import('./audio_wav.mjs').catch((e) => { throw marcarPonto('audio_modulo', e); }).then((m) => m.blobParaWav(blob, { exigirVoz: false })).then((w) => { if (vozAbandonada(n, envio)) return envio.abortar(); passo = 'rede'; return transcreverNota(acesso, { audio: w.b64, mime: 'audio/wav' }, undefined, ctl && ctl.signal); }),
      dormir(ESPERA_MAX_MS).then(() => { envio.abortar(); return { erro: 'transcricao', motivo: 'tempo_' + passo }; }),   // sem resposta: volta ao normal com Tentar de novo, nunca fica preso
    ]);
  } catch (e) { const m = motivoDeFalha(e, passo); r = { erro: e && e.codigo === 'sessao' ? 'sessao' : 'transcricao', motivo: m, lugar: /^(app|audio_)/.test(m) ? lugarDoErro(e) : '' }; }   // o lugar (app.js:660) só para falha daqui, nunca para a do servidor
  clearTimeout(avisoDemora);
  if (!(r && r.texto) && Date.now() - t0 < ESPERA_MIN_MS) await dormir(ESPERA_MIN_MS - (Date.now() - t0));
  if (vozAbandonada(n, envio)) return;   // cancelada na espera (voz_parar_espera) ou folha fechada/trocada (#2508): a resposta tardia é descartada
  if (r && r.texto) {
    const s = n.sel || { ini: String(n.texto || '').length, fim: String(n.texto || '').length }, ins = inserir(n.texto, s.ini, s.fim, r.texto);
    n.texto = ins.texto; n.sel = { ini: ins.ini, fim: ins.fim }; n.voz = null; n.escrever = true;
    return redesenharNova(true);
  }
  const erro = (r && r.erro) || 'transcricao';
  if (erro === 'consentimento') n.voz = { estado: 'aceite', faltam: r.faltam || ['voz', 'ia'], blob };
  else n.voz = { estado: 'erro', codigo: erro, blob: erro === 'transcricao' || erro === 'sessao' ? blob : null, max: r && r.max, motivo: r && r.motivo, lugar: r && r.lugar };   // longa: a fala passa do teto da nota e não é cortada
  redesenharNova();
}
// ---------- citação por foto (#812, etapa 2a) ----------
// A citação nasce só da foto. O motor (leitura_foto.mjs, citacao_foto.mjs) só é carregado quando a folha abre, e o tesseract.js
// (com o núcleo WASM e os dados de idioma, servidos do nosso domínio) só quando a pessoa escolhe a foto.
// A foto não vai a servidor, cache, service worker, log ou relatório de erro (nem a imagem, nem o texto lido): o arquivo vira um
// ImageBitmap e depois o canvas endireitado, na memória desta folha. Ao fechar a folha, ao trocar de foto ou ao concluir, o canvas
// é zerado e o leitor encerrado. Única exceção (#1765): o RASCUNHO, que fica só neste aparelho (rascunho_foto.mjs) até a pessoa
// descartar ou guardar a citação.
let LF = null, CF = null, RF = null, PVT = null, passoCfVisto = null, leitorCf = null, fotoCf = null, progressoCf = null, arrastoCf = null, alcasCf = null;
const quemGuia = () => (E.pessoa && (E.pessoa.id || E.pessoa.apelido)) || 'local';   // o "visto" do guia da foto é por pessoa (#1443)
async function motorCf() {
  if (!CF) [LF, CF, RF, PVT] = await Promise.all([import('./leitura_foto.mjs'), import('./citacao_foto.mjs'), import('./rascunho_foto.mjs'), import('./previa_trecho.mjs')]);
}
function soltarFoto() {
  if (fotoCf) { try { fotoCf.width = 0; fotoCf.height = 0; } catch (e) { /* já solto */ } fotoCf = null; }
  arrastoCf = null;
}
function encerrarLeitorCf() {
  const l = leitorCf; leitorCf = null; progressoCf = null;
  if (l) l.then((x) => x && x.encerrar()).catch(() => {});
}
function vistaCf(cf) {
  if (cf && cf.textoIA != null && CF) return { texto: cf.textoIA, n: cf.textoIA.split(/\s+/).filter(Boolean).length, caracteres: cf.textoIA.length, teto: D.TETO_CITACAO, longo: false, podeConcluir: !!cf.textoIA.trim(), duvidas: [], pedacos: [{ t: cf.textoIA, duvida: false }], ajustes: [] };   // lido pela IA (#812, 2b)
  if (!CF || !cf || !cf.linhas) return null;
  const r = CF.resumo(cf);
  return { texto: r.texto, n: r.n, caracteres: r.caracteres, teto: r.teto, longo: r.longo, podeConcluir: r.podeConcluir && !cf.erro, duvidas: r.qualidade.duvidas,
    pedacos: CF.pedacosComDuvidas(r.texto, r.palavras, r.qualidade.duvidas), ajustes: CF.ajustesParaMostrar(r.ajustes), pontas: CF.pontasDoTrecho(cf.linhas, cf.marcadas), janela: RF.janela(cf.linhas, cf.marcadas), comeca: RF.comecaEm(r.texto) };
}
// Fim de um gesto (arrasto, toque na lista, Aumentar/Diminuir): é aqui, e só aqui, que a leitura ruim vira erro.
function fimDoGesto(cf) {
  cf.erro = cf.marcadas.size && CF.resumo(cf).qualidade.erro ? 'ruim' : null;
}
async function abrirCitacaoFoto(n) {
  if (!D.todosLivros(E).some((l) => l.status !== 'a_ler')) return abrirFolha(T.novaNota(E, n));
  try { await motorCf(); } catch (e) { return aviso(t('app.cfoto.erro_leitor'), 'erro'); }
  if (V.nova !== n) return;
  n.foto = { ...CF.novoEstado(n.livro), guia: GF.guiaDoAparelho(quemGuia()) }; passoCfVisto = null;   // 1ª visita: o guia dos 3 passos (#1443)
  const r = await acharRascunhoCf(); if (V.nova !== n) return;
  if (r) n.foto.retomar = r;   // #1765: "Continuar citação de hoje?"
  redesenharNova();
}
function focarCf() {
  const cf = V.nova && V.nova.foto; if (!cf) return;
  const b = cf.lista ? $(`#folha .cf-pal[data-arg="${cf.foco ?? ''}"]`) || $('#folha .cf-pal') : null;
  if (b) b.focus();
}
// Fotos grandes (12 MP) deixam a leitura lenta e pesam na memória: o lado maior fica em até 2.000 px. Foto pequena (de
// mensagem, recortada) é ampliada até 2 vezes: letra miúda o leitor erra muito.
function reduzirFoto(bmp) {
  const lado = Math.max(bmp.width, bmp.height), esc2 = Math.min(2, 2000 / lado);
  if (Math.abs(esc2 - 1) < 0.05) return bmp;
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * esc2); c.height = Math.round(bmp.height * esc2);
  const cx = c.getContext('2d'); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';   // #1425: redução sem serrilhado
  cx.drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}
// Endireita e, para a leitura, tira a cor (brilho de cada ponto; o grifo e a sombra saem depois, no nivelamento da leitura).
// O canal mais claro, usado antes, apagava a letra fraca de tela com reflexo (#1437). A cópia com cor (corCf) é a que
// aparece e a que acha o grifo.
let corCf = null;
function endireitarCf(fonte, ajuste) {
  const r = LF.endireitarCanvas(fonte, document, ajuste), cor = r.canvas, c = document.createElement('canvas');
  c.width = cor.width; c.height = cor.height;
  const ctx = c.getContext('2d', { willReadFrequently: true }); ctx.drawImage(cor, 0, 0);
  const img = ctx.getImageData(0, 0, c.width, c.height), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const m = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000; d[i] = d[i + 1] = d[i + 2] = m; }
  ctx.putImageData(img, 0, 0);
  if (corCf) corCf.width = 0;
  corCf = cor;
  return { canvas: c, graus: r.graus };
}
// Incidente (citação por foto, 11/12): qualquer falha ou demora na leitura precisa devolver a tela ao passo 1 com os botões ativos.
// Por isso a leitura roda sob um relógio e um try geral; sem isso, um erro inesperado deixava cf.lendo preso e os botões apagados.
const TEMPO_LEITURA_CF = 150000;
async function lerFotoCf(arquivo) {
  const n = V.nova; if (!n || !n.foto || n.foto.lendo) return;
  if (!CF) { try { await motorCf(); } catch (e) { return aviso(t('app.cfoto.erro_leitor'), 'erro'); } }
  let fim; const relogio = new Promise((_, no) => { fim = setTimeout(() => no(new Error('tempo')), TEMPO_LEITURA_CF); });
  try { await Promise.race([lerFotoCfPasso(arquivo, n), relogio]); }
  catch (e) { if (V.nova === n && n.foto && n.foto.lendo) { n.foto = { ...CF.novoEstado(n.livro), erro: 'leitor' }; redesenharNova(); } }
  finally { clearTimeout(fim); }
}
async function lerFotoCfPasso(arquivo, n) {
  soltarFoto();
  n.foto = { ...CF.novoEstado(n.livro), pagina: n.foto.pagina, lendo: true }; redesenharNova();
  const erro = (codigo) => { if (V.nova !== n) return; n.foto = { ...CF.novoEstado(n.livro), erro: codigo }; redesenharNova(); };
  if (arquivo.type && !arquivo.type.startsWith('image/')) return erro('imagem');
  if (arquivo.size > 40 * 1024 * 1024) return erro('grande');   // acima disso o aparelho pode travar ao abrir a foto
  let bmp, fonte;
  try { bmp = await createImageBitmap(arquivo, { imageOrientation: 'from-image' }); fonte = reduzirFoto(bmp); } catch (e) { return erro('imagem'); }
  if (fonte !== bmp) bmp.close();
  progressoCf = (m) => {   // sem percentual (#1625): só avisa a etapa "Interpretando texto…"
    if (!m || m.status !== 'recognizing text' || V.nova !== n || !n.foto.lendo || n.foto.etapa === 'interpretando') return;
    n.foto.etapa = 'interpretando'; redesenharNova();
  };
  let r;
  try {
    if (!leitorCf) { const p = LF.criarLeitor(linguaAtual(), { aoProgresso: (m) => progressoCf && progressoCf(m), endireitar: endireitarCf }); leitorCf = p; p.catch(() => { if (leitorCf === p) leitorCf = null; }); }
    const leitor = await leitorCf;
    r = await leitor.ler(fonte);
  } catch (e) {   // o leitor não abriu: a foto (sem endireitar) fica na memória só para a IA poder tentar
    try { const c = document.createElement('canvas'); c.width = fonte.width; c.height = fonte.height; c.getContext('2d').drawImage(fonte, 0, 0); fotoCf = c; } catch (e2) { /* sem foto: sem IA */ }
    if (fonte.close) fonte.close(); else if (fonte !== fotoCf) { fonte.width = 0; }
    return erro('leitor');
  }
  if (fonte.close) fonte.close(); else if (fonte !== r.imagem) fonte.width = 0;
  if (V.nova === n && n.foto.lendo) { n.foto.etapa = 'concluido'; redesenharNova(); await new Promise((ok) => setTimeout(ok, 500)); }   // "Concluído" aparece antes de abrir o Conferir
  const cor = corCf; corCf = null; r.imagem.width = 0;   // a cópia sem cor só serviu à leitura
  if (V.nova !== n || !cor) { if (cor) cor.width = 0; if (V.nova === n && n.foto.lendo) return erro('leitor'); return; }
  const w = cor.width, h = cor.height;
  let achadas = new Set();
  try { achadas = CF.trechoJaMarcado(cor.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, w, h, r.linhas); } catch (e) { /* sem grifo achado: a pessoa marca */ }
  fotoCf = cor;
  n.foto = CF.comLeitura(n.foto, { linhas: r.linhas, largura: w, altura: h, achadas });
  redesenharNova();   // erro 'vazia': a foto fica na memória só para a pessoa poder escolher "Tentar com a IA"
}
// Põe a foto (canvas) no lugar e liga o gesto. O canvas é o mesmo objeto em memória; só muda de lugar a cada desenho.
function montarFoto() {
  const cf = V.nova && V.nova.foto, caixa = $('#cfFoto'), palco = $('#cfPalco');
  alcasCf = null;
  if (!cf || !caixa || !palco || !fotoCf) return;
  fotoCf.classList.add('cf-canvas'); fotoCf.setAttribute('aria-hidden', 'true');
  $('#cfQuadro').prepend(fotoCf);
  ajustarFoto();
  const quadro = $('#cfQuadro');
  const ponto = (ev, b) => [((ev.clientX - b.left) * cf.largura) / b.width, ((ev.clientY - b.top) * cf.altura) / b.height];
  const folga = () => { const hs = cf.linhas.flatMap((l) => l.palavras).map((p) => p.caixa.h).sort((a, b) => a - b); return (hs[Math.floor(hs.length / 2)] || 20) * 0.6; };
  const svg = $('#cfMarcas'), vivo = $('#cfVivo'), legenda = $('#cfLegenda');
  const pintar = (previa, sobre, atualizarResumo = !!previa) => {
    svg.innerHTML = T.cfMarcasSvg(cf, previa, sobre);
    if (atualizarResumo) { const r = CF.resumo({ ...cf, marcadas: previa || cf.marcadas }); vivo.textContent = r.n ? t('app.cfoto.marcadas', { n: num(r.n) }, r.n) : t('app.cfoto.nada'); if (legenda) { const pt = CF.pontasDoTrecho(cf.linhas, previa || cf.marcadas); legenda.textContent = pt ? t('app.cfoto.legenda', { ini: pt.textoInicio, fim: pt.textoFim }) : ''; } if (alcasCf) alcasCf.posicionar(previa || cf.marcadas); }
  };
  let lupa;
  const mostrarLupa = (ev, b, x, y) => {
    if (ev.pointerType !== 'touch' && ev.pointerType !== 'pen') return;
    const d = palco.ownerDocument, viewport = d.defaultView;
    const largura = Math.min(152, viewport.innerWidth - 16), altura = 64;
    const limitar = (valor, minimo, maximo) => Math.max(minimo, Math.min(valor, maximo));
    const w = Math.min(cf.largura, largura * cf.largura / (2 * b.width));
    const h = Math.min(cf.altura, altura * cf.altura / (2 * b.height));
    const sx = limitar(x - w / 2, 0, cf.largura - w), sy = limitar(y - h / 2, 0, cf.altura - h);
    if (!lupa) {
      const moldura = d.createElement('div'), imagem = d.createElement('canvas'), marcas = svg.cloneNode(false);
      moldura.id = 'cfLupa';
      moldura.className = 'cf-foto';
      moldura.setAttribute('aria-hidden', 'true');
      marcas.removeAttribute('id');
      Object.assign(moldura.style, { position: 'fixed', zIndex: '1', pointerEvents: 'none', border: '2px solid var(--lc)' });
      Object.assign(imagem.style, { display: 'block', width: '100%', height: '100%' });
      Object.assign(marcas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' });
      moldura.append(imagem, marcas);
      palco.append(moldura);
      lupa = { moldura, imagem, marcas };
    }
    const { moldura, imagem, marcas } = lupa;
    const densidade = viewport.devicePixelRatio || 1;
    const px = Math.round(largura * densidade), py = Math.round(altura * densidade);
    if (imagem.width !== px) imagem.width = px;
    if (imagem.height !== py) imagem.height = py;
    imagem.getContext('2d')?.drawImage(fotoCf, sx, sy, w, h, 0, 0, px, py);
    marcas.setAttribute('viewBox', [sx, sy, w, h].join(' '));
    marcas.innerHTML = svg.innerHTML;
    Object.assign(moldura.style, {
      boxSizing: 'border-box', width: largura + 'px', height: altura + 'px',
      left: limitar(ev.clientX - largura / 2, 8, viewport.innerWidth - largura - 8) + 'px',
      top: Math.max(8, ev.clientY - altura - 24) + 'px',
    });
  };
  const esconderLupa = () => { lupa?.moldura.remove(); lupa = null; };
  palco.onpointerdown = (ev) => {
    if (ev.button > 0 || !ev.isPrimary || ev.target?.closest?.('.cf-alca')) return;
    const b = quadro.getBoundingClientRect(), [x, y] = ponto(ev, b), id = CF.palavraNoPonto(cf.linhas, x, y, folga()); if (id == null) return;
    ev.preventDefault(); palco.setPointerCapture(ev.pointerId);
    arrastoCf = { inicio: id, previa: CF.arrastoAte(cf.linhas, cf.marcadas, id, id) }; pintar(arrastoCf.previa); mostrarLupa(ev, b, x, y);
  };
  palco.onpointermove = (ev) => {
    const b = quadro.getBoundingClientRect(), [x, y] = ponto(ev, b);
    if (!arrastoCf) { if (ev.pointerType === 'mouse') pintar(null, CF.palavraNoPonto(cf.linhas, x, y, folga())); return; }   // prévia mais clara antes de apertar
    const id = CF.palavraNoPonto(cf.linhas, x, y, folga() * 3); if (id == null) return;
    if (id !== arrastoCf.inicio) arrastoCf.moveu = true;
    arrastoCf.previa = CF.arrastoAte(cf.linhas, cf.marcadas, arrastoCf.inicio, id); pintar(arrastoCf.previa); mostrarLupa(ev, b, x, y);
  };
  const soltar = () => {
    if (!arrastoCf) return;
    esconderLupa();
    // um toque sem arrastar marca a primeira palavra (2/2) e o seguinte, a última; arrastar continua marcando o trecho todo
    if (!arrastoCf.moveu) { const r = CF.tocar(cf.linhas, cf.marcadas, cf.ancora, arrastoCf.inicio); cf.marcadas = r.marcadas; cf.ancora = r.ancora; cf.lado = r.ancora != null ? 'fim' : 'inicio'; }
    else { cf.marcadas = arrastoCf.previa; cf.ancora = null; }
    arrastoCf = null; cf.achado = false; fimDoGesto(cf);
    redesenharNova();
  };
  const cancelar = () => {
    if (!arrastoCf) return;
    esconderLupa();
    arrastoCf = null;
    pintar(null, null, true);
  };
  alcasCf = montarAlcas({ cf, CF, LF, palco, quadro, t, ponto, folga,   // as alças das pontas do trecho (#1443)
    previa: (set, ev, x, y) => { if (!set) return pintar(null, null, true); pintar(set, null, true); if (ev) mostrarLupa(ev, quadro.getBoundingClientRect(), x, y); },
    fim: esconderLupa,
    commit: (set, lado, foco) => { cf.lado = lado; cf.marcadas = set; cf.ancora = null; cf.achado = false; fimDoGesto(cf); redesenharNova(); const b = $(foco || `#folha .cf-alca[data-lado="${lado}"]`); if (b) b.focus({ preventScroll: true }); } });
  palco.onpointerup = soltar;
  palco.onpointercancel = palco.onlostpointercapture = cancelar;
  palco.onpointerleave = (ev) => { if (!arrastoCf && ev.pointerType === 'mouse') pintar(null); };
}
// Mostra só o recorte em volta do texto, o maior que couber; o quadro (foto + marcas) anda junto, então o toque continua certo.
function ajustarFoto() {
  const cf = V.nova && V.nova.foto, caixa = $('#cfFoto'), palco = $('#cfPalco'), quadro = $('#cfQuadro');
  if (!cf || !caixa || !palco || !quadro || !cf.largura) return;
  const st = getComputedStyle(palco), px = (v) => parseFloat(v) || 0;   // #1651: a área útil do palco, sem o respiro do balão; a foto nunca passa dela
  const r = CF.recorteDoTexto(cf.linhas, cf.largura, cf.altura), k = Math.max(0, Math.min((palco.clientWidth - px(st.paddingLeft) - px(st.paddingRight)) / r.w, (palco.clientHeight - px(st.paddingTop) - px(st.paddingBottom)) / r.h)) || 0;
  caixa.style.width = Math.floor(r.w * k) + 'px'; caixa.style.height = Math.floor(r.h * k) + 'px';
  Object.assign(quadro.style, { width: cf.largura * k + 'px', height: cf.altura * k + 'px', left: -r.x * k + 'px', top: -r.y * k + 'px' });
  if (alcasCf) alcasCf.posicionar();
}
addEventListener('resize', () => ajustarFoto());
// A folha fechou ou passou a mostrar outra coisa: a foto e o texto lido somem da memória, e o leitor é encerrado.
new MutationObserver(() => {
  const f = $('#folha'); if (!f) return;
  if (f.classList.contains('on') && f.querySelector('.cf')) return;
  if (fotoCf || leitorCf || (V.nova && V.nova.foto)) { if (V.nova && V.nova.foto && fotoCf) guardarRascunhoCf({ ...V.nova.foto, temFoto: true, pagina: V.nova.pagina }); soltarFoto(); encerrarLeitorCf(); if (V.nova && V.nova.foto) V.nova = null; }
}).observe($('#folha'), { attributes: true, attributeFilter: ['class'], childList: true });
// ---------- o rascunho da citação por foto (#1765) ----------
// Foto + marcação ficam só neste aparelho (rascunho_foto.mjs). Guarda sozinho a cada ajuste; ao reabrir pergunta se continua.
let rascunhoFoto = null, timerRascunho = null;   // rascunhoFoto: o canvas cuja imagem já foi guardada
const armRascunho = () => { try { return RF.armazemLocal(); } catch (e) { return null; } };
async function guardarRascunhoCf(cf) {
  const arm = armRascunho(); if (!arm || !fotoCf || cf.semRascunho || !RF.guardavel(cf)) return false;
  const conta = geracaoConta, foto = fotoCf;
  try {
    const meta = RF.paraMeta(cf, V.nova && V.nova.livro, new Date(), quemGuia());
    const atual = () => conta === geracaoConta && meta.pessoa === String(quemGuia());
    if (rascunhoFoto !== foto) {
      const blob = await RF.canvasParaBlob(foto);
      if (!atual()) return false;
      await RF.guardarFoto(arm, blob);
      if (!atual()) { await RF.descartarRascunho(arm); return false; }
      rascunhoFoto = foto;
    }
    await RF.guardarMeta(arm, meta);
    if (!atual()) { await RF.descartarRascunho(arm); return false; }
    return true;
  } catch { return false; }
}
function agendarRascunho() {
  clearTimeout(timerRascunho); const cf = V.nova && V.nova.foto; if (!cf || !RF) return;
  timerRascunho = setTimeout(() => { if (V.nova && V.nova.foto === cf && !cf.sair) guardarRascunhoCf({ ...cf, pagina: V.nova.pagina }); }, 700);
}
async function descartarRascunhoCf() { if (!RF) { try { RF = await import('./rascunho_foto.mjs'); } catch (e) { return; } } const arm = armRascunho(); rascunhoFoto = null; if (arm) { try { await RF.descartarRascunho(arm); } catch (e) { /* nada a apagar */ } } }
function fimDoRascunho(cf) { clearTimeout(timerRascunho); cf.semRascunho = true; descartarRascunhoCf(); }
async function acharRascunhoCf() { const arm = armRascunho(); if (!arm) return null; try { return await RF.lerRascunho(arm, quemGuia()); } catch (e) { return null; } }
async function retomarRascunho() {
  const n = V.nova, cf = n && n.foto, r = cf && cf.retomar; if (!r) return;
  try { fotoCf = await RF.blobParaCanvas(r.foto, document); } catch (e) { await descartarRascunhoCf(); cf.retomar = null; return redesenharNova(); }
  if (V.nova !== n) return soltarFoto();
  if (r.meta.livro && D.todosLivros(E).some((l) => l.livro_id === r.meta.livro)) n.livro = r.meta.livro;
  n.pagina = r.meta.pagina || ''; rascunhoFoto = fotoCf;
  n.foto = { ...CF.novoEstado(n.livro), ...RF.deMeta(r.meta), guia: null }; redesenharNova();
}
const commitPrevia = (set, lado) => {   // a alça da prévia soltou: guarda o trecho novo e devolve o foco à alça
  const cf = V.nova && V.nova.foto; if (!cf) return;
  cf.marcadas = set; cf.ancora = null; cf.achado = false; fimDoGesto(cf); redesenharNova();
  const b = $(`#folha .cf-prev-alca[data-lado="${lado}"]`); if (b) b.focus({ preventScroll: true });
};
// ---------- a IA na citação por foto (#812, etapa 2b) ----------
// Opcional e sempre depois do aviso. O recorte (só a área do trecho, JPEG) é feito aqui e vai no pedido; não é guardado em lugar nenhum
// (nem aqui, nem no servidor). O texto da IA nunca vai para o registro de erros. Sem login (só o app de exemplo) não há IA.
// #1625: ao tocar em Conferir, a leitura no aparelho segue como padrão e o aviso pergunta SEMPRE (Usar a IA / Só no aparelho); nada sai sem o toque.
// A falha ou o limite caem na leitura do aparelho (iaLocal).
function iaLocal(n, cf, codigo) {
  if (V.nova !== n) return;
  cf.ia = null; cf.iaTentou = true; n.foto = CF.irPara(cf, 'conferir'); redesenharNova();
  if (codigo) aviso(t(chaveFallback(codigo)));
}
function iaPadrao(n) {
  const cf = n.foto;
  if (!(comBanco() && acesso.sessao && fotoCf && cf.linhas && cf.marcadas.size && !cf.iaTentou && cf.textoIA == null)) return false;
  iaAbrir(true); return true;
}
async function iaAbrir(auto) {
  const n = V.nova, cf = n && n.foto; if (!cf || !fotoCf || (cf.ia && cf.ia.estado === 'enviando')) return;
  if (!comBanco() || !acesso.sessao) return aviso(t('app.cfoto.ia_sem_conta'), 'erro');
  const ia = auto ? { estado: 'enviando', auto: true } : { estado: 'aviso' }; cf.ia = ia; redesenharNova();
  try {
    const r = await consentimentosDoBanco(acesso);
    if (V.nova !== n || cf.ia !== ia) return;
    if (!ofereceIA(r)) {
      const codigo = motivoIaNaoOferecida(r);
      return auto ? iaLocal(n, cf, codigo) : (cf.ia = { estado: 'erro', codigo }, redesenharNova());
    }
    if (!auto && !aceitouIA(r)) { cf.ia = { estado: 'conta' }; return redesenharNova(); }   // #1651: aviso em vermelho; o aceite abre aqui mesmo
    const nova = { estado: 'aviso', auto: !!auto, aceitou: aceitouIA(r) }; cf.ia = nova;
    redesenharNova();   // #1625: nunca envia sozinho, nem com o aceite já gravado
  } catch (e) { if (auto) return iaLocal(n, cf, 'rede'); /* sem saber: aceitou fica sem valor e a tela mostra o aceite */ }
}
// #1446: o aceite da IA na foto é um passo à parte do envio: aceitar registra o aceite e a tela passa a pedir só o envio do recorte.
async function iaAceitar() {
  const n = V.nova, cf = n && n.foto, ia = cf && cf.ia; if (!cf || !ia || ia.estado !== 'aviso' || ia.ocupado) return;
  ia.ocupado = true; redesenharNova();
  const falha = (codigo) => { if (V.nova !== n || cf.ia !== ia) return; cf.ia = { estado: 'erro', codigo }; redesenharNova(); };
  try {
    const a = await mudarConsentimento(acesso, RECURSO_FOTO_IA, 'aceitar');
    if (V.nova !== n || cf.ia !== ia) return;
    if (a && a.erro) return falha(a.motivo === 'declaracao' ? 'declaracao' : a.erro === 'menor' ? 'menor' : 'consentimento');
    aceitesLidos = false; if (ia.destaque) { cf.ia = { estado: 'ligada' }; return redesenharNova(); }   // #1651: só o botão Voltar à citação
    ia.aceitou = true; ia.ocupado = false; redesenharNova();
  } catch (e) { falha('consentimento'); }
}
async function iaEnviar() {
  const n = V.nova, cf = n && n.foto, ia = cf && cf.ia; if (!cf || !fotoCf || !ia || ia.estado !== 'aviso' || ia.ocupado) return;
  ia.ocupado = true; redesenharNova();
  const sair = (codigo, extra) => { if (V.nova !== n || cf.ia !== ia) return; if (ia.auto) return iaLocal(n, cf, codigo); cf.ia = { estado: 'erro', codigo, ...(extra || {}) }; redesenharNova(); };
  let imagem;
  try {
    const r = await consentimentosDoBanco(acesso);
    if (!ofereceIA(r)) return sair(motivoIaNaoOferecida(r));
    if (!aceitouIA(r)) {
      // só aceita se a tela já mostrou o aceite; senão mostra e espera o clique
      if (ia.aceitou === true) { ia.aceitou = false; ia.ocupado = false; return redesenharNova(); }
      const a = await mudarConsentimento(acesso, RECURSO_FOTO_IA, 'aceitar');
      if (a && a.erro) return sair(a.motivo === 'declaracao' ? 'declaracao' : a.erro === 'menor' ? 'menor' : 'consentimento');
      aceitesLidos = false;
    }
    if (V.nova !== n || cf.ia !== ia) return;
    const { recorteJpegBase64 } = await import('./recorte_ia.mjs');
    imagem = await recorteJpegBase64(fotoCf, CF.recorteParaIA(cf.linhas, cf.marcadas, fotoCf.width, fotoCf.height));
  } catch (e) { return sair(e && e.codigo === 'sessao' ? 'sessao' : e && e.message === 'recorte' ? 'leitura' : 'rede'); }
  if (V.nova !== n || cf.ia !== ia) return;
  const envio = { estado: 'enviando', auto: ia.auto }; cf.ia = envio; cf.iaTentou = true; redesenharNova();
  const marcado = cf.linhas && cf.marcadas.size ? CF.resumo(cf).texto : '';   // #1651: o início vem do ponto marcado
  const rascunho = marcado ? CF.resumo(cf).texto.slice(0, 1000) : null;   // a leitura do aparelho serve só de pista; na falha, não há pista boa
  let r, e = null;
  try { r = await Promise.race([lerFotoIA(acesso, { imagem, mime: 'image/jpeg', ...(rascunho ? { rascunho } : {}) }), dormir(45000).then(() => ({ erro: 'leitura' }))]); } catch (x) { e = x; }
  if (V.nova !== n || cf.ia !== envio) return;   // cancelou ou fechou a folha: a resposta é descartada
  if (!e && r && typeof r.texto === 'string' && r.texto.trim()) {
    cf.textoIA = marcado ? (await import('./citacao_foto_inicio.mjs')).cortarNoInicio(r.texto.trim(), marcado) : r.texto.trim(); cf.passo = 'conferir'; cf.erro = null; cf.ia = null; return redesenharNova();
  }
  if (envio.auto) return iaLocal(n, cf, CF.erroDaIA(r, e));   // a IA falhou ou o limite acabou: segue com a leitura do aparelho
  cf.ia = { estado: 'erro', codigo: CF.erroDaIA(r, e), max: r && r.max }; redesenharNova();
}
async function concluirCitacao() {
  const n = V.nova, cf = n && n.foto; if (!cf || (!cf.linhas && cf.textoIA == null) || gravando) return;
  const r = cf.textoIA != null ? { texto: cf.textoIA, podeConcluir: !!cf.textoIA.trim() && cf.textoIA.length <= D.TETO_CITACAO, qualidade: {} } : CF.resumo(cf);   // a IA já confere o teto no servidor
  if (r.qualidade.erro) { cf.erro = 'ruim'; return redesenharNova(); }
  if (!r.podeConcluir) return;
  const pos = D.posicaoDaCitacao(n.pagina);
  if (comBanco()) {
    gravando = true;
    try {
      const res = await anotar(acesso, { livro: n.livro, tipo: 'citacao', texto: r.texto, pagina: pos.pagina, cor: normalizarCor(n.cor).cor, origem: 'foto_app', ...(pos.posicao ? { posicao: pos.posicao } : {}) });
      if (res.erro === 'citacao_longa') return aviso(t('app.nova.longa', { max: num(D.TETO_CITACAO) }), 'erro');
      if (res.erro) return aviso(t('app.banco.registro_falhou'), 'erro');
      fimDoRascunho(cf); V.nova = null; fecharFolha(); await fila; await lerDoBanco(); ir('mais', 'mural'); aviso(t('app.nova.guardada'), 'ok');
    } catch (e) { falhou(e); } finally { gravando = false; }
    return;
  }
  const item = D.guardarNota(E, { tipo: 'citacao', livroId: n.livro, texto: r.texto, pagina: n.pagina, cor: normalizarCor(n.cor).cor });
  if (!item) return aviso(t('app.banco.registro_falhou'), 'erro');
  item.origem = 'foto_app'; fimDoRascunho(cf); V.nova = null; salvar(); fecharFolha(); ir('mais', 'mural'); aviso(t('app.nova.guardada'), 'ok');
}
document.addEventListener('change', (ev) => {
  if (ev.target.dataset && ev.target.dataset.campo === 'cf_arquivo') { const arq = ev.target.files && ev.target.files[0]; if (arq) lerFotoCf(arq); }   // o valor não é zerado aqui: no iOS isso pode soltar a foto antes de ler (a folha se redesenha e troca o campo de qualquer forma)
});
// Lista sem arrastar: setas andam de palavra em palavra; Shift com as setas aumenta ou diminui o trecho.
document.addEventListener('keydown', (ev) => {
  if (!ev.target.classList || !ev.target.classList.contains('cf-pal')) return;
  const cf = V.nova && V.nova.foto; if (!cf || !cf.linhas || !['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(ev.key)) return;
  ev.preventDefault();
  const r = CF.tecla(cf.linhas, cf.marcadas, +ev.target.dataset.arg, ev);
  const mudou = r.marcadas !== cf.marcadas; cf.foco = r.foco;
  if (mudou) { cf.marcadas = r.marcadas; cf.ancora = null; fimDoGesto(cf); redesenharNova(); }
  else { $('#folha .cf-pal[tabindex="0"]')?.setAttribute('tabindex', '-1'); }
  const b = $(`#folha .cf-pal[data-arg="${r.foco}"]`); if (b) { b.setAttribute('tabindex', '0'); b.focus(); }
});
const dadosNota = n => JSON.stringify([n.texto, String(n.pagina), n.livro]);
function abrirNotaGuardada(id) {
  const x = E.notas.find((k) => k.id === id); if (!x) return;
  V.nova = { tipo: 'nota', id: x.id, livro: x.livro_id, texto: x.texto || '', pagina: x.pagina || '', cor: 'amarelo', linhas: [], escrever: true };
  V.nova.inicial = dadosNota(V.nova);
  redesenharNova(true);
}
function abrirNova(tipo) {
  const livros = D.todosLivros(E).filter((l) => l.status !== 'a_ler');
  V.nova = { tipo, livro: (livros.find((l) => l.status === 'lendo') || livros[0] || {}).livro_id, cor: null, linhas: [], texto: '', pagina: '' };   // #1441: a nova citação não herda a cor da anterior (null = amarelo)
  if (tipo === 'citacao') return abrirCitacaoFoto(V.nova);
  const nota = V.nova; nota.inicial = dadosNota(nota);
  marcarVozAntes(V.nova);
  abrirFolha(T.novaNota(E, V.nova));
  // Uma consulta tardia não deve substituir o campo em que a pessoa já está escrevendo.
  lerMicVoz().then(() => { if (nota === V.nova) atualizarMicNota(); });
  if (comBanco() && acesso && acesso.sessao && !T.aceiteLido()) lerAceites();
}

// ---------- Telegram (Issue #241): um botão, sem chave nem configuração ----------
async function lerTelegram() {
  if (!acesso || !acesso.sessao) return;
  const conta = geracaoConta;
  try {
    const ligado = await C.telegramLigado(acesso);
    if (conta !== geracaoConta) return;
    const limpou = ligado && tgEstado.sairOutrosPendente;
    if (ligado) gravarTgSairOutros(false);
    if (ligado !== tgEstado.ligado || limpou) { tgEstado.ligado = ligado; if (V.sub === 'ajustes' && !V.ajCarregando) desenhar(); }
  } catch (e) { /* segue sem saber: o botão continua */ }
}
function esperarTelegram() {
  clearInterval(tgTimer);
  const fim = Date.now() + 10 * 60 * 1000;   // o código do botão vale 10 minutos
  clearTimeout(demoraTimer);
  demoraTimer = setTimeout(() => { demoraTimer = null; if (tgEstado.esperando && $('#as') && V.as && V.as.passo === 7) abrirAssistente(); }, 60500);   // espera longa: troca a dica do passo 7
  tgTimer = setInterval(async () => {
    if (Date.now() > fim || !acesso || !acesso.sessao) { clearInterval(tgTimer); tgEstado.esperando = false; if (!V.ajCarregando) desenhar(); return; }
    try {
      if (await C.telegramLigado(acesso)) { clearInterval(tgTimer); tgEstado.ligado = true; tgEstado.esperando = false; gravarTgSairOutros(false); if (!V.ajCarregando) desenhar(); if ($('#as')) abrirAssistente(); aviso(t('app.tg.ligou_agora'), 'ok'); }
    } catch (e) { /* tenta de novo no próximo ciclo */ }
  }, 3000);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && tgEstado.esperando) lerTelegram().then(() => { if (tgEstado.ligado) { tgEstado.esperando = false; gravarTgSairOutros(false); clearInterval(tgTimer); if (!V.ajCarregando) desenhar(); if ($('#as')) abrirAssistente(); aviso(t('app.tg.ligou_agora'), 'ok'); } }); });
// Convite do beta (#1048): com sessão, liga esta conta ao convite guardado (qualquer e-mail). Falha de rede deixa o código para a próxima abertura; nunca mostra nada.
async function ligarConvite(estrito) {
  const c = C.lerConvite();
  if (!c || !acesso || !acesso.sessao) return;
  try {
    const estado = await C.conviteLigar(acesso, c);
    V.convite = estado;   // 'ligado' | 'aguardando' | 'nada'. Só gravado: o Perfil não mostra cartão do aguardando
    if (estado === 'aguardando') {
      if (estrito) throw Object.assign(new Error('convite'), { codigo: 'aguardando_confirmacao' });   // no cadastro (#1254): tela de espera; o código fica guardado para "Verificar de novo" consultar outra vez
      C.esquecerConvite(); aviso(t('app.convite.aguardando_aviso'), 'neutro');
      return;
    }
    C.esquecerConvite();
    if (estado === 'nada') aviso(t('app.convite.nada'), 'neutro');
  } catch (e) {
    if (e && (e.codigo === 'aguardando_confirmacao' || e.codigo === 'recusado')) {
      if (e.codigo === 'recusado') C.esquecerConvite();
      if (estrito) throw e;
      aviso(t(e.codigo === 'recusado' ? 'app.convite.nada' : 'app.convite.aguardando_aviso'), 'neutro');
      return;
    }
    if (e && e.status && e.status !== 401 && e.status < 500) C.esquecerConvite();
  }
}
// O botão do bot (?vincular=) espera a pessoa entrar; com a conta pronta, só abre a folha de conectar (#2363). Conta nova conecta no passo 7 do assistente.
async function resgatarVincular() {
  if (!C.lerVincular() || !acesso || !acesso.sessao) return;
  C.esquecerVincular(); V.ligarTg = true;
}
// Nunca por cima de outra folha (política, livro terminado, Novidades: abertas já contam como vistas): o pedido fica guardado e fecharFolha/fecharAceite chamam de novo.
async function oferecerLigarTelegram() {
  const ocupado = () => emTutorial() || folhaAberta() || $('#aceite') || V.cad || V.as;
  if (!V.ligarTg || ocupado()) return;
  V.ligarTg = false; await lerTelegram();
  if (!acesso || !acesso.sessao) return;
  if (ocupado()) { V.ligarTg = true; return; }
  abrirFolha(ligarTelegramFolha(t, esc, tgEstado.ligado)); const f = $('#folha [data-foco]'); if (f) f.focus();
}
// Link de cartucho: espera a pessoa entrar (guardado na aba); aí vira uma entrega nos Recebidos e a caixa já abre.
async function resgatarCartucho() {
  const seg = C.lerCartucho();
  if (!seg || !acesso || !acesso.sessao || !E.cartuchos) return;
  C.esquecerCartucho();
  try {
    const r = await abrirLinkCartucho(acesso, { segredo: seg });
    if (r.erro) return aviso(t('app.cartucho.erro.' + (r.erro === 'caixa_cheia' ? 'caixa_cheia' : 'link_invalido')), 'erro');
    await lerRecebidos(); desenhar(); aviso(t('app.cartucho.link_aberto'), 'ok'); await ACOES.cart_abrir(r.entrega);
  } catch (e) { aviso(t('app.cartucho.erro.link_falhou'), 'erro'); }
}
const bancoDoLink = () => (acesso && acesso.banco) || bancoPedido || C.bancoSalvo();
const cadastroNovo = (lingua) => ({ passo: 2, nome: '', lingua: lingua || linguaAtual(), idade: null, pet: null, termos: false });
// Conta sem pessoa: se este aparelho já viu esta conta cair na fila (#1609), volta direto à tela da fila, com o que o cadastro já tinha; senão, cadastro novo.
const cadastroDaConta = (lingua) => { const f = C.lerFila(acesso); return f ? { ...cadastroNovo(f.lingua), ...f, passo: 4, idade: 'adulto', termos: true, naFila: true } : cadastroNovo(lingua); };
// A pessoa tocou no link do e-mail: troca o token por sessão. Conta que já existe entra direto; conta nova faz o cadastro.
async function entrarPeloGoogle(g) {
  try {
    const r = await C.entrarComSessao(g);
    if (r.bloqueio === 'google_sem_idade') {
      V.cad = { passo: 1, modo: 'entrar', lingua: linguaAtual() };
      if (g.maior) return aviso(t('app.cad.google_falhou'), 'erro');
      perguntarNaVolta(V.cad, g);
      return;
    }
    if (r.bloqueio) { V.cad = { passo: 1, modo: 'entrar', nome: '', apelido: '', lingua: linguaAtual(), ap: null, idade: null, pet: null, termos: false, googleSemVerificar: true }; return aviso(t('app.cad.google_sem_verificar'), 'erro'); }   // #1726: não junta nem cadastra
    iniciarAcesso(r.acesso);
    if (r.pessoa) { contaInfo = null; await lerDoBanco(); await resgatarVincular(); await ligarConvite(); aviso(t('app.cad.entrou'), 'ok'); }
    else V.cad = cadastroDaConta(r.pessoa && r.pessoa.lingua);
  } catch (e) { aviso(t(e.codigo === 'rede' ? 'app.banco.falhou' : 'app.cad.google_falhou'), 'erro'); }
}
// Link de confirmação do e-mail novo (#626): só vale para a mesma pessoa, já logada neste aparelho.
async function confirmarEmailDoLink(token) {
  if (!acesso || !(acesso.sessao || acesso.chave)) return aviso(t('app.email.abra_logado'), 'erro');
  try { await C.confirmarEmail(acesso, token); lerConta(); aviso(t('app.email.confirmado'), 'ok'); }
  catch (e) {
    if (e.codigo === 'confirme_no_telegram') return aviso(t('app.email.confirme_telegram'), 'neutro');   // aberto pelo link antigo, com Telegram ligado (#2431)
    if (e.codigo === 'limite' || e.codigo === 'telegram_falhou') return aviso(t('app.email.telegram_falhou'), 'erro');
    aviso(t(e.codigo === 'em_uso' ? 'app.email.em_uso' : e.codigo === 'rede' ? 'app.banco.falhou' : 'app.email.link_velho'), 'erro');
  }
}
async function entrarPelaChave(c) {
  const dono = await D.donoDaChave(c.chave, c.banco);
  try { await buscarEstado({ chave: c.chave, banco: c.banco }); }
  catch (e) {
    if (e.codigo === 'chave') { aviso(t('app.ajustes.chave_recusada'), 'erro'); return; }
  }
  const novo = guardarChave(c.chave, c.banco);
  if (!novo) return;
  novo.dono = dono;
  iniciarAcesso(novo);
  await lerDoBanco(); await resgatarVincular();
  await ligarConvite();
}
async function entrarPeloLink(l) {
  try {
    const r = await C.verificarLink(l);
    await entrouNaConta(r, l.lingua);
    const modo = SE.senhaDepoisDoLink(l, r);   // #1727: nova senha (recuperar) ou conta nova com senha (cadastro: a senha do pedido não vale)
    if (modo === 'recuperar') await lerConta();   // vale também sem cadastro (fila do beta, #2004)
    if (modo) ACOES.senha_abrir(modo);
  } catch (e) { aviso(t(e.codigo === 'rede' ? 'app.banco.falhou' : 'app.cad.link_velho'), 'erro'); }
}
// Sessão nova (link do e-mail ou senha, #1727): com cadastro, carrega a conta; sem, segue para o cadastro.
async function entrouNaConta(r, lingua) {
  iniciarAcesso(r.acesso);
  if (r.pessoa) { await lerDoBanco(); await resgatarVincular(); await ligarConvite(); await resgatarCartucho(); aviso(t('app.cad.entrou'), 'ok'); }
  else V.cad = cadastroDaConta(lingua || null);
}

// Aberto pelo botão do bot, dentro do Telegram: a conta ligada a este chat entra sozinha. Sem conta ligada, segue o fluxo normal.
async function entrarPeloTelegram(link) {
  try {
    const r = await C.entrarPeloTelegram({ initData: link.telegram, banco: link.banco || C.bancoSalvo() });
    if (!r) return;
    iniciarAcesso(r.acesso);
    if (r.pessoa) { tgEstado.ligado = true; gravarTgSairOutros(false); await lerDoBanco(); }
  } catch (e) { aviso(t('app.banco.falhou'), 'erro'); }
}

// ---------- cadastro ----------
// Sem conta nem chave, quem abre o app vê primeiro a entrada (link por e-mail); "só ver o exemplo" vale até fechar a aba.
const exemploEscolhido = () => { try { return sessionStorage.getItem('fk_exemplo') === '1'; } catch (e) { return false; } };
// ---------- Assistente do primeiro login (#690) ----------
function abrirAssistente(passo) {
  if (!acesso || !acesso.sessao) return;
  V.ligarTg = false;   // o passo 7 já oferece o Telegram
  V.as = V.as || { passo: 5, meta: E.meta_ano ? { tipo: E.meta_ano.tipo, valor: E.meta_ano.meta } : { tipo: 'livros', valor: '' } };
  if (passo) V.as.passo = Math.min(Math.max(AS.passoPedido(passo, V.as.passo, tgJaLigado()), 5), AS.TOTAL);   // o passo 7 é pulado quando o Telegram já está ligado (uma regra só, aqui)
  let el = $('#as'), novo = !el; if (!el) { el = document.createElement('div'); el.id = 'as'; el.className = 'cad as'; $('#app').append(el); }
  el.innerHTML = AS.htmlPasso(V.as.passo, { nome: E.pessoa.nome, meta: V.as.meta, pet: AS.lerDestino() === 'console', tg: { ...tgEstado, demora: tgEstado.esperando && tgEstado.desde && Date.now() - tgEstado.desde > 60000 },
    fez: { roteiro: (E.roteiros || []).length > 0, meta: !!E.meta_ano, tg: !!tgEstado.ligado } }, t, num);
  AS.guardarPasso(V.as.passo); atualizarPilula(); el.scrollTop = 0;
  pv().passo(V.as.passo);   // primeira visita ao passo do assistente: o guia abre sozinho (#1531)
  if (novo) { const h = el.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
}
// O passo 7 (Telegram) é pulado para quem já está conectado ou veio pelo link do bot; o total de pontos continua 8.
const tgJaLigado = () => !!(tgEstado.ligado || (acesso && !acesso.sessao && comBanco()));
function irPassoAssistente(n) {
  if (n > AS.TOTAL) return ACOES.as_fim();
  abrirAssistente(Math.max(n, 5));
}
// A pessoa vai montar o roteiro (ou importar): o assistente fecha, guarda o próximo passo e a pílula fica à vista, SEM bloquear (V.asMontando),
// até o roteiro ser salvo (asRoteiroSalvo); aí o destaque com fundo escurecido volta. Antes de sair, avisa que o assistente espera e como voltar.
function saidaDoAssistente(proximo) {
  V.as.passo = proximo; V.asMontando = true; AS.guardarPasso(proximo); const el = $('#as'); if (el) el.remove(); atualizarPilula();
  aviso(t('app.assistente.espera_aviso', { n: proximo, total: AS.TOTAL }));
}
function asRoteiroSalvo() { if (!V.asMontando) return; V.asMontando = false; atualizarPilula(); }
// Foco preso no diálogo do destaque: o resto do app fica inerte, Tab gira só ali, Esc e o toque no fundo NÃO fecham (a pessoa escolhe Continuar ou Cancelar).
let destaqueSolta = null;
function prenderDestaque(el) {
  const opener = document.activeElement, inertes = [];   // se o opener era o body, o foco volta ao #tela (ao soltar)
  for (const x of [...$('#app').children, ...document.body.children]) if (x !== el && x !== $('#app') && !x.inert && x.tagName !== 'SCRIPT' && !(x.classList && typeof x.classList.contains === 'function' && (x.classList.contains('tut-veu') || x.classList.contains('tut-holofote') || x.classList.contains('tut-x') || x.classList.contains('tut-dica') || x.classList.contains('dica-retro')))) { x.inert = true; inertes.push(x); }
  const dlg = el.querySelector('.as-dlg'), sacudir = () => { const manter = el.querySelector('[data-foco]'); if (manter) return manter.focus(); const l = el.querySelector('#asDlgEscolha'); if (l) { l.textContent = ''; setTimeout(() => { l.textContent = t('app.assistente.destaque.escolha'); }, 30); } dlg.classList.remove('sacode'); void dlg.offsetWidth; dlg.classList.add('sacode'); el.querySelector('[data-acao="as_retomar"]').focus(); };
  el.addEventListener('click', (e) => { if (e.target === el) sacudir(); });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return el.querySelector('[data-foco]') ? el.querySelector('[data-foco]').click() : sacudir(); }
    if (e.key !== 'Tab') return;
    const fs = [...el.querySelectorAll('button:not([disabled])')], i = fs.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); fs[fs.length - 1].focus(); } else if (!e.shiftKey && (i === fs.length - 1 || i < 0)) { e.preventDefault(); fs[0].focus(); }
  });
  destaqueSolta = (devolver) => { for (const x of inertes) x.inert = false; destaqueSolta = null; if (!devolver) return; const alvo = opener && opener.isConnected && opener !== document.body ? opener : $('#tela'); if (alvo) { if (!alvo.matches('a,button,input,select,textarea,[tabindex]')) alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true }); } };
  (el.querySelector('[data-foco]') || el.querySelector('#asDlgT')).focus();
}
function soltarDestaque(devolver) { const d = $('#asDestaque'); if (destaqueSolta) destaqueSolta(devolver); if (d) d.remove(); }
function atualizarPilula() {
  const velha = $('#asPill'), p = AS.lerPasso(), quer = !!(p && !$('#as') && !$('#cad') && !AS.cancelado() && acesso && acesso.sessao && E && E.pessoa && E.pessoa.cadastrado !== false);
  if (velha) velha.remove();
  if (!quer) return soltarDestaque(false);
  if (V.asMontando) { soltarDestaque(false); $('#app').insertAdjacentHTML('beforeend', AS.pilula(p, t)); return; }   // montando o roteiro: a pílula só lembra
  if ($('#asDestaque')) return;
  $('#app').insertAdjacentHTML('beforeend', AS.destaque(p, t)); prenderDestaque($('#asDestaque'));
}
// Criar a conta (passo 4, #1157): o botão trava, a tela de carregamento conta a história do pet (ou da estante) por pelo menos 1 s,
// e toda falha vira erro claro com "Tentar de novo". Cada etapa feita fica marcada em V.cad.feitos: tentar de novo não refaz o que já passou.
let cadTimer = null;
function cadMostrar(html) { const el = $('#cad'); if (!el) return; el.innerHTML = html; const h = el.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }   // o foco no h1 é o único anúncio
function cadFalhou(erro) { clearTimeout(cadTimer); if (!V.cad) return; V.cad.criando = false; cadMostrar(CC.htmlErro(erro, t, false, V.cad.lingua)); }
async function finalizarCadastro(manter) {
  const c = V.cad; if (!c || c.criando || c.menorConfirmado) return;
  if (c.naFila) manter = 'fila';   // #1609: na fila, todo novo envio é só "Verificar de novo" (a tela da fila fica, com "Verificando…")
  if (!c.termos) return aviso(t('app.cad.falta_termos'), 'erro');
  if (!(acesso && acesso.sessao) && !c.feitos) { E.pessoa.nome = c.nome.trim(); E.pessoa.lingua = c.lingua; E.pessoa.cadastrado = true; salvar(); return concluirCadastro(false); }
  c.criando = true; c.feitos = c.feitos || {};
  const inicio = Date.now();
  cadMostrar(manter === 'aguardando' ? CC.htmlErro('aguardando_confirmacao', t, true) : manter === 'fila' ? CC.htmlErro('fila', t, true, c.lingua) : CC.htmlCarregando({ pet: !!c.pet, demora: false }, t));   // "Verificar de novo" fica na mesma tela como "Verificando…"
  clearTimeout(cadTimer); cadTimer = setTimeout(() => { const p = document.querySelector('#cad .cc-demora'); if (p) p.textContent = t('app.cad.carregando.demora'); }, CC.DEMORA_MS);
  const rodada = c.rodada = (c.rodada || 0) + 1, viva = () => V.cad === c && c.rodada === rodada;   // uma rodada velha (passou do teto) não mexe mais na tela
  const trabalho = (async () => {
    if (!c.feitos.pessoa) {
      try { const r = await C.criarPessoa(acesso, { nome: c.nome.trim(), lingua: c.lingua, maior: c.idade === 'adulto', fuso: C.fusoDoNavegador() }); if (r && r.convite === 'ligado') { C.esquecerConvite(); c.feitos.convite = true; } } catch (e) { if (e && e.codigo === 'recusado') C.esquecerConvite(); throw e; }   // #1296: recusado descarta o convite (como ligarConvite); aguardando_confirmacao mantém
      c.feitos.pessoa = true;
    }
    if (!viva()) return;
    if (!c.feitos.apelido) {
      c.feitos.apelido = true;
      if (c.apelido && apelidoValido(c.apelido)) { try { const a = await trocarApelido(acesso, { apelido: c.apelido }); if (a && a.erro === 'apelido_em_uso') aviso(t('app.cad.apelido_em_uso_depois', { nome: c.apelido }), 'erro'); } catch (e) { /* o nome de exibição se escolhe depois, em Meu perfil */ } }
    }
    if (!c.feitos.banco) { if (!(await lerDoBanco())) throw new Error(acesso && acesso.sessao ? 'rede' : 'sessao'); c.feitos.banco = true; }
    if (!viva()) return;
    for (const [k, passo] of [['vincular', resgatarVincular], ['convite', () => ligarConvite(true)], ['cartucho', resgatarCartucho]]) { if (!c.feitos[k]) { await passo(); c.feitos[k] = true; if (!viva()) return; } }
  })();
  let tetoT;
  try { await Promise.race([trabalho, new Promise((_, no) => { tetoT = setTimeout(() => no(new Error('rede')), CC.TETO_MS); })]); } catch (e) { clearTimeout(tetoT); if (viva() && e && e.codigo === 'fila') { c.naFila = true; C.guardarFila(acesso, c); } if (viva() && e && (e.codigo === 'conta_existente' || e.codigo === 'google_sem_verificar')) return cadFalhou(e.codigo); if (viva() && e && (e.codigo === 'aguardando_confirmacao' || e.codigo === 'recusado' || e.codigo === 'fila')) return cadFalhou(e.codigo); if (viva()) cadFalhou(e && e.message === 'sessao' ? 'sessao' : 'rede'); return; }
  clearTimeout(tetoT);
  if (!viva()) return;
  await new Promise((ok) => setTimeout(ok, CC.faltaParaMinimo(inicio)));
  clearTimeout(cadTimer);
  if (V.cad === c) concluirCadastro(true);
}
// A conta existe: o cadastro fecha. Com conta, o assistente (passos 5 a 8) vem primeiro; o console e o ritual das pilhas só depois do passo 8 (as_fim).
let liberarCadastro;
function removerCadastro() {
  liberarCadastro?.();
  liberarCadastro = null;
  $('#cad')?.remove();
}
function concluirCadastro(comConta) {
  marcarAvisoPolitica();   // conta nova já nasce com a política atual (#1943)
  marcarNovidadesVista();  // conta nova já grava a atualização atual como vista (#1981)
  const destino = V.cad.pet ? 'console' : 'painel';
  if (comConta) C.esquecerFila();   // #1609: liberado e criado, a fila deste aparelho acabou
  V.cad = null; removerCadastro(); if (location.hash === '#cadastro') history.replaceState(null, '', location.pathname);
  V.ligarTg = false;
  if (comConta) { AS.retomar(); AS.guardarDestino(destino); AS.guardarPasso(5); V.as = null; V.asMontando = false; }
  trocarLingua(E.pessoa.lingua).then(() => { if (comConta) { ir('painel'); abrirAssistente(5); } else { ir(destino); aplicarRotaGuardada(); if (!jaViu()) setTimeout(passeio, 500); else soltarFolhasDoPasseio(); } });
}
// #1872: entrou com senha e a conta existe: a folha do cadastro/entrada sai do DOM (desenhar() não a remove) e o foco vai ao app.
function fecharCadastroEntrou() {
  V.cad = null; removerCadastro(); if (location.hash === '#cadastro') history.replaceState(null, '', location.pathname);
  desenhar(); const m = $('#app h1') || $('#app'); if (m) { if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true }); }
  aplicarRotaGuardada();
  if (V.ligarTg) { soltarFolhasDoPasseio(); oferecerLigarTelegram(); return; }
  if (!jaViu()) setTimeout(passeio, 500); else soltarFolhasDoPasseio();   // #1872: a entrada com senha também solta o passeio ou as folhas
}
function abrirCadastro() {
  V.cad = V.cad || { passo: 1, modo: 'entrar', nome: '', apelido: '', lingua: linguaAtual(), ap: null, idade: null, pet: null, termos: false };
  let el = $('#cad');
  if (!el) {
    el = document.createElement('div'); el.id = 'cad'; el.className = 'cad';
    $('#app').append(el);
    liberarCadastro = isolarFundo('#cad, #folha, #veu');
    el.addEventListener('keydown', e => circularTab(e, el));
  }
  if (V.cad.naFila && acesso && acesso.sessao && !V.cad.criando) { el.innerHTML = CC.htmlErro('fila', t, false, V.cad.lingua); const h = el.querySelector('h1'); if (h) h.focus({ preventScroll: true }); return; }   // #1609: na fila não há formulário para mandar de novo
  const c = V.cad, passos = `<div class="as-topo"><div class="passos" role="img" aria-label="${esc(c.passo)}/${esc(AS.TOTAL)}">${Array.from({ length: AS.TOTAL }, (_, i) => `<i class="${i < c.passo ? 'on' : ''}"></i>`).join('')}</div><button class="as-ajuda" data-acao="as_ajuda" aria-label="${esc(t('app.assistente.ajuda_rotulo'))}">?</button></div>`;
  const h1 = (k) => `<h1>${esc(t(k))}</h1>`;
  el.innerHTML = ({
    1: c.esqueci ? SE.htmlEsqueci(c, t, esc) : c.etapa ? SE.htmlEtapa(c, t, esc) : `<button type="button" class="as-ajuda as-ajuda-solta" data-acao="as_ajuda" aria-label="${esc(t('app.assistente.ajuda_rotulo'))}">?</button>${logoHtml('completa', { lingua: linguaAtual(), lema: t('app.cad.lema') })}
      <h1 class="grande">${esc(t(c.modo === 'registrar' ? 'app.cad.chamada' : 'app.cad.entrar_titulo'))}</h1><p class="fraco">${esc(t(c.modo === 'registrar' ? 'app.cad.sub' : 'app.cad.entrar_sub'))}</p>
      ${sessaoCaiu ? `<div class="aviso-lcd" role="status">${esc(t('app.cad.sessao_caiu'))}</div>` : ''}${c.googleSemVerificar ? GE.htmlGoogleSemVerificar(t, esc) : ''}
      <form class="cad-form" method="post" data-acao-form="cad_continuar" novalidate><label class="campo" data-alvo="entrar_email"><span class="rot">${esc(t('app.cad.email'))}</span><input class="lcdin" data-campo="cad_email" type="email" name="username" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false" enterkeyhint="next" value="${esc(c.email || '')}"></label>
      <button type="submit" class="btn cheio" data-acao="cad_continuar">${esc(t('app.cad.continuar'))}</button></form>
      <p class="ou" aria-hidden="true"><span>${esc(t('app.cad.ou'))}</span></p>
      <button type="button" class="btn cheio sec" data-alvo="entrar_google" ${c.modo === 'registrar' ? 'data-acao="cad_google_criar"' : 'data-acao="cad_google"'}><span class="g-selo"><svg class="g-logo" viewBox="0 0 48 48" width="22" height="22" aria-hidden="true" focusable="false"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg></span>${esc(t(c.modo === 'registrar' ? 'app.cad.google_criar' : 'app.cad.google'))}</button>
      <button type="button" class="cad-exemplo" data-acao="cad_exemplo">${esc(t('app.cad.ver_exemplo'))}</button>`,
    2: `${passos}${h1('app.cad.sobre')}
      <label class="campo" data-alvo="nome"><span class="rot">${esc(t('app.cad.nome'))}</span><input class="lcdin" data-campo="cad_nome" value="${esc(c.nome)}"></label>
      <div class="campo" data-alvo="apelido"><label for="cadApelido" class="rot">${esc(t('app.perfil.apelido'))} · ${esc(t('app.assistente.opcional'))}</label><input class="lcdin" id="cadApelido" data-campo="cad_apelido" value="${esc(c.apelido)}" maxlength="20" autocapitalize="off" autocomplete="off" spellcheck="false" aria-describedby="cadApelidoMsg"><small class="fraco" id="cadApelidoMsg" role="status">${esc(t('app.perfil.apelido_dica'))}</small></div>
      <div id="cadApelidoSug" class="campo-sug" data-alvo="sugestoes" aria-live="polite"></div>
      <div class="campo" data-alvo="lingua"><span class="rot">${esc(t('app.ajustes.lingua'))}</span><div class="seg">${[['pt', 'PORTUGUÊS'], ['en', 'ENGLISH'], ['es', 'ESPAÑOL']].map(([k, n]) => `<button aria-pressed="${c.lingua === k}" data-acao="cad_lingua" data-arg="${k}">${n}</button>`).join('')}</div></div>
      <div class="campo" data-alvo="idade" role="group" aria-labelledby="cadIdadeRot" aria-describedby="cadIdadeErro"><span class="rot" id="cadIdadeRot">${esc(t('app.cad.idade'))}</span><div class="seg"><button aria-pressed="${c.idade === 'adulto'}" data-acao="cad_idade" data-arg="adulto">${esc(t('app.cad.adulto'))}</button><button aria-pressed="${c.idade === 'menor'}" data-acao="cad_idade" data-arg="menor">${esc(t('app.cad.menor'))}</button></div></div>
      ${c.idade === 'menor' ? `<div class="aviso-lcd">${esc(t('app.cad.menor_texto'))}</div>` : ''}
      <button class="btn cheio" data-alvo="continuar" data-acao="cad_passo" data-arg="3">${esc(t('app.geral.continuar'))}</button>`,
    3: `${passos}${h1('app.cad.quer_pet')}<p class="fraco">${esc(t('app.cad.quer_pet_texto'))}</p>
      <div class="escolha" data-alvo="pet"><button aria-pressed="${c.pet === true}" data-acao="cad_pet" data-arg="1"><canvas class="mini-lcd" width="88" height="64"></canvas><b>${esc(t('app.cad.quero_pet'))}</b><small>${esc(t('app.cad.quero_pet_sub'))}</small></button>
      <button aria-pressed="${c.pet === false}" data-acao="cad_pet" data-arg="0"><b>${esc(t('app.cad.so_leitura'))}</b><small>${esc(t('app.cad.so_leitura_sub'))}</small></button></div>
      <button class="btn cheio" data-acao="cad_passo" data-arg="4" ${c.pet === null ? 'disabled' : ''}>${esc(t('app.geral.continuar'))}</button>`,
    4: `${passos}${h1('app.cad.combinado')}<section class="cartao"><p>${esc(t('app.cad.lgpd_1'))}</p><p>${esc(t('app.cad.lgpd_2'))}</p><p>${esc(t('app.cad.lgpd_3'))}</p></section>
      <label class="linha" data-alvo="termos"><input type="checkbox" data-campo="cad_termos" ${c.termos ? 'checked' : ''}> <span>${esc(t('app.cad.aceito'))}<a href="termos.html#${esc(c.lingua)}" target="_blank" rel="noopener">${esc(t('app.cad.aceito_termos_link'))}</a>${esc(t('app.cad.aceito_e'))}<a href="https://flipkin.com.br/privacidade.html?lang=${esc(c.lingua)}" target="_blank" rel="noopener">${esc(t('app.cad.aceito_link'))}</a>.</span></label>
      <button class="btn cheio" data-acao="cad_fim"${c.criando ? ' disabled' : ''}>${esc(t('app.cad.comecar'))}</button>`,
  })[c.passo] + (c.passo > 1 ? `<button class="btn discreto sm sem-borda" data-acao="cad_passo" data-arg="${c.passo - 1}">${esc(t('app.geral.voltar'))}</button>` : '');
  pintarMini();
  if (c.passo === 2 && c.tentou) {   // reanuncia o que já estava destacado (o redesenho apagou as marcas)
    const fl = faltaSobreVoce(c, c.ap && c.ap.v === (c.apelido || '') ? c.ap.estado : undefined);
    if (fl.includes('nome')) marcarErro('[data-campo="cad_nome"]', t('app.cad.falta_nome'), false);
    if (fl.includes('idade')) { const d = $('#cad [data-alvo="idade"]'); if (d) { d.classList.add('erro'); const h = document.createElement('small'); h.className = 'hint-erro'; h.id = 'cadIdadeErro'; h.setAttribute('role', 'alert'); h.textContent = t(c.idade === 'menor' ? 'app.cad.menor_texto' : 'app.cad.falta_idade'); d.appendChild(h); } }
  }
  if (c.passo === 2 && c.apelido) conferirApelidoCad();   // redesenho com o campo já preenchido (troca de língua, de idade, voltar)
  el.querySelector('[data-campo="cad_email"]')?.focus({ preventScroll: true });
  pv().passo(c.passo);   // primeira visita ao passo do cadastro: o guia abre sozinho (#1531)
}

// Confirmação de "menor de 18" no cadastro (#2152): só depois de confirmar a conta do Auth é apagada na hora; antes disso, cancelar mantém o passo 2.
function menorFolha(c) {
  return `<h2>${esc(t('app.cad.menor_titulo'))}</h2>
    <p class="forte">${esc(t('app.cad.menor_texto'))}</p>
    <p class="fraco">${esc(t('app.cad.menor_confirmar_texto'))}</p>
    ${c.menorErro ? `<p class="aviso-lcd" role="alert">${esc(t('app.cad.menor_falhou'))}</p>` : ''}
    <button class="btn perigo cheio" id="menorConfirmar" data-acao="menor_confirmar"${c.menorFazendo ? ' disabled' : ''}>${esc(t(c.menorFazendo ? 'app.cad.menor_apagando' : c.menorErro ? 'app.cad.carregando.tentar' : 'app.cad.menor_confirmar'))}</button>
    ${c.menorConfirmado ? '' : `<button class="btn discreto cheio" data-acao="menor_cancelar">${esc(t('app.geral.cancelar'))}</button>`}`;
}
function cancelarMenor() {
  const c = V.cad; if (!c || c.menorConfirmado) return;
  c.menorAberto = false; fecharFolha(true);
  const mb = $('#cad [data-acao="cad_idade"][data-arg="menor"]'); if (mb) mb.focus({ preventScroll: true });
}

// Página do cartucho (#587, #634): V.capa guarda a posição (frente | verso | aberta) e se a pessoa está escolhendo a arte do encarte.
const naPaginaDoCartucho = () => V.aba === 'roteiro' && V.sub === 'cartucho';
const redesenharCartucho = () => { if (naPaginaDoCartucho()) desenhar(true); };
function poseDaCapinha(pose) {
  const antes = V.capa.pose; V.capa.pose = pose;
  const c = document.querySelector('.cartucho-pg .capinha'); if (!c) return;
  c.dataset.pose = pose; reiniciarGiro(c); ajustarCapinhas(c);
  if (pose === 'aberta') { marcarDica(localStorage); V.capa.dica = false; c.removeAttribute('data-dica'); }   // já achou como abrir
  if ((antes === 'aberta') !== (pose === 'aberta')) som(pose === 'aberta' ? 'capa_abre' : 'capa_fecha');
  c.querySelectorAll('[data-acao="capinha_pose"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.arg === pose)));
}

// ---------- cliques ----------
// "Buscando o país…" (#905) some quando a IA responde ou falha.
const tirarEsperaPais = () => document.querySelectorAll('[data-pais-espera]').forEach((x) => x.remove());
// Um salvador por citação aberta (#1469): pinta na hora e grava em segundo plano; erro volta à cor anterior e avisa.
const SALVADORES = new Map();
function salvadorCor(id) {
  if (SALVADORES.has(id)) return SALVADORES.get(id);
  const achar = () => E.citacoes.find((x) => x.id === id); let redesenho = 0;
  const s = criarSalvador({
    lerCor: () => (achar() || {}).cor,
    aplicar: (cor) => {
      D.mudarCorCitacao(E, id, cor); pintarSeletor(document.getElementById('folha'), cor);
      clearTimeout(redesenho); redesenho = setTimeout(() => desenhar(true), 0);   // o mural de trás acompanha, sem refazer a folha
    },
    gravar: async (cor) => { if (!comBanco()) { salvar(); return {}; } const r = await corCitacao(acesso, { citacao: id, cor }); return r && r.erro ? { erro: true } : {}; },
    status: (estado, extra) => { const el = document.querySelector('#folha [data-cor-st]'); if (el) el.innerHTML = statusCorHtml(estado, extra); },
  });
  SALVADORES.set(id, s); return s;
}
// Grava as três metas com a da aba aberta trocada (null limpa). A folha não fecha sozinha: a caixa verde ou a de erro aparece nela (#1818).
async function gravarMeta(meta) {
  if (gravando || !comBanco() || !V.ma) return; gravando = true; const ma = V.ma, p = ma.aba;
  try {
    const todas = metasCom(ma, meta), r = await mudarMetas(acesso, todas);
    if (r && r.erro) ma.aviso = { erro: true };
    else { ma.salvas = todas; ma.confirma = false; if (!meta) ma.valores[p] = ''; ma.aviso = { texto: meta ? resumoDaMeta(p, meta) : t('app.metas.limpou', { periodo: t('app.metas.nome.' + p) }) }; await reler(); }
    if (V.ma === ma) abrirFolha(T.metasFolha(ma));
  } catch (e) { falhou(e); } finally { gravando = false; }
}
async function lerAparelhosWing(anterior = null) {
  if (!comBanco() || !acesso?.sessao) return;
  const visita = visitaPareamento;
  const aberto = () => visita === visitaPareamento && V.sub === 'ajustes';
  const repetir = (lista) => acompanharPareamentoWing(() => lerAparelhosWing(lista));
  try {
    const resposta = await listarAparelhos(acesso);
    if (!aberto()) return;
    if (!Array.isArray(resposta?.aparelhos)) throw new Error('lista de dispositivos inválida');
    const lista = aparelhosVisiveis(resposta);
    T.usarAparelhosWing(lista);
    if (!V.ajCarregando && JSON.stringify(lista) !== JSON.stringify(anterior)) desenhar(true);
    if (lista.some(pendente)) repetir(lista);
  } catch {
    if (aberto() && anterior?.some(pendente)) repetir(anterior);
  }
}

async function abrirPareamentoWing() {
  pararConsultaPareamento();
  V.pareamentoWing = { etapa: comBanco() && acesso?.sessao ? 'carregando' : 'sessao', codigo: '' };
  desenhar();
  if (V.pareamentoWing.etapa === 'carregando') await atualizarAparelhoWing();
}

const focarTituloWing = () => $('#dispT')?.focus({ preventScroll: true });   // a etapa mudou: o leitor de tela lê o título novo
const pareamentoAindaAberto = (estado, conta) =>
  V.sub === 'aparelhos' && V.pareamentoWing === estado && geracaoConta === conta;

// `quieto`: a consulta automática só redesenha se algo mudou, para não piscar nem tirar o foco (#2361).
async function atualizarAparelhoWing(quieto = false) {
  const estado = V.pareamentoWing;
  if (!estado || estado.busy || !acesso?.sessao) return;
  const conta = geracaoConta, antes = estado.etapa, erroAntes = estado.erro;
  const listaAntes = JSON.stringify(estado.aparelhos);
  clearTimeout(consultaPareamento);
  if (antes === 'falha') estado.etapa = 'carregando';
  estado.busy = true; estado.erro = null; if (quieto !== true) desenhar(true);
  try {
    const resposta = await listarAparelhos(acesso);
    if (!pareamentoAindaAberto(estado, conta)) return;
    if (!Array.isArray(resposta?.aparelhos)) throw new Error('lista de dispositivos inválida');   // sem lista, não afirma "Não pareado"
    const ativos = aparelhosAtivos(resposta), lista = aparelhosVisiveis(resposta);
    estado.aparelhos = lista; T.usarAparelhosWing(lista);
    if (quieto === true && antes === 'conectado' && erroAntes === 'expirado' && JSON.stringify(lista) === listaAntes) estado.erro = erroAntes;
    if (estado.etapa === 'confirmado') {
      // Outro Reader com o mesmo nome já podia estar aguardando antes deste código.
      const espera = estado.esperaId
        ? lista.find((item) => pendente(item) && item.aparelho_id === estado.esperaId)
        : novoAparelhoConectado(lista.filter(pendente), estado.pendentesAnteriores, estado.nome);
      if (espera) {
        estado.esperaId = espera.aparelho_id;
        return;
      }
      const novos = estado.esperaId ? ativos.filter((a) => a.aparelho_id === estado.esperaId) : ativos;
      const novo = novoAparelhoConectado(novos, estado.aparelhosAnteriores, estado.nome);
      if (!novo && !estado.esperaId && Date.now() < estado.limite) return;
      if (!novo) estado.erro = 'expirado';
      estado.aparelhoId = novo?.aparelho_id;
    }
    if (estado.etapa !== 'conferido') {
      estado.aparelhosAnteriores = ativos;
      estado.pendentesAnteriores = lista.filter(pendente);
      if (lista.length) {
        estado.etapa = 'conectado';
        const atual = ativos.find((item) => item.aparelho_id === estado.aparelhoId) || ativos[0];
        estado.aparelhoId = atual?.aparelho_id; estado.nome = atual?.nome_aparelho; estado.confirmandoDesconectar = false;
      } else {
        estado.etapa = 'entrada'; estado.aparelhoId = ''; estado.nome = ''; estado.confirmandoDesconectar = false;
      }
    }
  } catch (e) {
    if (pareamentoAindaAberto(estado, conta)) { if (estado.etapa === 'carregando') estado.etapa = 'falha'; else estado.erro = quieto === true ? erroAntes : 'falhou'; }
  } finally {
    if (pareamentoAindaAberto(estado, conta)) {
      estado.busy = false;
      const mudou = estado.etapa !== antes;
      if (quieto !== true || mudou || estado.erro !== erroAntes || listaAntes !== JSON.stringify(estado.aparelhos)) desenhar(true);
      agendarSePendente(estado, conta);
      if (mudou || (antes === 'falha' && quieto !== true)) focarTituloWing();
      else if (quieto !== true && antes === 'confirmado') $('#tela [data-acao="wing_atualizar"]')?.focus();
    }
  }
}

function agendarSePendente(estado, conta) {
  if (estado.etapa !== 'confirmado' && !estado.aparelhos?.some(pendente)) return;
  acompanharPareamentoWing(() => {
    if (!pareamentoAindaAberto(estado, conta)) return;
    if (estado.confirmandoDesconectar || estado.busy) agendarSePendente(estado, conta);
    else atualizarAparelhoWing(true);
  });
}

async function conferirCodigoWing(formulario) {
  const estado = V.pareamentoWing;
  if (!estado || estado.busy || estado.etapa !== 'entrada' || !acesso?.sessao) return;
  estado.codigo = normalizarCodigoWing(formulario.elements.codigo.value);
  if (!codigoWingValido(estado.codigo)) {
    estado.erro = 'codigo_invalido'; desenhar(true); $('#wingCodigo')?.focus(); return;
  }
  const conta = geracaoConta;
  estado.busy = true; estado.erro = null; desenhar(true);
  try {
    const resposta = await conferirAparelho(acesso, estado.codigo);
    if (!pareamentoAindaAberto(estado, conta)) return;
    if (resposta?.situacao === 'conferido' && typeof resposta.nome_aparelho === 'string') {
      Object.assign(estado, { etapa: 'conferido', nome: resposta.nome_aparelho, substituicao: null });
    } else estado.erro = avisoDoPareamento(resposta);
  } catch (e) {
    if (pareamentoAindaAberto(estado, conta)) estado.erro = 'falhou';
  } finally {
    if (pareamentoAindaAberto(estado, conta)) {
      estado.busy = false; desenhar(true);
      if (estado.etapa === 'conferido') focarTituloWing();
      else $('#wingCodigo')?.focus();
    }
  }
}

async function confirmarCodigoWing() {
  const estado = V.pareamentoWing;
  if (!estado || estado.busy || estado.etapa !== 'conferido' || !codigoWingValido(estado.codigo) || !acesso?.sessao) return;
  const conta = geracaoConta;
  estado.busy = true; estado.erro = null; desenhar(true);
  try {
    const anteriores = await listarAparelhos(acesso);
    if (!pareamentoAindaAberto(estado, conta)) return;
    if (!Array.isArray(anteriores?.aparelhos)) throw new Error('lista de dispositivos inválida');
    estado.pendentesAnteriores = aparelhosVisiveis(anteriores).filter(pendente);
    estado.aparelhosAnteriores = aparelhosAtivos(anteriores);
    const resposta = await confirmarAparelho(acesso, estado.codigo);
    if (!pareamentoAindaAberto(estado, conta)) return;
    if (resposta?.situacao === 'confirmado') {
      Object.assign(estado, { etapa: 'confirmado', codigo: '', substituicao: null, limite: Date.now() + 600000 });
      agendarSePendente(estado, conta);
    } else {
      estado.erro = avisoDoPareamento(resposta);
      if (estado.erro !== 'falhou') { estado.etapa = 'entrada'; estado.codigo = ''; }
    }
  } catch (e) {
    if (pareamentoAindaAberto(estado, conta)) estado.erro = 'falhou';
  } finally {
    if (pareamentoAindaAberto(estado, conta)) { estado.busy = false; desenhar(true); if (estado.etapa === 'entrada') $('#wingCodigo')?.focus(); else if (estado.etapa === 'confirmado') focarTituloWing(); }
  }
}

async function desconectarAparelhoWing() {
  const estado = V.pareamentoWing;
  if (!estado || estado.busy || estado.etapa !== 'conectado' || !estado.aparelhoId || !acesso?.sessao) return;
  const conta = geracaoConta;
  estado.busy = true; estado.erro = null; desenhar(true);
  try {
    await revogarAparelho(acesso, estado.aparelhoId);
    if (!pareamentoAindaAberto(estado, conta)) return;
    const resposta = await listarAparelhos(acesso);
    if (!pareamentoAindaAberto(estado, conta)) return;
    const lista = aparelhosVisiveis(resposta), ativos = aparelhosAtivos(resposta);
    T.usarAparelhosWing(lista);
    if (lista.length) {
      V.pareamentoWing = { etapa: 'conectado', codigo: '', aparelhos: lista, aparelhosAnteriores: ativos, pendentesAnteriores: lista.filter(pendente), aparelhoId: ativos[0]?.aparelho_id, nome: ativos[0]?.nome_aparelho, confirmandoDesconectar: false };
      agendarSePendente(V.pareamentoWing, conta);
      desenhar(true); aviso(t('app.pareamento.desconectado')); focarTituloWing();
    } else {
      V.pareamentoWing = { etapa: 'entrada', codigo: '', aparelhos: [], aparelhosAnteriores: [], pendentesAnteriores: [] };
      desenhar(true); aviso(t('app.pareamento.desconectado')); $('#wingCodigo')?.focus();
    }
  } catch (e) {
    if (pareamentoAindaAberto(estado, conta)) { estado.erro = 'falhou'; estado.busy = false; desenhar(true); $('#tela [data-acao="wing_desconectar_confirmar"]')?.focus(); }
  }
}

document.addEventListener('input', (event) => {
  const campo = event.target;
  if (!campo.closest?.('[data-codigo-campo]') || event.isComposing) return;
  sincronizarCampoCodigo(campo);
});

document.addEventListener('submit', (event) => {
  if (event.target.dataset.acaoForm === 'paginas_reader') {
    event.preventDefault();
    if ('naFicha' in event.target.dataset) { salvarNaFicha(event.target); return; }
    paginasReader.digitar(event.target.dataset.livro, event.target.elements.paginas.value);
    return;
  }
  if (event.target.dataset.acaoForm !== 'wing_conferir') {
    const acao = event.target.closest?.('#cad') && event.target.dataset.acaoForm;
    if (acao === 'cad_continuar' || acao === 'cad_senha_entrar' || acao === 'cad_criar_senha') { event.preventDefault(); ACOES[acao]?.(); }
    return;
  }
  event.preventDefault();
  conferirCodigoWing(event.target);
});

document.addEventListener('input', (event) => {
  const campo = event.target;
  if (!campo.matches?.('[data-wing-filtrar]')) return;
  const normalizar = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  const consulta = normalizar(campo.value);
  const grupo = campo.closest('.wing-fila-navegavel');
  let encontrados = 0;
  for (const item of grupo.querySelectorAll('[data-wing-item]')) {
    item.hidden = !normalizar(item.textContent).includes(consulta);
    if (!item.hidden) encontrados++;
  }
  grupo.querySelector('[data-wing-sem-filtro]').hidden = encontrados > 0;
});

document.addEventListener('change', (event) => {
  if (event.target.matches?.('[data-wing-capa]')) vinculosWing.analisarCapa(event.target.files?.[0]);
});

async function lerCapaVinculo(arquivo) {
  if ((arquivo.type && !arquivo.type.startsWith('image/')) || arquivo.size > 12 * 1024 * 1024) {
    throw new Error('imagem de capa inválida');
  }
  const imagem = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
  let leitor, fonte, resultado;
  try {
    fonte = reduzirFoto(imagem);
    const leitura = await import('./leitura_foto.mjs');
    leitor = await leitura.criarLeitor(linguaAtual(), { endireitar: (imagem, ajuste) => leitura.endireitarCanvas(imagem, document, ajuste) });
    resultado = await leitor.ler(fonte);
    return leitura.palavrasEmOrdem(resultado.linhas).map(({ texto }) => texto).join(' ');
  } finally {
    imagem.close();
    if (fonte && fonte !== imagem) fonte.width = 0;
    if (resultado?.imagem) resultado.imagem.width = 0;
    await leitor?.encerrar();
  }
}

document.addEventListener('error', (evento) => {
  if (evento.target.matches?.('.wing-capa img, .pr-capa img')) evento.target.hidden = true;
}, true);

const CHAVE_REVISAO_READER = 'flipkin.vinculos.revisao';
// O que os dois caminhos de vínculo do Reader usam: a lista atual, a gravação e a recarga quando ela mudou (409).
const depsVinculos = {
  inventario: () => comBanco() ? E.vinculosWing : null,
  criarFicha: async (pedido) => {
    const sessao = acesso;
    try {
      const resultado = await fichasReader.gravando(pedido, (p) => criarFichaWing(sessao, p));
      return acesso === sessao ? resultado : null;
    } catch (err) {
      if (acesso === sessao && err.status === 409) await reler(true);
      throw err;
    }
  },
  conta: () => { const sub = C.contaDaSessao(acesso); return sub ? `${acesso.banco}:${sub}` : acesso; },
  salvar: async (pedido) => {
    const sessao = acesso;
    try {
      const resultado = await fichasReader.gravando(pedido, (p) => salvarVinculosWing(sessao, p));
      return acesso === sessao ? resultado : null;
    } catch (err) {
      if (acesso === sessao && err.status === 409) await reler(true);
      throw err;
    }
  },
  atualizar: (inventario) => { E.vinculosWing = inventario; desenhar(true); },
  aposGravar: async () => { await reler(true); fichasReader.rodar(); },
};
const fichasReader = criarFichasReader({
  inventario: () => comBanco() && acesso?.sessao ? E.vinculosWing : null,
  conta: depsVinculos.conta,
  temCapa: (id) => { const l = D.livro(E, id); return !!T.capaReal(l) || !!l?.capa_pessoal; },
  completar: (valor) => completarFichasWing(acesso, valor),
  reler: () => reler(true),
  mostrar: () => paginasReader.redesenhar(),
  guarda: () => localStorage,
});
const vinculosWing = criarFluxoVinculosWing({
  ...depsVinculos,
  lerCapa: lerCapaVinculo,
  buscarEdicao: (arquivo, ocr) => buscarEdicaoWing(acesso, {
    titulo: arquivo.titulo, autor: arquivo.autor, isbn: arquivo.isbn, ocr: ocr.slice(0, 300),
  }),
  pausaLocal: {
    ler: () => sessionStorage.getItem(CHAVE_REVISAO_READER),
    salvar: (valor) => sessionStorage.setItem(CHAVE_REVISAO_READER, valor),
    apagar: () => sessionStorage.removeItem(CHAVE_REVISAO_READER),
  },
  aberta: () => !!$('#folha.on [data-wing-folha]'),
  verLivro: (id) => { if (id && D.livro(E, id)) ACOES.livro(id); },
  mostrar: (estado) => {
    const folha = $('#folha.on [data-wing-folha]');
    const mesmaEtapa = folha?.dataset.wingTela === estado.tela && folha.dataset.wingLivro === (estado.livro?.id || '');
    const ativo = mesmaEtapa && folha.contains(document.activeElement) ? document.activeElement : null;
    const filtros = mesmaEtapa ? folha.querySelector('[data-wing-filtrar]') : null;
    const alternativo = mesmaEtapa ? folha.querySelector('.wing-alternativas') : null;
    abrirFolha(folhaVinculosWing({ ...estado, validarCapa: T.capaReal, capaDoLivro: (id) => T.capaReal(D.livro(E, id)) }));
    const nova = $('#folha [data-wing-folha]');
    if (mesmaEtapa && filtros) {
      const campo = nova?.querySelector('[data-wing-filtrar]');
      if (campo) {
        campo.value = filtros.value;
        campo.dispatchEvent(new Event('input', { bubbles: true }));
        if (ativo === filtros) {
          campo.focus({ preventScroll: true });
          campo.setSelectionRange(filtros.selectionStart, filtros.selectionEnd);
        }
      }
    }
    const novasAlternativas = nova?.querySelector('.wing-alternativas');
    if (novasAlternativas && alternativo?.open) novasAlternativas.open = true;
    const fila = nova?.querySelector('.wing-fila-navegavel .wing-lista');
    const atual = fila?.querySelector('[aria-current="step"]');
    if (atual) {
      fila.scrollTop = atual.offsetTop - fila.offsetTop;
      fila.scrollLeft = atual.offsetLeft - fila.offsetLeft;
    }
    if (ativo?.dataset?.acao) {
      const botao = [...(nova?.querySelectorAll('[data-acao]') || [])].find((b) =>
        b.dataset.acao === ativo.dataset.acao && b.dataset.arg === ativo.dataset.arg && !b.disabled);
      if (botao) { botao.focus({ preventScroll: true }); return; }
    }
    if (!mesmaEtapa || (ativo && ativo !== filtros)) {
      const titulo = nova?.querySelector('h2');
      if (titulo) { titulo.tabIndex = -1; titulo.focus({ preventScroll: true }); }
    }
  },
});

const paginasReader = criarFluxoPaginasReader({
  ...depsVinculos,
  salvarPaginas: (valor) => chamarAcao(acesso, 'livro_paginas', valor),
  aberta: () => !!$('#folha.on [data-paginas-reader]'),
  animar: () => !document.documentElement.classList.contains('sem-anim'),
  dizer: ({ titulo, paginas, estimado }) => paginas
    ? t('app.paginas_reader.resolvido', { titulo, n: (estimado ? '≈ ' : '') + num(paginas) }, paginas)
    : t('app.paginas_reader.vinculado', { titulo }),
  passo: (estado) => { if (!atualizarAndamento($('#folha.on [data-paginas-reader]'), estado)) mostrarPaginasReader(estado); },
  mostrar: (estado) => mostrarPaginasReader(estado),
});
async function salvarNaFicha(form) {
  const conta = acesso, id = form.dataset.livro;
  if (!await salvarPaginasDaFicha(form, (valor) => chamarAcao(conta, 'livro_paginas', valor)) || conta !== acesso) return;
  await reler(true);
  if (!form.isConnected || !$('#folha.on')) return;
  ACOES.livro(id);
  aviso(t('app.paginas_reader.salvo'));
}
function mostrarPaginasReader(estado) {
  const folha = $('#folha'), mesma = $('#folha.on [data-paginas-reader]')?.dataset.paginasReader === estado.tela, rolagem = folha.scrollTop;
  fichasReader.rodar();
  abrirFolha(folhaPaginasReader(estado, fichasReader.comDados(E.vinculosWing), T.visualDoLivro(E, fichasReader.capa)));
  folha.scrollTop = mesma ? rolagem : 0;
  const cartao = mesma && estado.foco === 'cartao' ? [...folha.querySelectorAll('[data-cartao]')].find((x) => x.dataset.cartao === estado.cartao) : null;
  if (cartao) { cartao.tabIndex = -1; cartao.focus({ preventScroll: true }); return; }
  const alvo = estado.foco === 'campo' ? $('#folha [aria-invalid="true"]') : mesma && estado.foco === 'proximo' ? $('#folha .pr-rv button, #folha .pr-rv input') : null;
  const foco = alvo || $('#folha [data-paginas-reader] h2');
  if (!alvo && foco) foco.tabIndex = -1;
  foco?.focus({ preventScroll: !alvo });
}

async function abrirDiarioReader(arg) {
  const conta = acesso, ano = Number(arg);
  if (!conta?.sessao || !Number.isInteger(ano)) return;
  focoVolta = 'diarioReaderAbrir';
  abrirFolha(folhaDiarioReader(ano, null));
  const folha = $('#folha.on [data-diario-reader]');
  const atual = () => acesso === conta && folha && $('#folha.on [data-diario-reader]') === folha;
  try {
    const resultado = await consultarDiarioReader(conta, ano);
    if (atual()) abrirFolha(folhaDiarioReader(ano, resultado));
  } catch {
    if (atual()) abrirFolha(folhaDiarioReader(ano, null, true));
  }
}

let consoleRecolhido = false;
function aplicarConsoleRecolhido(valor, persistir = true) {
  consoleRecolhido = !!valor;
  if (persistir) {
    try { localStorage.setItem('flipkin.console_recolhido', consoleRecolhido ? '1' : '0'); } catch (e) { /* sem armazenamento */ }
  }
  document.body.classList.toggle('console-recolhido', consoleRecolhido);
  const alca = $('#alcaConsole');
  if (alca) {
    alca.setAttribute('aria-expanded', String(!consoleRecolhido));
    alca.setAttribute('aria-label', t(consoleRecolhido ? 'app.console.expandir' : 'app.console.recolher'));
    alca.title = alca.getAttribute('aria-label');
  }
  sincronizarSomConsole();
}
function abrirNaChave(ligar) {
  ir('console');
  if (V.aba === 'console' || (naWeb() && E.console.usar && !folhaAberta())) {
    if (naWeb() && document.body.classList.contains('console-recolhido')) aplicarConsoleRecolhido(false);
    acionarChave(ligar);
  }
}
const ACOES = {
  mostrar_console: () => abrirNaChave(!(E.console.usar && D.petLigado(E))),
  reader_diario: abrirDiarioReader,
  paginas_reader: (arg) => paginasReader.navegar(arg),
  // Com a lista de automáticos do servidor, abrir os vínculos leva à tela das páginas (#2274).
  wing_vinculo: (arg) => comBanco() && E.vinculosWing?.automaticos && /^abrir(_lista)?$/.test(arg) ? paginasReader.navegar('abrir') : vinculosWing.navegar(arg),
  wing_tour: async () => {
    if (!comBanco()) return;
    if (janelaDaFolha() !== 'wing_vinculos') {
      if (E.vinculosWing) await vinculosWing.navegar('abrir_lista');
      else abrirFolha(folhaVinculosWing({ tela: 'pendentes', inventario: null }));
    }
    const passos = passosDaJanela('wing_vinculos', (k) => t(k, T.varsAjuda()));
    if (passos.length) {
      marcarVista('janela:wing_vinculos');
      iniciarTutorial(passos, null, { marcar: false, rotuloFim: t('app.ajuda.entendi') });
    }
  },
  wing_abrir: () => ir('mais', 'aparelhos'),
  wing_ajustes: () => ir('mais', V.aparelhosOrigem === 'mais' ? null : 'ajustes'),
  wing_lista: abrirPareamentoWing,
  wing_atualizar: () => atualizarAparelhoWing(),
  wing_confirmar: confirmarCodigoWing,
  wing_desconectar_abrir: (a) => {
    if (V.sub !== 'aparelhos' || !V.pareamentoWing || V.pareamentoWing.busy || V.pareamentoWing.etapa !== 'conectado') return;
    const lista = Array.isArray(V.pareamentoWing.aparelhos) ? V.pareamentoWing.aparelhos : [];
    const alvo = lista.find((item) => item.aparelho_id === a && (!pendente(item) || item.pareado_em))
      || lista.find((item) => item.aparelho_id === V.pareamentoWing.aparelhoId)
      || (V.pareamentoWing.aparelhoId ? { aparelho_id: V.pareamentoWing.aparelhoId, nome_aparelho: V.pareamentoWing.nome } : null);
    if (!alvo?.aparelho_id) return;
    V.pareamentoWing.aparelhoId = alvo.aparelho_id; V.pareamentoWing.nome = alvo.nome_aparelho; V.pareamentoWing.aberto = alvo.aparelho_id;
    V.pareamentoWing.confirmandoDesconectar = true; V.pareamentoWing.erro = null; desenhar(true);
    $('#tela [data-acao="wing_desconectar_cancelar"]')?.focus();
  },
  wing_desconectar_cancelar: () => {
    if (V.sub !== 'aparelhos' || !V.pareamentoWing || V.pareamentoWing.busy) return;
    V.pareamentoWing.confirmandoDesconectar = false; V.pareamentoWing.erro = null; desenhar(true);
    $('#tela .disp-item[open] [data-acao="wing_desconectar_abrir"]')?.focus();
  },
  wing_desconectar_confirmar: desconectarAparelhoWing,
  wing_codigo: () => {
    if (V.sub !== 'aparelhos' || V.pareamentoWing?.busy) return;
    pararConsultaPareamento();
    const p = V.pareamentoWing;
    V.pareamentoWing = {
      etapa: 'entrada', codigo: '',
      aparelhosAnteriores: p?.aparelhos ? p.aparelhos.filter((a) => !pendente(a)) : p?.aparelhosAnteriores,
      pendentesAnteriores: p?.aparelhos ? p.aparelhos.filter(pendente) : p?.pendentesAnteriores,
    };
    desenhar(true); $('#wingCodigo')?.focus();
  },
  ...SE.acoesSenha({ V, C, $, t, aviso, marcarErro, abrirCadastro: () => abrirCadastro(), banco: () => bancoDoLink(), lingua: () => (V.cad && V.cad.lingua) || linguaAtual(),
    entrou: entrouNaConta, fecharCadastro: fecharCadastroEntrou }),
  sinopse_abrir: () => { const c = document.querySelector('.sinopse-caixa'), b = c?.querySelector('.sinopse-mais'); if (!c || !b) return; const abrir = c.classList.contains('recolhida'); c.classList.toggle('recolhida', !abrir); b.setAttribute('aria-expanded', String(abrir)); b.setAttribute('aria-label', abrir ? b.dataset.ariaFechar : b.dataset.ariaAbrir); },
  // "Não é essa capa" (#628): a escolha vale só para esta pessoa; nada sobe, só se escolhe entre capas das duas fontes.
  capa_errada: (a) => { const l = D.livro(E, a); if (!l || !comBanco()) return; V.capaOpc = { id: a, busca: [l.titulo, l.autor].filter(Boolean).join(' '), carregando: true, ok: true, opcoes: [], pessoal: !!l.capa_pessoal }; abrirFolha(T.capaOpcoes(V.capaOpc)); buscarOpcoesDeCapa(); },
  capa_buscar: () => { if (!V.capaOpc) return; const c = document.querySelector('#folha #capa-busca'); if (c) V.capaOpc.busca = c.value; V.capaOpc.carregando = true; abrirFolha(T.capaOpcoes(V.capaOpc)); buscarOpcoesDeCapa(); },
  revisao_pedir: (a) => { if (comBanco()) { const id = a.split(':')[0], l = D.livro(E, id); if (l) pedirRevisao(acesso, a, () => redesenharBloco(l, !!l.pais_autor)); } },
  capa_pick: (a) => { const o = V.capaOpc?.opcoes[+a]; if (o) gravarCapa(o.url, false); },
  capa_sem: () => gravarCapa(null, true),
  capa_auto: () => gravarCapa(null, false),
  ir: (a) => ir(a), sub: (a) => ir('mais', a), filtro: (a) => { V.filtro = a; desenhar(); }, mapa_filtro: (a) => { V.filtroMapa = a; desenhar(); }, mapa_marca: (a) => { V.marcasMapa = alternarMarca(V.marcasMapa, a); desenhar(); }, fmural: (a) => { V.filtroMural = a; desenhar(); }, ano: (a) => { V.ano = a; desenhar(); },
  rot: (a) => { const r = D.roteiro(E, a); V.rot = a; if (r && E.console.pilhas) { V.capa = { pose: (r.cartucho.encarte ? 'frente' : 'aberta'), escolhendo: false, dica: dicaPendente(localStorage) }; V.sub = 'cartucho'; } desenhar(); }, livro: (a) => {
    abrirFolha(T.fichaLivro(E, a)); $('#folha').scrollTop = 0; focarManter();   // vinda de outra folha rolada, a ficha começa do título
    if (!comBanco()) return;
    { const l0 = D.livro(E, a); if (l0) carregarRevisoes(acesso, () => redesenharBloco(l0, !!l0.pais_autor)); }
    // Ano e sinopse chegam depois da ficha abrir (#537); se a pessoa já fechou ou abriu outro livro, o lugar não existe mais e nada acontece.
    const lugar = () => [...document.querySelectorAll('[data-ficha]')].find((x) => x.dataset.ficha === a);
    fichaDoLivro(acesso, a, linguaAtual()).then((f) => {
      { const lv0 = D.livro(E, a); if (lv0) lv0.capa_pessoal = f && f.capa_pessoal || null; }   // a ficha diz se a capa é escolha da pessoa (para oferecer "usar a automática")
      if (f && f.capa) {   // capa nova do Google Books: vale já na ficha aberta e nas listas, sem recarregar
        const lv = D.livro(E, a); if (lv) { lv.capa = f.capa; lv.capa_fonte = 'googlebooks'; const m = lugar()?.closest('#folha')?.querySelector('.capa-mini'); if (m) m.outerHTML = T.capaMini(a, 78, 106, lv); desenhar(); }
      }
      // País do autor pela IA (#801): a obra acabou de ganhar país; a ficha aberta e o Mapa já mostram, sem recarregar.
      if (f && f.pais_autor_ia) { const lv = D.livro(E, a); if (lv && !lv.pais_autor) { lv.pais_autor = f.pais_autor_ia; lv.pais = f.pais_autor_ia; lv.pais_autor_fonte = 'ia'; if (lugar()) abrirFolha(T.fichaLivro(E, a)); desenhar(); } }
      const l = lugar(); if (l) l.innerHTML = T.fichaExtra(f);
      tirarEsperaPais();
    }).catch(() => { const l = lugar(); if (l) l.innerHTML = ''; tirarEsperaPais(); });
  }, fechar: () => {
    if (V.cad?.saindo || $('#folha.on [data-wing-gravando]')) return;
    filaAceiteConsole = [];
    const c = V.cad;
    if (c && c.menorAberto && $('#folha.on')) {   // #2152: confirmou "menor"? só resta tentar de novo; antes de confirmar, fechar é cancelar
      if (c.menorConfirmado) { const b = $('#menorConfirmar'); if (b && !b.disabled) b.focus({ preventScroll: true }); return; }
      cancelarMenor(); return;
    }
    if (V.nova?.inicial && $('#folha.on .ed-campo') && dadosNota(V.nova) !== V.nova.inicial) {
      return confirmar('nota_descartar', '', t('app.confirmar.nota_descartar.continuar'));
    }
    if (V.adicionarAoRoteiro?.voltarAoEditor) {
      fecharFolha();
      abrirFolha(T.editarRoteiro(E, V.ed));
    } else fecharFolha(true);
  },
  resolver_recuo: async (arg, botao) => {
    if (gravando) return;
    if (!acesso?.sessao) return aviso(t('app.recuo.entrar'), 'erro');
    const [livro, versao, escolha] = arg.split(':');
    const botoes = botao.closest('section').querySelectorAll('button'), texto = botao.textContent;
    gravando = true;
    botoes.forEach((b) => { b.disabled = true; });
    botao.setAttribute('aria-busy', 'true');
    botao.textContent = t('app.senha.salvando');
    try {
      let mudou = false;
      try { await resolverRecuo(acesso, { livro, versao, escolha }); }
      catch (e) { if (e.codigo !== 'posicao_mudou') throw e; mudou = true; }
      const naFolha = !!botao.closest('#folha');
      await reler(true);
      if (naFolha && folhaAberta() && D.livro(E, livro)) ACOES.livro(livro);   // a ficha atualizada fica, pelo mesmo caminho da abertura (recarrega sinopse e ano); o foco vai ao título
      else if (naFolha) fecharFolha();
      focarAposRecuo();
      aviso(t(mudou ? 'app.recuo.mudou' : 'app.estante.atualizada'), mudou ? 'erro' : 'ok');
    } catch (e) { falhou(e); }
    finally {
      botoes.forEach((b) => { b.disabled = false; });
      botao.removeAttribute('aria-busy');
      botao.textContent = texto;
      gravando = false;
    }
  },
  ciclos_abrir: async (id) => {
    const livro = D.livro(E, id);
    if (!comBanco() || !livro) return;
    const estado = V.historicoCiclos = { livro: id, ciclos: [], carregando: true };
    abrirFolha(T.ciclosFolha(livro, estado));
    try {
      const r = await listarCiclos(acesso, { livro: id });
      estado.erro = !Array.isArray(r?.ciclos);
      estado.ciclos = r?.ciclos || [];
    } catch { estado.erro = true; }
    estado.carregando = false;
    if (V.historicoCiclos === estado && $('#folha.on [data-historico-ciclos]')) abrirFolha(T.ciclosFolha(livro, estado));
  },
  ciclo_escolher: (id) => {
    const estado = V.historicoCiclos;
    const ciclo = estado?.ciclos.find((c) => c.id === id);
    const livro = estado && D.livro(E, estado.livro);
    if (!livro || !ciclo || gravando) return;
    estado.escolhido = ciclo;
    const ultimoLido = livro.status === 'lido' && estado.ciclos.length <= 1;
    abrirConfirmacaoFolha(T.cicloConfirmarFolha(livro, ciclo, ultimoLido), () => { estado.escolhido = null; });
  },
  ciclo_desfazer: async (_a, botao) => {
    const estado = V.historicoCiclos, ciclo = estado?.escolhido;
    if (!comBanco() || !ciclo || gravando) return;
    gravando = true;
    const rotuloAntes = botao.textContent;
    botao.disabled = true; botao.setAttribute('aria-busy', 'true'); botao.textContent = t('app.ciclos.apagando');
    try {
      const r = await desfazerCiclo(acesso, { livro: estado.livro, ciclo: ciclo.id, versao: ciclo.versao });
      const aindaAberta = () => V.historicoCiclos === estado && botao.isConnected;
      if (!r?.ok) {
        if (aindaAberta()) { fecharFolha(); await ACOES.ciclos_abrir(estado.livro); }
        return aviso(t('app.ciclos.falhou'), 'erro');
      }
      await reler(true);
      if (aindaAberta()) { fecharFolha(); ACOES.livro(estado.livro); }
      aviso(t('app.ciclos.feito'), 'ok');
    } catch (e) { falhou(e); }
    finally { gravando = false; botao.disabled = false; botao.removeAttribute('aria-busy'); if (botao.isConnected) botao.textContent = rotuloAntes; }
  },
  status: (a) => { const [id, s] = a.split(':'); if (comBanco()) return mudarStatusBanco(id, s); D.mudarStatus(E, id, s); salvar(); fecharFolha(); desenhar(); aviso(t('app.estante.atualizada'), 'ok'); },
  // Ordem do roteiro (#598): a tela muda NA HORA (otimista) e o banco é avisado em seguida, uma troca de cada vez e na ordem dos toques.
  // Se o banco recusar ou falhar, a tela volta ao que o banco tem. A rolagem não se mexe.
  mover: (a) => {
    const [id, i, d] = a.split(':');
    const l = D.roteiro(E, id).estado_app.livros[+i]; if (!l) return;
    const livro = l.livro_id;
    if (!comBanco()) { if (D.mover(E, id, +i, +d)) { salvar(); desenhar(true); destacarMovido(document, livro, +d, l.titulo); } return; }
    if (!D.mover(E, id, +i, +d)) return;
    desenhar(true); destacarMovido(document, livro, +d, l.titulo);
    pendentesMover++;
    filaMover = filaMover.then(async () => {
      let sync = false;
      try { const r = await moverLivro(acesso, { livro, delta: +d }); if (r.erro) { sync = true; if (r.erro !== 'nao_pode_mover') aviso(t('app.banco.registro_falhou'), 'erro'); } } catch (e) { sync = true; falhou(e); }
      pendentesMover--;
      if (sync || !pendentesMover) await reler(true);   // sem erro, relê só quando a fila esvazia (para não desfazer toques que ainda estão a caminho)
    });
  },
  // Editor do roteiro (só web)
  editar_roteiro: (a) => { const r = D.roteiro(E, a); V.ed = { id: a, nome: r.nome || '', prazo: r.estado_app.painel.meta || '', incluir: [], tipo: r.tipo || 'leitura', materia: r.materia || '', curso: r.curso || '', semestre: r.semestre || '',
    unidades: Object.fromEntries(r.estado_app.livros.map((l) => [l.livro_id, { unidade: l.secao || '', de: l.pag_de ? String(l.pag_de) : '', ate: l.pag_ate ? String(l.pag_ate) : '' }])) }; abrirFolha(T.editarRoteiro(E, V.ed)); },
  rot_add_abrir: (id) => abrirAdicaoAoRoteiro(id, false),
  ed_add_abrir: (id) => abrirAdicaoAoRoteiro(id, true),
  rot_add_livro: async (livro) => {
    const n = V.adicionarAoRoteiro;
    if (!n || !comBanco() || gravando) return;
    gravando = true;
    try { await incluirLivroExistente(n, livro); }
    catch (e) { falhou(e); }
    finally { gravando = false; }
  },
  ed_marcar: (a) => { const i = V.ed.incluir.indexOf(a); if (i < 0) V.ed.incluir.push(a); else V.ed.incluir.splice(i, 1); },
  ed_tirar_abrir: (a) => confirmar('ed_tirar', a),
  ed_tirar: async (a, bt) => {
    if (!comBanco() || gravando) return; gravando = true;
    const solta = CONF.ocupar(bt, t('app.espera.tirando'), t('app.espera.tentar')); let erro = true;
    try { const r = await tirarDoRoteiro(acesso, { livro: a }); if (r.erro) aviso(t('app.editor.recusado'), 'erro'); else { erro = false; await reler(); voltarConfirmacao = null; abrirFolha(T.editarRoteiro(E, V.ed)); } } catch (e) { falhou(e); } finally { gravando = false; solta(erro); }
  },
  ed_salvar: async () => {
    // Antes de gravar: intervalo só vale com os dois lados, inteiros e na ordem (#473).
    if (V.ed && V.ed.tipo === 'estudo' && comBanco() && Object.values(V.ed.unidades || {}).some((u) => (!!u.de !== !!u.ate) || (u.de && +u.ate < +u.de) || (u.de && +u.de < 1))) return aviso(t('app.editor.intervalo_invalido'), 'erro');
    const ed = V.ed; if (!ed || gravando) return;
    if (!ed.nome.trim()) return marcarErro('[data-campo="ed_nome"]', t('app.editor.sem_nome'));
    if (!comBanco()) { const r = D.editarRoteiro(E, ed.id, ed); if (r.erro) return aviso(t(r.erro === 'prazo_passado' ? 'app.banco.prazo_passado' : 'app.editor.sem_nome'), 'erro'); salvar(); fecharFolha(); desenhar(); return aviso(t('app.editor.salvo'), 'ok'); }
    if (comBanco() && ed.tipo === 'estudo' && !ed.materia.trim()) return aviso(t('app.editor.sem_materia'), 'erro');
    gravando = true;
    try {
      let r = await editarRoteiroNoBanco(acesso, { roteiro: ed.id, nome: ed.nome.trim(), prazo: ed.prazo || null });
      if (!r.erro) r = await mudarTipoRoteiro(acesso, { roteiro: ed.id, tipo: ed.tipo, materia: ed.materia.trim() || null, curso: ed.curso.trim() || null, semestre: ed.semestre.trim() || null });
      if (!r.erro && ed.tipo === 'estudo') r = await gravarUnidades(ed);
      if (!r.erro && ed.incluir.length) r = await incluirNoRoteiro(acesso, { roteiro: ed.id, livros: ed.incluir });
      if (r.erro) { aviso(t(r.erro === 'prazo_passado' ? 'app.banco.prazo_passado' : 'app.editor.recusado'), 'erro'); if (r.erro !== 'prazo_passado') await reler(); return; }
      await reler(); fecharFolha(); aviso(t('app.editor.salvo'), 'ok');
    } catch (e) { falhou(e); } finally { gravando = false; }
  },
  // Perfil (só web)
  // Cartuchos compartilhados (#443)
  cart_enviar_abrir: (a) => { if (!comBanco()) return; V.cart = { rot: a, codigo: '', modo: 'vazio', trechos: [] }; abrirFolha(T.enviarCartucho(E, V.cart)); },
  cart_trecho: (a) => {
    if (!V.cart) return; const l = V.cart.trechos = V.cart.trechos || [], i = l.indexOf(a);
    if (i >= 0) l.splice(i, 1); else if (l.length < T.TRECHOS_MAX) l.push(a);
    abrirFolha(T.enviarCartucho(E, V.cart));
  },
  cart_modo: (a) => { if (!V.cart) return; V.cart.modo = a; abrirFolha(T.enviarCartucho(E, V.cart)); },
  cart_enviar: async () => {
    const c = V.cart; if (!c || gravando || !comBanco()) return;
    if (!c.codigo.trim()) return marcarErro('[data-campo="cart_codigo"]', t('app.cartucho.sem_codigo'));
    gravando = true;
    try {
      const r = await enviarCartucho(acesso, { codigo: c.codigo.trim(), roteiro: c.rot, modo: c.modo, ...T.trechosParaEnvio(c) });
      if (r.erro === 'envio_bloqueado') return avisoEnvioBloqueado();
      if (r.erro === 'caixa_cheia') return aviso(t('app.cartucho.erro.caixa_destino_cheia'), 'erro');
      if (r.erro) return aviso(t('app.cartucho.erro.' + (['cartucho_oculto', 'codigo_invalido', 'ja_enviado', 'roteiro_nao_concluido', 'muitos_envios', 'roteiro_nao_encontrado', 'trecho_longo', 'trecho_nao_encontrado', 'trechos'].includes(r.erro) ? r.erro : 'geral')), 'erro');
      fecharFolha(); aviso(t('app.cartucho.enviado'), 'ok');
    } catch (e) { falhou(e); } finally { gravando = false; }
  },
  // Envio por link: gera o segredo (só aparece agora), monta o endereço com ?r2=1 e deixa copiar ou compartilhar.
  cart_link: async () => {
    const c = V.cart; if (!c || gravando || !comBanco()) return;
    gravando = true;
    const conta = geracaoConta;
    try {
      const r = await criarLinkCartucho(acesso, { roteiro: c.rot, modo: c.modo, ...T.trechosParaEnvio(c) }); if (conta !== geracaoConta) return;
      if (r.erro === 'envio_bloqueado') return avisoEnvioBloqueado();
      if (r.erro) return aviso(t('app.cartucho.erro.' + (['cartucho_oculto', 'muitos_links', 'roteiro_nao_concluido', 'roteiro_nao_encontrado', 'trecho_longo', 'trecho_nao_encontrado', 'trechos'].includes(r.erro) ? r.erro : 'geral')), 'erro');
      const url = `${location.origin}${location.pathname}?r2=1#cartucho=${r.segredo}`;
      abrirFolha(T.linkFolha(url, r.expira_em));
    } catch (e) { if (conta === geracaoConta) falhou(e); } finally { gravando = false; }
  },
  cart_link_copiar: async (a) => {
    try { await navigator.clipboard.writeText(a); aviso(t('app.cartucho.link_copiado'), 'ok'); } catch (e) { const i = $('[data-campo="cart_url"]'); if (i) { i.focus(); i.select(); } }
  },
  cart_link_enviar: async (a) => {
    try { if (navigator.share) await navigator.share({ title: 'FlipKin', url: a }); else await ACOES.cart_link_copiar(a); } catch (e) { /* a pessoa fechou a folha de compartilhar */ }
  },
  cart_links: () => folhaComEspera('cart_links', '', async () => { const r = await linksCartucho(acesso); return T.linksFolha((r && r.links) || []); }),
  cart_link_cancelar_abrir: (a) => confirmar('cart_link_cancelar', a),
  cart_link_cancelar: async (a, bt) => {
    if (!comBanco() || gravando) return; gravando = true;
    const conta = geracaoConta;
    const solta = CONF.ocupar(bt, t('app.espera.cancelando'), t('app.espera.tentar')); let erro = true;
    try {
      const r = await cancelarLinkCartucho(acesso, { link: a }); if (conta !== geracaoConta) return; if (r.erro) aviso(t('app.cartucho.erro.geral'), 'erro'); else { erro = false; aviso(t('app.cartucho.link_cancelado')); }
      const lista = ((await linksCartucho(acesso)) || {}).links || []; if (conta !== geracaoConta) return;
      voltarConfirmacao = null; abrirFolha(T.linksFolha(lista));
    } catch (e) { if (conta === geracaoConta) falhou(e); } finally { gravando = false; solta(erro); }
  },
  // Estante vazia (#518): receber um cartucho colando o link (…#cartucho=…) ou o código de 64 letras e números.
  receber_abrir: () => { if (!comBanco()) return; V.rc = { texto: '' }; abrirFolha(T.receberFolha(V.rc)); },
  receber_ok: async () => {
    if (!comBanco() || gravando || !V.rc) return;
    const m = String(V.rc.texto || '').toLowerCase().match(/[0-9a-f]{64}/);
    if (!m) return aviso(t('app.cartucho.erro.link_invalido'), 'erro');
    gravando = true;
    const conta = geracaoConta;
    try {
      const r = await abrirLinkCartucho(acesso, { segredo: m[0] }); if (conta !== geracaoConta) return;
      if (r.erro) return aviso(t('app.cartucho.erro.' + (r.erro === 'caixa_cheia' ? 'caixa_cheia' : 'link_invalido')), 'erro');
      fecharFolha(); V.rc = null; await lerRecebidos(); if (conta !== geracaoConta) return; desenhar(); aviso(t('app.cartucho.link_aberto'), 'ok');
      gravando = false; await ACOES.cart_abrir(r.entrega);   // cart_abrir não abre com a trava ligada
    } catch (e) { if (conta === geracaoConta) falhou(e); } finally { gravando = false; }
  },
  cart_codigo: () => folhaComEspera('cart_codigo', '', async () => T.meuCodigo(await codigoDeAmigo(acesso))),
  cart_recebidos: () => folhaComEspera('cart_recebidos', '', async () => { await lerRecebidos(true); return T.recebidosFolha(recebidos); }),
  cart_abrir: (a) => folhaComEspera('cart_abrir', a, async (atual) => {
    const r = await verCartucho(acesso, { entrega: a }); if (!atual()) return;
    if (r.erro) { aviso(t('app.cartucho.nao_achou'), 'erro'); await lerRecebidos(true); return T.recebidosFolha(recebidos); }
    V.caixa = { id: a, de_nome: r.de_nome, pacote: r.pacote, som: V.caixa ? V.caixa.som : true, cancelar: null };
    return T.caixaFolha(E, V.caixa, textos, false);
  }),
  cart_som: () => { const c = V.caixa; if (!c) return; c.som = c.som === false; abrirFolha(T.caixaFolha(E, c, textos, false)); },
  cart_caixa_abrir: () => {
    const c = V.caixa; if (!c) return;
    const raiz = $('#folha'), reduz = !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const botao = $('#cxAbrir'); if (botao) botao.disabled = true;
    c.cancelar = abrirCaixa(raiz, { estado: c.pacote.estado_arte === 'em_andamento' ? 'andamento' : c.pacote.estado_arte, som: c.som !== false, reduz, aoTerminar: () => {
      if (!V.caixa || V.caixa !== c || !$('#cxPalco')) return; abrirFolha(T.caixaFolha(E, c, textos, true)); aviso(t('app.cartucho.caixa_aberta'), 'ok'); } });
  },
  cart_aceitar: async (a) => {
    if (!comBanco() || gravando) return; gravando = true;
    const conta = geracaoConta;
    try {
      const r = await aceitarCartucho(acesso, { entrega: a }); if (conta !== geracaoConta) return;
      if (r.erro) { aviso(t(r.erro === 'todos_ja_em_roteiro' ? 'app.cartucho.todos_em_roteiro' : 'app.cartucho.nao_achou'), r.erro === 'todos_ja_em_roteiro' ? 'neutro' : 'erro'); await lerRecebidos(); if (conta !== geracaoConta) return; abrirFolha(T.recebidosFolha(recebidos)); return; }
      await reler(); if (conta !== geracaoConta) return; await lerRecebidos(); if (conta !== geracaoConta) return; fecharFolha();
      aviso(t('app.cartucho.guardado') + (r.ficaram_de_fora ? ' ' + t('app.cartucho.fora', { n: r.ficaram_de_fora }) : ''), 'ok');
    } catch (e) { if (conta === geracaoConta) falhou(e); } finally { gravando = false; }
  },
  // Denunciar (#1758): a lógica mora em denuncia.mjs; aqui só a folha, a chamada e o redesenho.
  cart_denunciar_abrir: (a) => { if (!comBanco()) return; V.den = novaDenuncia(a); abrirFolha(denunciaFolha(V.den)); },
  denuncia_motivo: (a) => { if (!V.den) return; V.den.motivo = a; V.den.erro = ''; abrirFolha(denunciaFolha(V.den)); $(a === 'outro' ? '[data-campo="den_texto"]' : '[data-acao="denuncia_motivo"][aria-pressed="true"]')?.focus(); },
  denuncia_enviar: async () => {
    const d = V.den; if (!d || d.fazendo || gravando || !comBanco()) return;
    const { corpo, erro } = corpoDaDenuncia(d); if (erro) { d.erro = erro; abrirFolha(denunciaFolha(d)); return; }
    gravando = d.fazendo = true;
    try {
      const k = resultadoDaDenuncia(await denunciarCartucho(acesso, corpo));
      if (k !== 'ok' && k !== 'ja') { d.erro = k; d.fazendo = false; abrirFolha(denunciaFolha(d)); return; }
      V.den = null; await lerRecebidos(); desenhar();
      if (recebidos.length) abrirFolha(T.recebidosFolha(recebidos)); else fecharFolha();
      aviso(t(k === 'ok' ? 'app.denuncia.enviada' : 'app.denuncia.ja'), 'ok');
    } catch (e) { d.fazendo = false; abrirFolha(denunciaFolha(d)); falhou(e); } finally { gravando = false; }
  },
  cart_recusar: (a) => recusarEntrega(a, false),
  cart_bloquear: (a) => recusarEntrega(a, true),
  // Bloqueios (#2223): a subtela de quem a pessoa bloqueou em Recebidos, com Desbloquear. Voltar reabre os Recebidos sobre a tela de onde veio.
  bloqueios_ler: () => lerBloqueios(),
  bloqueios_voltar: async () => { const d = V.bloqDe || { aba: 'roteiro', sub: null }; ir(d.aba, d.sub); await ACOES.cart_recebidos(); $('#folha [data-arg="bloqueios"]')?.focus(); },
  cart_desbloquear: async (a) => {
    const v = V.bloqueios; if (!comBanco() || gravando || !v?.lista) return; gravando = true;
    const conta = geracaoConta, i = v.lista.findIndex((x) => x.id === a); v.fazendo = a; desenhar(true);
    let ok = false;
    try { const r = await desbloquearCartucho(acesso, { bloqueio: a }); ok = !!(r && (r.ok || r.erro === 'bloqueio_nao_encontrado')); } catch { /* fica como erro */ }
    gravando = false; v.fazendo = null; if (conta !== geracaoConta) return;
    if (ok) v.lista = v.lista.filter((x) => x.id !== a);
    aviso(t(ok ? 'app.bloqueados.feito' : 'app.bloqueados.erro'), ok ? 'ok' : 'erro');
    if (V.sub !== 'bloqueios') return;
    desenhar(true);
    const b = $('#tela').querySelectorAll('[data-acao="cart_desbloquear"]'); (b[Math.min(i, b.length - 1)] || $('#tela .bloq-vazio .btn'))?.focus();
  },
  licencas: () => abrirFolha(T.licencas()),
  privacidade: () => abrirFolha(T.privacidadeFolha(E)),
  // Apagar a conta e os dados (#178): confirma digitando a palavra; apaga no servidor; some a sessão e o app volta ao começo.
  // Adicionar e-mail real à conta do Telegram (#626): o servidor manda o link; ao tocar nele neste aparelho, o e-mail é confirmado.
  email_abrir: () => { if (!comBanco() || !acesso || !(acesso.sessao || acesso.chave)) return; V.em = { email: '', enviado: false, fazendo: false }; abrirFolha(T.emailFolha(V.em)); },
  email_enviar: async () => {
    const em = V.em; if (!em || em.fazendo || !acesso) return;
    const email = (em.email || '').trim();
    if (!/^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(email)) return marcarErro('[data-campo="em_email"]', t('app.email.invalido'));
    em.fazendo = true; em.erro = false; abrirFolha(T.emailFolha(em));
    try { await C.pedirEmail(acesso, email, linguaAtual()); em.enviado = true; em.email = email; em.fazendo = false; abrirFolha(T.emailFolha(em)); }
    catch (e) { em.fazendo = false; em.erro = e.codigo !== 'ja_tem'; abrirFolha(T.emailFolha(em)); aviso(e.codigo === 'ja_tem' && e.dados && e.dados.email ? t('app.email.ja_tem_com', { email: e.dados.email }) : t(e.codigo === 'ja_tem' ? 'app.email.ja_tem' : 'app.email.falhou'), 'erro'); }
  },
  senha_abrir: (a) => {
    if (!acesso || !acesso.sessao || (!comBanco() && a !== 'cadastro' && a !== 'recuperar')) return;   // 'cadastro': logo depois do link de confirmar, antes do cadastro (#1727)
    const rec = a === 'recuperar';   // #1727: na recuperação "Sair dos outros aparelhos" vem marcado; em "Criar senha", desmarcado
    const sn = V.sn = { senha: '', ver: false, motor: null, fazendo: false, erroServidor: false, email: (contaInfo && contaInfo.email) || '', recuperar: rec, cadastro: a === 'cadastro', sairOutros: rec, trocar: SE.abrirComoTroca(a, contaInfo) };   // #2004: quem já tem senha vê "Trocar senha"
    abrirFolha(T.senhaFolha(sn, false)); pintarSenha();
    SN.carregarMotor(linguaAtual()).then((m) => { if (V.sn === sn) { sn.motor = m; pintarSenha(); } }, () => { /* sem o motor o botão fica desligado e o texto avisa só a regra mínima */ });
  },
  senha_ver: () => {
    const sn = V.sn; if (!sn) return; sn.ver = !sn.ver; const i = $('#snInput');
    if (i) { const a = i.selectionStart, f = i.selectionEnd; i.type = sn.ver ? 'text' : 'password'; i.focus({ preventScroll: true }); try { i.setSelectionRange(a, f); } catch (e) { /* sem seleção */ } }
    const b = $('[data-acao="senha_ver"]'); if (b) b.setAttribute('aria-pressed', sn.ver ? 'true' : 'false');   // o texto do botão é fixo: o estado vai no aria-pressed
  },
  senha_enter: () => { const b = $('#snSalvar'); if (b && !b.disabled) ACOES.senha_salvar(); },
  senha_salvar: async () => {
    const sn = V.sn; if (!sn || sn.fazendo || !acesso || !acesso.sessao) return;
    const av = SN.avaliarSenha(sn.senha, dadosSenha(), sn.motor); if (!av.ok) return pintarSenha();
    const atual = $('#snAtual')?.value || '';
    sn.fazendo = true; sn.erroServidor = false; abrirFolha(T.senhaFolha(sn, false)); pintarSenha();
    try {
      const r = await C.senhaDefinir(acesso, sn.senha, atual, undefined, undefined, sn.sairOutros); sn.senha = '';
      if (sn.sairOutros && !(r && r.aviso)) gravarTgSairOutros(false);
      fecharFolha(); V.sn = null;
      aviso(t(r && r.aviso === 'sair_outros' ? 'app.senha.sair_outros_falhou' : r && r.verificacao === 'indisponivel' ? 'app.senha.salva_sem_checar' : 'app.senha.salva'), r && r.aviso ? 'erro' : 'ok');   // #1727: a senha valeu, só a saída dos outros aparelhos falhou
    } catch (e) {
      sn.fazendo = false;
      const pedir = e.codigo === 'senha_atual' || e.codigo === 'senha_atual_errada';
      if (pedir) sn.pedirAtual = true;
      sn.erroServidor = !pedir && e.codigo !== 'entrar_novamente';
      abrirFolha(T.senhaFolha(sn, false)); pintarSenha();
      if (e.codigo === 'entrar_novamente') return aviso(t('app.senha.reentrar'), 'erro');
      const msg = SN.chaveErroServidor(e.codigo);
      marcarErro(pedir ? '#snAtual' : '#snInput', t(msg));
    }
  },
  apagar_abrir: () => { if (!comBanco()) return; V.ap = { palavra: '', fazendo: false }; abrirFolha(T.apagarFolha(E, V.ap)); },
  apagar_confirmar: async () => {
    const ap = V.ap; if (!ap || ap.fazendo || !comBanco()) return;
    if (ap.palavra.trim().toLocaleUpperCase(linguaAtual()) !== t('app.apagar.palavra').toLocaleUpperCase(linguaAtual())) return marcarErro('[data-campo="ap_palavra"]', t('app.apagar.palavra_errada'));
    const atual = $('#apAtual')?.value || '';
    ap.fazendo = true; abrirFolha(T.apagarFolha(E, ap));
    try {
      if (!await C.apagarConta(acesso, undefined, undefined, atual)) throw new Error('apagar');
      fecharFolha(); ACOES.sair(); gravarTgSairOutros(false, null); V.ap = null; aviso(t('app.apagar.feito'), 'ok');   // volta à tela de entrada, como em Sair (#824)
    } catch (e) {
      ap.fazendo = false;
      const pedir = e.codigo === 'senha_atual' || e.codigo === 'senha_atual_errada';
      if (pedir) ap.pedirAtual = true;
      abrirFolha(T.apagarFolha(E, ap));
      if (pedir) return marcarErro('#apAtual', t(e.codigo === 'senha_atual' ? 'app.apagar.atual' : 'app.senha.erro_atual_errada'));
      aviso(t(e.codigo === 'entrar_novamente' ? 'app.senha.reentrar' : e.codigo === 'limite' ? 'app.senha.erro_limite' : 'app.apagar.falhou'), 'erro');
    }
  },
  // Imagem do progresso (#364): desenhada aqui no aparelho; nada vai ao servidor.
  compartilhar: async () => {
    if (gravando) return; gravando = true;
    try {
      const r = D.noConsole(E), d = dadosDaImagem(E, r); if (!d) return;
      const buf = quadro(T.especie(r.cartucho.especie), E.console.pilhas ? r.estado_app.pet.nFase || 0 : 0, 'parado', 0);
      const res = await compartilharPng(await gerarPng(d, { buf, largura: LARGURA, altura: ALTURA_PET }));
      if (res === 'baixou') aviso(t('app.compartilhar.baixou'), 'ok');
    } catch (e) { aviso(t('app.compartilhar.falhou'), 'erro'); } finally { gravando = false; }
  },
  // Metas por dia, mês e ano (#363, #1818)
  meta_ano_abrir: () => { V.ma = rascunhoDasMetas(E); abrirFolha(T.metasFolha(V.ma)); },
  ma_aba: (p) => { if (V.ma && PERIODOS.includes(p)) { V.ma.aba = p; V.ma.confirma = false; V.ma.aviso = null; abrirFolha(T.metasFolha(V.ma)); } },
  ma_tipo: (k) => { if (V.ma && V.ma.aba !== 'dia' && (k === 'livros' || k === 'paginas')) { V.ma.tipos[V.ma.aba] = k; abrirFolha(T.metasFolha(V.ma)); } },
  ma_limpar: () => { if (V.ma) { V.ma.confirma = true; abrirFolha(T.metasFolha(V.ma)); const b = $('#folha [data-acao="ma_limpar_sim"]'); if (b) b.focus({ preventScroll: true }); } },
  ma_limpar_nao: () => { if (V.ma) { V.ma.confirma = false; abrirFolha(T.metasFolha(V.ma)); } },
  ma_limpar_sim: () => gravarMeta(null),
  ma_salvar: () => {
    if (!V.ma) return;
    const r = validarAba(V.ma); if (!r.meta) return marcarErro('[data-campo="ma_valor"]', t('app.metas.erro_valor').replace('{max}', num(r.max)));
    return gravarMeta(r.meta);
  },
  // Lista de Desejos (#365): adicionar pelo título e tirar pela ficha do livro.
  desejo_add: async () => {
    const titulo = String(V.desejo || '').trim(); if (!titulo || gravando || !comBanco()) return; gravando = true;
    try { const r = await mudarDesejo(acesso, { acao: 'adicionar', titulo }); if (r && r.erro) aviso(t('app.desejos.recusou'), 'erro'); else { V.desejo = ''; await reler(); aviso(t('app.desejos.adicionou'), 'ok'); } }
    catch (e) { falhou(e); } finally { gravando = false; }
  },
  desejo_tirar_abrir: (a) => confirmar('desejo_tirar', a),
  desejo_tirar: async (a, bt) => {
    if (gravando || !comBanco()) return; gravando = true;
    const solta = CONF.ocupar(bt, t('app.espera.tirando'), t('app.espera.tentar')); let erro = true;
    try { const r = await mudarDesejo(acesso, { acao: 'tirar', livro: a }); if (r && r.erro) aviso(t('app.desejos.recusou'), 'erro'); else { erro = false; fecharFolha(); await reler(); aviso(t('app.desejos.tirou')); } }
    catch (e) { falhou(e); } finally { gravando = false; solta(erro); }
  },
  // Menu da conta (#525): selo do nível + nome de exibição no canto de cada tela.
  conta_menu: () => {
    abrirFolha(T.contaFolha(E, contaInfo, bancoDoLink()));
    const geracao = geracaoConta;
    if (comBanco() && (acesso.sessao || acesso.chave) && !contaInfo) C.minhaConta(acesso).then((c) => { if (geracao !== geracaoConta) return; contaInfo = c; if ($('#folha.on .conta-topo')) abrirFolha(T.contaFolha(E, contaInfo, bancoDoLink())); }).catch(() => { /* sem a conta, o menu segue sem e-mail */ });
  },
  perfil_pagina: () => { fecharFolha(); ir('mais', 'perfil'); },
  ajustes_abrir: () => { fecharFolha(); ir('mais', 'ajustes'); },
  sair_menu: () => { fecharFolha(); contaInfo = null; ACOES.sair(); },
  perfil_abrir: () => { const p = E.pessoa; V.pf = { nome: p.nome || '', apelido: p.apelido || '', apelidoAntes: p.apelido || '', nascimento: p.nascimento || '', pais: p.pais || '', cidade: p.cidade || '', lingua: p.lingua, fuso: p.fuso || 'America/Sao_Paulo', meta: p.meta_minutos_dia || '', lembrete: D.escolhaDoLembrete(p) }; abrirFolha(T.perfilFolha(E, V.pf)); },
  // Edição do perfil em três abas em sequência (Você, Lugar, Rotina): troca na própria folha, sem redesenhar, para não perder o foco nem o que foi digitado.
  pf_aba: (a) => pfMostrarAba(Number(a)),
  pf_lingua: (a) => { V.pf.lingua = a; abrirFolha(T.perfilFolha(E, V.pf)); },
  pf_meta_rapida: (a) => { V.pf.meta = Number(a) ? String(a) : ''; abrirFolha(T.perfilFolha(E, V.pf)); },
  pf_tg_conectar: () => ACOES.tg_conectar(),   // #2218: sem Telegram, o lembrete do perfil oferece conectar (a folha segue aberta)
  pf_salvar: async () => {
    const pf = V.pf; if (!pf || gravando) return;
    const auto = pf.lembrete === 'auto', mudouLemb = String(pf.lembrete) !== D.escolhaDoLembrete(E.pessoa);
    const extraLemb = auto ? { lembrete_auto: true } : (mudouLemb || typeof E.pessoa.lembrete_auto === 'boolean') && pf.lembrete === '' ? { lembrete_auto: false } : {};
    const v = { nome: pf.nome.trim(), lingua: pf.lingua, fuso: pf.fuso, meta: pf.meta === '' ? null : Number(pf.meta), lembrete: pf.lembrete === '' || auto ? null : Number(pf.lembrete), ...extraLemb };
    if (!v.nome) { pfMostrarAba(0); return marcarErro('[data-campo="pf_nome"]', t('app.perfil.sem_nome')); }
    const novoApelido = comBanco() && (pf.apelido || '') !== (pf.apelidoAntes || '');
    if (novoApelido && !apelidoValido(pf.apelido)) { pfMostrarAba(0); return marcarErro('[data-campo="pf_apelido"]', t('app.perfil.apelido_invalido')); }
    if (v.meta != null && (!Number.isInteger(v.meta) || v.meta < 5 || v.meta > 480)) { pfMostrarAba(2); return marcarErro('[data-campo="pf_meta"]', t('app.perfil.meta_invalida')); }
    const mudouLingua = v.lingua !== E.pessoa.lingua;
    if (!comBanco()) { D.editarPerfil(E, v); salvar(); if (mudouLingua) await trocarLingua(v.lingua); fecharFolha(); desenhar(); return aviso(t('app.perfil.salvo'), 'ok'); }
    gravando = true;
    try {
      if (novoApelido) { const a = await trocarApelido(acesso, { apelido: pf.apelido }); if (a.erro) { pfMostrarAba(0); return marcarErro('[data-campo="pf_apelido"]', t(a.erro === 'apelido_em_uso' ? 'app.perfil.apelido_em_uso' : 'app.perfil.apelido_invalido')); } }
      const r = await editarPerfilNoBanco(acesso, v);
      if (r.erro) return aviso(t('app.perfil.recusado'), 'erro');
      const cad = await editarCadastroNoBanco(acesso, { nascimento: pf.nascimento || '', pais: (pf.pais || '').trim(), cidade: (pf.cidade || '').trim() });
      if (cad.erro) { if (cad.erro === 'nascimento') { pfMostrarAba(0); return marcarErro('[data-campo="pf_nascimento"]', t('app.perfil.nascimento_invalido')); } return aviso(t('app.perfil.recusado'), 'erro'); }
      await reler(); if (mudouLingua) await trocarLingua(v.lingua); fecharFolha(); desenhar(); aviso(t('app.perfil.salvo'), 'ok');
    } catch (e) { falhou(e); } finally { gravando = false; }
  },
  // Importar livros de uma planilha (web e celular, com os dados conectados)
  importar_abrir: () => { if (!comBanco()) return; V.imp = { anterior: V.importacaoEmCurso, msg: null, pre: null, lido: null, nome: '', fazendo: false, feito: 0, estado: null }; abrirFolha(T.importar(E, V.imp)); },
  importar_reler: () => { if (V.imp && V.imp.arq) lerArquivoImportar(V.imp.arq); },
  importar_estado: (a) => {
    const imp = V.imp; if (!imp || !imp.lido || !imp.lido.semEstado || imp.fazendo || (a !== 'lido' && a !== 'quero')) return;
    imp.estado = a; aplicarEstado(imp.lido, a); imp.pre = previaImportacao(imp);
    abrirFolha(T.importar(E, imp)); const b = document.querySelector(`#folha [data-acao="importar_estado"][data-arg="${a}"]`); if (b) b.focus({ preventScroll: true });
  },
  importar_aplicar: async () => {
    const imp = V.imp;
    if (!imp?.pre?.novos.length || imp.fazendo || imp.anterior || gravando || !comBanco()) return;
    if (imp.lido.semEstado && imp.estado !== 'lido' && imp.estado !== 'quero') return;
    const conta = geracaoConta, origem = acesso;
    const atual = () => geracaoConta === conta && V.importacaoEmCurso === imp;
    const aberta = () => atual() && V.imp === imp && $('#folha.on #arquivoImportar');
    V.importacaoEmCurso = imp;
    gravando = imp.fazendo = true; imp.msg = null; imp.feito = 0;
    let id = null, lidos = 0, quero = 0, lendo = 0;
    try {
      abrirFolha(T.importar(E, imp));
      for (const lote of emLotes(imp.pre.novos)) {
        const r = await importarLivros(origem, { fonte: imp.lido.fonte, itens: lote.map(({ titulo, autor, paginas, estado, dia, isbn }) => ({ titulo, autor, paginas, estado, dia, ...(isbn ? { isbn } : {}) })), importacao: id, arquivo: imp.nome });
        if (!atual()) return;
        if (r.erro) { imp.msg = 'falhou'; break; }
        id = r.importacao; lidos += r.lidos; quero += r.quero; lendo += r.lendo || 0;
        imp.confirmados.push(...lote); imp.feito += lote.length;
        if (aberta()) abrirFolha(T.importar(E, imp));
      }
    } catch { imp.msg = 'falhou'; }
    try {
      if (!atual()) return;
      // O servidor pode ter gravado um lote mesmo quando a resposta se perdeu.
      await reler();
      if (!atual()) return;
      // Esc fecha a prévia, não cancela o envio. Só a folha de origem pode ser fechada.
      if (imp.msg) {
        if (!aberta()) falhou();
        return;
      }
      if (aberta()) { fecharFolha(); asRoteiroSalvo(); }
      else if (!folhaAberta()) asRoteiroSalvo();
      aviso(t('app.importar.feito', { lidos: num(lidos), quero: num(quero), lendo: num(lendo) }), 'ok');
    } finally {
      if (atual()) {
        gravando = imp.fazendo = false; V.importacaoEmCurso = null;
        // Só a folha de CSV ainda aberta pode receber uma atualização. Um arquivo
        // escolhido depois mantém a própria seleção e passa a poder ser confirmado.
        const proxima = V.imp;
        if (proxima === imp || proxima?.anterior === imp) {
          proxima.anterior = null;
          if (proxima.pre) proxima.pre = previaImportacao(proxima);
          if ($('#folha.on #arquivoImportar') && !proxima.lendo) abrirFolha(T.importar(E, proxima));
        }
      }
    }
  },
  // Capinha (#587): virar a capa, escolher a posição, criar, trocar ou tirar o encarte.
  capinha_virar: () => poseDaCapinha(V.capa.pose === 'frente' ? 'verso' : 'frente'),
  capinha_pose: (a) => poseDaCapinha(a),
  encarte_escolher: () => { V.capa.escolhendo = true; redesenharCartucho(); const e = document.querySelector('.cartucho-pg .cp-escolha'); if (e) e.scrollIntoView({ block: 'nearest' }); },
  mapa_pais: (a, origem) => abrirFolha(T.mapaPais(E, a), { pais: origem }),
  cartucho_livros: () => { const e = $('#cpLivros'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  encarte_cancelar: () => { V.capa.escolhendo = false; redesenharCartucho(); },
  encarte_definir: async (a) => {
    const rotId = V.rot, r = rotId && D.roteiro(E, rotId); if (!r || gravando) return;
    const estilo = a === 'nenhum' ? null : a;
    try {
      gravando = true;
      if (comBanco()) { const x = await trocarEncarte(acesso, { roteiro: rotId, estilo }); if (x.erro) { aviso(t('app.capinha.erro') + ' (' + x.erro + ')', 'erro'); return; } r.cartucho.encarte = x.encarte || null; }
      else { const x = D.definirEncarte(E, rotId, estilo); if (x.erro) { aviso(t('app.capinha.erro'), 'erro'); return; } salvar(); }
      V.capa = { pose: estilo ? 'frente' : 'aberta', escolhendo: false, dica: dicaPendente(localStorage) };
      if (V.rot === rotId) { redesenharCartucho(); }
      aviso(t(estilo ? 'app.capinha.salvo' : 'app.capinha.tirado'), estilo ? 'ok' : 'neutro');
    } catch (e) { falhou(e); } finally { gravando = false; }
  },
  // Lixeira de roteiros (#518): colocar (com DESFAZER), ver, restaurar e apagar de vez (digitando a palavra).
  lixeira_abrir: (a) => abrirFolha(T.lixeiraConfirmar(E, a)),
  lixeira_ok: async (a) => {
    if (gravando) return; const r = D.roteiro(E, a); if (!r) return;
    try {
      gravando = true;
      if (comBanco()) { const x = await roteiroParaLixeira(acesso, { roteiro: a }); if (x.erro) { aviso(t('app.lixeira.falhou_colocar', { nome: nomeDe(r) }), 'erro'); return; } await reler(); }
      else { D.colocarNaLixeira(E, a); salvar(); }
      V.rot = null; if (naPaginaDoCartucho()) V.sub = null; fecharFolha(); desenhar(); som('lixeira');
      avisoComAcao(t('app.lixeira.colocado', { nome: nomeDe(r) }), t('app.lixeira.desfazer'), () => ACOES.lixeira_restaurar(a, null, true), 'neutro');
    } catch (e) { falhou(e); } finally { gravando = false; }
  },
  lixeira_ver: () => abrirFolha(T.lixeiraFolha(E)),
  lixeira_restaurar: async (a, _el, calado) => {
    if (gravando) return; const r = D.roteiro(E, a); if (!r) return;
    try {
      gravando = true;
      if (comBanco()) { const x = await roteiroRestaurar(acesso, { roteiro: a }); if (x.erro) { aviso(t('app.lixeira.falhou_restaurar', { nome: nomeDe(r) }), 'erro'); return; } await reler(); }
      else { D.restaurarDaLixeira(E, a); salvar(); }
      if (!calado) fecharFolha(); desenhar(); aviso(t('app.lixeira.restaurado', { nome: nomeDe(r) }), 'ok');
    } catch (e) { falhou(e); } finally { gravando = false; }
  },
  lixeira_apagar_abrir: (a) => { V.lx = { id: a, palavra: '', fazendo: false }; abrirFolha(T.lixeiraApagarFolha(E, V.lx)); },
  lixeira_apagar_ok: async () => {
    const ap = V.lx; if (!ap || ap.fazendo || gravando) return;
    if (ap.palavra.trim().toLocaleUpperCase(linguaAtual()) !== t('app.lixeira.palavra').toLocaleUpperCase(linguaAtual())) return marcarErro('[data-campo="lx_palavra"]', t('app.lixeira.palavra_errada'));
    try {
      gravando = true; ap.fazendo = true;
      if (comBanco()) { const x = await roteiroApagar(acesso, { roteiro: ap.id }); if (x.erro) { ap.fazendo = false; aviso(t('app.lixeira.falhou_apagar'), 'erro'); return; } await reler(); }
      else { D.apagarDeVez(E, ap.id); salvar(); }
      V.lx = null; desenhar(); abrirFolha(T.lixeiraFolha(E)); aviso(t('app.lixeira.apagado'), 'ok');
    } catch (e) { ap.fazendo = false; falhou(e); } finally { gravando = false; }
  },
  // Instalar (#518): vira o roteiro atual (o cartucho encaixado). Primeira vez, avisa que o atual fica guardado; depois, só DESFAZER.
  instalar: (a) => { if (naoAvisarInstalar()) instalarRoteiro(a); else abrirFolha(T.instalarFolha(E, a)); },
  instalar_ok: async (a) => { const lembrar = V.instNaoAvisar; V.instNaoAvisar = false; fecharFolha(); await instalarRoteiro(a); if (lembrar) { await guardarNaoAvisar(true); desenhar(); } },
  // Ajustes: religar (ou desligar) o aviso do Instalar.
  // Aviso de aceite (#908): abre Ajustes com o interruptor do recurso destacado e o foco nele (ou no cartão, se o interruptor estiver travado).
  maior_declarar: () => gravarMaioridade(true),
  maior_retirar: () => gravarMaioridade(false),
  maior_ir: () => { const el = $('#declaracaoMaioridade'); if (!el) return; el.scrollIntoView({ block: 'center' }); el.focus(); },
  aceite_ir: (a) => {
    if (!T.RECURSOS_OPCIONAIS.includes(a)) return;
    T.usarDestaqueAceite(a); ir('mais', 'ajustes', true);
    setTimeout(() => { const el = $('#aceite_' + a) || $('#cartaoRecursos'); if (!el) return; if (el.id === 'cartaoRecursos') el.tabIndex = -1; el.focus(); el.scrollIntoView({ block: 'center' }); }, 0);
  },
  aceite_abrir: (a) => { T.usarDestaqueAceite(null); if (!comBanco() || !T.RECURSOS_OPCIONAIS.includes(a)) return; if (!T.aceiteLido()) { aviso(t('app.recursos.sem_dados'), 'erro'); lerAceites(true); return; } abrirFolha(T.aceiteFolha(a, !retiravel(T.aceiteBruto(), a))); },   // pausado (#2216) ou aceite de menor (#2369): o toque oferece desligar
  aceite_confirmar: async (a) => {
    const [rec, acao] = String(a).split(':');
    if (!comBanco() || !T.RECURSOS_OPCIONAIS.includes(rec) || (acao !== 'aceitar' && acao !== 'retirar')) return;
    abrirFolha(T.aceiteFolha(rec, acao === 'aceitar', true));
    try {
      const r = await mudarConsentimento(acesso, rec, acao);
      if (!r || r.erro) { filaAceiteConsole = []; abrirFolha(T.aceiteFolha(rec, acao === 'aceitar', false, t(r && r.erro === 'menor' ? (r.motivo === 'declaracao' ? 'app.recursos.maior_motivo' : 'app.recursos.menor') : 'app.recursos.erro_mudar_tentar'))); if (r && r.erro === 'menor') lerAceites(true); return; }
      fecharFolha();
      aviso(t(acao === 'aceitar' ? 'app.recursos.ligou' : 'app.recursos.desligou', { recurso: t('app.recursos.' + rec + '_t') }), acao === 'aceitar' ? 'ok' : 'neutro');
    } catch (e) { filaAceiteConsole = []; abrirFolha(T.aceiteFolha(rec, acao === 'aceitar', false, t('app.recursos.erro_mudar_tentar'))); return; }
    await lerAceites(true);
    if (acao === 'aceitar' && filaAceiteConsole.length) {
      const prox = filaAceiteConsole.find((k) => !T.aceiteEstado(k).ativo);
      filaAceiteConsole = prox ? filaAceiteConsole.slice(filaAceiteConsole.indexOf(prox) + 1) : [];
      if (prox) abrirFolha(T.aceiteFolha(prox, true));
    } else filaAceiteConsole = [];
  },
  pet_dados_ativar: async () => {
    if (!comBanco()) return;
    const bt = $('#petDadosLigar'); if (bt) { if (bt.disabled) return; bt.disabled = true; bt.textContent = t('app.recursos.ligando'); }
    try {
      const r = await mudarConsentimento(acesso, 'pet_dados', 'aceitar');
      if (!r || r.erro) { aviso(t(r && r.erro === 'menor' ? 'app.recursos.menor' : 'app.recursos.erro_mudar'), 'erro'); if (bt) { bt.disabled = false; bt.textContent = t('app.recursos.ativar'); } return; }
      aviso(t('app.recursos.ligou', { recurso: t('app.recursos.pet_dados_t') }), 'ok');
    } catch { aviso(t('app.recursos.erro_mudar'), 'erro'); if (bt) { bt.disabled = false; bt.textContent = t('app.recursos.ativar'); } return; }
    await lerAceites(true);
    focarTituloPainel();   // o cartão sumiu: o foco vai ao título do painel
  },
  pet_dados_depois: async () => {
    if (!comBanco()) return;
    T.usarPetDadosAdiado(true); desenhar(true);   // some já; se o banco falhar, o cartão volta
    try {
      const r = await adiarPetDados(acesso);
      if (!r || r.erro) { if (r && r.erro === 'menor') return; throw new Error('adiar'); }
      aviso(t('app.recursos.pet_dados_adiado'));
    } catch { T.usarPetDadosAdiado(false); desenhar(true); aviso(t('app.recursos.erro_mudar'), 'erro'); return; }
    await lerAceites(true); focarTituloPainel();
  },
  animacoes_alternar: () => {
    const reduzido = !!(globalThis.matchMedia && globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const nova = !animacoesLigadas(localStorage, reduzido);
    guardarAnimacoes(nova, localStorage); aplicarAnimacoes(document, nova); desenhar();
  },
  sons_alternar: () => { const nova = !sonsLigados(localStorage); guardarSons(nova, localStorage); definirSons(nova); if (nova) som('chave'); desenhar(); },
  // #1240: copia o diagnóstico no mesmo gesto do toque (iOS); se falhar, mostra a caixa para copiar à mão.
  diag_copiar: (a, el) => {
    const texto = textoDiagnostico(localStorage), caixa = $('#diagTxtApp'), rot = el && el.querySelector('b'), volta = t('app.ajustes.diag');
    copiarTexto(texto).then((ok) => {
      if (ok) { if (caixa) caixa.hidden = true; if (rot) { rot.textContent = t('app.ajustes.diag_copiado'); setTimeout(() => { rot.textContent = volta; }, 2500); } return; }
      if (caixa) { caixa.hidden = false; caixa.value = texto; caixa.focus(); caixa.select(); }
      if (rot) rot.textContent = t('app.ajustes.diag_manual');
    });
  },
  aviso_instalar_alternar: async () => { await guardarNaoAvisar(!naoAvisarInstalar()); desenhar(); },
  // O estojo: guardar (o console entra no estojo, que voa para o menu) e tirar (o estojo volta, abre e o console sobe).
  guardar_console: async () => {
    if (ocupado) return; ocupado = true; tirarDica();
    try {
      await Estojo.guardar(document.querySelector('iframe.console:not(.fora)'), () => {
        D.usarConsole(E, false); salvar(); if (V.aba === 'console') V.aba = V.abaAntes && V.abaAntes !== 'console' ? V.abaAntes : 'painel'; desenhar();
      }, () => document.querySelector('nav.abas .estojo'));
    } catch (e) { if (e?.name !== 'AbortError') throw e; }
    finally { ocupado = false; }
  },
  // #1696: a faixa do Pixel acorda o console hibernando (o switch vivo do iframe e o gravado, como o do próprio console).
  acordar_pixel: () => { acordarConsole(document.querySelector('iframe.console')); D.ligar(E, true); salvar(); desenhar(); aviso(t('app.pilhas.ligado'), 'ok'); },
  tirar_console: async (a, el) => {
    if (ocupado) return; ocupado = true;
    try {
      await Estojo.tirar(el, () => {
        D.usarConsole(E, true); salvar(); if (!naWeb()) { V.abaAntes = V.aba; V.subAntes = V.sub; V.aba = 'console'; } desenhar();
      }, () => document.querySelector('iframe.console:not(.fora)'));
    } catch (e) { if (e?.name !== 'AbortError') throw e; }
    finally { ocupado = false; }
  },
  // O [?] acende, um a um, os elementos da tela em que a pessoa está (#609); no último passo, "Ver em texto" abre a folha da ajuda (#588), que também tem o passeio geral.
  ajuda: (item) => {
    const jan = janelaDaFolha(), pj = jan ? passosDaJanela(jan, (k) => t(k, T.varsAjuda())) : [];   // numa janela aberta, o [?] rever o guia dela (#1392)
    if (pj.length) return iniciarTutorial(pj, null, { marcar: false, rotuloFim: t('app.ajuda.entendi') });
    const avisoTela = $('#aceite') ? 'aceite' : (folhaAberta() ? $('#folha [data-janela]')?.dataset.janela : null);
    const tela = telaDaAjuda(V.aba, V.sub, avisoTela); fecharFolha();
    if (tela === 'mais' && item) return abrirFolha(T.ajudaFolha(tela, item));
    const passos = passosDaTela(tela, (k) => t(k, T.varsAjuda()));
    if (!passos.length) return abrirFolha(T.ajudaFolha(tela));
    iniciarTutorial(passos, null, { marcar: false, rotuloFim: t('app.ajuda.entendi'), extra: { rotulo: t('app.ajuda.ver_texto'), fn: () => abrirFolha(T.ajudaFolha(tela)) } });
  },   // a ajuda é da tela em que a pessoa está (#588); o passeio geral fica dentro dela
  passeio_ver: () => passeio(),
  agora_nao: () => { tirarDica(); if (!naWeb() && V.aba === 'console') ir(V.abaAntes, V.subAntes); },
  vista: (a) => { V.vista = a; desenhar(); },
  // edição em lote (web, estante em tabela): marca livros e muda o status de todos de uma vez
  sel: (a) => { V.sel = V.sel.includes(a) ? V.sel.filter((x) => x !== a) : [...V.sel, a]; desenhar(); },
  sel_todos: (a) => { const ids = a ? a.split(',') : [], todos = ids.length && ids.every((i) => V.sel.includes(i)); V.sel = todos ? V.sel.filter((x) => !ids.includes(x)) : [...new Set([...V.sel, ...ids])]; desenhar(); },
  sel_limpar: () => { V.sel = []; desenhar(); },
  lote: async (status) => {
    if (gravando || !V.sel.length) return; gravando = true;
    let feitos = 0, pulados = 0;
    try {
      for (const id of V.sel) {
        if (comBanco()) {
          const acao = ACAO_STATUS[status]; if (!acao) { pulados++; continue; }
          const r = await mudarLivro(acesso, id, acao); if (r.erro) pulados++; else feitos++;
        } else if (D.mudarStatus(E, id, status)) feitos++; else pulados++;
      }
      if (!comBanco()) salvar(); else { await fila; await lerDoBanco(); }
      V.sel = []; desenhar(); aviso(t('app.estante.lote_feito', { n: feitos, p: pulados }), 'ok');
    } catch (e) { if (comBanco()) { await lerDoBanco(); desenhar(); } falhou(e); } finally { gravando = false; }
  },
  ordenar: (a) => { V.dir = V.ordem === a ? -V.dir : 1; V.ordem = a; desenhar(); },
  // registro
  dia_reader_confirmar: () => responderDiaReader(true),
  dia_reader_ignorar: () => responderDiaReader(false),
  registrar: (a) => abrirRegistro(a), reglivro: (a) => abrirRegistro(a, V.reg?.dia, V.reg?.data),   // trocar de livro não perde o dia escolhido
  pag: (a) => { const p = $('#pagReg'); p.value = Math.max(0, +p.value + +a); sincronizarRegistro('pag'); },
  maispag: (a) => { const l = D.livro(E, V.reg.livro), p = $('#pagReg'); p.value = temTotal(l.paginas) ? Math.min(l.paginas, (l.pagina_atual || 0) + +a) : (l.pagina_atual || 0) + +a; sincronizarRegistro('pag'); },
  fimlivro: () => { const p = $('#pagReg'); p.value = D.livro(E, V.reg.livro).paginas; sincronizarRegistro('pag'); },
  dia: (a) => { V.reg.dia = a; V.reg.pagina = +$('#pagReg').value; refazerRegistro(); if (a === 'outro') $('#regData')?.focus(); },
  salvar: salvarRegistro,
  reg_corrigir: salvarCorrecaoLeitura,
  // roteiro novo
  revisao: (a) => folhaComEspera('revisao', a, async () => {
    const m = await lerRevisao(acesso, { roteiro: a }); if (m.erro) throw Object.assign(new Error('revisao'), { chaveMsg: 'app.revisao.falhou' });
    return T.muralRevisao(E, m);
  }),
  novo_tipo: (a) => { V.novo.tipo = a === 'estudo' ? 'estudo' : 'leitura'; if (V.novo.tipo === 'estudo' && !V.novo.item) V.novo.item = { forma: 'apostila', titulo: '', autor: '', paginas: '' }; desenhar(); },
  nv_buscar: async () => {
    const n = selecaoDeLivros(), q = n && n.busca.trim(); if (!n || !comBanco() || q.length < 2 || (n.achar && n.achar.carregando && !n.achar.demora)) return;
    await buscarComAviso(n, () => buscarLivros(acesso, { titulo: q, lingua: linguaAtual() }), (x) => { if (selecaoDeLivros() === x) redesNovo(); });
  },
  nv_nao_achou: () => { const n = selecaoDeLivros(); if (!n) return; n.achar = { ...(n.achar || {}), aberto: !n.achar?.aberto }; reabrirAdicionar(); $('#folha [data-acao="nv_nao_achou"]')?.focus(); },
  nv_manual: () => { const n = selecaoDeLivros(); if (!n) return; n.achar = { ...(n.achar || {}), aberto: true, carregando: false, demora: false, manual: { titulo: n.busca.trim(), autor: '', paginas: '', isbn13: '', avisarDadosFaltantes: n.achar?.lista?.length === 0 } }; redesNovo(); $('#folha [data-campo="novo_add_titulo"]')?.focus(); },
  nv_manual_fechar: () => { const n = selecaoDeLivros(); if (n && n.achar) { n.achar.manual = null; redesNovo(); } },
  nv_manual_add: () => { const n = selecaoDeLivros(); if (n && n.achar && n.achar.manual) adicionarLivro(n.achar.manual); },
  nv_add: (a) => {
    const n = selecaoDeLivros(), c = n && n.achar && n.achar.lista && n.achar.lista[+a]; if (!c) return;
    const autor = String(c.autor || '').trim(), paginas = c.paginas;
    if (autor && Number.isInteger(paginas) && paginas > 0 && paginas <= 20000) {
      adicionarLivro({ titulo: c.titulo, autor, paginas, isbn13: c.isbn13 });
      return;
    }
    // Metadado preenchido à mão pertence à pessoa, sem gravar no catálogo compartilhado do ISBN.
    n.achar.manual = { titulo: c.titulo, autor, paginas: paginas > 0 && paginas <= 20000 ? paginas : '', isbn13: '', avisarDadosFaltantes: true };
    redesNovo();
  },
  item_forma: (a) => { if (V.novo && V.novo.item && ['apostila', 'lista', 'artigo'].includes(a)) { V.novo.item.forma = a; desenhar(); } },
  // Cria apostila, lista ou artigo (só nome, autor e páginas, #474) e já o escolhe para o roteiro.
  item_criar: async () => {
    const n = V.novo, it = n && n.item; if (!it || gravando || !comBanco()) return;
    const paginas = +it.paginas;
    if (!it.titulo.trim()) return marcarErro('[data-campo="novo_item_titulo"]', t('app.novo.item_invalido'));
    if (!Number.isInteger(paginas) || paginas < 1 || paginas > 20000) return marcarErro('[data-campo="novo_item_paginas"]', t('app.novo.item_invalido'));
    gravando = true;
    try {
      const r = await criarItem(acesso, { forma: it.forma, titulo: it.titulo.trim(), autor: it.autor.trim() || null, paginas });
      if (r.erro && r.erro !== 'ja_existe') return aviso(t('app.novo.item_invalido'), 'erro');
      await reler();
      if (r.livro) { const l = D.livro(E, r.livro); if (l) RR.adicionarLivro(n, { id: r.livro, titulo: l.titulo, autor: l.autor, paginas: l.paginas, pais: l.pais }, n.alvo); }
    // País do autor pela ficha por IA (#801): o livro novo passa pela mesma ficha (o servidor confere o aceite de IA e só preenche obra sem país).
    if (r.livro) { const l0 = D.livro(E, r.livro); if (l0 && !l0.pais_autor) fichaDoLivro(acesso, r.livro, linguaAtual()).then((f) => { const l = D.livro(E, r.livro); if (f && f.pais_autor_ia && l && !l.pais_autor) { l.pais_autor = f.pais_autor_ia; l.pais = f.pais_autor_ia; l.pais_autor_fonte = 'ia'; const x = V.novo && V.novo.livros.find((y) => y.id === r.livro); if (x) x.pais = f.pais_autor_ia; } }).catch(() => {}); }
      if (r.erro === 'ja_existe') aviso(t('app.novo.item_ja_existe')); else n.item = { forma: it.forma, titulo: '', autor: '', paginas: '' };
      redesNovo();
    } catch (e) { falhou(e); } finally { gravando = false; }
  },
  ed_tipo: (a) => { if (!V.ed) return; V.ed.tipo = a === 'estudo' ? 'estudo' : 'leitura'; abrirFolha(T.editarRoteiro(E, V.ed)); },
  novo: () => {
    const r = RR.ler(localStorage, acharParaRascunho, Date.now(), donoDoAcesso(acesso));
    if (r && criacaoPendente?.conta === geracaoConta && criacaoPendente.copia === copiaDoRascunho()) r.novo = criacaoPendente.novo;
    if (r) { V.rasc = r; abrirFolha(T.novoRascunhoFolha(r)); return; }   // rascunho de outra vez: continuar ou descartar
    V.novo = novoModelo(); ir('roteiro', 'novo');
  },
  n_rasc_continuar: () => { if (!V.rasc) return; V.novo = V.rasc.novo; V.rasc = null; ir('roteiro', 'novo'); },
  n_rasc_descartar: () => { V.rasc = null; RR.descartar(localStorage); V.novo = novoModelo(); ir('roteiro', 'novo'); aviso(t('app.novo.rascunho_descartado')); },
  n_sair_sair: () => { const d = V.saida || { aba: 'roteiro', sub: null }; V.saida = null; V.novo = null; ir(d.aba, d.sub, true); },
  n_sair_descartar_abrir: () => confirmar('n_sair_descartar'),
  n_sair_descartar: () => { fecharFolha(); const d = V.saida || { aba: 'roteiro', sub: null }; V.saida = null; RR.descartar(localStorage); V.novo = null; ir(d.aba, d.sub, true); aviso(t('app.novo.rascunho_descartado')); },
  passo: passoNovo, criar: criarRoteiro, ver_novo: (a) => { V.novo = null; V.rot = a; asRoteiroSalvo(); ir('roteiro'); },
  escolher: (a) => { const n = V.novo, i = n.livros.findIndex((x) => x.id === a); if (i >= 0) RR.removerLivro(n, a); else { const l = livroDoCatalogo(a); if (l) RR.adicionarLivro(n, l, n.alvo); } redesNovo(); },
  n_add_abrir: (a) => { const n = V.novo; n.alvo = a; n.busca = ''; n.achar = null; n.folha = true; abrirFolha(T.novoAdicionarFolha(E, n)); focarBuscaAdicionar(); },
  n_remover: (a) => { RR.removerLivro(V.novo, a); desenhar(true); },
  nmover: (a) => {
    const k = a.lastIndexOf(':'), id = a.slice(0, k), d = +a.slice(k + 1); RR.moverLivro(V.novo, id, d); desenhar(true);
    const lv = V.novo.livros.find((x) => x.id === id); destacarMovido(document, id, d, lv ? lv.titulo : '');   // o foco acompanha o livro
  },
  n_mover_abrir: (a) => abrirFolha(T.novoMoverFolha(V.novo, a)),
  n_mover_para: (a) => { const k = a.lastIndexOf(':'), n = V.novo; if (RR.moverPara(n, a.slice(0, k), a.slice(k + 1))) { const s = n.secoes.find((x) => x.id === a.slice(k + 1)); fecharFolha(); desenhar(true); aviso(t('app.novo.mover_ok', { secao: s.nome || t('app.novo.sec_sem_nome') }), 'ok'); } else fecharFolha(); },
  n_sec_renomear: (a) => { const s = V.novo.secoes.find((x) => x.id === a); if (!s) return; V.novo.edSec = { id: a, nome: s.nome, erro: null }; abrirFolha(T.novoSecaoFolha(V.novo.edSec)); const c = $('#folha [data-campo="novo_sec_nome"]'); if (c) c.focus(); },
  n_sec_nova: () => { V.novo.edSec = { id: null, nome: '', erro: null }; abrirFolha(T.novoSecaoFolha(V.novo.edSec)); const c = $('#folha [data-campo="novo_sec_nome"]'); if (c) c.focus(); },
  n_sec_salvar: () => {
    const n = V.novo, ed = n && n.edSec; if (!ed) return;
    const r = ed.id ? RR.renomearSecao(n, ed.id, ed.nome) : RR.novaSecao(n, ed.nome);
    if (r.erro) { ed.erro = r.erro; abrirFolha(T.novoSecaoFolha(ed)); const c = $('#folha [data-campo="novo_sec_nome"]'); if (c) { c.focus(); c.setSelectionRange(ed.nome.length, ed.nome.length); } return; }
    n.edSec = null; fecharFolha(); desenhar(true);
  },
  n_sec_remover: (a) => { RR.removerSecaoVazia(V.novo, a); desenhar(true); },
  // notas e citações
  fav: async (a) => {
    if (!comBanco()) { const on = D.favoritar(E, a); salvar(); desenhar(); return aviso(t(on ? 'app.mural.virou_favorita' : 'app.mural.deixou_favorita')); }
    if (gravando) return; gravando = true;
    try { const r = await favoritar(acesso, { citacao: a }); if (r.erro) return aviso(t('app.banco.registro_falhou'), 'erro'); await reler(); aviso(t(r.favorita ? 'app.mural.virou_favorita' : 'app.mural.deixou_favorita')); } catch (e) { falhou(e); } finally { gravando = false; }
  },
  // Interruptor de compartilhar nota/citação (#831). A primeira marcação mostra o aviso (dispensável, guardado na conta); o servidor é a barreira.
  trecho_comp: (a) => {
    const [tipo, id] = a.split(':'), x = (tipo === 'nota' ? E.notas : E.citacoes).find((y) => y.id === id); if (!x || !comBanco()) return;
    if (x.compartilhavel === true) return gravarCompartilhavel(tipo, id, false);
    if (T.motivoNaoCompartilha(x)) return aviso(t('app.compartilhar_trecho.nao_' + T.motivoNaoCompartilha(x), { max: num(T.TRECHO_MAX) }), 'erro');
    if (((E.pessoa && E.pessoa.avisos_dispensados) || []).includes('compartilhar_trecho')) return gravarCompartilhavel(tipo, id, true);
    abrirConfirmacaoFolha(T.compartilharAvisoFolha(E, tipo, id));
  },
  trecho_comp_ok: async (a) => {
    const [tipo, id] = a.split(':'); fecharFolha();
    try { const x = await avisoDispensar(acesso, { aviso: 'compartilhar_trecho' }); if (!x.erro && E.pessoa) E.pessoa.avisos_dispensados = [...new Set([...(E.pessoa.avisos_dispensados || []), 'compartilhar_trecho'])]; } catch (e) { /* o aviso volta na próxima; marcar segue */ }
    return gravarCompartilhavel(tipo, id, true);
  },
  // Citação de texto fixo (#810): opções = cor e apagar; não há caminho para editar o texto (para corrigir: apagar e guardar de novo).
  cit_opcoes: (a) => { V.cit = { id: a }; SALVADORES.delete(a); abrirFolha(T.citacaoFolha(E, V.cit)); },
  // Cor instantânea (#1469): a fita, a amostra e o aria-pressed mudam na hora; a rede roda em segundo plano (cor_salvar.mjs).
  cit_cor: (a) => {
    if (!corValida(a) || !V.cit) return; const c = E.citacoes.find((x) => x.id === V.cit.id); if (!c) return;
    return salvadorCor(c.id).escolher(normalizarCor(a).cor);
  },
  cor_desfazer: () => { const s = V.cit && SALVADORES.get(V.cit.id); if (s) s.desfazer(); },
  cor_tentar: (a) => { if (V.cit) ACOES.cit_cor(a); },
  // Confirmação com espera: o botão de apagar só acende depois de ESPERA_APAGAR (o aviso fica pelo menos esse tempo na tela).
  cit_apagar_abrir: () => {
    if (!V.cit) return; const id = V.cit.id; const cit = V.cit; cit.apagar = { desde: Date.now() }; abrirConfirmacaoFolha(T.citacaoApagarFolha(E, cit, ESPERA_APAGAR / 1000), () => { cit.apagar = null; });
    const tic = () => {
      if (!V.cit || V.cit.id !== id || !V.cit.apagar) return;
      const resta = Math.ceil((ESPERA_APAGAR - (Date.now() - V.cit.apagar.desde)) / 1000), b = $('#folha [data-acao="cit_apagar_ok"]'); if (!b) return;
      b.disabled = resta > 0; b.textContent = resta > 0 ? t('app.mural.apagar_espera', { n: num(resta) }) : t('app.mural.apagar_sim');
      if (resta > 0) setTimeout(tic, 250);
    };
    setTimeout(tic, 250);
  },
  cit_apagar_ok: async () => {
    if (!V.cit || !V.cit.apagar || Date.now() - V.cit.apagar.desde < ESPERA_APAGAR) return;
    const id = V.cit.id;
    if (!comBanco()) { D.apagarCitacao(E, id); V.cit = null; salvar(); fecharFolha(); desenhar(); return aviso(t('app.mural.apagada'), 'ok'); }
    if (gravando) return; gravando = true;
    // Na hora, como a nota (#1036): sai do estado e da tela; se o servidor falhar, volta e avisa.
    const reg = D.retirarCitacao(E, id); V.cit = null; fecharFolha(); desenhar();
    try { const r = await apagarCitacaoNoBanco(acesso, { citacao: id }); if (r.erro && r.erro !== 'citacao_nao_encontrada') { D.devolverCitacao(E, reg); desenhar(); return aviso(t('app.banco.registro_falhou'), 'erro'); } await reler(); aviso(t('app.mural.apagada'), 'ok'); } catch (e) { D.devolverCitacao(E, reg); desenhar(); falhou(e); } finally { gravando = false; }
  },
  // Excluir nota (#937): mesma espera da citação; apaga de vez (sem desfazer); Cancelar volta ao editor com o texto como estava.
  nota_descartar: () => { V.nova = null; fecharFolha(); },
  nota_apagar_abrir: () => {
    const n = V.nova; if (!n || !n.id) return; const id = n.id; n.apagar = { desde: Date.now() }; abrirFolha(T.notaApagarFolha(E, n, ESPERA_APAGAR / 1000));
    const tic = () => {
      if (!V.nova || V.nova.id !== id || !V.nova.apagar) return;
      const resta = Math.ceil((ESPERA_APAGAR - (Date.now() - V.nova.apagar.desde)) / 1000), b = $('#folha [data-acao="nota_apagar_ok"]'); if (!b) return;
      b.disabled = resta > 0; b.textContent = resta > 0 ? t('app.nova.excluir_espera', { n: num(resta) }) : t('app.nova.excluir_sim');
      if (resta > 0) setTimeout(tic, 250);
    };
    setTimeout(tic, 250);
  },
  nota_apagar_voltar: () => { const n = V.nova; if (!n) return fecharFolha(); n.apagar = null; redesenharNova(true); },
  nota_apagar_ok: async () => {
    const n = V.nova; if (!n || !n.id || !n.apagar || Date.now() - n.apagar.desde < ESPERA_APAGAR) return;
    const id = n.id;
    if (!comBanco()) { D.apagarNota(E, id); V.nova = null; salvar(); fecharFolha(); desenhar(); return aviso(t('app.nova.excluida'), 'ok'); }
    if (gravando) return; gravando = true;
    // Na hora: a nota sai do estado e da tela (todas as telas leem E.notas); se o servidor falhar, ela volta e há aviso (#1036).
    const reg = D.retirarNota(E, id); V.nova = null; fecharFolha(); desenhar();
    const voltar = (msg) => { D.devolverNota(E, reg); desenhar(); aviso(msg, 'erro'); };
    try {
      const r = await apagarNotaNoBanco(acesso, { nota: id });
      if (r.erro && r.erro !== 'nota_nao_encontrada') return voltar(t('app.banco.registro_falhou'));
      await fila; if (await lerDoBanco()) desenhar(); aviso(t(r.erro ? 'app.nova.ja_apagada' : 'app.nova.excluida'), r.erro ? 'neutro' : 'ok');
    } catch (e) { D.devolverNota(E, reg); desenhar(); falhou(e); } finally { gravando = false; }
  },
  // Nota por voz e editor (#811)
  voz: async () => {
    const n = V.nova; if (!n || gravador || (n.voz && (n.voz.estado === 'preparando' || n.voz.estado === 'escrevendo'))) return;
    if (typeof marcarVozAntes === 'function') marcarVozAntes(n);
    const motivo = typeof T !== 'undefined' && T.motivoVoz ? T.motivoVoz(n) : null;
    if (motivo && motivo.codigo !== 'aceite') { const m = $('#folha #voz_motivo'); if (m) m.focus({ preventScroll: true }); return; }
    lembrarSelecao();
    if (!comBanco() || !acesso.sessao) return aviso(t('app.voz.sem_conta'), 'erro');
    somVoz.preparar(); abrirContextoVoz();
    const espera = { estado: 'preparando' }; n.voz = espera; redesenharNova();   // o clique responde na hora, mesmo antes do aceite e do microfone
    let r;
    try { r = await consentimentosDoBanco(acesso); } catch (e) { if (vozAbandonada(n, espera)) return; fecharContextoVoz(contextoVoz); n.voz = { estado: 'erro', codigo: 'transcricao' }; return redesenharNova(); }
    if (vozAbandonada(n, espera)) return;
    if (typeof T !== 'undefined' && typeof T.usarAceites === 'function') T.usarAceites(r && r.recursos ? r : false);
    if (r && r.menor) { fecharContextoVoz(contextoVoz); n.voz = { estado: 'erro', codigo: 'menor' }; return redesenharNova(); }
    const faltam = ['voz', 'ia'].filter((k) => !(r && r.recursos && r.recursos[k] && r.recursos[k].ativo));
    if (faltam.length) { n.voz = { estado: 'aceite', faltam }; return redesenharNova(); }
    await comecarGravacao();
  },
  voz_ver_aceite: () => {
    const n = V.nova; if (!n) return;
    marcarVozAntes(n);
    const motivo = T.motivoVoz(n);
    if (!motivo || motivo.codigo !== 'aceite') return;
    n.voz = { estado: 'aceite', faltam: motivo.faltam }; redesenharNova();
    const b = $('#folha [data-acao="voz_aceitar"]'); if (b) b.focus({ preventScroll: true });
  },
  voz_aceitar: async (k) => {
    const n = V.nova; if (!n || !n.voz || n.voz.ocupado) return;
    const v = n.voz, qual = (v.faltam || ['voz', 'ia']).includes(k) ? k : null; if (!qual) return;
    v.ocupado = true; redesenharNova();   // botão ocupado: sem toque duplo, e volta ao normal em qualquer erro
    if (!v.blob) { somVoz.preparar(); abrirContextoVoz(); }
    try {
      const r = await mudarConsentimento(acesso, qual, 'aceitar');   // #1446: um aceite por vez, cada um com o seu botão
      if (r && r.erro) { if (!vozAbandonada(n, v)) { fecharContextoVoz(contextoVoz); n.voz = { estado: 'erro', codigo: r.erro === 'menor' ? 'menor' : 'transcricao' }; redesenharNova(); } return; }
    } catch (e) { if (!vozAbandonada(n, v)) { fecharContextoVoz(contextoVoz); n.voz = { estado: 'erro', codigo: 'transcricao' }; redesenharNova(); } return; }
    aceitesLidos = false;
    if (typeof marcarAceiteVoz === 'function') marcarAceiteVoz(qual);
    if (vozAbandonada(n, v)) return;   // #2487: recusou na espera; não abre o microfone nem reenvia o áudio
    v.faltam = (v.faltam || ['voz', 'ia']).filter((x) => x !== qual); v.ocupado = false;
    if (v.faltam.length) return redesenharNova();   // falta o outro aceite: a pessoa decide por ele
    if (v.blob) return enviarVoz(v.blob);
    await comecarGravacao();
  },
  voz_escrever: () => { cancelarGravacao(); if (!V.nova) return; V.nova.voz = null; V.nova.escrever = true; redesenharNova(true); },
  voz_cancelar: () => { cancelarGravacao(); if (V.nova) { V.nova.voz = null; redesenharNova(); } },
  voz_pausar: () => {
    const g = gravador, n = V.nova; if (!g || !n) return;
    if (g.rec.state === 'recording') { g.acumulado = segundosGravados(g); g.rec.pause(); pararOndas(g); g.nivel = 0; n.voz.estado = 'pausado'; }
    else if (g.rec.state === 'paused') { g.desde = Date.now(); g.rec.resume(); n.voz.estado = 'gravando'; }
    n.voz.segundos = segundosGravados(g); redesenharNova(); if (n.voz.estado === 'gravando') animarOndas(g);
  },
  voz_pronto: () => { somVoz.preparar(); const g = gravador; if (g && g.rec.state !== 'inactive') g.rec.stop(); },
  // Cancelar a espera (#936): a fala fica no cartão com Tentar de novo; a resposta do pedido antigo é descartada (n.voz já não é o "envio").
  voz_parar_espera: () => { const n = V.nova, v = n && n.voz; if (!v || v.estado !== 'escrevendo') return; if (v.abortar) v.abortar(); n.voz = { estado: 'erro', codigo: 'transcricao', blob: v.blob }; redesenharNova(); },
  voz_reenviar: () => { const b = V.nova && V.nova.voz && V.nova.voz.blob; if (b) enviarVoz(b); },
  ed_fmt: (a) => {
    const c = campoNota(), bit = MARCAS[a]; if (!c || !V.nova || !bit) return;
    if (document.activeElement !== c) c.focus({ preventScroll: true });
    const sel = getSelection(), f = faixaNota;   // devolve a seleção guardada se o toque a desfez ou a encolheu
    if (f && c.contains(f.startContainer) && c.contains(f.endContainer)) {
      const atual = sel.rangeCount ? sel.getRangeAt(0) : null;
      const igual = atual && c.contains(atual.startContainer) && atual.compareBoundaryPoints(Range.START_TO_START, f) === 0 && atual.compareBoundaryPoints(Range.END_TO_END, f) === 0;
      if (!igual) { sel.removeAllRanges(); sel.addRange(f); }
    }
    const cmd = { negrito: 'bold', italico: 'italic', sublinhado: 'underline' }[a]; let ok = false;
    try { ok = document.execCommand(cmd); } catch (e) { ok = false; }   // com execCommand o desfazer e refazer são os do navegador
    if (!ok) {   // plano B: a função pura refaz o campo com a marca; sem seleção ou se falhar, o texto fica como está e a pessoa é avisada
      try {
        const s = selecaoDe(c) || V.nova.sel, atual = lerDom(c).doc;
        if (s && s.fim > s.ini) { const d = marcar(atual, s.ini, s.fim, bit); c.innerHTML = htmlDoCampo(d); posicionar(c, s.ini, s.fim); ok = true; }
      } catch (e) { ok = false; }
      if (!ok) aviso(t('app.nova.fmt_falhou'), 'erro');
    }
    sincronizarNota(c); guardarFaixa();
  },
  nota_abrir: (a) => abrirNotaGuardada(a),
  nova: (a) => abrirNova(a),
  // Citação por foto (#812): os passos foto → marcar → conferir.
  // #1765: sair da marcação (Cancelar), o rascunho e a pergunta ao reabrir.
  cf_sair: () => { const cf = V.nova && V.nova.foto; if (!cf) return; if (!RF.temConteudo(cf)) return ACOES.fechar(); cf.sair = true; redesenharNova(); },
  cf_sair_continuar: () => { const cf = V.nova && V.nova.foto; if (cf) { cf.sair = false; redesenharNova(); $('#folha [data-acao="cf_sair"]')?.focus({ preventScroll: true }); } },
  cf_sair_salvar: async () => {
    const n = V.nova, cf = n && n.foto; if (!cf) return;
    const dialogo = $('#folha.on .cf-sair-veu');
    if (!dialogo || dialogo.ariaBusy === 'true') return;
    dialogo.ariaBusy = 'true';
    const salvo = await guardarRascunhoCf({ ...cf, pagina: n.pagina });
    dialogo.ariaBusy = 'false';
    if (V.nova !== n || n.foto !== cf || dialogo !== $('#folha.on .cf-sair-veu')) return;
    if (!salvo) return aviso(t('app.cfoto.rascunho_erro'), 'erro');
    aviso(t('app.cfoto.rascunho_salvo'), 'ok'); ACOES.fechar();
  },
  cf_sair_descartar: () => { const cf = V.nova && V.nova.foto; if (!cf) return; fimDoRascunho(cf); ACOES.fechar(); },
  cf_rasc_continuar: () => retomarRascunho(),
  cf_rasc_descartar: () => { const cf = V.nova && V.nova.foto; if (!cf) return; descartarRascunhoCf(); cf.retomar = null; redesenharNova(); },
  cf_outra: () => { const n = V.nova; if (!n || !n.foto) return; soltarFoto(); n.foto = CF.irPara(n.foto, 'foto'); redesenharNova(); },
  cf_limpar: () => { const cf = V.nova && V.nova.foto; if (!cf) return; cf.marcadas = new Set(); cf.ancora = null; cf.erro = null; cf.modo = 'sem'; cf.achado = false; cf.lista = false; redesenharNova(); },
  // O [?] do passo reabre o guia no cartão do passo; "Próximo" anda; "Entendi" grava o visto (#1443).
  cf_ajuda: () => { const cf = V.nova && V.nova.foto; if (!cf) return; cf.guia = { foto: 0, marcar: 1, conferir: 2 }[cf.passo] ?? 0; redesenharNova(); },
  cf_guia_prox: () => { const cf = V.nova && V.nova.foto; if (cf && cf.guia != null) { cf.guia = Math.min(2, cf.guia + 1); redesenharNova(); } },
  cf_guia_fim: () => { const cf = V.nova && V.nova.foto; if (!cf) return; cf.guia = null; GF.gravarGuiaDoAparelho(quemGuia()); redesenharNova(); },
  cf_fino: () => { const cf = V.nova && V.nova.foto; if (!cf) return; cf.fino = !T.cfFinoAberto(cf, innerWidth); redesenharNova(); const b = $('#folha .cf-fh'); if (b) b.focus({ preventScroll: true }); },
  cf_lista: () => { const cf = V.nova && V.nova.foto; if (!cf) return; cf.lista = !cf.lista; redesenharNova(); focarCf(); },
  cf_conferir: () => { const n = V.nova; if (!n || !n.foto || iaPadrao(n)) return; n.foto = CF.irPara(n.foto, 'conferir'); redesenharNova(); },
  cf_refazer: () => {
    const n = V.nova; if (!n || !n.foto) return;
    if (n.foto.textoIA != null && !n.foto.linhas) { soltarFoto(); n.foto = CF.irPara(n.foto, 'foto'); return redesenharNova(); }   // só a IA leu: não há o que marcar
    n.foto = CF.irPara({ ...n.foto, textoIA: null }, 'marcar'); redesenharNova();
  },
  // A IA (#812, 2b): "Tentar com a IA" (leitura ruim) e "Conferir com a IA" abrem a tela do aviso; só a foto recortada vai, só ao Enviar.
  cf_ia: () => iaAbrir(),
  cf_ia_aviso: () => iaAbrir(),
  cf_ia_aceitar: () => iaAceitar(),
  cf_ia_enviar: () => iaEnviar(),
  cf_ia_local: () => { const n = V.nova, cf = n && n.foto; if (!cf) return; if (cf.linhas && cf.marcadas.size) iaLocal(n, cf, null); else { cf.ia = null; redesenharNova(); } },
  cf_ia_abrir_aceite: () => { const cf = V.nova && V.nova.foto; if (!cf || !cf.ia || cf.ia.estado !== 'conta') return; cf.ia = { estado: 'aviso', aceitou: false, destaque: true }; redesenharNova(); },
  cf_ia_voltar_citacao: () => { const cf = V.nova && V.nova.foto; if (!cf) return; cf.ia = null; redesenharNova(); const b = $('#folha [data-acao="cf_ia"]'); if (b) b.focus(); },   // #1651: tudo como estava; o foco volta ao botão da IA
  cf_ia_cancelar: () => { const cf = V.nova && V.nova.foto; if (!cf) return; cf.ia = null; redesenharNova(); },
  cf_ia_voltar: () => { const n = V.nova; if (!n || !n.foto || !n.foto.linhas) return; n.foto = CF.irPara({ ...n.foto, textoIA: null }, 'conferir'); redesenharNova(); },
  cf_palavra: (a) => {
    const cf = V.nova && V.nova.foto; if (!cf || !cf.linhas) return;
    const r = CF.tocar(cf.linhas, cf.marcadas, cf.ancora, +a); cf.marcadas = r.marcadas; cf.ancora = r.ancora; cf.foco = +a; fimDoGesto(cf);
    redesenharNova(); focarCf();
  },
  cf_cor: (a) => {
    const n = V.nova; if (!n || !n.foto || !corValida(a)) return; n.cor = normalizarCor(a).cor;
    pintarSeletor(document.getElementById('folha'), n.cor);   // sem redesenhar: o foco fica no botão
  },
  // "Outra cor" (#1470): painel próprio no lugar da fileira (sem o seletor nativo, que não abre no iPhone).
  cit_outra: (a, el) => abrirPainel(document.getElementById('folha'), a, el),
  cor_cancelar: () => fecharPainel(),
  cor_pronta: (a) => escolherPronta(a),
  cor_usar: () => { const r = usarPainel(); if (!r) return; ACOES[r.acao](r.cor); fecharPainel(); },
  cf_concluir: () => concluirCitacao(),
  salvar_nova: async () => {
    const n = V.nova;
    if (n && n.id) {   // editar a nota guardada (#811)
      if (!String(n.texto || '').trim()) return marcarErro('[data-campo="nova_texto"]', t('app.nova.guardar_vazio'));
      if (String(n.texto).trim().length > TETO_NOTA) return marcarErro('[data-campo="nova_texto"]', t('app.nova.nota_longa', { n: num(String(n.texto).trim().length), max: num(TETO_NOTA) }));
      if (comBanco()) {
        if (gravando) return; gravando = true;
        try {
          const r = await editarNota(acesso, { nota: n.id, texto: n.texto });
          if (r.erro === 'nota_longa') return marcarErro('[data-campo="nova_texto"]', t('app.nova.nota_longa', { n: num(String(n.texto).trim().length), max: num(TETO_NOTA) }));
          if (r.erro) return aviso(t(r.erro === 'texto_vazio' ? 'app.nova.guardar_vazio' : 'app.banco.registro_falhou'), 'erro');
          V.nova = null; fecharFolha(); await fila; if (await lerDoBanco()) desenhar(); aviso(t('app.nova.editada'), 'ok');
        } catch (e) { falhou(e); } finally { gravando = false; }
        return;
      }
      const x = E.notas.find((k) => k.id === n.id); if (x) x.texto = String(n.texto).trim();
      V.nova = null; salvar(); fecharFolha(); desenhar(); return aviso(t('app.nova.editada'), 'ok');
    }
    if (comBanco()) {
      if (!String(n.texto || '').trim()) return marcarErro('[data-campo="nova_texto"]', t('app.nova.vazio'));
      if (n.tipo === 'citacao' && String(n.texto).trim().length > D.TETO_CITACAO) return marcarErro('[data-campo="nova_texto"]', t('app.nova.longa', { max: num(D.TETO_CITACAO) }));
      if (n.tipo === 'nota' && String(n.texto).trim().length > TETO_NOTA) return marcarErro('[data-campo="nova_texto"]', t('app.nova.nota_longa', { n: num(String(n.texto).trim().length), max: num(TETO_NOTA) }));
      if (!n.livro || gravando) return; gravando = true;
      try {
        const pos = n.tipo === 'citacao' ? D.posicaoDaCitacao(n.pagina) : { pagina: +n.pagina || null, posicao: null };
        const r = await anotar(acesso, { livro: n.livro, tipo: n.tipo, texto: n.texto, pagina: pos.pagina, ...(n.tipo === 'citacao' ? { cor: normalizarCor(n.cor).cor, ...(pos.posicao ? { posicao: pos.posicao } : {}) } : {}) });
        if (r.erro === 'nota_longa') return marcarErro('[data-campo="nova_texto"]', t('app.nova.nota_longa', { n: num(String(n.texto).trim().length), max: num(TETO_NOTA) }));
        if (r.erro === 'citacao_longa') return marcarErro('[data-campo="nova_texto"]', t('app.nova.longa', { max: num(D.TETO_CITACAO) }));
        if (r.erro) return aviso(t(r.erro === 'texto_vazio' ? 'app.nova.vazio' : 'app.banco.registro_falhou'), 'erro');
        fecharFolha(); await fila; await lerDoBanco(); ir('mais', n.tipo === 'citacao' ? 'mural' : 'notas'); aviso(t('app.nova.guardada'), 'ok');
      } catch (e) { falhou(e); } finally { gravando = false; }
      return;
    }
    if (n.tipo === 'citacao' && String(n.texto || '').trim().length > D.TETO_CITACAO) return marcarErro('[data-campo="nova_texto"]', t('app.nova.longa', { max: num(D.TETO_CITACAO) }));
    if (n.tipo === 'nota' && String(n.texto || '').trim().length > TETO_NOTA) return marcarErro('[data-campo="nova_texto"]', t('app.nova.nota_longa', { n: num(String(n.texto).trim().length), max: num(TETO_NOTA) }));
    const item = D.guardarNota(E, { tipo: n.tipo, livroId: n.livro, texto: n.texto, pagina: n.pagina, cor: n.cor }); if (!item) return marcarErro('[data-campo="nova_texto"]', t('app.nova.vazio')); salvar(); fecharFolha(); ir('mais', n.tipo === 'citacao' ? 'mural' : 'notas'); aviso(t('app.nova.guardada'), 'ok');
  },
  // ajustes
  // Troca de língua nos Ajustes: vale na hora (sem Salvar), fica na mesma tela e no mesmo ponto da rolagem; com o banco, grava em segundo plano.
  lingua: async (a) => {
    if (a === E.pessoa.lingua) return;
    const rol = $('#tela').scrollTop;
    await trocarLingua(a); $('#tela').scrollTop = rol;
    if (!comBanco()) return;
    const p = E.pessoa;
    try {
      const h = D.horaDoLembrete(p), extra = h == null && typeof p.lembrete_auto === 'boolean' ? { lembrete_auto: p.lembrete_auto } : {};
      const r = await editarPerfilNoBanco(acesso, { nome: p.nome || '', lingua: a, fuso: p.fuso || 'America/Sao_Paulo', meta: p.meta_minutos_dia || null, lembrete: h ?? null, ...extra });
      if (r.erro) aviso(t('app.perfil.recusado'), 'erro');
    } catch (e) { aviso(t('app.tg.erro'), 'erro'); }
  }, tirar: () => abrirFolha(T.confirmarTirar()),
  tirar_sim: async () => {
    if (ocupado) return; ocupado = true;
    try {
      fecharFolha(); D.usarConsole(E, true);
      if (!naWeb()) { V.abaAntes = V.aba; V.subAntes = V.sub; V.aba = 'console'; $('#abas').innerHTML = T.abas(E, V.aba, V.sub); $('#tela').style.display = 'none'; $('#registrar').classList.add('oculto'); sincronizarSomConsole(); }
      else desenhar();
      await tirarPilhas();
    } finally { ocupado = false; }
  },
  // Assistente do primeiro login (#690): passos 5 a 8, depois da conta criada.
  as_ajuda: () => { const p = V.as ? V.as.passo : V.cad ? V.cad.passo : 1; const passos = AS.passosDoGuia(p, t); if (passos.length) iniciarTutorial(passos, null, { marcar: false, rotuloFim: t('app.ajuda.entendi') }); },
  as_depois: () => irPassoAssistente(V.as.passo + 1), as_voltar: () => irPassoAssistente(V.as.passo - 1), as_retomar: () => { V.asMontando = false; soltarDestaque(false); abrirAssistente(AS.lerPasso() || (V.as && V.as.passo) || 5); },
  // O destaque é um diálogo próprio (o resto fica inerte): a confirmação troca o conteúdo dele.
  as_cancelar_abrir: () => { soltarDestaque(false); $('#app').insertAdjacentHTML('beforeend', destaqueConfirmacao(t, esc)); prenderDestaque($('#asDestaque')); },
  as_manter: () => { soltarDestaque(false); atualizarPilula(); },
  as_cancelar: () => { AS.cancelar(); V.asMontando = false; T.usarAssistente(true); desenhar(true); soltarDestaque(true); atualizarPilula(); aviso(t('app.assistente.cancelado_aviso')); },
  assistente_continuar: () => { AS.retomar(); T.usarAssistente(false); abrirAssistente(AS.lerPasso() || 5); },
  assistente_concluir_abrir: () => confirmar('assistente_concluir'),
  assistente_concluir: () => { fecharFolha(); AS.terminar(); V.as = null; atualizarPilula(); desenhar(true); aviso(t('app.ajustes.assistente.concluido'), 'ok'); },
  as_roteiro: () => { saidaDoAssistente(6); ACOES.novo(); }, as_importar: () => { saidaDoAssistente(6); ACOES.importar_abrir(); },
  as_meta_tipo: (a) => { V.as.meta = { tipo: a === 'paginas' ? 'paginas' : 'livros', valor: '' }; abrirAssistente(); }, as_meta_valor: (a) => { V.as.meta.valor = Number(a); abrirAssistente(); },
  as_meta_ok: async () => {
    const valor = Number(V.as.meta.valor); if (gravando || !comBanco()) return; if (!AS.metaValida(V.as.meta)) return marcarErro('[data-campo="as_meta"]', t('app.meta_ano.valor_errado')); gravando = true;
    try { const m = metasDe(E), r = await mudarMetas(acesso, { dia: m.dia ? { valor: m.dia.valor } : null, mes: m.mes ? { tipo: m.mes.tipo, valor: m.mes.valor } : null, ano: { tipo: V.as.meta.tipo, valor } }); if (r && r.erro) aviso(t('app.meta_ano.recusou'), 'erro'); else { await reler(); aviso(t('app.meta_ano.salvou'), 'ok'); gravando = false; irPassoAssistente(7); } }
    catch (e) { falhou(e); } finally { gravando = false; }
  },
  as_tg: async () => { await ACOES.tg_conectar(); abrirAssistente(); },
  as_fim: () => { const destino = AS.lerDestino(); AS.terminar(); V.as = null; const el = $('#as'); if (el) el.remove(); atualizarPilula(); ir(destino); aplicarRotaGuardada(); if (!jaViu()) setTimeout(passeio, 500); else soltarFolhasDoPasseio(); },
  tg_entrar: () => { fecharFolha(); abrirCadastro(); },
  // Juntar o Google à conta (#693): é um login normal com o Google; com o MESMO e-mail da conta o Auth junta sozinho.
  google_juntar_abrir: () => { focoVolta = 'cx-gg'; abrirFolha(T.googleJuntarFolha()); const f = $('#folha [data-foco]'); if (f) f.focus(); },
  // "Conectando…" aparece antes de sair para o Google; sem sair (voltar), o switch destrava.
  google_juntar: () => { fecharFolha(); ggConectando = true; desenhar(); focarChave('gg'); aviso(t('app.conexao.conectando')); setTimeout(() => { location.assign(C.urlGoogle(bancoDoLink(), location.href)); setTimeout(() => { ggConectando = false; desenhar(); }, 4000); }, 60); },
  tg_ligar: () => { fecharFolha(); ir('mais', 'ajustes'); return ACOES.tg_conectar(); },   // folha do botão do bot (#2363)
  tg_conectar: async () => {
    if (!acesso || !acesso.sessao) return abrirCadastro();
    if (tgPedindo) return;   // toque duplo: já há um código sendo pedido (#1079)
    if (tgDesligando) return;
    tgPedindo = true; desenhar(); focarChave('tg');
    try {
      const { app, url } = await C.codigoTelegram(acesso);
      if (tgEstado.ligado) aviso(t('app.tg.ligar_aguarde'));   // troca: já consta como ligado, então não há o que esperar
      else { tgEstado.esperando = true; tgEstado.desde = Date.now(); desenhar(); esperarTelegram(); }
      pararAbrirTelegram();   // um clique novo troca a tentativa anterior
      tgCancelaAbrir = C.abrirTelegram({ app, url });   // tenta o app (tg://); sem app, em ~1,5 s cai no t.me (#1079)
    } catch (e) { aviso(t('app.tg.erro'), 'erro'); }
    finally { tgPedindo = false; desenhar(); focarChave('tg'); }
  },
  // Desligar o Telegram (#1183): primeiro a confirmação (foco em "Manter conectado"); só o botão "Desconectar" chama o servidor.
  tg_desligar_abrir: () => { focoVolta = 'cx-tg'; abrirFolha(T.tgDesligarFolha()); const f = $('#folha [data-foco]'); if (f) f.focus(); },
  tg_desligar: async () => {
    if (tgDesligando) return;
    const conta = geracaoConta, repetindo = tgEstado.sairOutrosPendente;
    fecharFolha(); tgDesligando = true; desenhar();
    try {
      const r = await C.desligarTelegram(acesso);
      if (conta !== geracaoConta) { tgDesligando = false; return; }
      const pendente = !!(r && r.aviso === 'sair_outros');
      tgEstado.ligado = false; tgEstado.esperando = false; gravarTgSairOutros(pendente);
      clearInterval(tgTimer); tgDesligando = false; desenhar();
      const btn = pendente && $('#tgSairOutrosTentar');
      if (btn) btn.focus(); else focarChave('tg');
      if (pendente) avisoComAcao(t('app.tg.sair_outros_falhou'), t('app.tg.tentar_de_novo'), () => ACOES.tg_desligar(), 'erro');
      else aviso(t('app.tg.desconectado'));
    }
    catch (e) {
      if (conta !== geracaoConta) { tgDesligando = false; return; }
      tgDesligando = false;
      if (e && e.codigo === 'sessao' && acesso && acesso.sessao) { encerrarAcesso('sessao'); return; }
      desenhar();
      if (repetindo) {
        const btn = $('#tgSairOutrosTentar');
        if (btn) btn.focus(); else focarChave('tg');
        avisoComAcao(t('app.tg.sair_outros_falhou'), t('app.tg.tentar_de_novo'), () => ACOES.tg_desligar(), 'erro');
      } else {
        focarChave('tg');
        aviso(t('app.tg.erro_desligar'), 'erro');
      }
    }   // erro na 1ª tentativa: volta ao ligado; na repetição de sair_outros: mantém sair_outros_falhou e ação em Ajustes (#2486)
  },
  // Exportar (LGPD): baixa um arquivo com todos os dados da pessoa, direto do banco; nada passa por outro lugar.
  exportar: async (_a, bt) => {
    if (!comBanco() || gravando) return; gravando = true;
    const conta = geracaoConta;
    const solta = CONF.ocupar(bt, t('app.espera.exportando'), t('app.espera.tentar')); let erro = true;
    try {
      const dados = await exportarDados(acesso); if (conta !== geracaoConta) return;
      const a = document.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' }));
      a.href = url; a.download = `flipkin-meus-dados-${E.hoje}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
      erro = false; aviso(t('app.ajustes.exportado'), 'ok');
    } catch (e) {
      if (conta !== geracaoConta) return;
      if (e && e.codigo === 'chave') falhou(e); else avisoComAcao(t('app.espera.falhou'), t('app.espera.tentar'), () => { if (conta === geracaoConta) ACOES.exportar(undefined, bt); }, 'erro');
    } finally {
      gravando = false; solta(erro);
      // Desabilitar o botão tira o foco. Não roube o foco de quem já navegou durante a espera.
      if (erro && conta === geracaoConta && bt?.isConnected && document.activeElement === document.body) bt.focus({ preventScroll: true });
    }
  },
  chave_anular_abrir: () => { if (comBanco()) fluxoChave.abrir(); },
  chave_anular: () => fluxoChave.anular(),
  // Sair (ou, no exemplo, entrar): esquece a conta deste aparelho e mostra a tela de entrada.
  sair: () => {
    const estava = !!acesso;
    ACOES.desconectar();
    V.cad = null; abrirCadastro(); if (estava) aviso(t('app.conta.saiu'));
  },
  // Só interno (o botão do topo dos Ajustes usa `sair`). Sem conta, nada lido dela fica na tela: o painel do dono (#574) e os aceites, que desenham o cartão do pet (#1358).
  desconectar: () => encerrarAcesso('sair'),
  recomecar: () => { E = D.recomecar(); E.especies = ESPECIES.map((e) => e.id); V.aba = 'painel'; V.sub = null; desenhar(); aviso(t('app.ajustes.recomecado')); },
  // cadastro
  cad_exemplo: () => { if (acesso || E.fonte === 'banco') encerrarAcesso('exemplo'); try { sessionStorage.setItem('fk_exemplo', '1'); } catch (e) { /* sem armazenamento: só vale até recarregar */ } V.cad = null; removerCadastro(); if (location.hash === '#cadastro') history.replaceState(null, '', location.pathname); if (!jaViu()) setTimeout(passeio, 500); else soltarFolhasDoPasseio(); aplicarRotaGuardada(); },
  aceite_ok: () => CC.salvarAceite($('#aceite'), t, () => C.aceitarPolitica(acesso), () => fecharAceite()),
  aceite_sair: () => { ACOES.sair(); },
  conclusao_celebrar: (_a, bt) => { const c = crAcha(bt.dataset.id); if (c) crRitual(c, 1, { festa: true }); },
  conclusao_desfazer: (_a, bt) => { const c = crAcha(bt.dataset.id); if (c) { abrirConfirmacaoFolha(CR.confirmaDesfazerFolha(t, esc, c)); const h = $('#crTitulo'); if (h) h.focus(); } },
  conclusao_desfazer_ok: (_a, bt) => { crDesfazerOk(bt.dataset.id, bt); },
  conclusao_ritual_prox: (passo, bt) => { crRitualProx(bt.dataset.id, +passo); },
  conclusao_ritual_pular: () => { ACOES.fechar(); },
  politica_ajuda: (a, bt) => { const h = $('#apAjuda'); if (!h) return; h.hidden = !h.hidden; bt.setAttribute('aria-expanded', String(!h.hidden)); },
  politica_ver: () => { window.open(urlPolitica(linguaAtual()), '_blank', 'noopener'); ACOES.fechar(); },
  cad_google_ajuda: (a, bt) => { const h = $('#cadGgAjuda'); if (!h) return; h.hidden = !h.hidden; bt.setAttribute('aria-expanded', String(!h.hidden)); },
  aceite_ajuda: (a, bt) => { const h = $('#aceiteAjuda'); if (!h) return; h.hidden = !h.hidden; bt.setAttribute('aria-expanded', String(!h.hidden)); },
  cad_modo: (a) => { V.cad.modo = a === 'registrar' ? 'registrar' : 'entrar'; abrirCadastro(); }, cad_passo: async (a) => { if (V.cad && V.cad.menorConfirmado) return; if (+a === 3 && V.cad.passo === 2 && !(await validarSobreVoce())) return; V.cad.passo = +a; abrirCadastro(); }, cad_sugestao: (a) => { V.cad.apelido = a; V.cad.ap = { v: a, estado: 'livre', sug: [] }; clearTimeout(apelidoTimer); abrirCadastro(); const i = $('[data-campo="cad_apelido"]'); if (i) i.focus({ preventScroll: true }); },
  ...acoesGoogle({ V, abrirCadastro, $, aviso, t, googleMenor: C.googleMenor, acoes: () => ACOES }),
  cad_google: () => { if (V.menorDeclarado) return ACOES.cad_criar_abrir(); location.assign(C.urlGoogle(bancoDoLink(), location.href)); },   // #2153: quem declarou menor não abre o Google para criar conta
  cad_lingua: async (a) => { V.cad.lingua = a; await carregarTextos(a); abrirCadastro(); },
  cad_idade: (a) => {
    const c = V.cad; if (!c || c.menorConfirmado) return;
    if (a === 'menor') { c.menorAberto = true; c.menorErro = false; abrirConfirmacaoFolha(menorFolha(c), () => { delete c.menorAberto; }); return; }   // #2152: "menor" só confirma depois de ler o aviso
    c.idade = a; abrirCadastro();
  },
  menor_confirmar: async () => {
    const c = V.cad; if (!c || c.menorFazendo || !acesso || !acesso.sessao) return;
    c.menorConfirmado = true; c.menorFazendo = true; c.menorErro = false; abrirFolha(menorFolha(c));
    try { if (!(await C.menorApagar(acesso))) throw new Error('menor'); }
    catch (e) {
      const sessao = !!e && (e.codigo === 'sessao' || e.status === 401);
      // 401 só é sessão encerrada depois de uma tentativa com a resposta perdida (a conta pode já ter sido apagada).
      // Na primeira tentativa, ou depois de erro que não apagou, o 401 é falha: a conta continua no Auth.
      if (!(sessao && c.menorIncerta && !c.menorSessaoRuim)) {
        if (V.cad !== c) return;
        if (sessao) c.menorSessaoRuim = true;
        else if (!c.menorSessaoRuim && e && (e.codigo === 'rede' || e.status === 0)) c.menorIncerta = true;
        c.menorFazendo = false; c.menorErro = true; abrirFolha(menorFolha(c));
        const b = $('#menorConfirmar'); if (b) b.focus({ preventScroll: true });
        return;
      }
    }
    if (V.cad !== c) return;
    c.menorFazendo = false; c.menorAberto = false;   // a conta do Auth foi apagada: não há volta para "adulto" nesta sessão
    gravarTgSairOutros(false, null);
    fecharFolha(); C.esquecerConvite(); ACOES.sair(); aviso(t('app.cad.menor_texto'), 'ok');
  },
  menor_cancelar: () => cancelarMenor(),
  cad_pet: (a) => { V.cad.pet = a === '1'; abrirCadastro(); },
  cad_fim: () => { if (V.cad && V.cad.menorConfirmado) return; finalizarCadastro(); }, cad_verificar: () => finalizarCadastro('aguardando'), cad_fila_verificar: () => finalizarCadastro('fila'), cad_fila_trocar: () => { if (V.cad && V.cad.criando) return; ACOES.sair(); }, cad_recarregar: () => location.reload(),
  cad_existente_entrar: () => { if (V.cad && V.cad.criando) return; ACOES.sair(); },
  cad_voltar_erro: (destino) => {
    if (!V.cad || V.cad.criando) return;
    if (destino === 'trocar') return ACOES.sair();
    abrirCadastro();
  },
  cad_fila_sair: async (passo, b) => {
    const c = V.cad; if (!c?.naFila || c.criando || c.saindo || !acesso?.sessao) return;
    if (passo !== 'confirmar') {
      confirmar('cad_fila_sair', 'confirmar', t('app.fila.continuar'));
      const erro = document.createElement('p');
      erro.id = 'filaErro'; erro.className = 'so-leitor'; erro.setAttribute('role', 'alert');
      $('#folha #cfmD').after(erro);
      return;
    }
    if (b !== $('#folha.on [data-acao="cad_fila_sair"]')) return;
    c.saindo = true;
    const manter = $('#folha [data-foco]'), erro = $('#filaErro');
    erro.className = 'so-leitor'; erro.textContent = '';
    $('#folha').focus({ preventScroll: true });
    manter.disabled = b.disabled = true; b.setAttribute('aria-busy', 'true'); b.textContent = t('app.fila.saindo');
    try { await C.filaSair(acesso); } catch (e) {
      if (V.cad !== c) return;
      c.saindo = false;
      manter.disabled = b.disabled = false; b.removeAttribute('aria-busy'); b.textContent = t('app.fila.sair');
      erro.className = 'erro-folha'; erro.textContent = t('app.fila.falhou');
      manter.focus();
      return;
    }
    if (V.cad !== c) return;
    C.esquecerConvite(); ACOES.sair(); aviso(t('app.fila.saiu'), 'ok');   // a conta sem cadastro foi apagada no servidor: volta à entrada
  },
};
// Estante: adicionar e remover livro sem roteiro (#1434); a lógica fica em biblioteca_livro.mjs.
const BIB = criarBiblioteca({ V, E: () => E, acesso: () => acesso, comBanco, abrirFolha, fecharFolha: () => fecharFolha(), aviso, falhou, reler, marcarErro, linguaAtual, buscarLivros, criarLivro, removerLivro, limparFichas });
Object.assign(ACOES, BIB.acoes);
// Capa real que não carrega (404, sem rede): tira a imagem e vale a capa gerada (#506). O erro de imagem não borbulha: escuta na captura.
// A capa chegou: some a espera das barras (e, se não vier, o 'error' abaixo tira a foto e a capa gerada fica).
document.addEventListener('load', (ev) => { const im = ev.target; if (im && im.tagName === 'IMG' && im.classList.contains('capa-img')) im.parentElement?.classList.add('carregada'); }, true);
document.addEventListener('error', (ev) => { const im = ev.target; if (im && im.tagName === 'IMG' && im.classList.contains('capa-img')) { const id = im.closest('[data-arg]')?.dataset.arg; if (id) capasQuebradas.add(id); im.parentElement?.classList.remove('com-foto'); im.remove(); } }, true);
ligarArrasto(document);
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-acao]'); if (!el || el.disabled) return;
  const f = ACOES[el.dataset.acao]; if (f) { ev.preventDefault(); f(el.dataset.arg, el); }
});
// A declaração é independente dos aceites de IA e usa a própria sessão (#1538).
let gravandoMaioridade = false;
// Caixas (Ajustes e aba Você do perfil) e botões do cartão do perfil gravam pelo mesmo caminho (#1652).
async function gravarMaioridade(ativo, caixa) {
  const anterior = T.aceiteBruto()?.maior_declarado;
  const caixas = [...document.querySelectorAll('#declaracaoMaioridade, #pfMaior')];
  const volta = (v) => { for (const c of caixas) c.checked = v === true; };
  if (!comBanco() || gravandoMaioridade || typeof anterior !== 'boolean') { volta(anterior); return; }
  const conta = geracaoConta;
  gravandoMaioridade = true;
  for (const c of caixas) c.disabled = true;
  document.querySelectorAll('[data-acao="maior_declarar"], [data-acao="maior_retirar"]').forEach((b) => { b.disabled = true; });
  try {
    const r = await declararMaioridade(acesso, { ativo });
    if (conta !== geracaoConta) return;
    if (!r?.ok || typeof r.maior_declarado !== 'boolean') {
      volta(anterior);
      aviso(t('app.maioridade.falhou'), 'erro');
      return;
    }
    volta(r.maior_declarado);
    lembrarDeclaracao(r.maior_declarado ? new Date().toISOString().slice(0, 10) : null);
    const aceites = T.aceiteBruto();
    if (aceites) T.usarAceites({ ...aceites, maior_declarado: r.maior_declarado });
    aviso(t('app.maioridade.salvo'), 'ok');
    if (V.sub === 'ajustes' || V.sub === 'perfil') desenhar(true);
    lerAceites(true);   // declarar ou retirar muda o que vale em voz, IA e memória (#2216): relê os aceites do banco
  } catch (e) {
    if (conta === geracaoConta) { volta(anterior); falhou(e); }
  } finally {
    gravandoMaioridade = false;
    for (const c of caixas) c.disabled = false;
    document.querySelectorAll('[data-acao="maior_declarar"], [data-acao="maior_retirar"]').forEach((b) => { b.disabled = false; });
  }
}
document.addEventListener('change', ({ target }) => {
  if (target.id === 'declaracaoMaioridade' || target.id === 'pfMaior') gravarMaioridade(target.checked, target);
});
// % abaixo da página atual: a página sobe ao mínimo e o campo % passa a mostrar o % dessa página (#1256); só ao sair do campo, para não atrapalhar a digitação.
document.addEventListener('change', (ev) => {
  if (ev.target.id !== 'pctReg') return;
  const l = V.reg && D.livro(E, V.reg.livro), pag = $('#pagReg');
  if (l && pag && pctValido(ev.target.value) !== null) { const c = pctDePagina(pag.value, l.paginas); if (c !== null) ev.target.value = c; }
});
ligarPainel(document);
document.addEventListener('change', (ev) => {
  if (ev.target.id !== 'arquivoImportar' || !V.imp) return;
  const arq = ev.target.files && ev.target.files[0]; if (arq) lerArquivoImportar(arq);
});
function previaImportacao(imp) {
  return previa(imp.lido, indiceJaTem([...D.todosLivros(E), ...E.desejos, ...imp.confirmados]));
}
async function lerArquivoImportar(arq) {
  const imp = V.imp; if (!imp || imp.lendo) return;
  imp.confirmados = []; imp.msg = null; imp.pre = null; imp.estado = null; imp.falha = false; imp.arq = arq; imp.nome = arq.name.slice(0, 120);
  if (arq.size > LIMITE_BYTES) imp.msg = 'grande';
  else {
    imp.lendo = true; abrirFolha(T.importar(E, imp));
    try {
      await new Promise((r) => setTimeout(r, 30));   // a espera pinta antes da leitura, que trava a tela em arquivo grande
      const lido = lerPlanilha(await arq.text(), E.hoje);
      if (lido.erro) imp.msg = lido.erro === 'sem_titulo' ? 'sem_titulo' : 'vazia';
      else { imp.lido = lido; imp.pre = previaImportacao(imp); if (!lido.itens.length) imp.msg = 'nada'; }
    } catch (e) { imp.falha = true; }
    imp.lendo = false;
    if (V.imp !== imp || !$('#folha.on #arquivoImportar')) return;   // fechou a folha durante a leitura
  }
  abrirFolha(T.importar(E, imp));
  if (imp.lido && imp.lido.semEstado && imp.pre && imp.pre.novos.length && !imp.estado) { const p = document.querySelector('#impEstadoPergunta'); if (p) p.focus({ preventScroll: true }); }
}
const camposBuscaLivro = '[data-campo="busca"], [data-campo="novo_busca"]';
const buscasEmComposicao = new WeakSet();
function trocarResultadosDaBusca(raiz, html) {
  const ativo = document.activeElement;
  if (!raiz.contains(ativo) || !ativo.matches(camposBuscaLivro)) return false;
  const atual = raiz.querySelector('.busca-livros-resultados');
  const rascunho = document.createElement('template');
  rascunho.innerHTML = html;
  const novo = rascunho.content.querySelector('.busca-livros-resultados');
  if (!atual || !novo) return false;
  atual.replaceWith(novo);
  const topo = rascunho.content.querySelector('.topo');
  if (topo) {
    raiz.querySelector('.aviso-leitura')?.remove();
    const avisoLeitura = rascunho.content.querySelector('.aviso-leitura');
    const topoAtual = raiz.querySelector('.topo');
    if (avisoLeitura) topoAtual.before(avisoLeitura);
    topoAtual.replaceWith(topo);
  }
  return true;
}
function atualizarBuscaLivro(campo) {
  if (campo.dataset.campo === 'busca') {
    if (V.busca === campo.value) return;
    V.busca = campo.value;
    desenhar();
  } else {
    const n = selecaoDeLivros();
    if (!n || n.busca === campo.value) return;
    n.busca = campo.value;
    reabrirAdicionar();
  }
}
document.addEventListener('compositionstart', ({ target }) => {
  if (target.matches(camposBuscaLivro)) buscasEmComposicao.add(target);
});
document.addEventListener('compositionend', ({ target }) => {
  if (!buscasEmComposicao.delete(target)) return;
  // Alguns navegadores entregam o input final depois de compositionend.
  setTimeout(() => {
    if (target.isConnected && !buscasEmComposicao.has(target)) atualizarBuscaLivro(target);
  }, 0);
});
document.addEventListener('input', (ev) => {
  const el = ev.target.closest('[data-campo]'); if (!el) return;
  if (el.classList.contains('ed-campo')) return sincronizarNota(el);
  const v = el.type === 'checkbox' ? el.checked : el.value, c = el.dataset.campo;
  if (c && c !== 'pf_apelido' && c !== 'cad_apelido') limparErro(el);
  if (c.startsWith('bib_')) { BIB.campoDigitado(c, v, el.selectionStart); return; }
  if (c === 'busca' || c === 'novo_busca') {
    if (!ev.isComposing && !buscasEmComposicao.has(el)) atualizarBuscaLivro(el);
    return;
  } else if (c === 'novo_sec_nome') { if (V.novo && V.novo.edSec) V.novo.edSec.nome = v; } else if (c === 'novo_nome') V.novo.nome = v; else if (c === 'novo_prazo') V.novo.prazo = v;
  else if (c === 'novo_materia' || c === 'novo_curso' || c === 'novo_semestre') V.novo[c.slice(5)] = v; else if (c === 'ed_materia' || c === 'ed_curso' || c === 'ed_semestre') { if (V.ed) V.ed[c.slice(3)] = v; }
  else if (c === 'pf_nascimento' || c === 'pf_cidade' || c === 'pf_pais') V.pf[c.slice(3)] = v; else if (c === 'pf_nome') V.pf.nome = v; else if (c === 'pf_fuso') V.pf.fuso = v; else if (c === 'pf_meta') V.pf.meta = v; else if (c === 'pf_lembrete') V.pf.lembrete = v; else if (c === 'pf_apelido') { V.pf.apelido = v; conferirApelido(); }
  else if (c === 'sn_senha') { if (V.sn) { V.sn.senha = v; if (V.sn.erroServidor) { V.sn.erroServidor = false; const h = $('#snCampo .hint-erro'); if (h) h.remove(); } pintarSenha(); } }
  else if (c === 'em_email') { if (V.em) V.em.email = v; }
  else if (c === 'ap_palavra') { if (V.ap) V.ap.palavra = v; }
  else if (c === 'inst_nao_avisar') V.instNaoAvisar = v;
  else if (c === 'rc_texto' && V.rc) V.rc.texto = v;
  else if (c === 'den_texto') { if (V.den) { V.den.texto = v; const n = $('#denConta'); if (n) n.textContent = t('app.denuncia.contador', { n: [...String(v).trim()].length, max: 280 }); } }
  else if (c === 'lx_palavra') { if (V.lx) V.lx.palavra = v; }
  else if (c === 'desejo_titulo') V.desejo = v;
  else if (c === 'capa_busca') { if (V.capaOpc) V.capaOpc.busca = v; }
  else if (c === 'ma_valor') { if (V.ma) { V.ma.valores[V.ma.aba] = String(v).replace(/\D/g, ''); const b = $('#folha [data-acao="ma_salvar"]'); if (b) b.disabled = !V.ma.valores[V.ma.aba]; } }
  else if (c === 'as_meta') { V.as.meta.valor = v; const b = $('#as [data-acao="as_meta_ok"]'); if (b) b.disabled = !AS.metaValida(V.as.meta); }
  else if (c === 'cart_codigo') { if (V.cart) V.cart.codigo = String(v).toUpperCase().replace(/[^A-Z0-9]/g, ''); } else if (c === 'ed_nome') V.ed.nome = v; else if (c === 'ed_prazo') V.ed.prazo = v;
  else if (c === 'novo_add_titulo' || c === 'novo_add_autor' || c === 'novo_add_paginas') { const m = selecaoDeLivros()?.achar?.manual; if (m) m[c.slice(9)] = c === 'novo_add_paginas' ? String(v).replace(/\D/g, '') : v; }
  else if (c === 'novo_item_titulo' || c === 'novo_item_autor' || c === 'novo_item_paginas') { if (V.novo && V.novo.item) V.novo.item[c.slice(10)] = c === 'novo_item_paginas' ? String(v).replace(/\D/g, '') : v; }
  else if (c.startsWith('ed_u:')) { const [, id, k] = c.split(':'); if (V.ed && V.ed.unidades && V.ed.unidades[id] && ['unidade', 'de', 'ate'].includes(k)) V.ed.unidades[id][k] = k === 'unidade' ? v : String(v).replace(/\D/g, ''); }
  else if (c === 'reg_data') { V.reg.data = v; validarDataRegistro(); }
  else if (c === 'pagina') sincronizarRegistro('pag'); else if (c === 'pct') sincronizarRegistro('pct');
  else if (c === 'nova_livro') V.nova.livro = v; else if (c === 'nova_texto') { V.nova.texto = v; contarCitacao(); avisoNotaVazia(); } else if (c === 'nova_pagina') V.nova.pagina = v;
  else if (c === 'cad_nome') V.cad.nome = v;
  else if (c === 'cad_apelido') { V.cad.apelido = v.trim(); conferirApelidoCad(); }
  else if (c === 'cad_termos') V.cad.termos = v;
  else if (c === 'aceite_marca') { const b = $('#aceite [data-acao="aceite_ok"]'); if (b && !b.hasAttribute('aria-busy')) b.disabled = !v; }
  if (c && c.startsWith('novo_') && c !== 'novo_busca') guardarRascunho();   // o rascunho acompanha o que a pessoa digita (#938)
});
$('#veu').addEventListener('click', () => { if (!$('#folha.on [data-wing-folha]')) ACOES.fechar(); });
$('#registrar').addEventListener('click', () => abrirRegistro());
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#folha.on .cf-sair-veu')) return ACOES.cf_sair_continuar();
  if (e.key === 'Escape') ACOES.fechar();
  if (e.key === 'Enter' && e.target.matches('#snInput')) { e.preventDefault(); ACOES.senha_enter(); }
  if (e.key === 'Enter' && e.target.matches('tr[data-acao]')) e.target.click();   // linhas da tabela da estante
  if (e.key === 'Enter' && e.target.dataset && SE.ENTER[e.target.dataset.campo]) { e.preventDefault(); ACOES[SE.ENTER[e.target.dataset.campo]](); }   // Enter nos campos da entrada (#1727)
});

// Lê tudo do banco; se falhar, segue com o que o aparelho tem.
// ---------- aceite da política para quem já tinha conta (#356) ----------
// Uma vez por abertura: se a conta ainda não aceitou a versão atual da política, mostra o aviso por cima do app.
// Primeira entrada: o passeio vem antes das folhas de abertura. Novidades inerteava o balão e Pular/Próximo não recebiam o toque.
let folhasDoPasseioAdiadas = false;
const passeioSeguraFolhas = () => folhasDoPasseioAdiadas || emTutorial();
function soltarFolhasDoPasseio() {
  folhasDoPasseioAdiadas = false;
  if (emTutorial() || !pronto) return;
  conferirAceite(); conferirAvisoPolitica(); conferirConclusaoReader(); conferirNovidades();
  if (V.ligarTg) setTimeout(oferecerLigarTelegram, 0);
}
async function conferirAceite() {
  if (passeioSeguraFolhas() || V.aceiteConferido || !acesso || !acesso.sessao) return;
  V.aceiteConferido = true;
  const conta = geracaoConta, daConta = acesso;
  try {
    const r = await C.situacaoAceite(acesso);
    if (passeioSeguraFolhas()) { V.aceiteConferido = false; return; }
    if (conta !== geracaoConta || acesso !== daConta) return;   // saiu ou trocou de conta durante a leitura: não abre o aviso na tela nova
    if (C.faltaAceite(r)) abrirAceite(C.termosMudaram(r));
  } catch (e) { if (conta === geracaoConta) V.aceiteConferido = false; /* sem rede agora: pergunta de novo na próxima leitura */ }
}
// Aviso único de que a política mudou (#1943): folha na primeira abertura depois do login, só se nada mais está na frente. Não bloqueia.
function conferirAvisoPolitica() {
  if (passeioSeguraFolhas() || V.avisoPoliticaMostrado || V.cad || !acesso || !acesso.sessao || !precisaAvisoPolitica()) return;
  V.avisoPoliticaMostrado = true;
  if (folhaAberta() || $('#aceite')) { setTimeout(() => { V.avisoPoliticaMostrado = false; }, 4000); return; }   // algo na frente: tenta na próxima leitura
  abrirFolha(avisoPoliticaFolha(t, esc, linguaAtual())); marcarAvisoPolitica();   // aberta já é vista: fechar de qualquer jeito (Entendi, X, fora, Esc) não a traz de volta
  const h = $('#apTitulo'); if (h) h.focus();
}
// Livro terminado no Reader (#1957): aviso único que não bloqueia (visto na hora de abrir), festa só ao tocar em Celebrar, Desfazer com confirmação.
const crAcha = (id) => CR.conclusoesDePe(E).find((c) => c.conclusao_id === id);
const crChamar = (acao, valor) => chamarAcao(acesso, acao, valor);
function conferirConclusaoReader() {
  if (passeioSeguraFolhas() || V.cad || !acesso || !acesso.sessao || folhaAberta() || $('#aceite')) return;   // algo na frente: tenta na próxima leitura
  const itens = CR.conclusoesParaAviso(E); if (!itens.length) return;
  abrirFolha(CR.avisoConclusaoFolha(t, esc, itens)); CR.vistoMarcar(itens.map((c) => c.conclusao_id));
  const h = $('#crTitulo'); if (h) h.focus();
}
// Folha Novidades (#1981): abre uma vez por atualização depois do login, sem empilhar por cima de aceite, política, conclusão do Reader ou assistente.
function conferirNovidades() {
  if (passeioSeguraFolhas() || V.novidadesMostrada || V.cad || V.as || $('#as') || !acesso || !acesso.sessao || !precisaNovidades()) return;
  V.novidadesMostrada = true;
  if (folhaAberta() || $('#aceite')) { setTimeout(() => { V.novidadesMostrada = false; }, 4000); return; }
  soltarInertesNovidades?.();
  abrirFolha(novidadesFolha(t, esc, linguaAtual())); marcarNovidadesVista();
  const desativar = ativarModalNovidades($('#folha'));
  soltarInertesNovidades = () => { desativar(); soltarInertesNovidades = null; };
  document.addEventListener('flipkin:folha', () => { if (!$('#folha.on [data-janela="novidades"]')) soltarInertesNovidades?.(); }, { once: true });
}
function crRitual(c, passo, opcoes = {}) { abrirFolha(CR.ritualConclusaoFolha(t, esc, c, passo, opcoes)); const r = $('#crResposta'); if (r) r.focus(); }
async function crDesfazerOk(id, botao) {
  const c = crAcha(id); if (!c || botao.disabled) return;
  const msg = $('#crMsg'); if (msg) msg.textContent = '';
  botao.disabled = true; botao.setAttribute('aria-busy', 'true'); botao.textContent = t('app.conclusao_reader.desfazendo');
  const r = await CR.desfazerConclusao(crChamar, c);
  if (r === 'rede' || r === 'erro') {   // o livro continua lido: o botão volta ativo
    botao.disabled = false; botao.removeAttribute('aria-busy'); botao.textContent = t('app.conclusao_reader.desfazer');
    const m = $('#crMsg'); if (m) m.textContent = t('app.conclusao_reader.erro_rede'); return;
  }
  fecharFolha(); await reler();
  aviso(t(r === 'ok' ? 'app.conclusao_reader.desfeito' : 'app.conclusao_reader.erro_mudou', { titulo: c.titulo }), r === 'ok' ? 'ok' : 'erro');
  const livro = document.querySelector(`[data-acao="livro"][data-arg="${CSS.escape(c.livro_id || '')}"]`); if (livro) livro.focus();
}
async function crRitualProx(id, passo) {
  const c = crAcha(id); if (!c) return ACOES.fechar();
  const campo = $('#crResposta'), valor = String(campo ? campo.value : '').trim(), k = CR.PASSOS_RITUAL[passo - 1];
  if (k === 'nota' && CR.lerNota(valor) === null) return crRitual(c, 1, { erro: true });
  if (valor) {
    const botao = document.querySelector('[data-acao="conclusao_ritual_prox"]'); if (botao) botao.disabled = true;
    const salvo = await CR.ritualGuardar(crChamar, c, k, k === 'nota' ? CR.lerNota(valor) : valor.slice(0, 500));
    // Pular fecha a folha sem remover seus elementos. Outra abertura troca o campo.
    if (!campo || campo !== $('#folha.on #crResposta')) return;
    if (!salvo) { if (botao) botao.disabled = false; const m = $('#crMsg'); if (m) m.textContent = t('app.conclusao_reader.ritual_erro'); return; }
  }
  if (passo >= 3) { abrirFolha(CR.ritualFimFolha(t, esc, c)); const h = $('#crTitulo'); if (h) h.focus(); return; }
  crRitual(c, passo + 1);
}
// Fecha o aviso: tira do DOM, solta o fundo e zera a conferência (quem sai e volta é perguntado de novo, #1018).
function fecharAceite() {
  const el = $('#aceite'); if (el) el.remove();
  document.querySelectorAll('[data-aceite-inert]').forEach((x) => { x.inert = false; x.removeAttribute('data-aceite-inert'); });
  V.aceiteConferido = false;
  if (V.ligarTg) setTimeout(oferecerLigarTelegram, 0);
}
// mudaram: a conta já aceitou uma versão anterior dos termos, então a folha diz o que mudou (termos, item 7).
function abrirAceite(mudaram = false) {
  let el = $('#aceite');
  if (!el) {
    el = document.createElement('div'); el.id = 'aceite'; el.className = 'cad'; $('#app').append(el);
    // aviso modal: o fundo fica inerte, Esc não faz nada e Tab gira só entre os controles do aviso
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return; }
      if (e.key !== 'Tab') return;
      const fs = [...el.querySelectorAll('a[href],button:not([disabled]),input:not([disabled])')];
      if (!fs.length) return;
      const i = fs.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); fs[fs.length - 1].focus(); }
      else if (!e.shiftKey && (i === fs.length - 1)) { e.preventDefault(); fs[0].focus(); }
      else if (i < 0) { e.preventDefault(); fs[0].focus(); }
    });
  }
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'aceiteTitulo'); el.setAttribute('aria-describedby', (mudaram ? 'aceiteMudou ' : '') + 'aceiteTexto aceiteApoio');
  el.innerHTML = `<h1 id="aceiteTitulo" tabindex="-1">${esc(t('app.aceite.titulo'))}</h1><p class="fraco" id="aceiteTexto">${esc(t('app.aceite.texto'))}</p>
    ${mudaram ? `<div class="aceite-mudou" id="aceiteMudou"><b>${esc(t('app.aceite.mudou_t'))}</b><ul>${[1, 2, 3, 4].map((n) => `<li>${esc(t('app.aceite.mudou_' + n))}</li>`).join('')}</ul></div>` : ''}
    <label class="linha"><input type="checkbox" data-campo="aceite_marca"> <span>${esc(t('app.cad.aceito'))}<a href="termos.html#${esc(linguaAtual())}" target="_blank" rel="noopener">${esc(t('app.cad.aceito_termos_link'))}</a>${esc(t('app.cad.aceito_e'))}<a href="https://flipkin.com.br/privacidade.html?lang=${esc(linguaAtual())}" target="_blank" rel="noopener">${esc(t('app.cad.aceito_link'))}</a>.</span></label>
    <div id="aceiteEstado" class="so-leitor" role="status" aria-live="polite" aria-atomic="true"></div>
    <button class="btn cheio" data-acao="aceite_ok" disabled>${esc(t('app.aceite.botao'))}</button>
    <button class="btn discreto cheio" data-acao="aceite_sair">${esc(t('app.aceite.sair'))}</button>
    <div class="aceite-rodape">
    <p class="fraco aceite-apoio" id="aceiteApoio">${esc(t('app.aceite.apoio'))}</p>
    <button class="as-ajuda aceite-ajuda" data-acao="aceite_ajuda" aria-expanded="false" aria-controls="aceiteAjuda" aria-label="${esc(t('app.assistente.ajuda_rotulo'))}">?</button>
    <p class="fraco aceite-apoio" id="aceiteAjuda" hidden>${esc(textoAjudaTela('aceite', t))}</p>
    </div>`;   // o rodapé é SEMPRE o último filho visível: a centralização vertical da .cad usa :last-child, e um último filho hidden empurrava o aviso para o fim da tela
  for (const x of [...$('#app').children, ...document.body.children]) if (x !== el && x !== $('#app') && !x.inert && x.tagName !== 'SCRIPT' && !(x.classList && typeof x.classList.contains === 'function' && (x.classList.contains('tut-veu') || x.classList.contains('tut-holofote') || x.classList.contains('tut-x') || x.classList.contains('tut-dica') || x.classList.contains('dica-retro')))) { x.inert = true; x.setAttribute('data-aceite-inert', ''); }
  el.querySelector('#aceiteTitulo').focus();
}

function limparEstudio(banco) {
  // Os rascunhos antigos do Estúdio são separados por banco. Preserve os de outro banco.
  const chave = 'flipkin_estudio_rascunhos_v1';
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) return;
    const outros = JSON.parse(bruto).filter(r => r?.banco && r.banco !== banco);
    if (outros.length) localStorage.setItem(chave, JSON.stringify(outros));
    else localStorage.removeItem(chave);
  } catch { try { localStorage.removeItem(chave); } catch { /* sem armazenamento */ } }
}

function encerrarAcesso(motivo, proximo = null) {
  const bancoAnterior = acesso?.banco;
  pararConsultaPareamento();
  geracaoConta++;
  if (V.importacaoEmCurso) { V.importacaoEmCurso = null; gravando = false; }
  acesso = comRenovacao(proximo);
  if (motivo === 'troca') {
    if (proximo?.sessao) esquecerChave();
  } else {
    esquecerChave();
    C.esquecerSessao();
    if (proximo?.sessao) C.guardarSessao(proximo.sessao, proximo.banco);
  }
  C.esquecerFila();
  lembrarDeclaracao(null);
  try {
    localStorage.removeItem('flipkin.conclusoes_vistas');
    if (bancoAnterior) limparEstudio(bancoAnterior);
    sessionStorage.removeItem('fk_exemplo');
    sessionStorage.removeItem(CHAVE_REVISAO_READER);
    localStorage.removeItem(CAPAS_TENTADAS);
  } catch { /* sem armazenamento */ }
  RR.descartar(localStorage);
  clearTimeout(timerRascunho);
  soltarFoto();
  encerrarLeitorCf();
  descartarRascunhoCf();
  contaInfo = null;
  limparFichas();
  recebidos = [];
  painelLido = false;
  T.usarPainel(null);
  usarAdminConsole(false);
  aceitesLidos = false;
  pediuMaioridade = false;
  filaAceiteConsole = [];
  T.usarAceites(null);
  T.usarAparelhosWing(null);
  tgEstado.ligado = null;
  tgEstado.esperando = false;
  if (motivo === 'naoFui') gravarTgSairOutros(false, null);
  else sincronizarTgSairOutros(acesso);
  tgDesligando = false;
  clearInterval(tgTimer);
  pararAbrirTelegram();
  fila = Promise.resolve();
  noBanco = pedido = sincSinal = null;
  leituraFalhou = false;
  sessaoCaiu = motivo === 'sessao';
  E = D.recomecar();
  E.especies = ESPECIES.map((e) => e.id);
  for (const k of Object.keys(V)) delete V[k];
  Object.assign(V, vistaInicial());
  telaChave = telaHtml = null;
  D.prepararConsole(donoDoAcesso(acesso), { forcar: true });
  fecharAceite();
  if (pronto) {
    fecharFolha();
    alinharConsole();
    desenhar();
    if (sessaoCaiu || (motivo === 'chave' && !acesso)) abrirCadastro();
  }
}

// A consulta de Ajustes e Dispositivos pertence à sessão e termina ao sair ou trocar de conta.
// O número da visita também descarta respostas se a mesma tela for reaberta.
let consultaPareamento, visitaPareamento = 0;
function pararConsultaPareamento() {
  clearTimeout(consultaPareamento);
  visitaPareamento++;
}
function acompanharPareamentoWing(reler) {
  clearTimeout(consultaPareamento);
  const visita = visitaPareamento;
  consultaPareamento = setTimeout(() => {
    if (visita === visitaPareamento && acesso?.sessao) reler();
  }, 5000);
}

// A sessão nova recarrega as outras abas. Só a aba que fez a entrada deve consumir
// o pedido de conectar o Telegram. A marca é local à aba e vale por uma recarga.
const RECARGA_VINCULO = 'flipkin.recarga_vinculo';
function recargaPorOutraAba() {
  try {
    const recarga = sessionStorage.getItem(RECARGA_VINCULO) === '1';
    sessionStorage.removeItem(RECARGA_VINCULO);
    return recarga;
  } catch { return false; }
}

// Em outra aba o novo login pode já ter gravado seus próprios dados.
// Invalide a leitura antiga sem limpar a conta que acabou de entrar.
window.addEventListener('storage', (ev) => {
  if (ev.key === CHAVE_TG_SAIR_OUTROS) {
    const antes = tgEstado.sairOutrosPendente;
    sincronizarTgSairOutros(acesso);
    if (antes !== tgEstado.sairOutrosPendente && V.sub === 'ajustes' && V.ajCarregando !== true) desenhar();
    return;
  }
  if (ev.key !== null && !['flipkin.sessao', 'flipkin.chave', 'flipkin.banco'].includes(ev.key)) return;
  const salvo = lerChave(null) || C.lerSessao();
  if (!salvo && !acesso) return;
  if (salvo?.chave && salvo.chave === acesso?.chave && salvo.banco === acesso.banco) return;
  if (salvo?.sessao && acesso?.sessao) {
    const dono = donoDoAcesso(salvo);
    if (dono && dono === donoDoAcesso(acesso)) {
      // Outra aba renovou a mesma conta. Preserve o acesso e a tela em uso.
      acesso.sessao = salvo.sessao;
      return;
    }
  }
  pararConsultaPareamento();
  geracaoConta++;
  acesso = null;
  if (salvo?.sessao && C.lerVincular()) {
    try { sessionStorage.setItem(RECARGA_VINCULO, '1'); } catch { /* a recarga da conta continua */ }
  }
  location.reload();
});

function iniciarAcesso(novo) {
  if (!donoDoAcesso(novo) || donoDoAcesso(acesso) !== donoDoAcesso(novo)) {
    // O login já gravou a sessão nova. Descarte só as cópias da identidade anterior.
    encerrarAcesso('troca', novo);
  } else {
    acesso = comRenovacao(novo);
    sincronizarTgSairOutros(acesso);
  }
}

function aplicarEstadoDoBanco(estadoNovo, hash, cartOk, rec) {
  E = estadoNovo;
  sincSinal = hash || null;
  consultarDiasReader();
  leituraFalhou = false; sessaoCaiu = false; E.banco = acesso.banco; E.especies = ESPECIES.map((e) => e.id); noBanco = retrato(); pedido = { ...noBanco }; D.salvar(E, localStorage, donoDoAcesso(acesso)); E.cartuchos = cartOk;
  recebidos = cartOk && rec && Array.isArray(rec.pendentes) ? rec.pendentes : [];
  conferirAceite(); conferirAvisoPolitica(); conferirConclusaoReader(); conferirNovidades();
  T.usarPetDadosAdiado(petDadosAdiadoAinda()); lerPainel(); lerAceites();   // atalho do admin no topo (#1359); cartão do pet com dados da conta no painel, também para conta recém-criada (#1190)
}
async function tentarSessaoSalva() {
  const s = C.lerSessao();
  encerrarAcesso('chave', s && (!bancoPedido || s.banco === bancoPedido) ? s : null);
  if (!acesso || !await lerDoBanco(false)) return false;
  desenhar();
  return true;
}

async function lerDoBanco(trocarChave = true) {
  if (!acesso) return false;
  const conta = geracaoConta, atual = acesso;
  const mudou = () => conta !== geracaoConta || acesso !== atual;
  try {
    const cartOk = cartuchosLiberados();
    const saidaEstado = {};
    const [estadoNovo, rec] = await Promise.all([
      buscarEstado(acesso, undefined, saidaEstado),
      cartOk ? cartuchosRecebidos(acesso).catch(() => null) : Promise.resolve(null),
    ]);
    if (mudou()) return false;
    const eraFalha = leituraFalhou;   // #1272: a faixa de falha sai assim que uma leitura dá certo (o chamador nem sempre redesenha)
    aplicarEstadoDoBanco(estadoNovo, saidaEstado.hash, cartOk, rec);
    if (eraFalha) desenhar();
    return true;
  } catch (e) {
    if (mudou()) return false;
    if (acesso && acesso.sessao && e.codigo === 'sem_conta') { V.cad = V.cad || cadastroDaConta(); return false; }   // entrou, mas ainda falta o cadastro
    if (acesso.sessao && e.codigo === 'sessao') { encerrarAcesso('sessao'); return false; }
    if (trocarChave && acesso.chave && e.codigo === 'chave') return tentarSessaoSalva();
    if (e.codigo === 'chave') aviso(t('app.ajustes.chave_recusada'), 'erro');
    else { leituraFalhou = true; desenhar(); }   // #1272: o aviso entra no fluxo da página (não é mais um balão por cima dos cartões)
    return false;
  }
}

// ---------- passeio (primeira entrada e o botão ?) ----------
function passeio() {
  fecharFolha(); ir('painel');
  const web = naWeb(), lado = web ? 'direita' : 'cima', aba = (k) => () => document.querySelector(`nav.abas [data-arg="${k}"]`);
  const p = (alvo, chave, l = lado) => ({ alvo, titulo: t(`app.tutorial.${chave}_t`), texto: t(`app.tutorial.${chave}`), lado: l });
  iniciarTutorial([
    p(() => document.querySelector('#tela .miolo .cartao'), 'painel', 'baixo'),
    p(() => $('#registrar'), 'registrar', web ? 'direita' : 'cima'),
    p(aba('estante'), 'estante'), p(aba('roteiro'), 'roteiro'), p(aba('mapa'), 'mapa'),
    ...(web ? [p(aba('estatisticas'), 'numeros')] : []),
    ...(web ? [p(aba('mural'), 'mural'), p(() => $('.conta-chip'), 'ajustes_menu', 'direita')] : [p(aba('mais'), 'mais')]),
    p(() => document.querySelector('nav.abas .estojo') || (web ? $('#guardarConsole') : document.querySelector('nav.abas [data-arg="console"]')), 'estojo', web && E.console.usar ? 'esquerda' : lado),
    ...(web && E.console.usar ? [p(() => document.querySelector('iframe.console:not(.fora)'), 'console', 'esquerda')] : []),
    p(() => $('#ajuda'), 'ajuda', 'baixo'),
  ], () => soltarFolhasDoPasseio());
}

// O console (a página dentro do app) lê `estado` e fala por `conversa` com a sessão do login; quando ela vence, pede aqui a renovação
// (só o app renova, para dois não gastarem o mesmo refresh) e recebe a resposta pelo postMessage (#254).
// Quando falta aceite de voz ou IA na conversa, o console também pede aqui e o app abre a folha de aceite direto (#1005).
addEventListener('message', async (e) => {
  if (e.origin !== location.origin || !e.data) return;
  if (e.data.tipo === 'flipkin-consentimento') {
    if (!comBanco()) return;
    const pedidos = [...new Set((Array.isArray(e.data.faltam) ? e.data.faltam : ['voz', 'ia']).filter((k) => T.RECURSOS_OPCIONAIS.includes(k)))];
    if (!pedidos.length) return;
    await lerAceites(true);
    if (!T.aceiteLido()) return;
    if (T.aceiteMenor()) { aviso(t('app.recursos.menor'), 'erro'); return; }
    const faltam = pedidos.filter((k) => !T.aceiteEstado(k).ativo);
    if (!faltam.length) return;
    filaAceiteConsole = faltam.slice(1);
    abrirFolha(T.aceiteFolha(faltam[0], true));
    return;
  }
  if (e.data.tipo !== 'flipkin-renovar-sessao') return;
  let ok = false;
  try { if (acesso && acesso.sessao && acesso.renovar) { await acesso.renovar(); ok = true; } } catch (x) { ok = false; }
  try { e.source.postMessage({ tipo: 'flipkin-sessao-renovada', ok }, location.origin); } catch (x) { /* o console já fechou */ }
});

// Esc, toque fora e Manter conservam a sessão. Só o botão do link autoriza a troca.
function confirmarEntrada(google) {
  return new Promise((resolver) => {
    abrirFolha(T.confirmarEntradaFolha(google));
    const folha = $('#folha');
    folha.setAttribute('aria-describedby', 'trocarTexto');
    const concluir = (aceitou) => {
      folha.removeAttribute('aria-describedby');
      fecharFolha();
      resolver(aceitou);
    };
    voltarConfirmacao = () => concluir(false);
    $('#aceitarLink').onclick = () => concluir(true);
    $('#folha [data-acao="fechar"]').focus();
  });
}

// ---------- começo ----------
(async () => {
  const link = C.lerLink();
  const recarga = recargaPorOutraAba();
  const maiorGoogle = consumirMaior(localStorage);
  const chavePendente = trocaPorChave(acesso) ? chaveNoLink : null;
  const confirmarLink = acesso && (entradaPorLink(link) || !!chavePendente);
  if (confirmarLink) {
    C.limparEndereco();
    link.vincular = link.vincularEmail = link.cartucho = link.naoFui = link.telegram = null;
  }
  if (!jaViu()) folhasDoPasseioAdiadas = true;   // folhas de abertura esperam o passeio da primeira entrada
  if (acesso?.chave && !outroBanco) {
    const atual = acesso;
    const dono = await D.donoDaChave(atual.chave, atual.banco);
    if (atual !== acesso) return;
    atual.dono = dono;
    sincronizarTgSairOutros(atual);
  }
  if (outroBanco) encerrarAcesso('banco');
  else if (trocouNoLink) encerrarAcesso('troca', acesso);
  else {
    const dono = donoDoAcesso(acesso);
    const anterior = localStorage.getItem('traca.dono');
    const adotar = !link.entrar && !link.google && !link.naoFui && (!anterior || anterior === dono);
    E = D.carregar(localStorage, dono, adotar);
    E.especies = ESPECIES.map((e) => e.id);
    RR.doDono(localStorage, dono, adotar);
    D.prepararConsole(dono, { adotar });
  }
  rotaGuardada = lerRota(location.hash);   // #/… do endereço (#878): aplicada depois da entrada
  const erroLogin = /[?#&]error(_description)?=/.test(location.search + location.hash);   // o Google/Supabase devolveu erro: avisa em vez de ficar parado
  if (erroLogin) C.limparEndereco();
  const convite = confirmarLink ? null : C.lerConviteDoLink();
  if (convite) { C.guardarConvite(convite); C.limparEndereco(); C.conviteAbriu(C.bancoSalvo(), convite); }   // o link do convite do beta (#1048): guarda o código, avisa que abriu e tira do endereço
  if (link.vincular) C.guardarVincular(link.vincular);
  if (link.cartucho) { C.guardarCartucho(link.cartucho); cartuchosLiberados(); }   // o ?r2=1 do link fica guardado antes de o endereço ser limpo
  if (link.entrar || link.naoFui || link.vincular || link.telegram || link.google || link.cartucho || link.vincularEmail) C.limparEndereco();
  aplicarAnimacoes(document, animacoesLigadas(localStorage, !!(globalThis.matchMedia && globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches)));
  definirSons(sonsLigados(localStorage));
  await carregarTextos(linguaDoNavegador(navigator.languages, navigator.language));   // os avisos de erro do banco precisam do catálogo já carregado (antes saíam como APP.AJUSTES.…)
  // Com login guardado (ou link de entrada), ler o banco leva alguns segundos: até lá a tela não pode ficar vazia (relato do Rodrigo, 06/12).
  telaChave = null; telaHtml = null;   // a tela de abertura apagou o conteúdo: o próximo desenho é completo
  $('#tela').innerHTML = esperaTela({ lingua: linguaAtual(), lema: t('app.cad.lema'), imediata: true });
  if (link.naoFui) { if (await SE.tratarNaoFui(link.naoFui, { C, t, aviso })) encerrarAcesso('naoFui'); }   // #1727: as sessões caíram no servidor; aqui também
  if (entradaPorLink(link) || chavePendente) {
    const anterior = acesso;
    if (!confirmarLink || await confirmarEntrada(!!link.google && !link.entrar)) {
      if (link.entrar) await entrarPeloLink(link.entrar);
      else if (link.google) await entrarPeloGoogle({ portao: true, maior: maiorGoogle, sessao: link.google.sessao, banco: link.banco || C.bancoSalvo() });
      else if (chavePendente) await entrarPelaChave(chavePendente);
    }
    // Cancelamento e link recusado retomam só os dados da sessão original.
    if (anterior && acesso === anterior) await reler();
  } else if (link.telegram && !acesso) await entrarPeloTelegram(link);
  else if (acesso) {
    await lerDoBanco(); if (!recarga || link.vincular) await resgatarVincular();
    await ligarConvite();
  }
  // Sem cadastro, o idioma da pessoa de exemplo não deve substituir o da volta do Google.
  const idiomaVolta = !acesso && V.cad?.semConta ? V.cad.lingua : null;
  await trocarLingua(idiomaVolta || E.pessoa.lingua || linguaDoNavegador(navigator.languages, navigator.language));
  if (erroLogin) aviso(t('app.cad.google_falhou'), 'erro');
  { // alça do console (web): recolhe e expande a sobreposição; o estado fica só neste navegador
    const alca = $('#alcaConsole'); let recolhido = false;
    try { recolhido = localStorage.getItem('flipkin.console_recolhido') === '1'; } catch (e) { /* sem armazenamento */ }
    alca.addEventListener('click', () => aplicarConsoleRecolhido(!consoleRecolhido));
    aplicarConsoleRecolhido(recolhido, false);
  }
  iniciarConsole({ get E() { return E; }, salvar, sincronizarCartuchoDoConsole, conferirGravacao: () => { const n = falhasDoConsole; return async () => { salvar(); await fila; return falhasDoConsole === n; }; }, mudou: (o) => { desenhar(); if (o === 'ligou') aviso(t('app.pilhas.ligado'), 'ok'); if (o === 'hibernou' && document.title !== '[TESTE] FlipKin') aviso(t('app.pilhas.pet_desligado')); if (o === 'tirou' && document.title !== '[TESTE] FlipKin') aviso(t('app.pilhas.tirou')); if (o === 'falhou') aviso(t('app.console.falhou'), 'erro'); } });
  pronto = true; desenhar();   // de novo, agora com o console carregado (na web ele fica à direita)
  if (link.vincularEmail) await confirmarEmailDoLink(link.vincularEmail);
  if (acesso && acesso.sessao && C.lerCartucho() && E.pessoa.cadastrado !== false) await resgatarCartucho();   // link de cartucho de quem já estava entrado
  const voltouNaRota = !!rotaGuardada || !!V.ligarTg;   // aplicarRotaGuardada zera a marca; a volta pela rota (ou ?vincular=) não agenda o passeio e precisa soltar as folhas
  if (location.hash === '#cadastro' || E.pessoa.cadastrado === false || V.cad || (link.vincular && !acesso) || (!acesso && !exemploEscolhido())) abrirCadastro();
  else if (AS.lerPasso() && !AS.cancelado() && acesso && acesso.sessao) { await lerTelegram(); abrirAssistente(AS.lerPasso()); }   // criou a conta e não terminou o assistente: retoma de onde parou (o Telegram é lido antes para pular o 7)
  else if (V.ligarTg) await oferecerLigarTelegram();   // veio do botão do bot
  else if (rotaGuardada) aplicarRotaGuardada();   // recarregou numa tela: volta a ela, sem passeio
  else if (!jaViu()) setTimeout(passeio, 700);   // primeira entrada: o passeio pelo app
  if (!$('#cad') && !$('#as') && (voltouNaRota || jaViu())) soltarFolhasDoPasseio();
})().finally(() => { if (!pronto) { pronto = true; desenhar(); } });   // se algo falhar no começo, o app aparece em vez de ficar em branco

// Capas no aparelho (#759): um service worker só para imagens de capa (app/plataforma/sw.js). Sem ele o app funciona igual, só baixa as capas de novo.
try { if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch { /* sem service worker */ }
