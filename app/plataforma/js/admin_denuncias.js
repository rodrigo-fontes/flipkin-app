// FlipKin · moderação: fila de denúncias de cartucho (Issue #1758) e cartuchos ocultos (#2223), nas subabas de admin_moderacao.js.
// Decisões do dono: Ocultar (o remetente deixa de enviar aquele roteiro e os links param) ou Manter no ar (encerra só aquela denúncia).
// Ocultar enquanto analiso (termos, item 4) tira o cartucho de circulação sem decidir: a denúncia segue na fila, sem violação e sem e-mail.
// Os avisos por e-mail que não saíram ficam em Ocultos, com Reenviar.
// A meta de resposta (7 dias) é interna: aparece só aqui, nunca para quem denuncia.
// #2223 (termos §4 e §5a): cada denúncia mostra em qual violação dos 12 meses o remetente entraria; Ocultar avisa o remetente por e-mail e
// é reversível (na faixa do resultado e em Ocultos, por remetente); a pausa parte sempre de um cartucho oculto.
// Na tela larga a fila fica ao lado da denúncia escolhida; até 1100 px, uma de cada vez (D.aberta, com o botão de voltar).
import { painelAdmin } from './banco.js?v=7eaf03b';
import { esc, dataDia, dataHora } from './admin_vis.mjs?v=7eaf03b';
import { t } from './textos.js?v=7eaf03b';
import { abrirDialogo } from './admin_dialogo.mjs?v=7eaf03b';
import { CART, CART_OFF, carregando, erroLista, faixa, ico, medidor, passo, vazio } from './admin_moderacao_vis.mjs?v=7eaf03b';
import { E as ENV, abrirPausa, abrirLiberar, bloqueada, campoMotivo, carregarBloqueados, comNome, escolhido, faltaMotivo, frase, fraseEmail, pausaAte, MOTIVOS } from './admin_envio.js?v=7eaf03b';

export const META_DIAS = 7;
// itens e ocultos: null = ainda não leu. sel = id da denúncia escolhida (null = a primeira); aberta = na tela estreita, a denúncia no lugar da fila.
// aviso = { onde: 'denuncias' | 'ocultos', titulo, texto, erro?, tentar?, oferta?, desfazer?, liberar? }.
export const D = { itens: null, ocultos: null, avisos: [], erro: false, ocultosErro: false, lidoEm: null, ocultosEm: null, aviso: null, fazendo: null, acao: null, sel: null, aberta: false, aoMudar: () => {} };
// Passo dos termos (item 5a) para a PRÓXIMA violação confirmada: 1 = ocultar e avisar; 2 = pausa de 30 dias; 3 = pausa até revisão.
export const passoDe = (violacoes) => Math.min((Number(violacoes) || 0) + 1, 3);

const motivo = (m) => t('app.adm.den.motivo.' + (MOTIVOS.includes(m) ? m : 'outro'));
const semNome = () => t('app.adm.env.sem_nome');
const titulo = (x) => (x.amostra && x.amostra.nome) || t('app.adm.den.removido');

// Dias que faltam para a meta (negativo = atraso).
export const faltam = (x) => META_DIAS - (Number(x.dias) || 0);
// A fila na ordem da tela: as atrasadas primeiro, e em cada grupo a mais antiga antes (a ordem do servidor).
export const naOrdem = (itens) => [...(itens || []).filter((x) => faltam(x) < 0), ...(itens || []).filter((x) => faltam(x) >= 0)];
export const escolhida = () => { const l = naOrdem(D.itens); return l.find((x) => x.id === D.sel) || l[0] || null; };
// Quem abre depois que esta sai: a seguinte da fila, ou a anterior se era a última.
export function proxima(id) { const l = naOrdem(D.itens), i = l.findIndex((x) => x.id === id), x = l[i + 1] || l[i - 1]; return x ? x.id : null; }
const prazo = (x) => { const n = faltam(x);
  return n < 0 ? `<span class="mod-prazo tarde">${esc(t('app.adm.den.atraso', { n: -n }))}</span>` : `<span class="mod-prazo${n <= 1 ? ' perto' : ''}">${esc(n ? t('app.adm.den.falta', { n }) : t('app.adm.den.vence_hoje'))}</span>`; };

// Violações em 12 meses de um remetente, pela lista de ocultos (um item por cartucho, com a decisão mais recente): a mesma conta do servidor.
export function violacoesDe(pessoa, agora = Date.now()) {
  const d = new Date(agora); d.setFullYear(d.getFullYear() - 1);
  return (D.ocultos || []).filter((x) => x.remetente === pessoa && Date.parse(x.decidido_em) > d.getTime()).length;
}
// Um grupo por remetente, na ordem da decisão mais recente (a lista já vem do mais novo ao mais velho).
export function porRemetente(lista) {
  const g = new Map();
  for (const x of lista || []) { if (!g.has(x.remetente)) g.set(x.remetente, []); g.get(x.remetente).push(x); }
  return [...g].map(([pessoa, itens]) => ({ pessoa, nome: itens[0].de_nome || semNome(), itens }));
}

function linha(x, sel) {
  const outras = Number(x.outras) || 0;
  return `<li><button type="button" class="mod-fl${sel ? ' sel' : ''}${faltam(x) < 0 ? ' tarde' : ''}" data-den-ver="${esc(x.id)}"${sel ? ' aria-current="true"' : ''}>${x.amostra ? CART : CART_OFF}<span class="mod-fl-t"><b>${esc(titulo(x))}</b><span>${esc(t('app.adm.den.linha', { motivo: motivo(x.motivo), nome: x.de_nome || semNome() }))}</span></span><span class="mod-fl-p">${prazo(x)}${outras ? `<span>${esc(t('app.adm.den.contagem', { n: outras + 1 }))}</span>` : ''}</span></button></li>`;
}
function fila(sel) {
  const tarde = D.itens.filter((x) => faltam(x) < 0), dia = D.itens.filter((x) => faltam(x) >= 0);
  const grupo = (l, classe, rotulo) => (l.length ? `<h3 class="${esc(classe)}">${esc(rotulo)} <span>${esc(l.length)}</span></h3><ul>${l.map((x) => linha(x, x === sel)).join('')}</ul>` : '');
  return `<div class="mod-fila">${grupo(tarde, 'tarde', t(tarde.length === 1 ? 'app.adm.den.atrasada' : 'app.adm.den.atrasadas'))}${grupo(dia, '', t('app.adm.den.no_prazo'))}</div>`;
}
// A amostra guardada na hora da denúncia, no papel: livros e trechos (nota ou citação). É o que o remetente escreveu, separado da interface.
function amostra(x) {
  const a = x.amostra;
  if (!a) return `<div class="mod-sem">${CART_OFF}<p><b>${esc(t('app.adm.den.sem_t'))}</b>${esc(t(x.texto ? 'app.adm.den.sem_d' : 'app.adm.den.sem_d_motivo'))}</p></div>`;
  const livros = (a.livros || []).map((l) => `<li><span><b>${esc(l.titulo)}</b>${esc(l.autor || '')}</span></li>`).join('');
  const trechos = (a.trechos || []).map((k) => `<blockquote><small>${esc(t('app.adm.den.trecho_' + (k.tipo === 'nota' ? 'nota' : 'citacao')))}</small><p>${esc(k.texto)}</p></blockquote>`).join('');
  return `<div class="mod-papel">${livros ? `<ul>${livros}</ul>` : ''}${trechos ? `<div>${trechos}</div>` : ''}</div>`;
}
function detalhe(x) {
  const n = Number(x.violacoes_12m) || 0, nome = titulo(x), espera = D.fazendo === x.id;
  // Enquanto o servidor responde, todos os botões param e só o tocado diz Enviando.
  const estado = (acao) => (!espera ? '' : D.acao === acao ? ' disabled aria-busy="true"' : ' disabled'), rotulo = (acao, chave) => esc(t(espera && D.acao === acao ? 'app.adm.mod.fazendo' : chave));
  return `<article class="mod-det" aria-labelledby="mod-det-t"><button type="button" class="mod-voltar" data-den-voltar="1">${ico('volta')}${esc(t('app.adm.den.titulo'))}</button>
    <header class="mod-det-c">${x.amostra ? CART : CART_OFF}<div><h3 id="mod-det-t">${esc(nome)}</h3><p>${esc(t('app.adm.den.de', { nome: x.de_nome || semNome() }))}</p></div></header>
    <dl><div><dt>${esc(t('app.adm.den.h_motivo'))}</dt><dd>${esc(motivo(x.motivo))}</dd></div><div><dt>${esc(t('app.adm.den.titulo'))}</dt><dd>${esc((Number(x.outras) || 0) + 1)}</dd></div><div><dt>${esc(t('app.adm.den.h_chegou'))}</dt><dd>${esc(dataDia(x.criado_em))}</dd></div><div><dt>${esc(t('app.adm.den.h_prazo'))}</dt><dd>${prazo(x)}</dd></div></dl>
    ${x.texto ? `<div><h4>${esc(t('app.adm.den.h_diz'))}</h4><p class="mod-diz">${esc(x.texto)}</p></div>` : ''}
    <div><h4>${esc(t('app.adm.den.h_conteudo'))}</h4>${amostra(x)}</div>
    ${x.em_analise ? `<p class="mod-analise">${ico('pausa')}${esc(t('app.adm.den.em_analise'))}</p>` : `<button type="button" class="mod-tx mod-analisar" data-den="${esc(x.id)}:analisar"${estado('analisar')} aria-label="${esc(t('app.adm.den.analisar_aria', { titulo: nome }))}">${rotulo('analisar', 'app.adm.den.analisar')}</button>`}
    <footer>${passo(n, n < 3 ? t('app.adm.den.sera_' + (n + 1)) : t('app.adm.den.serao', { n: n + 1 }), t(x.envio_bloqueado ? 'app.adm.den.ja_pausado' : 'app.adm.den.preve_' + passoDe(n)), true)}
    <div class="mod-acoes"><button type="button" class="btn sec" data-den="${esc(x.id)}:descartar"${estado('descartar')} aria-label="${esc(t('app.adm.den.manter_aria', { titulo: nome }))}">${rotulo('descartar', 'app.adm.den.manter')}</button><button type="button" class="btn destrutivo" data-den-pedir="${esc(x.id)}"${espera ? ' disabled' : ''} aria-label="${esc(t('app.adm.den.ocultar_aria', { titulo: nome }))}">${esc(t('app.adm.den.ocultar'))}</button></div></footer></article>`;
}

const botaoPausar = (a) => `<button type="button" class="mod-tx" data-den-pausar="${esc(a.pessoa)}" data-nome="${esc(a.nome)}" aria-label="${esc(t('app.adm.env.bloquear_aria', { nome: a.nome }))}">${esc(t('app.adm.env.bloquear'))}</button>`;
const botaoLiberar = (a) => `<button type="button" class="mod-tx" data-den-liberar="${esc(a.pessoa)}" data-nome="${esc(a.nome)}" aria-label="${esc(t('app.adm.env.desbloquear_aria', { nome: a.nome }))}">${esc(t('app.adm.env.liberar_curto'))}</button>`;
const botaoDesfazer = (id, nome) => `<button type="button" class="mod-tx" data-den-desfazer="${esc(id)}" aria-label="${esc(t('app.adm.den.desfazer_aria', { titulo: nome }))}">${esc(t('app.adm.den.desfazer'))}</button>`;
const botaoTentar = (onde) => `<button type="button" class="mod-tx" data-mod-tentar="${esc(onde)}">${esc(t('app.adm.p_tentar'))}</button>`;
const avisoRecarga = (onde, em) => faixa({ erro: true, texto: em ? t('app.adm.mod.recarga_hora', { hora: dataHora(em) }) : t('app.adm.mod.recarga_erro'), botoes: botaoTentar(onde) });

// O resultado da última ação, no alto da subaba onde ela aconteceu. Depois de Ocultar, traz Desfazer e Pausar envios (a pausa abre com o
// passo dos termos e o que ele permite), a menos que os envios já estejam pausados.
function aviso(onde) {
  const a = D.aviso; if (!a || a.onde !== onde) return '';
  if (a.erro) return faixa({ erro: true, texto: a.texto, botoes: a.tentar ? `<button type="button" class="mod-tx" data-den="${esc(a.tentar)}">${esc(t('app.adm.p_tentar'))}</button>` : '' });
  const botoes = (a.reler ? botaoTentar(onde) : '') + (a.desfazer ? botaoDesfazer(a.desfazer.id, a.desfazer.cartucho) : '') + (a.oferta && !bloqueada(a.oferta.pessoa) ? botaoPausar(a.oferta) : '') + (a.liberar && bloqueada(a.liberar.pessoa) ? botaoLiberar(a.liberar) : '');
  return faixa({ titulo: a.titulo, texto: a.texto, botoes });
}
const irPara = (sub, chave) => `<button type="button" class="btn sec" data-mod-ir="${esc(sub)}">${esc(t(chave))}</button>`;

export function htmlDenuncias() {
  const x = escolhida();
  const recarga = D.erro && D.itens !== null ? avisoRecarga('denuncias', D.lidoEm) : '';
  const corpo = D.erro && D.itens === null ? erroLista(t('app.adm.den.erro_t'), t('app.adm.den.erro_d'), 'data-mod-tentar="denuncias"')
    : D.itens === null ? carregando() : x ? `<div class="mod-md">${fila(x)}${detalhe(x)}</div>`
    : vazio('denuncias', t('app.adm.den.nenhuma'), t('app.adm.den.nenhuma_d', { dias: META_DIAS }), D.ocultos && D.ocultos.length ? irPara('ocultos', 'app.adm.den.ver_ocultos') : '');
  return `<div class="mod${D.aberta && x ? ' ver-det' : ''}">${aviso('denuncias')}${recarga}${corpo}</div>`;
}

function grupo(g) {
  const n = violacoesDe(g.pessoa), b = ENV.bloqueados[g.pessoa];   // n = 0: só violações com mais de 12 meses, que não pausam
  const itens = g.itens.map((x) => { const nome = x.cartucho || t('app.adm.den.removido');
    return `<li>${CART}<span><b>${esc(nome)}</b>${esc(motivo(x.motivo))}, ${esc(dataDia(x.decidido_em))}</span>${botaoDesfazer(x.id, nome)}</li>`; }).join('');
  const pe = b ? `<footer class="pausado">${ico('pausa')}<span>${esc(pausaAte(b))}</span>${botaoLiberar(g)}</footer>`
    : !n ? `<footer><span>${esc(t('app.adm.env.antigas'))}</span></footer>`
    : `<footer><span>${esc(t(n < 2 ? 'app.adm.env.grave' : 'app.adm.env.passo_' + Math.min(n, 3)))}</span>${botaoPausar(g)}</footer>`;
  return `<article class="mod-rem"><header><div><h3>${esc(frase(g.nome))}</h3><p>${esc(t('app.adm.mod.violacoes', { n }))}</p></div>${medidor(n)}</header><ul>${itens}</ul>${pe}</article>`;
}
// Avisos ao remetente que não saíram (falha do envio, conta sem e-mail): o dono tenta de novo ou avisa por outro caminho.
function avisosPendentes() {
  if (!D.avisos.length) return '';
  const itens = D.avisos.map((a) => { const nome = a.cartucho || t('app.adm.den.removido');
    return `<li><span><b>${esc(t('app.adm.avisos.' + (['pausar', 'reverter'].includes(a.tipo) ? a.tipo : 'ocultar'), { titulo: nome }))}</b>${esc(frase(a.de_nome || semNome()))}, ${esc(dataDia(a.criado_em))}. ${esc(t(a.estado === 'sem_email' ? 'app.adm.avisos.sem_email' : 'app.adm.avisos.falhou'))}</span><button type="button" class="mod-tx" data-aviso-reenviar="${esc(a.id)}" aria-label="${esc(t('app.adm.avisos.reenviar_aria', { titulo: nome }))}">${esc(t('app.adm.avisos.reenviar'))}</button></li>`; }).join('');
  return `<section class="mod-rem mod-avisos" aria-labelledby="mod-avisos-t"><header><h3 id="mod-avisos-t">${esc(t('app.adm.avisos.titulo'))}</h3></header><ul>${itens}</ul></section>`;
}
export function htmlOcultos() {
  const abertas = D.itens && !D.erro ? D.itens.length : 0;
  const recarga = D.ocultosErro && D.ocultos !== null ? avisoRecarga('ocultos', D.ocultosEm) : '';
  const corpo = D.ocultosErro && D.ocultos === null ? erroLista(t('app.adm.den.ocultos_erro_t'), t('app.adm.den.ocultos_erro_d') + (D.itens && !D.erro ? ' ' + t('app.adm.den.ocultos_erro_d2') : ''), 'data-mod-tentar="ocultos"')
    : D.ocultos === null ? carregando()
    : D.ocultos.length ? `<div class="mod-rems">${porRemetente(D.ocultos).map(grupo).join('')}</div>`
    : vazio('ocultos', t('app.adm.den.ocultos_nenhum'), t('app.adm.den.ocultos_nenhum_d'), abertas ? irPara('denuncias', abertas === 1 ? 'app.adm.den.ver_aberta' : 'app.adm.den.ver_abertas') : '');
  return `<div class="mod">${aviso('ocultos')}${recarga}${avisosPendentes()}${corpo}</div>`;
}

// Resultado de uma decisão: devolve o aviso a mostrar e se a denúncia sai da fila.
export function efeitoDaDecisao(decisao, x, d) {
  if (!d || (d.erro && d.erro !== 'denuncia')) return { aviso: { erro: true, titulo: '', texto: t('app.adm.den.erro_decidir') }, sai: false };
  if (decisao === 'ocultar') return { aviso: { titulo: t('app.adm.den.ocultado_t', { titulo: titulo(x) }), texto: d.email === 'enviado' ? comNome('app.adm.den.avisado', x.de_nome || semNome()) : fraseEmail(d) || t('app.adm.den.ocultado_d'),
    desfazer: { id: x.id, remetente: x.remetente, de_nome: x.de_nome, cartucho: titulo(x) }, oferta: x.remetente ? { pessoa: x.remetente, nome: x.de_nome || semNome() } : null }, sai: true };
  if (decisao === 'analisar') return { aviso: { titulo: t('app.adm.den.analise_t'), texto: t('app.adm.den.analise_d') }, sai: false };
  return { aviso: { titulo: t('app.adm.den.mantido_t'), texto: t(x.em_analise ? 'app.adm.den.mantido_volta' : 'app.adm.den.mantido') }, sai: true };
}
// Resultado do Desfazer → aviso. A pausa não cai junto: se ela segue valendo, o aviso oferece liberar os envios.
export function efeitoDoDesfazer(x, d) {
  if (!d || !d.ok) return { erro: true, titulo: '', texto: t('app.adm.den.erro_decidir') };
  const pausada = x && bloqueada(x.remetente);
  return { titulo: t('app.adm.den.desfeito_t'), texto: t('app.adm.den.desfeito_d', { titulo: (x && x.cartucho) || t('app.adm.den.removido') }) + (pausada ? ' ' + t('app.adm.den.desfeito_pausa') : '') + (fraseEmail(d) ? ' ' + fraseEmail(d) : ''), liberar: pausada ? { pessoa: x.remetente, nome: x.de_nome || semNome() } : null };
}

const FOCO_AVISO = { denuncias: '#denuncias-raiz [tabindex="-1"]', ocultos: '#ocultos-raiz [tabindex="-1"]' };
let ctx = { acesso: null, naoDono: () => {} };
const html = {};
function seletorFoco(raiz) {
  const el = typeof document !== 'undefined' && document.activeElement;
  if (!el || !raiz || typeof raiz.contains !== 'function' || !raiz.contains(el)) return null;
  for (const a of ['data-den-ver', 'data-den', 'data-den-pedir', 'data-den-voltar', 'data-den-desfazer', 'data-den-pausar', 'data-den-liberar', 'data-aviso-reenviar', 'data-mod-tentar', 'data-mod-ir']) {
    if (el.hasAttribute && el.hasAttribute(a)) return `[${a}="${String(el.getAttribute(a)).replace(/["\\]/g, '\\$&')}"]`;
  }
  return null;
}
// Só troca o que mudou: a releitura de 60 s não fecha o conteúdo aberto nem tira o foco de quem está no teclado.
function pintar(id, novo) {
  const raiz = document.getElementById(id); if (!raiz || (html[id] === novo && raiz.innerHTML)) return null;
  const foco = seletorFoco(raiz);
  html[id] = novo; raiz.innerHTML = novo;
  return { raiz, foco };
}
export function desenharDenuncias() {
  for (const [id, h] of [['denuncias-raiz', htmlDenuncias()], ['ocultos-raiz', htmlOcultos()]]) {
    const p = pintar(id, h);
    if (p) { ligar(p.raiz, id === 'ocultos-raiz' ? 'ocultos' : 'denuncias'); if (p.foco) p.raiz.querySelector(p.foco)?.focus({ preventScroll: true }); }
  }
  D.aoMudar();
}
const concluir = (onde) => (av) => { D.aviso = { ...av, onde }; desenharDenuncias(); ENV.aoMudar(); return FOCO_AVISO[onde]; };

function ligar(raiz, onde) {
  const cada = (sel, f) => { for (const b of raiz.querySelectorAll(sel)) b.onclick = () => f(b); };
  cada('[data-mod-tentar]', async (b) => { b.disabled = true; b.setAttribute('aria-busy', 'true'); b.textContent = t('app.adm.carregando'); html[raiz.id] = ''; await carregarDenuncias(ctx.acesso, ctx.naoDono); if (!D.erro && !D.ocultosErro && D.aviso && D.aviso.reler) { D.aviso = { ...D.aviso, texto: D.aviso.textoOk || D.aviso.texto, reler: false }; desenharDenuncias(); } raiz.querySelector('button')?.focus(); });
  cada('[data-den-ver]', (b) => ver(b.dataset.denVer));
  cada('[data-den-voltar]', () => { const x = escolhida(); if (x) D.sel = x.id; D.aberta = false; desenharDenuncias(); if (x) raiz.querySelector(`[data-den-ver="${String(x.id).replace(/["\\]/g, '\\$&')}"]`)?.focus(); });
  cada('[data-den-pausar]', (b) => abrirPausa({ pessoa: b.dataset.denPausar, nome: b.dataset.nome, n: violacoesDe(b.dataset.denPausar), volta: `#${raiz.id} [data-den-pausar="${b.dataset.denPausar}"]` }, { ...ctx, aoFim: concluir(onde) }));
  cada('[data-den-liberar]', (b) => abrirLiberar({ pessoa: b.dataset.denLiberar, nome: b.dataset.nome, volta: `#${raiz.id} [data-den-liberar="${b.dataset.denLiberar}"]` }, { ...ctx, aoFim: concluir(onde) }));
  cada('[data-den-pedir]', (b) => pedirOcultar(D.itens.find((i) => String(i.id) === b.dataset.denPedir)));
  cada('[data-den-desfazer]', (b) => pedirDesfazer((D.ocultos || []).find((i) => String(i.id) === b.dataset.denDesfazer) || (D.aviso && D.aviso.desfazer), onde));
  cada('[data-den]', (b) => decidirSemDialogo(...b.dataset.den.split(':')));
  cada('[data-aviso-reenviar]', (b) => { b.disabled = true; reenviar(b.dataset.avisoReenviar); });
}
// Escolher na fila: na tela larga o foco fica na linha; na estreita a denúncia toma o lugar da fila e o foco vai ao botão de voltar.
function ver(id) {
  const x = (D.itens || []).find((i) => String(i.id) === id); if (!x) return;
  D.sel = x.id; D.aberta = true; desenharDenuncias();
  const raiz = document.getElementById('denuncias-raiz'), voltar = raiz.querySelector('[data-den-voltar]');
  if (voltar && voltar.offsetParent) { voltar.focus({ preventScroll: true }); document.getElementById('mod-raiz').scrollIntoView({ block: 'start' }); } else raiz.querySelector(`[data-den-ver="${x.id}"]`)?.focus();
}
const lista = (chaves, nome) => `<ul>${chaves.map((k) => `<li>${esc(comNome('app.adm.den.' + k, nome))}</li>`).join('')}</ul>`;

function pedirOcultar(x) {
  if (!x) return;
  abrirDialogo({
    titulo: t('app.adm.den.ocultar_titulo', { titulo: titulo(x) }), ok: t('app.adm.den.ocultar'), volta: `[data-den-pedir="${x.id}"]`,
    perigo: true, foco: 'input[name="env-motivo"]',
    corpo: campoMotivo({ dica: t('app.adm.den.dica', { motivo: motivo(x.motivo).toLowerCase() }) }) + `<div class="mod-efeito"><h4>${esc(t('app.adm.den.efeito'))}</h4>${lista(['ocultar_1', 'ocultar_2', 'ocultar_3'], x.de_nome || semNome())}<p>${esc(t('app.adm.den.ocultar_volta'))}</p></div>`,
    valido: faltaMotivo,   // o motivo do e-mail é o que o dono confirma, não o de quem denunciou
    fazer: (dlg) => decidir({ secao: 'denuncia_decidir', id: x.id, decisao: 'ocultar', motivo: escolhido(dlg, 'env-motivo').value }, (d) => efeitoDaDecisao('ocultar', x, d).aviso, 'denuncias'),
  });
}
function pedirDesfazer(x, onde) {
  if (!x) return;
  abrirDialogo({
    titulo: t('app.adm.den.desfazer_titulo', { titulo: x.cartucho || t('app.adm.den.removido') }), ok: t('app.adm.den.desfazer'), volta: `#${onde}-raiz [data-den-desfazer="${x.id}"]`,
    corpo: lista(['desfazer_1', 'desfazer_2', ...(bloqueada(x.remetente) ? ['desfazer_pausa'] : [])], x.de_nome || semNome()) + `<p>${esc(t('app.adm.den.desfazer_3'))}</p>`,
    fazer: () => decidir({ secao: 'denuncia_reverter', id: x.id }, (d) => efeitoDoDesfazer(x, d), onde),
  });
}
// Chama o servidor e relê as listas (Ocultar encerra outras do mesmo cartucho e entra em Ocultos). Devolve o que o diálogo espera.
async function decidir(corpo, efeito, onde) {
  let r;
  try { r = await painelAdmin(ctx.acesso, corpo); } catch (e) { if (e && (e.codigo === 'acao' || e.status === 403)) { ctx.naoDono(); return null; } return { erro: t('app.adm.den.erro_decidir') }; }
  const av = efeito(r && r.dados);
  if (av.erro) return { erro: av.texto };
  if (corpo.secao === 'denuncia_decidir') {
    if (corpo.decisao === 'analisar') { const it = (D.itens || []).find((i) => i.id === corpo.id); if (it) it.em_analise = true; }
    else { D.sel = proxima(corpo.id); D.aberta = false; if (D.itens) D.itens = D.itens.filter((i) => i.id !== corpo.id); }   // a próxima da fila já abre
  } else if (corpo.secao === 'denuncia_reverter' && D.ocultos) {
    D.ocultos = D.ocultos.filter((i) => i.id !== corpo.id);
  } else if (corpo.secao === 'aviso_reenviar' && r?.dados?.ok && ['enviado', 'simulado'].includes(r.dados.email)) {
    D.avisos = D.avisos.filter((i) => String(i.id) !== String(corpo.aviso));
  }
  D.aviso = { ...av, onde };
  await carregarDenuncias(ctx.acesso, ctx.naoDono);
  if (D.erro || D.ocultosErro) {
    const temBannerLocal = onde === 'denuncias' ? D.erro && D.itens !== null : D.ocultosErro && D.ocultos !== null;
    D.aviso = { ...av, textoOk: av.texto, texto: `${av.texto} ${t('app.adm.mod.recarga_pos_acao')}`, reler: !temBannerLocal, onde };
    desenharDenuncias();
  }
  return { foco: FOCO_AVISO[onde] };
}
// Manter no ar e Ocultar enquanto analiso valem no toque: os dois se desfazem na própria denúncia ou não mudam nada para quem enviou.
async function decidirSemDialogo(id, decisao) {
  const x = (D.itens || []).find((i) => String(i.id) === id); if (!x || D.fazendo) return;
  D.fazendo = x.id; D.acao = decisao; D.aviso = null; desenharDenuncias();
  const r = await decidir({ secao: 'denuncia_decidir', id: x.id, decisao }, (d) => efeitoDaDecisao(decisao, x, d).aviso, 'denuncias');
  D.fazendo = D.acao = null; if (!r) return;
  if (r.erro) D.aviso = { onde: 'denuncias', erro: true, titulo: '', texto: r.erro, tentar: `${x.id}:${decisao}` };
  desenharDenuncias(); document.querySelector(FOCO_AVISO.denuncias)?.focus();
}

async function reenviar(id) {
  const r = await decidir({ secao: 'aviso_reenviar', aviso: id }, (d) => (!d || !d.ok ? { erro: true, texto: t('app.adm.avisos.erro') } : { titulo: t('app.adm.avisos.' + (['enviado', 'simulado'].includes(d.email) ? 'saiu' : 'nao_saiu')), texto: fraseEmail(d) }), 'ocultos');
  if (!r) return;
  if (r.erro) { D.aviso = { onde: 'ocultos', erro: true, titulo: '', texto: r.erro }; desenharDenuncias(); }
  document.querySelector(FOCO_AVISO.ocultos)?.focus();
}

// Pausar a partir de Pessoas: a pausa só existe sobre um cartucho ocultado nos últimos 12 meses, então sem ele (ou sem saber) o diálogo explica.
export function pausarDePessoas(pessoa, nome, volta, op) {
  if (D.ocultos === null || D.ocultosErro) return abrirDialogo({ titulo: t('app.adm.den.ocultos_erro_t'), corpo: `<p>${esc(t('app.adm.env.sem_lista'))}</p>`, ok: t('app.adm.p_tentar'), volta,
    fazer: async () => { await carregarDenuncias(op.acesso, op.naoDono); return D.ocultosErro ? { erro: t('app.adm.env.sem_lista') } : { depois: () => pausarDePessoas(pessoa, nome, volta, op) }; } });
  if (!violacoesDe(pessoa)) return abrirDialogo({ titulo: t('app.adm.env.sem_oculto_t'), corpo: `<p>${esc(t('app.adm.env.erro_sem_oculto'))}</p>`, volta });
  abrirPausa({ pessoa, nome, n: violacoesDe(pessoa), volta }, op);
}

// A fila aberta e os ocultos (com as pausas em vigor) são lidos em separado: se um falhar, o outro segue mantendo a última carga válida (#2502).
export async function carregarDenuncias(acesso, naoDono) {
  ctx = { acesso, naoDono };
  const dados = async (secao) => { const r = await painelAdmin(acesso, { secao }); return Array.isArray(r && r.dados) ? r.dados : []; };
  const [f, o, a] = await Promise.allSettled([dados('denuncias'), Promise.all([dados('ocultos'), carregarBloqueados(acesso)]).then((x) => x[0]), dados('avisos')]);
  if ([f, o, a].some((x) => x.status === 'rejected' && x.reason && (x.reason.codigo === 'acao' || x.reason.status === 403))) return naoDono();
  D.erro = f.status === 'rejected';
  if (!D.erro) {
    D.itens = f.value; D.lidoEm = new Date().toISOString();
    if (!D.itens.some((x) => x.id === D.sel)) { D.aberta = false; D.sel = (escolhida() || {}).id ?? null; }
  }
  D.ocultosErro = o.status === 'rejected' || a.status === 'rejected';
  if (o.status === 'fulfilled') D.ocultos = o.value;
  if (a.status === 'fulfilled') D.avisos = a.value;
  if (!D.ocultosErro) D.ocultosEm = new Date().toISOString();
  desenharDenuncias();
}
