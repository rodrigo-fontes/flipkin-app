// FlipKin · o app lendo do banco (Issue #126). A função `plataforma` do Supabase devolve o estado de todos os roteiros
// (estado_plataforma, versão 2) e muda o console. A chave é a mesma do link do app de hoje (o t= do link do app de hoje),
// vai só no cabeçalho x-flipkin-chave e fica guardada neste aparelho. Sem chave, o app segue com os dados de exemplo.
// doBanco() é pura: converte a resposta do banco no estado das telas (o mesmo formato de exemplo.mjs).
import { lerVinculosWing } from './vinculos-wing.mjs?v=d91acc8';
import { PAGINA_FOTO } from './exemplo.mjs?v=d91acc8';
import { codigoDePais } from './paises.mjs?v=d91acc8';
import { codigoDeFalha } from './falha_codigo.mjs?v=d91acc8';

export const BANCOS = {
  teste: 'https://fxtesfbvuxdpbacgnihy.supabase.co/functions/v1/plataforma',
  producao: 'https://npdvnxhlwbwyffehnqjx.supabase.co/functions/v1/plataforma',
};
const CHAVE = 'flipkin.chave', QUAL = 'flipkin.banco';
const FASES = ['ovo', 'larvinha', 'lagarta', 'casulo', 'mariposa', 'sabia', 'campea'];   // as do motor da Traça no banco
// Os países do banco vêm pelo nome (como na planilha); o mapa do app usa o código ISO para escrever o nome em cada língua.
const PAISES = { 'Rússia': 'RU', 'EUA': 'US', 'Estados Unidos': 'US', 'França': 'FR', 'Tchéquia': 'CZ', 'Itália': 'IT', 'Argentina': 'AR',
  'Reino Unido': 'GB', 'Áustria': 'AT', 'Grécia': 'GR', 'China': 'CN', 'Índia': 'IN', 'Japão': 'JP', 'Alemanha': 'DE', 'Espanha': 'ES',
  'Brasil': 'BR', 'Colômbia': 'CO', 'México': 'MX', 'Portugal': 'PT', 'Irlanda': 'IE', 'Canadá': 'CA', 'Chile': 'CL', 'Peru': 'PE' };
// O quadro de conquistas (as mesmas 44 do bot, na ordem de bot_conquistas): as ganhas com a data e as que faltam, para a pessoa
// ver o que dá para ganhar. As secretas só aparecem depois de ganhas, como no bot. O nome vem de conquistas.itens.<chave>.nome.
export const CONQUISTAS = ['inspirado', 'sprint', 'dia50', 'dia100', 'semana300', 'mes1000', 'primeira', 'seq7', 'habito21', 'seq30', 'seq100', 'devagar25', 'fds4', 'pag1000', 'pag5000', 'pag10000', 'livro1', 'livro5', 'livro10', 'livro20', 'madrugador', 'coruja', 'almoco', 'fenix', 'voltaporcima', 'relampago', 'elefante', 'escriba', 'colecionador', 'cacador', 'critico', 'cronometro', 'cronometro10', 'desafio', 'desafio3', 'calhamaco', 'russa', 'secao', 'explorador', 'paises5', 'paises10', 'continentes', 'seculos5', 'antigo'];
export const CONQUISTAS_SECRETAS = ['madrugador', 'coruja', 'fenix'];
export function conquistasDoQuadro(ganhas) {
  const porChave = new Map((ganhas || []).map((k) => [k.chave, k]));
  const linha = (chave, k) => ({ chave, nome: chave.replace(/_/g, ' '), data: k ? ddmm(k.ganha_em).slice(0, 5) : '', cor: '#ffd23f', marca: k ? '★' : '🔒', ganha: !!k });
  const conhecidas = CONQUISTAS.filter((c) => porChave.has(c) || !CONQUISTAS_SECRETAS.includes(c)).map((c) => linha(c, porChave.get(c)));
  const outras = [...porChave.keys()].filter((c) => !CONQUISTAS.includes(c)).map((c) => linha(c, porChave.get(c)));   // chave que o app ainda não conhece
  return [...conhecidas, ...outras];
}
const pais = (nome) => (nome ? codigoDePais(nome) || PAISES[nome] || nome : null);
const ddmm = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : null);

// A chave chega pelo link (#chave=… ou o #api=… do app de hoje, de onde sai o t=) e fica no aparelho.
// Tira o #... do endereço da página (onde veio a chave) sem recarregar; só na página de verdade, nunca num objeto de teste.
function tirarDoEndereco(local) { try { if (local && local === globalThis.location && globalThis.history && globalThis.history.replaceState) globalThis.history.replaceState(null, '', local.pathname + local.search); } catch (e) { /* sem histórico */ } }
function enderecoComChave(local) {
  const h = decodeURIComponent((local && local.hash) || '');
  const m = h.match(/[#&]chave=([0-9a-f]{64})\b/) || h.match(/[?&]t=([0-9a-f]{64})\b/);
  const b = h.match(/[#&]banco=(teste|producao)\b/);
  return { chave: m ? m[1] : null, banco: b ? b[1] : null };
}
function bancoDaChave(banco, armazem) {
  let q = banco;
  if (!q) try { q = armazem.getItem(QUAL); } catch (e) { }
  return BANCOS[q] ? q : 'teste';
}
export function chaveDoLink(local = globalThis.location, armazem = globalThis.localStorage) {
  try {
    const c = enderecoComChave(local);
    return c.chave ? { chave: c.chave, banco: bancoDaChave(c.banco, armazem) } : null;
  } catch (e) { return null; }
}
export function lerChave(local = globalThis.location, armazem = globalThis.localStorage) {
  let chave = null, banco = null;
  try {
    const c = enderecoComChave(local);
    chave = c.chave; banco = c.banco;
    if (chave) { armazem.setItem(CHAVE, chave); tirarDoEndereco(local); } else chave = armazem.getItem(CHAVE);   // a chave do link vai para o aparelho e some da barra de endereço e do histórico (#771)
    if (banco) armazem.setItem(QUAL, banco); else banco = armazem.getItem(QUAL);
  } catch (e) { /* sem armazenamento: só a chave do link, se houver */ }
  return chave && /^[0-9a-f]{64}$/.test(chave) ? { chave, banco: BANCOS[banco] ? banco : 'teste' } : null;
}
// Lê a chave de um texto colado (o link do app de hoje ou só a chave). Devolve o acesso, ou null se não houver chave.
export function guardarChave(texto, banco = 'teste', armazem = globalThis.localStorage) {
  const v = String(texto || '').trim(), m = v.match(/^([0-9a-f]{64})$/) || v.match(/[?&#]t=([0-9a-f]{64})\b/) || v.match(/[#&]chave=([0-9a-f]{64})\b/);
  if (!m) return null;
  try { armazem.setItem(CHAVE, m[1]); armazem.setItem(QUAL, banco); } catch (e) { /* só nesta visita */ }
  return { chave: m[1], banco: BANCOS[banco] ? banco : 'teste' };
}
export function esquecerChave(armazem = globalThis.localStorage) { try { armazem.removeItem(CHAVE); } catch (e) { /* sem armazenamento: nada a apagar */ } }

// O acesso é a chave do app de hoje ({ chave, banco }) ou a sessão de quem entrou por e-mail ({ sessao, banco }, Issue #268).
// Com sessão, `acesso.renovar` (posto pelo app) troca a sessão vencida por uma nova, uma vez, e o pedido é refeito.
const cabecalho = (acesso) => (acesso.chave ? { 'x-flipkin-chave': acesso.chave } : { authorization: 'Bearer ' + acesso.sessao.access_token });
// Por que o pedido falhou no aparelho (#904): lista fechada (ponto + error.name, nunca a mensagem), para o cartão de erro dizer a causa em vez de só "rede".
//  rede_abort | rede_timeout | rede_offline | rede_fundo | rede_typeerror (o navegador não entregou a resposta; Safari: "Load failed")
//  fetch_<tipo>: o fetch recusou com outro erro (fetch_noall, fetch_net, fetch_seguro...); corpo_<tipo>: o corpo ou os cabeçalhos não foram montados;
//  renovar_<tipo> | renovar_http_<status>: a sessão venceu e a renovação falhou; sem_resultado: a resposta veio sem o resultado.
export function causaDeRede(e, nav = globalThis.navigator, doc = globalThis.document) {
  const nome = e && e.name;
  if (nome === 'AbortError') return 'rede_abort';
  if (nome === 'TimeoutError') return 'rede_timeout';
  if (nav && nav.onLine === false) return 'rede_offline';
  if (doc && doc.visibilityState === 'hidden') return 'rede_fundo';
  if (nome === 'TypeError') return 'rede_typeerror';
  return codigoDeFalha('fetch', e);
}
const falhaDeRede = (e) => Object.assign(new Error('banco'), { codigo: 'rede', motivo: causaDeRede(e) });
// Mantém o erro da renovação como veio (o codigo e o status que os outros caminhos já leem) e só põe o motivo.
const falhaDeRenovar = (e) => { const x = e && typeof e === 'object' ? e : new Error('renovar'), st = Number(x.status); try { x.motivo = st ? ('renovar_http_' + st).slice(0, 24) : codigoDeFalha('renovar', x); } catch (_) { /* congelado */ } return x; };
async function pedir(acesso, corpo, buscar, jaRenovou = false, hashAntes = null, saida = null, sinal = null) {
  let init;
  try {
    init = {
      method: corpo ? 'POST' : 'GET', cache: 'no-store',
      headers: { ...cabecalho(acesso), ...(corpo ? { 'content-type': 'application/json' } : {}), ...(hashAntes ? { 'if-none-match': hashAntes } : {}) },
      ...(corpo ? { body: JSON.stringify(corpo) } : {}),
      ...(sinal ? { signal: sinal } : {}),
    };
  } catch (e) { throw Object.assign(new Error('banco'), { codigo: 'rede', motivo: codigoDeFalha('corpo', e) }); }
  const r = await (async () => buscar(BANCOS[acesso.banco], init))().catch((e) => { throw falhaDeRede(e); });
  if (saida) { saida.hash = (r.headers && r.headers.get && r.headers.get('etag')) || null; if (r.status === 304) { saida.igual = true; return null; } }
  const dados = await r.json().catch(() => null);
  if (r.status === 401 && acesso.sessao && acesso.renovar && !jaRenovou) {
    try { await acesso.renovar(); } catch (e) { throw falhaDeRenovar(e); }
    return pedir(acesso, corpo, buscar, true, hashAntes, saida, sinal);
  }
  if (!r.ok || !dados || dados.erro) throw Object.assign(new Error('banco'), { codigo: (dados && dados.erro) || 'rede', status: r.status, motivo: dados && typeof dados.motivo === 'string' ? dados.motivo : undefined });
  return dados;
}
export const conferirAparelho = (acesso, codigo, buscar = globalThis.fetch) =>
  pedir(acesso, { acao: 'aparelho_conferir', valor: { codigo } }, buscar);
export const confirmarAparelho = (acesso, codigo, buscar = globalThis.fetch) =>
  pedir(acesso, { acao: 'aparelho_confirmar', valor: { codigo } }, buscar);
export const consultarDiarioReader = (acesso, ano, buscar = globalThis.fetch) =>
  pedir(acesso, { acao: 'reader_diario_consultar', valor: { ano } }, buscar);
export const listarAparelhos = (acesso, buscar = globalThis.fetch) =>
  pedir(acesso, { acao: 'aparelhos_listar', valor: {} }, buscar);
export const revogarAparelho = (acesso, aparelho_id, buscar = globalThis.fetch) =>
  pedir(acesso, { acao: 'aparelho_revogar', valor: { aparelho_id } }, buscar);
export const resolverRecuo = (acesso, valor, buscar = globalThis.fetch) =>
  pedir(acesso, { acao: 'aparelho_resolver_recuo', valor }, buscar);
export const salvarVinculosWing = (acesso, valor, buscar = globalThis.fetch) =>
  pedir(acesso, { acao: 'aparelho_vinculos_salvar', valor }, buscar).then((d) => lerVinculosWing(d.resultado));
export const buscarEdicaoWing = (acesso, valor, buscar = globalThis.fetch) =>
  pedir(acesso, { acao: 'aparelho_vinculos_catalogo', valor }, buscar).then((d) => d.resultado);
export const completarFichasWing = (acesso, valor, buscar = globalThis.fetch) =>
  pedir(acesso, { acao: 'aparelho_vinculos_completar', valor }, buscar).then((d) => d.resultado);
export const criarFichaWing = (acesso, valor, buscar = globalThis.fetch) =>
  pedir(acesso, { acao: 'aparelho_vinculos_ficha', valor }, buscar).then((d) => lerVinculosWing(d.resultado));
export const buscarEstado = (acesso, buscar = globalThis.fetch, saida = null) => pedir(acesso, null, buscar, false, null, saida).then(doBanco);
// Sincronia (#848): o GET condicional já traz o estado completo quando a revisão muda.
export async function estadoMudou(acesso, hashAntes, buscar = globalThis.fetch) {
  const saida = {}, dados = await pedir(acesso, null, buscar, false, hashAntes, saida);
  const resultado = { igual: !!saida.igual, hash: saida.hash || hashAntes || null };
  if (!saida.igual && saida.hash && saida.hash !== hashAntes) resultado.estado = doBanco(dados);
  return resultado;
}
// acao: pilhas | ligar | usar | encaixar. Devolve o console como ficou no banco.
export const mudarConsole = (acesso, acao, valor, buscar = globalThis.fetch) => pedir(acesso, { acao, valor }, buscar).then((d) => d.console);
// Leitura (#135): as regras são as do bot, no banco. Devolvem o resultado como o banco deu: { ok: true, ... } ou { erro: ... }.
export const registrarLeitura = (acesso, valor, buscar = globalThis.fetch) => pedir(acesso, { acao: 'registrar', valor }, buscar).then((d) => d.resultado);
export const corrigirLeitura = (acesso, valor, buscar = globalThis.fetch) => pedir(acesso, { acao: 'corrigir_leitura', valor }, buscar).then((d) => d.resultado);
// Ficha do livro (#537): { ano, sinopse, fonte, link } ou { erro }. A sinopse vem na hora do Google Books ou do Open Library e não é guardada.
// Guardada só na memória desta página (nada em disco nem no servidor): abrir a mesma ficha de novo, depois de uma ação ou de voltar à tela, não refaz a
// consulta. Vale até recarregar, sair da conta ou o livro mudar (capa escolhida); a ficha que veio com erro não entra, para tentar de novo (#745), nem a que veio com a IA pendente (falha ou teto do mês: `ia_pendente`, #867); "a IA não conhece o livro" é resposta e fica guardada.
// Teto (#1865): no máximo TETO_FICHAS fichas na memória; passou, sai a usada há mais tempo (cada abertura a põe no fim da fila).
export const TETO_FICHAS = 200;
const fichasGuardadas = new Map();
export const fichasNaMemoria = () => fichasGuardadas.size;
export const limparFichas = (livro) => { if (livro === undefined) fichasGuardadas.clear(); else for (const k of [...fichasGuardadas.keys()]) if (k.split('|')[1] === livro) fichasGuardadas.delete(k); };
export const fichaDoLivro = (acesso, livro, lingua, buscar = globalThis.fetch) => {
  const k = [acesso && acesso.banco || '', livro, lingua].join('|');
  if (fichasGuardadas.has(k)) { const g = fichasGuardadas.get(k); fichasGuardadas.delete(k); fichasGuardadas.set(k, g); return g; }
  const p = pedir(acesso, { acao: 'ficha', valor: { livro, lingua } }, buscar).then((d) => d.resultado);
  fichasGuardadas.set(k, p);
  while (fichasGuardadas.size > TETO_FICHAS) fichasGuardadas.delete(fichasGuardadas.keys().next().value);
  const tirar = () => { if (fichasGuardadas.get(k) === p) fichasGuardadas.delete(k); };   // só a própria: a chave pode ter saído pelo teto e voltado
  p.then((f) => { if (!f || f.erro || f.ia_pendente) tirar(); }, tirar);
  return p;
};
// Capas da estante (#628): o servidor busca a capa de até 4 livros sem capa (ou com a do Open Library que não carrega) e devolve { guardadas }.
export const completarCapasDoBanco = (acesso, livros, lingua, buscar = globalThis.fetch) => pedir(acesso, { acao: 'completar_capas', valor: { livros, lingua } }, buscar).then((d) => d.resultado);
// "Não é essa capa" (#628): até 10 opções das duas fontes ({ ok, opcoes: [{ url, fonte, titulo, autor }] }) e a escolha pessoal
// (url = a escolhida; sem = deixar sem capa; os dois vazios = voltar à automática). Só endereços; nenhuma imagem sobe.
export const capasOpcoesDoBanco = (acesso, livro, busca, buscar = globalThis.fetch) => pedir(acesso, { acao: 'capas_opcoes', valor: { livro, ...(busca ? { busca } : {}) } }, buscar).then((d) => d.resultado);
export const escolherCapaNoBanco = (acesso, livro, url, sem, buscar = globalThis.fetch) => pedir(acesso, { acao: 'capa_escolher', valor: { livro, url: url || null, sem: !!sem } }, buscar).then((d) => d.resultado);
// Painel de uso do dono (#574): só contagens. Para quem não é o dono dá erro 'acao' (o app esconde o cartão).
// Painel do administrador (#652), só do dono: valor { secao: 'ping' | 'painel' | 'pessoas', busca?, limite?, desloc? } → { secao, dados, servidor_ms, frio }.
// Também { secao: 'obras', busca, limite? } (#816: obras do catálogo comum para corrigir o país) e { secao: 'pais_autor', obra | livro, pais }.
export const painelAdmin = (acesso, valor, buscar = globalThis.fetch) => pedir(acesso, { acao: 'admin', valor }, buscar).then((d) => d.resultado);
// Correção do país do autor (#801), só do administrador: { livro, pais: 'UA' } → { ok, trocou, obra, antes } ou { erro }. Para os demais, erro 'acao'.
// Convites do beta (#1048), só do dono: valor { secao: 'listar' | 'enviar' | 'reenviar' | 'cancelar', ... } (ver a função plataforma). Para os demais, erro 'acao'.
export const convitesAdmin = (acesso, valor, buscar = globalThis.fetch) => pedir(acesso, { acao: 'convites', valor }, buscar).then((d) => d.resultado);
// Pedido de revisão (#907): { op: 'pedir', livro, tipo: 'pais' | 'capa' } → { ok, ja } ou { erro }; { op: 'minhas' } → { pendentes: [{ livro, tipo }] }.
export const revisaoDoBanco = (acesso, valor, buscar = globalThis.fetch) => pedir(acesso, { acao: 'revisao_pedido', valor }, buscar).then((d) => d.resultado);
export const painelDeUso = (acesso, buscar = globalThis.fetch) => pedir(acesso, { acao: 'painel_uso' }, buscar).then((d) => d.resultado);
// Aceites dos recursos opcionais (#689): { recursos: { voz|ia|memoria: { ativo, dado_em, retirado_em, precisa_renovar } }, menor } e a mudança
// ({ recurso, ativo, mudou, apagado? } ou { erro: 'menor' | ... }). Retirar apaga o que o recurso guardou.
export const consentimentosDoBanco = (acesso, buscar = globalThis.fetch) => pedir(acesso, { acao: 'consentimentos' }, buscar).then((d) => d.resultado);
export const adiarPetDados = (acesso, buscar = globalThis.fetch) => pedir(acesso, { acao: 'pet_dados_adiar' }, buscar).then((d) => d.resultado);
export const mudarConsentimento = (acesso, recurso, acao, buscar = globalThis.fetch) => pedir(acesso, { acao: 'consentir', valor: { recurso, acao } }, buscar).then((d) => d.resultado);
// acao: pausar | retomar | abandonar | terminar | comecar
// Livro terminado no Reader (#1957): `chamarAcao(acesso, acao, valor)` serve à camada de conclusao_reader.mjs; resolve com o resultado do servidor.
export const chamarAcao = (acesso, acao, valor, buscar = globalThis.fetch) => pedir(acesso, { acao, valor }, buscar).then((d) => d.resultado);
export const mudarLivro = (acesso, livro, acao, buscar = globalThis.fetch) => pedir(acesso, { acao: 'livro', valor: { livro, acao } }, buscar).then((d) => d.resultado);

// Anotações e roteiros (#135). Mesmo formato: o resultado como o banco deu ({ ok: true, ... } ou { erro }).
const gravar = (acao) => (acesso, valor, buscar = globalThis.fetch) => pedir(acesso, { acao, valor }, buscar).then((d) => d.resultado);
export const anotar = gravar('nota');                // { livro, tipo: 'nota' | 'citacao', texto, pagina?, cor?, posicao? }
export const editarNota = gravar('nota_editar');     // { nota, texto } → { ok } ou { erro: texto_vazio | nota_nao_encontrada } (#811)
// Nota por voz (#811), só com a sessão: { audio (base64), mime } → { texto } ou { erro: consentimento (faltam) | limite (max) | teto |
// desligada | vazio | transcricao }. O áudio vai neste pedido e não fica em lugar nenhum: nem aqui, nem no servidor.
// `sinal` (AbortSignal, #949): ao cancelar, o pedido é abortado de verdade e o servidor devolve a reserva do dia.
export const transcreverNota = (acesso, valor, buscar = globalThis.fetch, sinal = null) => pedir(acesso, { acao: 'nota_voz_transcrever', valor }, buscar, false, null, null, sinal).then((d) => {
  if (!d.resultado || typeof d.resultado !== 'object') throw Object.assign(new Error('banco'), { codigo: 'rede', status: undefined, motivo: 'sem_resultado' });
  return d.resultado;
});
// Citação por foto com IA (#812, etapa 2b), só com a sessão: { imagem (base64 do RECORTE), mime, rascunho? } → { texto } ou { erro: consentimento |
// menor | limite (max) | teto | desligada | vazio | longa (max) | leitura }. A imagem vai neste pedido e não fica em lugar nenhum.
export const lerFotoIA = (acesso, valor, buscar = globalThis.fetch) => pedir(acesso, { acao: 'citacao_foto_ia', valor }, buscar).then((d) => {
  if (!d.resultado || typeof d.resultado !== 'object') throw Object.assign(new Error('banco'), { codigo: 'rede', status: undefined, motivo: 'sem_resultado' });
  return d.resultado;
});
export const favoritar = gravar('favoritar');        // { citacao }
export const corCitacao = gravar('citacao_cor');     // { citacao, cor: amarelo | verde | rosa | azul } (#810)
export const marcarCompartilhavel = gravar('trecho_compartilhavel');   // { tipo: 'nota' | 'citacao', id, valor: boolean } → { ok } ou { erro: trecho_sem_obra | trecho_longo | nao_encontrado } (#831)
export const apagarNotaNoBanco = gravar('nota_apagar');   // { nota }: apaga de verdade, sem desfazer → { ok } ou { erro: nota_nao_encontrada } (#937)
export const apagarCitacaoNoBanco = gravar('citacao_apagar');   // { citacao }: apaga de verdade; o texto da citação nunca muda
export const listarCiclos = gravar('ciclo_listar');       // { livro } → { ciclos }
export const desfazerCiclo = gravar('ciclo_desfazer');    // { livro, ciclo, versao } → { ok } ou { erro }
export const moverLivro = gravar('mover');           // { livro, delta: -1 | 1 }
export const mudarMetas = gravar('metas');            // #1818: { dia: { valor } | null, mes: { tipo, valor } | null, ano: { tipo, valor } | null } (as três de uma vez; null = sem meta) → { ok } ou { erro }
export const mudarDesejo = gravar('desejo');         // { acao: 'adicionar', titulo } | { acao: 'tirar', livro } → { ok } ou { erro }
// Exportar (#178): todos os dados da pessoa (LGPD). Só o app exporta; o bot não tem /exportar.
// Desliga a chave antiga do app na conta (#2370): { ok } ou { erro: 'sem_email' }.
export const anularChave = (acesso, buscar = globalThis.fetch) => pedir(acesso, { acao: 'chave_anular' }, buscar).then((d) => d.resultado);
export const exportarDados = (acesso, buscar = globalThis.fetch) => pedir(acesso, { acao: 'exportar' }, buscar).then((d) => d.exportacao);
export const editarRoteiroNoBanco = gravar('roteiro_editar');   // { roteiro, nome, prazo? } → { ok } ou { erro }
export const incluirNoRoteiro = gravar('roteiro_incluir');     // { roteiro, livros: [id, ...] } → { ok, incluidos }
export const tirarDoRoteiro = gravar('roteiro_tirar');         // { livro } → { ok } ou { erro }
export const importarLivros = gravar('importar');             // { fonte, itens, importacao?, arquivo? } → { ok, importacao, lidos, quero, existentes, invalidos }
export const trocarApelido = gravar('apelido');                // { apelido } → { ok, apelido } ou { erro: apelido_invalido | apelido_em_uso } (#525)
export const apelidoLivre = gravar('apelido_livre');          // { apelido } → { valido, livre } (só confere, não grava)
export const declararMaioridade = gravar('maioridade');   // { ativo } → { ok, maior_declarado }
export const editarCadastroNoBanco = gravar('cadastro');       // { nascimento?: 'AAAA-MM-DD' | '', pais?, cidade? } → { ok } ou { erro: nascimento | pais }
export const editarPerfilNoBanco = gravar('perfil');           // { nome, lingua, fuso, meta?, lembrete? } → { ok } ou { erro }
export const lerRevisao = gravar('revisao');                  // { roteiro } → { roteiro, nome, tipo, materia, unidades: [{ unidade, livros: [{ livro, titulo, itens }] }] } ou { erro } (#475); só leitura
export const criarItem = gravar('item');                     // { forma: 'apostila' | 'lista' | 'artigo', titulo, autor?, paginas } → { ok, livro } ou { erro, livro? } (#474)
// Livro novo (#624): buscarLivros → { candidatos: [{ titulo, autor, paginas|null, isbn13|null }], fonte }; criarLivro { titulo, autor?, paginas, isbn13? } → { ok, livro } ou { erro, livro? }.
export const buscarLivros = (acesso, valor, buscar = globalThis.fetch) => pedir(acesso, { acao: 'buscar_livro', valor }, buscar).then((d) => d.resultado);
export const criarLivro = gravar('livro_criar');
export const removerLivro = gravar('livro_remover');   // { livro } (#1434): tira da biblioteca; leva leituras, notas e citações. Erros: livro_nao_encontrado, ultimo_livro, roteiro_concluido
export const mudarUnidadeLivro = gravar('roteiro_unidade');   // { livro, unidade?, de?, ate? } → { ok } ou { erro: intervalo | alem_das_paginas | livro_nao_encontrado } (#473)
// livro_paginas (#1416, #2323): { livro, paginas } → { ok, paginas, origem_posicao, pos_bp } ou { erro: paginas | paginas_menor_que_atual | livro_nao_encontrado, pagina_atual }
export const mudarTipoRoteiro = gravar('roteiro_tipo');       // { roteiro, tipo: 'leitura' | 'estudo', materia?, curso?, semestre? } → { ok } ou { erro } (#471)
export const trocarEncarte = gravar('encarte');                // { roteiro, estilo: uma das 14 artes (ver ESTILOS em app/cartucho/capinha.mjs) | null } → { ok, encarte } ou { erro } (#587)
export const avisoDispensar = gravar('aviso_dispensar');       // { aviso: 'instalar_roteiro' } → { ok } (#518)
export const avisoReligar = gravar('aviso_religar');
export const roteiroParaLixeira = gravar('roteiro_lixeira');       // { roteiro } → { ok } ou { erro } (#518)
export const roteiroRestaurar = gravar('roteiro_restaurar');       // { roteiro } → { ok } ou { erro }
export const roteiroApagar = gravar('roteiro_apagar');             // { roteiro } → { ok } ou { erro } (só o que está na lixeira)
export const criarRoteiroNoBanco = gravar('roteiro'); // { nome?, prazo?, livros: [id, ...] } → { ok, roteiro, numero }
// Cartuchos compartilhados (#443). Quem chama vem da chave ou da sessão; o destinatário só se acha pelo código de amigo.
export const codigoDeAmigo = (acesso, buscar = globalThis.fetch) => pedir(acesso, { acao: 'cartucho_codigo' }, buscar).then((d) => d.resultado);   // → 'ABCD2345'
export const enviarCartucho = gravar('cartucho_enviar');           // { codigo, roteiro, modo: 'vazio' | 'atual' | 'completo', notas?, citacoes? } → { ok, entrega } ou { erro }
export const cartuchosRecebidos = (acesso, buscar = globalThis.fetch) => pedir(acesso, { acao: 'cartucho_recebidos' }, buscar).then((d) => d.resultado);   // → { pendentes: [...] }
export const verCartucho = gravar('cartucho_ver');                 // { entrega } → { ok, de_nome, pacote } ou { erro }
export const aceitarCartucho = gravar('cartucho_aceitar');         // { entrega } → { ok, roteiro, livros, ficaram_de_fora } ou { erro }
export const recusarCartucho = gravar('cartucho_recusar');         // { entrega, bloquear? } → { ok, bloqueou } ou { erro }
export const criarLinkCartucho = gravar('cartucho_link_criar');   // { roteiro, modo, notas?, citacoes? } → { ok, link, segredo, expira_em, usos_max } ou { erro }
export const abrirLinkCartucho = gravar('cartucho_link_abrir');   // { segredo } → { ok, entrega } ou { erro: 'link_invalido' | 'caixa_cheia' }
export const denunciarCartucho = gravar('cartucho_denunciar');   // { entrega, motivo, texto? } → { ok, ja? } ou { erro } (#1758)
export const bloqueadosCartucho = gravar('cartucho_bloqueados');     // → { bloqueados: [{ id, nome, em }] } (#2223)
export const desbloquearCartucho = gravar('cartucho_desbloquear');   // { bloqueio } → { ok } ou { erro: 'bloqueio_nao_encontrado' } (#2223)
export const linksCartucho = gravar('cartucho_links');            // → { links: [{ id, nome, modo, usos, usos_max, expira_em }] }
export const cancelarLinkCartucho = gravar('cartucho_link_cancelar');   // { link } → { ok } ou { erro }

// As páginas de cada um dos 7 dias que terminam em hoje.
function semana(leituras, hoje) {
  const base = Date.parse(hoje + 'T12:00:00Z');
  return [...Array(7)].map((_, i) => {
    const dia = new Date(base - (6 - i) * 864e5).toISOString().slice(0, 10);
    return leituras.filter((l) => l.dia === dia).reduce((s, l) => s + Math.max(0, l.sessao || 0), 0);
  });
}
function livroDoBanco(l) {
  return { ...l, status: l.status, pais: pais(l.pais_autor || l.pais), pais_autor: pais(l.pais_autor),
    forma: l.forma || 'livro', capa: l.capa || null, paginas: l.paginas || 0, pagina_atual: l.pagina_atual || 0, pagina_feita: l.pagina_feita ?? l.pagina_atual ?? 0, progresso: Number(l.progresso) || 0 };
}

export function doBanco(b) {
  if (!b || b.versao !== 2) throw Object.assign(new Error('banco'), { codigo: 'versao' });
  const c = b.console || {}, pilhas = !!c.pilhas;
  // PED-07: projeção apenas para a tela. Registro, cronômetro e estatísticas conservam a escala do app.
  const comPaginas = (item) => {
    const livro = livroDoBanco(item), paginas = b.paginas_aparelho?.[item.livro_id];
    return paginas?.total_paginas || paginas?.pos_bp != null ? { ...livro, paginas_aparelho: paginas } : livro;
  };
  const roteiros = (b.roteiros || []).map((r) => {
    const e = r.estado_app || {}, leituras = e.leituras || [];
    const porLivro = new Map((r.unidades || []).map((u) => [u.livro, u]));   // intervalo de páginas por livro do roteiro (#473)
    const formas = r.formas || {};
    const livros = (e.livros || []).map(comPaginas).map((l) => ({ ...l, forma: formas[l.livro_id] || 'livro', capa: (r.capas || {})[l.livro_id] || null })).map((l) => { const u = porLivro.get(l.livro_id); return u ? { ...l, pag_de: u.de, pag_ate: u.ate, lidas_int: u.lidas, total_int: u.total } : l; });
    const sem = semana(leituras, b.hoje), p = e.painel || {};
    const cart = r.cartucho || {};
    const pet = pilhas && e.pet ? { ...e.pet, nFase: Math.min(4, Math.max(0, FASES.indexOf(e.pet.fase))) } : { fase: 'ovo', nFase: 0, estado: 'dormindo' };
    return {
      id: r.id, nome: r.nome, lixeira_em: r.lixeira_em || null, tipo: r.tipo === 'estudo' ? 'estudo' : 'leitura', materia: r.materia || '', curso: r.curso || '', semestre: r.semestre || '',
      cartucho: { semente: cart.semente || r.id, especie: cart.especie || 'mariposa', numero: cart.numero || 1, no_console: r.id === c.encaixado,
        estado: cart.estado === 'em_andamento' ? 'andamento' : cart.estado || 'vazio', data: ddmm(cart.concluido_em || r.concluido_em), encarte: cart.encarte || null },
      estado_app: { ...e, livros, leituras, pet,
        painel: { ...p, paginasRoteiro: livros.reduce((s, l) => s + (l.paginas_contadas ?? l.paginas), 0), livrosTotal: p.livrosTotal ?? livros.length,
          semana: sem, hojePaginas: sem[6], meta: p.meta || r.meta_data || null } },
    };
  });
  const avulsosDoBanco = (b.avulsos || []).map(comPaginas);
  const estado = {
    versao: 1, fonte: 'banco', hoje: b.hoje,
    pessoa: { ...b.pessoa, lembrete_n: b.pessoa && b.pessoa.lembrete_hora != null ? Number(b.pessoa.lembrete_hora) : null, lembrete_hora: b.pessoa && b.pessoa.lembrete_hora != null ? String(b.pessoa.lembrete_hora).padStart(2, '0') + ':00' : '—', cadastrado: true, avisos_dispensados: Array.isArray(b.pessoa && b.pessoa.avisos_dispensados) ? b.pessoa.avisos_dispensados : [] },
    console: { pilhas, ligado: pilhas && !!c.ligado, usar: c.usar !== false, encaixado: c.encaixado || null, ...(c.oferta ? { oferta: c.oferta } : {}), desligou_em: c.desligou_em || null, companheiro: c.companheiro || null },
    roteiros, avulsos: avulsosDoBanco.filter((l) => l.status !== 'a_ler'), desejos: avulsosDoBanco.filter((l) => l.status === 'a_ler'),   // avulso sem ciclo = desejo (#365)
    leituras_avulsas: b.leituras_avulsas || [], viagens_por_livro: b.viagens_por_livro || {},
    semana_contada: Array.isArray(b.semana_contada) ? b.semana_contada : null,   // #2243: presente contado no servidor (manual + Reader); null em servidor ou cache antigos
    chave_app: b.chave_app === true,   // #2370: a conta ainda tem a chave antiga (o link que abre sem login)
    ...metasDoBanco(b),
    sequencia: Number.isInteger(b.sequencia) ? b.sequencia : null,   // só vem sem roteiro (#2228); com roteiro, a do painel dele
    nivel: b.nivel && Number.isInteger(b.nivel.nivel) ? { nivel: b.nivel.nivel, pontos: b.nivel.pontos, de: b.nivel.de, ate: b.nivel.ate } : null,
    notas: (b.notas || []).map((n) => ({ ...n, pagina: n.pagina ?? null })),
    citacoes: (b.citacoes || []).map((x) => ({ ...x, cor: x.cor || 'amarelo', favorita: !!x.favorita })),
    conquistas: conquistasDoQuadro(b.conquistas || []),
    catalogo: [], paginaFoto: PAGINA_FOTO.slice(),
  };
  // Inventário e revisão do Wing pertencem à sessão atual, sem cópia no cache local.
  Object.defineProperty(estado, 'conclusoes_reader', { value: Array.isArray(b.conclusoes_reader) ? b.conclusoes_reader : [], writable: true });   // #1957: término no Reader (também fora do cache local)
  return Object.defineProperty(estado, 'vinculosWing', { value: lerVinculosWing(b.vinculos_wing), writable: true });
}

// Metas por dia, mês e ano (#1818). `E.meta_ano` continua derivado de `metas.ano` (compartilhar, assistente, marcos). Sem `b.metas` (servidor antigo), só a do ano.
export function metasDoBanco(b) {
  const ano = b.metas ? b.metas.ano : b.meta_ano ? { ...b.meta_ano, valor: b.meta_ano.meta } : null;
  const metas = b.metas ? { dia: b.metas.dia || null, mes: b.metas.mes || null, ano: ano || null } : { dia: null, mes: null, ano };
  return { metas, meta_ano: ano ? { ...ano, meta: ano.meta ?? ano.valor } : null };
}
