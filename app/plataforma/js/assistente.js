// FlipKin · o assistente do primeiro login (Issue #690). Oito passos: 1 entrar, 2 sobre você, 3 pet, 4 termos (a conta nasce no 4, em app.js)
// e depois, já com a conta, 5 primeiro roteiro, 6 meta do ano, 7 Telegram e 8 pronto. Cada passo pode ser pulado e o assistente retoma de onde parou.
// A conta só nasce por e-mail ou Google; o Telegram nunca cria conta: é ligado aqui no passo 7 (ou depois, em Ajustes).
// O [?] de cada passo acende, um a um, os elementos marcados com data-alvo, com a mesma dica retrô do passeio (tutorial.js).
import { maximoDa } from './metas_tela.mjs?v=fbf4f62';
import { esc } from './ui.js?v=fbf4f62';
import { emblema } from '../marca/logo.mjs?v=fbf4f62';
import { icone, ICONE_TG } from './telas.js?v=fbf4f62';

export const TOTAL = 8;
export function metaValida({ tipo, valor }) {
  const n = Number(valor);
  return Number.isInteger(n) && n >= 1 && n <= maximoDa('ano', tipo);
}
const CHAVE = 'flipkin.assistente', DESTINO = 'flipkin.assistente_destino', CANCELADO = 'flipkin.assistente_cancelado';

// Quais elementos (data-alvo) cada passo explica, na ordem em que acendem. Os textos: app.assistente.ajuda.<alvo>.t e .d
export const ALVOS_DO_PASSO = {
  1: ['idade_entrada', 'entrar_email', 'entrar_google', 'entrar_senha', 'entrar_criar', 'esqueci_email'], 2: ['nome', 'apelido', 'sugestoes', 'lingua', 'idade', 'continuar'], 3: ['pet'], 4: ['termos'],
  5: ['roteiro', 'importar'], 6: ['meta'], 7: ['telegram'], 8: ['pronto'],
};

// ---- o passo em que a pessoa está (guardado no aparelho; só quem acabou de criar a conta tem um) ----
export function lerPasso(armazem = globalThis.localStorage) {
  try { const n = Number(armazem.getItem(CHAVE)); return n >= 5 && n <= TOTAL ? n : null; } catch (e) { return null; }
}
export function guardarPasso(n, armazem = globalThis.localStorage) {
  try { if (n >= 5 && n <= TOTAL) armazem.setItem(CHAVE, String(n)); else armazem.removeItem(CHAVE); } catch (e) { /* sem armazenamento: o assistente só vale até recarregar */ }
}
export const terminar = (armazem = globalThis.localStorage) => { guardarPasso(null, armazem); try { armazem.removeItem(DESTINO); armazem.removeItem(CANCELADO); } catch (e) { /* sem armazenamento: nada a apagar */ } };
// Cancelar (#1157) encerra o assistente sem concluir: o passo fica guardado, a pílula e o destaque somem, e em Ajustes a pessoa continua ou marca como concluído.
export const cancelar = (armazem = globalThis.localStorage) => { try { armazem.setItem(CANCELADO, '1'); } catch (e) { /* sem armazenamento: a escolha vale só desta vez */ } };
export const retomar = (armazem = globalThis.localStorage) => { try { armazem.removeItem(CANCELADO); } catch (e) { /* sem armazenamento: nada a apagar */ } };
export const cancelado = (armazem = globalThis.localStorage) => { try { return !!lerPasso(armazem) && armazem.getItem(CANCELADO) === '1'; } catch (e) { return false; } };
export const guardarDestino = (d, armazem = globalThis.localStorage) => { try { armazem.setItem(DESTINO, d === 'console' ? 'console' : 'painel'); } catch (e) { /* sem armazenamento: a escolha vale só desta vez */ } };
export const lerDestino = (armazem = globalThis.localStorage) => { try { return armazem.getItem(DESTINO) === 'console' ? 'console' : 'painel'; } catch (e) { return 'painel'; } };

// O passo 7 (Telegram) é pulado quando já está ligado: volta ao 6 se a pessoa vinha do 8, senão vai ao 8. Só vale para um passo pedido de fora (pílula, voltar, avançar).
export const passoPedido = (n, atual, telegramLigado) => (n === 7 && telegramLigado ? (atual > 7 ? 6 : 8) : n);

// ---- as telas dos passos 5 a 8 ----
const pontos = (n) => `<div class="passos" role="img" aria-label="${n}/${TOTAL}">${Array.from({ length: TOTAL }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
const palco = (k, cor, svg = null, classe = '') => `<div class="as-palco${classe}" aria-hidden="true"><span class="as-brilho b1"></span><span class="as-brilho b2"></span><span class="as-brilho b3"></span>${svg || icone(k, cor)}</div>`;
const cabeca = (passo, t) => `<div class="as-topo">${pontos(passo)}<button class="as-ajuda" data-acao="as_ajuda" aria-label="${esc(t('app.assistente.ajuda_rotulo'))}">?</button></div>`;
const pe = (passo, t, depois = true) => `<div class="as-pe">${depois ? `<button class="btn discreto sm" data-acao="as_depois">${esc(t('app.assistente.depois'))}</button>` : ''}${passo > 5 ? `<button class="btn discreto sm" data-acao="as_voltar">${esc(t('app.geral.voltar'))}</button>` : ''}</div>`;
const SUGESTOES = { livros: [6, 12, 24, 52], paginas: [2000, 5000, 10000, 20000] };

// ctx: { nome, meta: { tipo, valor } | null, metaAtual: bool, roteiros: n, tg: { ligado, esperando }, pet: bool, fez: { roteiro, meta, tg } }
export function htmlPasso(passo, ctx, t, num = String) {
  if (passo === 5) return `${cabeca(5, t)}${palco('estante', '#ffd23f')}<h1>${esc(t('app.assistente.p5.t'))}</h1><p class="fraco">${esc(t('app.assistente.p5.texto'))}</p>
    <div class="as-escolhas">
      <button class="as-opcao" data-alvo="roteiro" data-acao="as_roteiro">${icone('roteiro', '#ffd23f')}<b>${esc(t('app.assistente.p5.montar_t'))}</b><small>${esc(t('app.assistente.p5.montar_s'))}</small></button>
      <button class="as-opcao" data-alvo="importar" data-acao="as_importar">${icone('baixar', '#7bd88f')}<b>${esc(t('app.assistente.p5.importar_t'))}</b><small>${esc(t('app.assistente.p5.importar_s'))}</small></button>
    </div>${pe(5, t)}`;
  if (passo === 6) {
    const m = ctx.meta || { tipo: 'livros', valor: '' }, lista = SUGESTOES[m.tipo] || SUGESTOES.livros;
    return `${cabeca(6, t)}${palco('mapa', '#7bd88f')}<h1>${esc(t('app.assistente.p6.t'))}</h1><p class="fraco">${esc(t('app.assistente.p6.texto'))}</p>
    <div data-alvo="meta" class="as-meta"><div class="seg" role="group">${['livros', 'paginas'].map((k) => `<button aria-pressed="${m.tipo === k}" data-acao="as_meta_tipo" data-arg="${k}">${esc(t('app.assistente.p6.' + k))}</button>`).join('')}</div>
      <div class="as-sugestoes">${lista.map((v) => `<button class="chip" aria-pressed="${Number(m.valor) === v}" data-acao="as_meta_valor" data-arg="${esc(v)}">${esc(num(v))}</button>`).join('')}</div>
      <label class="campo"><span class="rot">${esc(t('app.assistente.p6.ou'))}</span><input class="lcdin" data-campo="as_meta" type="number" min="1" max="${maximoDa('ano', m.tipo)}" step="1" inputmode="numeric" value="${esc(m.valor === '' ? '' : String(m.valor))}"></label></div>
    <button class="btn cheio" data-acao="as_meta_ok" ${metaValida(m) ? '' : 'disabled'}>${esc(t('app.assistente.p6.salvar'))}</button>${pe(6, t)}`;
  }
  if (passo === 7) {
    const tg = ctx.tg || {};
    return `${cabeca(7, t)}${palco('telegram', '#2aabee', ICONE_TG, ' tg')}<h1>${esc(t('app.assistente.p7.t'))} <span class="as-tag">${esc(t('app.assistente.p7.tag'))}</span></h1><p class="fraco">${esc(t('app.assistente.p7.texto'))}</p>
    ${tg.ligado ? '' : `<div class="as-conversa" role="img" aria-label="${esc(t('app.assistente.p7.ex_rotulo'))}"><p class="bal voce">${esc(t('app.assistente.p7.ex_voce'))}</p><p class="bal bot">${esc(t('app.assistente.p7.ex_bot'))}</p></div>`}
    <div class="as-tg-bloco" data-alvo="telegram">${tg.ligado ? `<div><span class="st on">${esc(t('app.perfil.telegram_sim'))}</span></div><div class="btn tg cheio as-tg-btn" role="status" aria-label="${esc(t('app.assistente.p7.ligado'))}">${ICONE_TG}Telegram</div><button class="btn cheio" data-acao="as_depois">${esc(t('app.geral.continuar'))}</button>`
      : `<button class="btn tg cheio as-tg-btn" data-acao="as_tg" ${tg.esperando ? 'aria-busy="true"' : ''}>${ICONE_TG}${esc(t(tg.esperando ? 'app.assistente.p7.esperando' : 'app.assistente.p7.conectar'))}</button>${tg.esperando ? `<p class="fraco" role="status">${esc(t(tg.demora ? 'app.assistente.p7.demora' : 'app.assistente.p7.esperando_texto'))}</p>` : ''}`}</div>
    ${tg.ligado ? '' : pe(7, t)}`;
  }
  const f = ctx.fez || {}, linha = (ok, k) => `<li class="${ok ? 'ok' : ''}"><span aria-hidden="true">${ok ? '✓' : '·'}</span>${esc(t('app.assistente.p8.' + k + (ok ? '_ok' : '_depois')))}</li>`;
  return `${cabeca(8, t)}<div class="as-festa" aria-hidden="true">${emblema({ largura: 80, animado: true })}</div><h1>${esc(t('app.assistente.p8.t', { nome: ctx.nome || '' }))}</h1><p class="fraco">${esc(t('app.assistente.p8.texto'))}</p>
    <ul class="as-lista" data-alvo="pronto">${linha(true, 'conta')}${linha(f.roteiro, 'roteiro')}${linha(f.meta, 'meta')}${linha(f.tg, 'tg')}</ul>
    <button class="btn cheio" data-acao="as_fim">${esc(t(ctx.pet ? 'app.assistente.p8.ir_console' : 'app.assistente.p8.ir_painel'))}</button>${pe(8, t, false)}`;
}

export const pilula = (passo, t) => `<button id="asPill" class="as-pill" data-acao="as_retomar">${emblema({ largura: 24 })}${esc(t('app.assistente.pilula', { n: passo, total: TOTAL }))}<b aria-hidden="true">›</b></button>`;

// O destaque do assistente pendente (#1157): fundo escurecido que não fecha ao toque, com Continuar (volta ao passo) e Cancelar.
export const destaque = (passo, t) => `<div id="asDestaque" class="as-destaque"><div class="as-dlg" role="alertdialog" aria-modal="true" aria-labelledby="asDlgT" aria-describedby="asDlgD">
  <h2 id="asDlgT" tabindex="-1">${esc(t('app.assistente.destaque.t'))}</h2><p id="asDlgD">${esc(t('app.assistente.destaque.d', { n: passo, total: TOTAL }))}</p>
  <button class="as-pill as-pill-dlg" data-acao="as_retomar">${emblema({ largura: 24 })}${esc(t('app.assistente.destaque.continuar'))}<b aria-hidden="true">›</b></button>
  <button class="btn discreto cheio" data-acao="as_cancelar_abrir">${esc(t('app.assistente.destaque.cancelar'))}</button>
  <p id="asDlgEscolha" class="as-escolha" role="status" aria-live="polite"></p></div></div>`;   // vazia até a pessoa tocar fora ou apertar Esc (texto injetado: o leitor de tela anuncia)

// ---- o guia [?] do passo (formato do tutorial.js) ----
const visivel = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
export function passosDoGuia(passo, t, doc = document) {
  const passos = [], usados = new Set();
  for (const a of ALVOS_DO_PASSO[passo] || []) {
    const el = doc.querySelector(`[data-alvo="${a}"]`); if (!visivel(el) || usados.has(el)) continue;
    usados.add(el);
    passos.push({ alvo: () => el, titulo: t(`app.assistente.ajuda.${a}.t`), texto: t(`app.assistente.ajuda.${a}.d`), get lado() { return el.getBoundingClientRect().top < (doc.defaultView ? doc.defaultView.innerHeight : 800) / 2 ? 'baixo' : 'cima'; } });
  }
  return passos;
}
