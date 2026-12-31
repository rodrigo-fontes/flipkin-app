// FlipKin · camada de dados do app. Tudo o que as telas leem ou mudam passa por aqui.
// Sem chave do banco, o estado vem dos dados de exemplo (exemplo.mjs) e fica guardado no aparelho; com ela, vem do
// banco pela função `plataforma` (banco.js converte a resposta de estado_plataforma neste mesmo formato).
// As funções são puras sobre o objeto de estado (E), para rodar igual no navegador e nos testes do Node.

import * as EXEMPLO from './exemplo.mjs?v=064fa27';
import { diaAntes } from './registro_dia.mjs?v=064fa27';
import { corValida, normalizarCor } from './cor_citacao.mjs?v=064fa27';

const copia = (x) => JSON.parse(JSON.stringify(x));

// Estado inicial: os dados de exemplo, mais o estado do console (pilhas, ligado) e o switch da barra (usar).
export function exemplo() {
  return {
    versao: 1, hoje: EXEMPLO.HOJE, pessoa: copia(EXEMPLO.PESSOA), roteiros: copia(EXEMPLO.ROTEIROS),
    avulsos: copia(EXEMPLO.AVULSOS), desejos: copia(EXEMPLO.DESEJOS), notas: copia(EXEMPLO.NOTAS),
    citacoes: copia(EXEMPLO.CITACOES), conquistas: copia(EXEMPLO.CONQUISTAS), catalogo: copia(EXEMPLO.CATALOGO),
    paginaFoto: copia(EXEMPLO.PAGINA_FOTO), console: { pilhas: false, ligado: false, usar: true },
  };
}

// ---------- leitura ----------
export const roteiro = (E, id) => E.roteiros.find((r) => r.id === id);
// Lixeira (#518): o roteiro na lixeira some da estante, do painel e do console, mas o que já foi lido continua contando.
export const vivos = (E) => E.roteiros.filter((r) => !r.lixeira_em);
export const naLixeira = (E) => E.roteiros.filter((r) => r.lixeira_em);
export const noConsole = (E) => vivos(E).find((r) => r.cartucho.no_console) || vivos(E)[0];
// Sequência de dias: a do roteiro do console; sem roteiro, a que o servidor manda (conta folga e Reader) ou, sem ela, a das sessões (#2228).
export function sequenciaAtual(E) {
  const r = noConsole(E); if (r) return r.estado_app.painel.sequencia || 0;
  if (Number.isInteger(E.sequencia)) return E.sequencia;
  const dias = new Set(sessoes(E).map((l) => String(l.dia).slice(0, 10)));
  let n = 0, d = dias.has(E.hoje) ? E.hoje : diaAntes(E.hoje);
  while (dias.has(d)) { n++; d = diaAntes(d); }
  return n;
}
// O roteiro cujo pet come esta leitura: o encaixado, se o livro é dele ou avulso; senão, null.
export function quemCome(E, l) { const r = vivos(E).find((x) => x.cartucho.no_console); return r && (!l.rot || l.rot === r.id) ? r : null; }
export const DIAS_NA_LIXEIRA = 60;
export function diasRestantes(r, hoje) { const d = Math.floor((Date.parse(hoje + 'T12:00:00Z') - Date.parse(String(r.lixeira_em).slice(0, 10) + 'T12:00:00Z')) / 864e5); return Math.max(0, DIAS_NA_LIXEIRA - (Number.isFinite(d) ? d : 0)); }
export const petLigado = (E) => E.console.pilhas && E.console.ligado;
const FASES_PET = ['ovo', 'larvinha', 'lagarta', 'casulo', 'mariposa', 'sabia', 'campea'];
const LIMITES_FASE = [0, 0, 0.2, 0.4, 0.6, 0.8, 1];
const faseDoProgresso = (pct) => {
  const x = Math.max(0, Math.min(1, pct || 0));
  return LIMITES_FASE.reduce((fase, limite, i) => x >= limite - 1e-9 ? i : fase, 0);
};
export function todosLivros(E) {
  return [...E.roteiros.flatMap((r) => r.estado_app.livros.filter((l) => !r.lixeira_em || l.status !== 'a_ler').map((l) => ({ ...l, rot: r.id }))), ...E.avulsos.map((l) => ({ ...l, rot: null }))];
}
export function livro(E, id) {
  return todosLivros(E).find((l) => l.livro_id === id) || E.desejos.find((l) => l.livro_id === id) || null;
}
// O objeto de verdade do livro (dentro do roteiro ou dos avulsos), para mudar.
function livroReal(E, id) {
  for (const r of E.roteiros) { const l = r.estado_app.livros.find((x) => x.livro_id === id); if (l) return { l, r }; }
  const l = E.avulsos.find((x) => x.livro_id === id); return l ? { l, r: null } : null;
}
export function contagem(E) {
  const ls = todosLivros(E), n = (s) => ls.filter((l) => l.status === s).length;
  return { todos: ls.length, lido: n('lido'), lendo: n('lendo'), a_ler: n('a_ler'), pausado: n('pausado'), abandonado: n('abandonado'), desejo: E.desejos.length };
}
// Livros para o registro: os que estão sendo lidos e o próximo do roteiro do console.
export function paraRegistrar(E) {
  const lendo = todosLivros(E).filter((l) => l.status === 'lendo'), r = noConsole(E);
  const prox = r && r.estado_app.livros.find((l) => l.status === 'a_ler');
  return prox && !lendo.some((l) => l.livro_id === prox.livro_id) ? [...lendo, { ...prox, rot: r.id }] : lendo;
}
// Três olhares sobre a leitura (#777):
//  · histórico: tudo o que foi lido (roteiros, avulsos e leituras do passado), para medir e contar;
//  · roteiro: só os livros de roteiro (o avulso nunca entra);
//  · presente: o que foi registrado em sessões (roteiros e avulsos), para páginas, dias, meses e ritmo.
// "Lido" tem dois jeitos: concluído na plataforma ou informado como leitura do passado (/jali, importação): este conta como lido, mas não tem sessões.
export const sessoes = (E) => [...E.roteiros.flatMap((r) => r.estado_app.leituras || []), ...(E.leituras_avulsas || [])];
export const doPassado = (E, l) => l.status === 'lido' && !!E.passados && Object.prototype.hasOwnProperty.call(E.passados, l.livro_id);
export const lidosNaPlataforma = (E) => todosLivros(E).filter((l) => l.status === 'lido' && !doPassado(E, l));
export const lidosDoPassado = (E) => todosLivros(E).filter((l) => doPassado(E, l));
// O presente inclui os avulsos: as páginas de hoje e dos últimos 7 dias que o painel do roteiro não conta (só sessões registradas).
export const avulsosNoPresente = (E) => paginasDaSemana(E, E.leituras_avulsas || []);
// Páginas de hoje e dos últimos 7 dias de uma lista de sessões (o Painel sem roteiro usa todas: sessoes(E)).
export function paginasDaSemana(E, lista) {
  const semana = [0, 0, 0, 0, 0, 0, 0], fim = Date.parse(E.hoje + 'T12:00:00Z');
  for (const l of lista) {
    const i = 6 - Math.round((fim - Date.parse(String(l.dia).slice(0, 10) + 'T12:00:00Z')) / 864e5);
    if (i >= 0 && i <= 6) semana[i] += Math.max(0, l.sessao || 0);
  }
  return { hoje: semana[6], semana };
}
// Painel contado (#2243): o servidor manda em semana_contada as páginas de interno.leituras_contadas (manual + Reader
// sem repetir) por dia e por roteiro (rot nulo = avulso), nos 7 dias que terminam hoje. Quando a lista veio, o painel
// usa o número do servidor; sem ela (servidor ou cache antigos), as telas caem na conta local de paginasDaSemana.
export function contadasNoPresente(E) {
  if (!Array.isArray(E.semana_contada)) return null;
  const fim = Date.parse(E.hoje + 'T12:00:00Z'), novo = () => [0, 0, 0, 0, 0, 0, 0];
  const porRot = new Map(), avulsas = novo(), total = novo();
  for (const l of E.semana_contada) {
    const i = 6 - Math.round((fim - Date.parse(String(l.dia).slice(0, 10) + 'T12:00:00Z')) / 864e5);
    if (i < 0 || i > 6) continue;
    const pags = Math.max(0, l.paginas || 0);
    total[i] += pags;
    if (l.rot == null) avulsas[i] += pags;
    else { if (!porRot.has(l.rot)) porRot.set(l.rot, novo()); porRot.get(l.rot)[i] += pags; }
  }
  return { para: (rot) => porRot.get(rot) || novo(), avulsas, total };
}
// O país de um livro no Mapa (#865): o do AUTOR. O lugar da história (obras.pais, a "casa" do pet) não carimba o passaporte: antes o
// app caía nele quando a obra não tinha país do autor, e o Brasil acendia sem nenhum livro de autor brasileiro (o servidor já contava só
// pais_autor). Livro vindo do banco sempre tem a chave pais_autor (código ou null); o livro do exemplo só tem `pais`.
export const paisDoMapa = (l) => (l ? (Object.prototype.hasOwnProperty.call(l, 'pais_autor') ? l.pais_autor : l.pais) || null : null);
// Um país é "visto" quando há um livro lido dele (concluído ou do passado); lendo não conta. Mapa, Números e Retrospectiva usam esta conta.
export const paisesVistos = (livros) => [...new Set(livros.filter((l) => l.status === 'lido').map(paisDoMapa).filter(Boolean))];
export const conclusoesDoLivro = (E, l) => E.viagens_por_livro?.[l.livro_id] ?? (l.status === 'lido' ? 1 : 0);
export function passaporte(E) {
  const ls = todosLivros(E), vistos = [...new Set(ls.filter(l => conclusoesDoLivro(E, l) > 0).map(paisDoMapa).filter(Boolean))];
  return { vistos, planejados: [...new Set(ls.map(paisDoMapa).filter(Boolean))].filter((p) => !vistos.includes(p)) };
}
// Os livros que marcaram um país no Mapa (#865): os lidos primeiro, depois os que ainda estão no roteiro. É o que abre ao tocar no país.
export function livrosDoPais(E, c) {
  const cod = String(c || '').toUpperCase(), ordem = { lido: 0, lendo: 1, pausado: 2, a_ler: 3, abandonado: 4 };
  return todosLivros(E).filter((l) => String(paisDoMapa(l) || '').toUpperCase() === cod)
    .sort((a, b) => (ordem[a.status] ?? 9) - (ordem[b.status] ?? 9) || String(a.titulo).localeCompare(String(b.titulo)));
}
// Cada ciclo concluído conta como viagem, inclusive releituras. Os dias vêm das sessões
// registradas e são únicos por país. A cidade pertence à obra e pode ficar em outro país.
export function viagemDoPais(E, livros) {
  const ids = new Set(livros.map(l => l.livro_id));
  const dias = new Set(sessoes(E).filter(s => ids.has(s.livro_id) && s.sessao > 0 && s.dia).map(s => s.dia));
  const cidades = new Set();
  let viagens = 0;
  for (const l of livros) {
    const concluidos = conclusoesDoLivro(E, l);
    viagens += concluidos;
    if (concluidos && typeof l.cidade === 'string' && l.cidade.trim()) cidades.add(l.cidade.trim());
  }
  return { viagens, dias: dias.size, cidades: [...cidades].sort((a, b) => a.localeCompare(b, E.pessoa.lingua)) };
}
export function secoes(r) {
  const out = [];
  r.estado_app.livros.forEach((l, i) => { const nome = l.secao || null; let g = out.find((x) => x.nome === nome); if (!g) out.push((g = { nome, livros: [] })); g.livros.push({ l, i }); });
  return out.map((g) => ({ ...g, lidas: g.livros.reduce((a, x) => a + (x.l.pagina_feita ?? x.l.pagina_atual ?? 0), 0), total: g.livros.reduce((a, x) => a + (x.l.paginas_contadas ?? x.l.paginas), 0) }));
}

// ---------- mudanças ----------
// Registra a página em que a pessoa parou. Devolve { n } (páginas novas) ou { erro }.
export function registrar(E, { livroId, pagina, dia = E.hoje }) {
  const achado = livroReal(E, livroId); if (!achado) return { erro: 'livro' };
  const { l, r } = achado, v = Math.max(0, Math.min(l.paginas, Math.round(+pagina)));
  const n = v - (l.pagina_atual || 0);
  if (n < 0) return { erro: 'menor', n };
  if (n === 0) return { erro: 'igual', n };
  l.pagina_atual = v; l.progresso = v / l.paginas; l.status = v >= l.paginas ? 'lido' : 'lendo';
  if (l.status === 'lido') l.fim = dia;
  if (r) {
    const p = r.estado_app.painel, e = r.estado_app;
    p.lidas += n; p.pct = p.paginasRoteiro ? p.lidas / p.paginasRoteiro : 0;
    p.livrosLidos = e.livros.filter((x) => x.status === 'lido').length; if (dia === E.hoje) p.hojePaginas = (p.hojePaginas || 0) + n;
    const i = 6 - Math.round((Date.parse(E.hoje + 'T12:00:00Z') - Date.parse(dia + 'T12:00:00Z')) / 864e5);
    if (p.semana && i >= 0) p.semana[i] += n;
    // A leitura conta para a fase mesmo com o pet desligado; comida e saída do lacrado esperam o pet ligado (#2396).
    const alimenta = petLigado(E) && (r.cartucho.no_console || !E.roteiros.some(x => x.cartucho.no_console !== undefined));
    e.leituras.push({ dia, pagina: v, sessao: n, livro_id: l.livro_id, do_roteiro: true, avulso: false, ...(alimenta ? {} : { alimenta: false }) });
    if (alimenta && r.cartucho.estado === 'vazio') r.cartucho.estado = 'andamento';
    const fase = faseDoProgresso(p.pct);
    e.pet.fase = FASES_PET[fase];
    e.pet.nFase = Math.min(4, fase);
    if (alimenta) {
      const comido = e.leituras.reduce((s, x) => s + (x.dia === dia && x.alimenta !== false ? Math.max(0, x.sessao || 0) : 0), 0);
      e.pet.fome = Math.min(4, Math.floor(comido / 10));
    }
    e.pet.estado = (e.pet.fome ?? 0) > 1 ? 'bem' : 'fome';   // #2218: o vocabulário é o do banco (ovo, bem, fome, doente, hiberna)
  }
  else (E.leituras_avulsas = E.leituras_avulsas || []).push({ dia, pagina: v, sessao: n, livro_id: l.livro_id, do_roteiro: false, avulso: true });
  const oferta = dia === E.hoje && Number.isFinite(n) && n > 0 ? ofertaDaLeitura(E, r) : null;
  return { n, terminou: l.status === 'lido', ...(oferta ? { oferta } : {}) };
}
// Exemplo local. O banco decide a mesma operação na transação da leitura.
function ofertaDaLeitura(E, r) {
  const ativo = vivos(E).find(x => x.cartucho?.no_console);
  if (r && r.estado_app.livros.every(l => l.status === 'lido' || l.status === 'abandonado')) {
    if (ativo === r) porNoConsole(E, null);
    if (E.console.oferta?.roteiro === r.id) delete E.console.oferta;
    return null;
  }
  const destino = r || ativo;
  if (!destino || r === ativo || destino.lixeira_em || destino.cartucho.estado === 'concluido') return null;
  if (!r) porNoConsole(E, null);
  const oferta = { id: crypto.randomUUID?.() || String(Date.now()), roteiro: destino.id, acao: r ? 'encaixar' : 'desfazer' };
  E.console.oferta = oferta;
  return oferta;
}
export function mudarStatus(E, livroId, status) { const a = livroReal(E, livroId); if (a) a.l.status = status; return !!a; }
// Muda a ordem de um livro ainda não lido dentro do roteiro.
export function mover(E, rotId, i, d) {
  const ls = roteiro(E, rotId).estado_app.livros, j = i + d;
  if (j < 0 || j >= ls.length || ls[i].status !== 'a_ler' || ls[j].status !== 'a_ler') return false;
  [ls[i], ls[j]] = [ls[j], ls[i]]; ls.forEach((l, k) => (l.posicao = k + 1)); return true;
}
// Perfil (no modo local): nome, idioma, meta diária e lembrete (hora fixa, automático ou desligado). O fuso fica guardado como a pessoa escolheu.
export const horaDoLembrete = (p) => (p.lembrete_n != null ? p.lembrete_n : Number.isFinite(parseInt(p.lembrete_hora, 10)) ? parseInt(p.lembrete_hora, 10) : null);
export const escolhaDoLembrete = (p) => { const h = horaDoLembrete(p); return h != null ? String(h) : p && p.lembrete_auto ? 'auto' : ''; };
export function editarPerfil(E, { nome, lingua, fuso, meta, lembrete, lembrete_auto: auto }) {
  const n = (nome || '').trim().slice(0, 60); if (!n) return { erro: 'nome_vazio' };
  if (!['pt', 'en', 'es'].includes(lingua)) return { erro: 'lingua' };
  if (meta != null && (!Number.isInteger(meta) || meta < 5 || meta > 480)) return { erro: 'meta' };
  if (lembrete != null && (!Number.isInteger(lembrete) || lembrete < 0 || lembrete > 23)) return { erro: 'lembrete' };
  if (auto != null && (typeof auto !== 'boolean' || (auto && lembrete != null))) return { erro: 'lembrete' };
  const manterAuto = lembrete == null && auto == null && horaDoLembrete(E.pessoa) == null && !!E.pessoa.lembrete_auto;
  const novoAuto = lembrete != null ? false : auto != null ? auto : manterAuto;
  Object.assign(E.pessoa, { nome: n, lingua, fuso: fuso || E.pessoa.fuso, meta_minutos_dia: meta ?? null, lembrete_n: lembrete ?? null, lembrete_auto: novoAuto, lembrete_hora: lembrete != null ? String(lembrete).padStart(2, '0') + ':00' : '—' });
  return { ok: true };
}
// Nome e prazo de um roteiro (no modo local). Devolve { ok } ou { erro }.
export function editarRoteiro(E, rotId, { nome, prazo }) {
  const r = roteiro(E, rotId), n = (nome || '').trim().slice(0, 60); if (!r || !n) return { erro: 'nome_vazio' };
  if (prazo && prazo !== r.estado_app.painel.meta && prazo < E.hoje) return { erro: 'prazo_passado' };
  r.nome = n; r.estado_app.painel.meta = prazo || null; return { ok: true };
}
// Encarte do cartucho (#587): uma das quatro artes da landing, ou nenhuma (null). O banco faz o mesmo em app_encarte_definir.
export const ESTILOS_ENCARTE = ['plataforma', 'rpg', 'corrida', 'nave', 'oceano', 'floresta', 'cidade', 'deserto', 'neve', 'vulcao', 'biblioteca', 'fazenda', 'fliperama', 'jardim'];
export function definirEncarte(E, rotId, estilo) {
  const r = roteiro(E, rotId); if (!r) return { erro: 'cartucho_nao_encontrado' };
  if (estilo !== null && !ESTILOS_ENCARTE.includes(estilo)) return { erro: 'encarte_invalido' };
  r.cartucho.encarte = estilo; return { ok: true, encarte: estilo };
}
// Modo local (sem banco): colocar na lixeira, restaurar e apagar de vez. O banco faz o mesmo nas funções app_roteiro_*.
export function colocarNaLixeira(E, rotId) {
  const r = roteiro(E, rotId); if (!r) return { erro: 'roteiro' }; if (r.lixeira_em) return { erro: 'ja' };
  if (E.console?.oferta?.roteiro === r.id) delete E.console.oferta;
  r.lixeira_em = E.hoje; r.cartucho.no_console = false; return { ok: true };
}
export function restaurarDaLixeira(E, rotId) { const r = roteiro(E, rotId); if (!r || !r.lixeira_em) return { erro: 'roteiro' }; r.lixeira_em = null; return { ok: true }; }
export function apagarDeVez(E, rotId) {
  const r = roteiro(E, rotId); if (!r || !r.lixeira_em) return { erro: 'roteiro' };
  E.avulsos.push(...r.estado_app.livros.map((l) => ({ ...l, do_roteiro: false })));   // os livros ficam como avulsos, com a história
  E.roteiros = E.roteiros.filter((x) => x.id !== rotId); return { ok: true };
}
export function porNoConsole(E, rotId) {
  if (E.console) delete E.console.oferta;
  E.roteiros.forEach((r) => (r.cartucho.no_console = r.id === rotId));
}
// Cria um roteiro novo com cartucho lacrado (pet sorteado; a espécie só aparece quando o primeiro livro começa).
export function criarRoteiro(E, { nome, prazo, livros }, sorteio = Math.random) {
  const semente = 'r' + Math.floor(sorteio() * 1e9).toString(36), especies = E.especies || [];
  const especie = especies.length ? especies[Math.floor(sorteio() * especies.length)] : 'sapo';
  const numero = Math.max(0, ...E.roteiros.map((r) => r.cartucho.numero)) + 1;
  // No exemplo, a mesma edição pode entrar em mais de um roteiro. Sua leitura é independente.
  const ls = livros.map((l, i) => ({ livro_id: novoIdLocal('l-'), edicao_id: livro(E, l.id)?.edicao_id || l.id + '-ed', titulo: l.titulo, autor: l.autor, paginas: l.paginas, paginas_contadas: l.paginas, pais: l.pais || null,
    status: 'a_ler', progresso: 0, pagina_atual: 0, posicao: i + 1, do_roteiro: true }));
  const total = ls.reduce((s, l) => s + l.paginas, 0);
  const r = { id: 'r-' + semente, nome: (nome || '').trim() || null, cartucho: { semente, especie, numero, estado: 'vazio' },
    estado_app: { hoje: E.hoje, pet: { fase: 'ovo', nFase: 0, estado: 'dormindo' }, livros: ls, leituras: [], citacao: null,
      painel: { pct: 0, lidas: 0, paginasRoteiro: total, livrosTotal: ls.length, livrosLidos: 0, sequencia: 0, meta: prazo || null, semana: [0, 0, 0, 0, 0, 0, 0] } } };
  E.roteiros.push(r); return r;
}
// Citação de texto fixo (#810): no máximo 1.000 caracteres (o banco recusa acima disso); só cor, favorita e apagar mudam.
export const TETO_CITACAO = 1000;
// O campo "página, capítulo ou porcentagem": número vai para pagina; o resto, como escrito (até 40), para posicao.
export function posicaoDaCitacao(v) {
  const s = String(v ?? '').trim();
  if (!s) return { pagina: null, posicao: null };
  if (/^\d{1,6}$/.test(s) && +s <= 100000) return { pagina: +s, posicao: null };
  return { pagina: null, posicao: s.slice(0, 40) };
}
let seqLocal = 0;   // dois itens no mesmo milissegundo não podem repetir o id (apagar um levaria o outro)
const novoIdLocal = (p) => p + Date.now().toString(36) + (seqLocal++).toString(36);
export function guardarNota(E, { tipo, livroId, texto, pagina, cor }) {
  const t = String(texto || '').trim(); if (!t) return null;
  if (tipo === 'citacao' && t.length > TETO_CITACAO) return null;
  const a = livroReal(E, livroId), pos = tipo === 'citacao' ? posicaoDaCitacao(pagina) : { pagina: +pagina || null, posicao: null };
  const item = { id: novoIdLocal(tipo === 'citacao' ? 'c' : 'n'), roteiro_id: a && a.r ? a.r.id : null, livro_id: livroId,
    pagina: pos.pagina, dia: E.hoje, texto: t, ...(tipo === 'citacao' ? { cor: normalizarCor(cor).cor, posicao: pos.posicao } : {}) };
  (tipo === 'citacao' ? E.citacoes : E.notas).unshift(item); return item;
}
// Só uma citação favorita por roteiro: é ela que vai no balão do cartucho concluído.
export function favoritar(E, id) {
  const c = E.citacoes.find((x) => x.id === id); if (!c) return false;
  const agora = !c.favorita; E.citacoes.filter((x) => x.roteiro_id === c.roteiro_id).forEach((x) => (x.favorita = false)); c.favorita = agora; return agora;
}
export function mudarCorCitacao(E, id, cor) {
  const c = E.citacoes.find((x) => x.id === id); if (!c || !corValida(cor)) return false; c.cor = normalizarCor(cor).cor; return true;
}
export function apagarNota(E, id) {
  const i = E.notas.findIndex((x) => x.id === id); if (i < 0) return false; E.notas.splice(i, 1); return true;
}
// Tirar na hora e devolver se o servidor falhar (#1036): guarda a nota e a posição para voltar ao mesmo lugar.
export function retirarNota(E, id) {
  const i = E.notas.findIndex((x) => x.id === id); if (i < 0) return null; return { nota: E.notas.splice(i, 1)[0], i };
}
export function devolverNota(E, reg) { if (reg && !E.notas.some((x) => x.id === reg.nota.id)) E.notas.splice(Math.min(reg.i, E.notas.length), 0, reg.nota); }
export function retirarCitacao(E, id) {
  const i = E.citacoes.findIndex((x) => x.id === id); if (i < 0) return null; return { citacao: E.citacoes.splice(i, 1)[0], i };
}
export function devolverCitacao(E, reg) { if (reg && !E.citacoes.some((x) => x.id === reg.citacao.id)) E.citacoes.splice(Math.min(reg.i, E.citacoes.length), 0, reg.citacao); }
export function apagarCitacao(E, id) {
  const i = E.citacoes.findIndex((x) => x.id === id); if (i < 0) return false; E.citacoes.splice(i, 1); return true;
}
// Console: pilhas (só a primeira vez), switch OFF/ON (ligar = acordar; desligar = hibernar) e o switch da barra.
export function porPilhas(E) { E.console.pilhas = true; E.console.ligado = false; }
export function tirarPilhas(E) { E.console.pilhas = false; E.console.ligado = false; }   // o pet some do app; os dados ficam
export function ligar(E, sim) { if (E.console.pilhas) E.console.ligado = !!sim; }
export function usarConsole(E, sim) { E.console.usar = !!sim; }

// ---------- guardar no aparelho (sem banco, ou como cópia do último estado do banco) ----------
const CHAVE = 'flipkin.estado';
// A chave de acesso nunca faz parte do nome do cache ou do rascunho.
export async function donoDaChave(chave, banco) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(chave));
  return banco + ':chave:' + Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
}

// App e console podem ser abertos separadamente. Só a primeira abertura com o
// acesso já presente pode identificar cópias do formato anterior.
export async function prepararConsole(dono, { adotar = false, forcar = false } = {}) {
  try {
    const salvo = localStorage.getItem('traca.dono');
    const migrar = adotar && dono && salvo === null && !forcar;
    if (migrar) {
      const anterior = localStorage.getItem('traca.ultimo');
      if (anterior) {
        let dados;
        try { dados = JSON.parse(anterior); } catch { /* cópia inválida */ }
        if (dono !== 'exemplo' && dados && typeof dados === 'object' && !('dono' in dados)) {
          localStorage.setItem('traca.ultimo', JSON.stringify({ dono, dados }));
        } else if (dados?.dono !== dono) localStorage.removeItem('traca.ultimo');
      }
      if (dono === 'exemplo') localStorage.removeItem('traca_diag');
    } else if (forcar || !dono || salvo !== dono) {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k?.startsWith('traca.')) localStorage.removeItem('traca.' + k.slice('traca.'.length));
      }
      localStorage.removeItem('traca_diag');
    }
    if (dono && (salvo !== dono || forcar)) localStorage.setItem('traca.dono', dono);
    const cache = await caches.open('traca-falas-v2');
    const raiz = 'https://traca.local/fala/';
    const prefixo = raiz + encodeURIComponent(dono) + '/';
    const atual = () => localStorage.getItem('traca.dono') === dono;
    for (const k of await cache.keys()) {
      if (!atual()) return;
      if (dono && dono !== 'exemplo' && k.url.startsWith(prefixo)) continue;
      const caminho = k.url.slice(raiz.length);
      if (migrar && dono !== 'exemplo' && k.url.startsWith(raiz) && /^(1|enviado)\/[^/]+$/.test(caminho)) {
        const resposta = await cache.match(k);
        if (resposta && atual()) {
          await cache.put(prefixo + caminho, resposta);
          if (!atual()) await cache.delete(prefixo + caminho);
        }
      }
      await cache.delete(k);
    }
  } catch { /* sem armazenamento */ }
}

// O campo fica no topo para o console ainda conseguir ler pessoa.lingua.
export function carregar(armazem = globalThis.localStorage, dono = 'exemplo', adotar = false) {
  try {
    const bruto = armazem?.getItem(CHAVE);
    if (!bruto) return exemplo();
    const { dono: salvo, ...estado } = JSON.parse(bruto);
    if (dono && estado.versao === 1 && (estado.fonte === 'banco') === (dono !== 'exemplo')) {
      if (salvo === dono) return estado;
      if (adotar && salvo === undefined && (!estado.banco || dono.startsWith(estado.banco + ':'))) {
        salvar(estado, armazem, dono);
        return estado;
      }
    }
  } catch { /* cache inválido */ }
  return recomecar(armazem);
}
export function salvar(E, armazem = globalThis.localStorage, dono = 'exemplo') {
  if (!dono || (E.fonte === 'banco') !== (dono !== 'exemplo')) return;
  try { armazem?.setItem(CHAVE, JSON.stringify({ ...E, dono })); } catch { /* sem armazenamento */ }
}
export function recomecar(armazem = globalThis.localStorage) { try { armazem && armazem.removeItem(CHAVE); } catch (e) { /* sem armazenamento: nada a apagar */ } return exemplo(); }
