// FlipKin · moderação: pausar e liberar o ENVIO de cartuchos de uma conta (Issue #1758). Só marca manual do dono, reversível.
// A pessoa continua entrando, vendo, exportando e apagando os dados. Os diálogos são de admin_dialogo.mjs.
// #2223 (termos, item 5a): a pausa tem prazo (30 dias, acaba sozinha, ou até revisão) e o servidor avisa a pessoa por e-mail;
// o resultado do envio (dados.email) aparece no aviso, para o dono avisar por outro caminho se o e-mail não saiu.
import { painelAdmin } from './banco.js?v=7eaf03b';
import { esc, dataDia } from './admin_vis.mjs?v=7eaf03b';
import { t } from './textos.js?v=7eaf03b';
import { abrirDialogo } from './admin_dialogo.mjs?v=7eaf03b';
import { faixa, passo } from './admin_moderacao_vis.mjs?v=7eaf03b';

export const TETO_NOTA = 280;
export const E = { bloqueados: {}, aviso: null, aoMudar: () => {} };
const ESTADOS_EMAIL = ['enviado', 'simulado', 'falhou', 'sem_email'];
// Termos, item 5a: a pausa vale sobre um cartucho oculto em vigor, com o motivo confirmado pelo dono (é o que vai no e-mail, não o de quem
// denunciou); 30 dias só a partir da segunda violação em 12 meses; antes da terceira, até revisão só no caso grave, que o dono aponta pelo
// motivo (GRAVES). Os outros motivos não pausam na primeira e, na segunda, só por 30 dias.
// O servidor recusa o resto com sem_oculto, motivo ou passo.
export const MOTIVOS = ['direito_autoral', 'dados_pessoais', 'ofensivo', 'outro'];
// Os casos graves do item 5a e a lista da pausa, em que 'ofensivo' e 'outro' dizem só o que não é grave.
export const GRAVES = ['ilegal', 'ameaca', 'dados_pessoais', 'golpe'];
export const MOTIVOS_PAUSA = ['direito_autoral', 'ofensivo', 'outro', ...GRAVES];
const ERROS_PAUSA = ['sem_oculto', 'passo', 'motivo'];
// Frase sobre o e-mail de aviso ao remetente ('' quando o servidor não mandou nenhum).
export const fraseEmail = (d) => (d && ESTADOS_EMAIL.includes(d.email) ? t('app.adm.mod_email.' + d.email) : '');

export const nomeDe = (x) => (x && (x.nome || x.apelido)) || t('app.adm.env.sem_nome');
export const bloqueada = (id) => !!E.bloqueados[id];
export const frase = (s) => s.charAt(0).toUpperCase() + s.slice(1);   // "esta pessoa" no começo da frase
export const comNome = (chave, nome, mais = {}) => frase(t(chave, { nome, ...mais }));

// "2ª violação em 12 meses" até a terceira; depois, a conta ("4 violações em 12 meses").
export const violacao = (n) => (n >= 1 && n <= 3 ? t('app.adm.mod.violacao_' + n) : t('app.adm.mod.violacoes', { n }));
export const pausaAte = (b) => (b.ate ? t('app.adm.env.pausado_ate', { data: dataDia(b.ate) }) : t('app.adm.env.pausado_revisao'));

// Selo e botão que entram na célula da pessoa na tabela de Pessoas.
export function celula(x, desabilitado = false) {
  const b = E.bloqueados[x.id], nome = nomeDe(x), dis = desabilitado ? ' disabled' : '';
  const selo = b ? `<br><span class="chip">${esc(pausaAte(b))}</span>` : '';
  const botao = b
    ? `<button type="button" class="btn discreto" data-env-desbloquear="${esc(x.id)}"${dis} aria-label="${esc(t('app.adm.env.desbloquear_aria', { nome }))}">${esc(t('app.adm.env.desbloquear'))}</button>`
    : `<button type="button" class="btn discreto" data-env-bloquear="${esc(x.id)}"${dis} aria-label="${esc(t('app.adm.env.bloquear_aria', { nome }))}">${esc(t('app.adm.env.bloquear'))}</button>`;
  return `${selo}<br>${botao}`;
}
// O resultado da pausa pedida em Pessoas (na aba Moderação ele aparece no alto da subaba).
const botaoReler = () => `<button type="button" class="mod-tx" data-env-reler="1">${esc(t('app.adm.p_tentar'))}</button>`;
export const htmlAviso = () => (E.aviso ? faixa({ ...E.aviso, botoes: E.aviso.reler ? botaoReler() : '' }) : '');

const radio = (grupo, valor, rotulo, sub = '') => `<label class="op"><input type="radio" name="${esc(grupo)}" value="${esc(valor)}"><span><b>${esc(rotulo)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></label>`;
// Sem caso grave, a pausa da segunda violação é sempre de 30 dias.
const soTrinta = (n, motivo) => n === 2 && !!motivo && !GRAVES.includes(motivo);
// O prazo que vale ('30' ou '' = até revisão); null = falta escolher. Na primeira violação só existe até revisão.
export const prazoDe = (n, motivo, marcado) => (n < 2 ? '' : soTrinta(n, motivo) ? '30' : marcado ?? null);
const rotuloOk = (prazo) => t(prazo === null ? 'app.adm.env.bloquear' : prazo === '30' ? 'app.adm.env.ok_30' : 'app.adm.env.ok_revisao');

// Motivo que vai no e-mail, sempre confirmado pelo dono e sem escolha pronta (Ocultar e Pausar). pausa = o número da violação: na primeira, só os casos graves.
export const campoMotivo = ({ pausa = null, dica = '' } = {}) => `<fieldset id="env-motivos"${dica ? ' aria-describedby="env-dica"' : ''}><legend>${esc(t('app.adm.env.motivo'))}</legend>${dica ? `<p id="env-dica">${esc(dica)}</p>` : ''}<div class="mod-ops">${(pausa === null ? MOTIVOS : pausa < 2 ? GRAVES : MOTIVOS_PAUSA).map((m) => radio('env-motivo', m, t((pausa === null ? 'app.adm.den.motivo.' : 'app.adm.env.mot.') + m))).join('')}</div></fieldset>`;
export const escolhido = (dlg, grupo) => dlg.querySelector(`input[name="${grupo}"]:checked`);
export function faltaMotivo(dlg) {
  if (escolhido(dlg, 'env-motivo')) return '';
  dlg.querySelector('input[name="env-motivo"]').focus(); return t('app.adm.env.erro_motivo');
}
const prazoAtual = (dlg, n) => prazoDe(n, escolhido(dlg, 'env-motivo')?.value, escolhido(dlg, 'env-prazo')?.value);

export function corpoPausa(nome, n, agora = Date.now()) {
  const data = dataDia(new Date(agora + 30 * 864e5).toISOString()), texto = comNome('app.adm.env.texto', nome);
  const efeito = (id, tit, fim) => `<div class="mod-efeito" id="${esc(id)}"${n < 2 ? '' : ' hidden'}><h4>${esc(tit)}</h4><p>${esc(texto)} ${esc(fim)}</p></div>`;
  const prazo = n < 2 ? efeito('env-revisao', t('app.adm.env.efeito_revisao'), t('app.adm.env.texto_revisao'))
    : `<fieldset id="env-prazos"><legend>${esc(t('app.adm.env.prazo'))}</legend><div class="mod-ops">${radio('env-prazo', '30', t('app.adm.env.prazo_30'), t('app.adm.env.prazo_30_ate', { data }))}${radio('env-prazo', '', t('app.adm.env.prazo_revisao'), n === 2 ? t('app.adm.env.prazo_grave') : comNome('app.adm.env.prazo_pedir', nome))}</div></fieldset>
    <p id="env-texto">${esc(texto)}</p>${efeito('env-trinta', t('app.adm.env.efeito_30', { data }), t('app.adm.env.texto_30'))}`;
  return `${passo(n, violacao(n), t('app.adm.env.passo_' + (n < 2 ? 1 : Math.min(n, 3))))}${campoMotivo({ pausa: n })}${prazo}
    <button type="button" class="mod-tx mod-nota" id="env-nota-abrir" aria-expanded="false" aria-controls="env-nota-bloco">${esc(t('app.adm.env.nota_abrir'))}</button>
    <div id="env-nota-bloco" hidden><label for="env-nota">${esc(t('app.adm.env.nota'))}</label><textarea id="env-nota" maxlength="${TETO_NOTA}" rows="3"></textarea></div>`;
}

// Resultado do servidor → aviso (e se a marca mudou). { ok } ou { erro } (nao_bloqueada conta como já desfeito).
export function efeito(modo, nome, d) {
  const ok = d && (d.ok || (modo === 'desbloquear' && d.erro === 'nao_bloqueada'));
  if (!ok) return { aviso: { erro: true, titulo: '', texto: t(modo === 'bloquear' && d && ERROS_PAUSA.includes(d.erro) ? 'app.adm.env.erro_' + d.erro : 'app.adm.env.erro') }, mudou: false };
  const k = modo === 'bloquear' ? 'bloqueado' : 'liberado';
  return { aviso: { titulo: t('app.adm.env.' + k + '_t', { nome }), texto: [comNome('app.adm.env.' + k + '_d', nome), fraseEmail(d)].filter(Boolean).join(' ') }, mudou: true };
}

export async function carregarBloqueados(acesso) {
  const r = await painelAdmin(acesso, { secao: 'envios_bloqueados' }), m = {};
  for (const b of (r && r.dados) || []) m[b.pessoa] = b;
  E.bloqueados = m;
}

// Chama o servidor pelo diálogo. aoFim(aviso, pessoa) guarda o resultado e redesenha; devolve o seletor que recebe o foco.
async function mandar(corpo, modo, a, { acesso, naoDono, aoFim }) {
  let r;
  try { r = await painelAdmin(acesso, corpo); } catch (e) { if (e && (e.codigo === 'acao' || e.status === 403)) { naoDono(); return null; } return { erro: t('app.adm.env.erro') }; }
  const ef = efeito(modo, a.nome, r && r.dados);
  if (!ef.mudou) return { erro: ef.aviso.texto };
  // A mudança já valeu: se só a releitura falhar, a marca é ajustada aqui, confirma a decisão e oferece nova leitura (#2502).
  let reler = false;
  try { await carregarBloqueados(acesso); } catch (e) {
    if (e && (e.codigo === 'acao' || e.status === 403)) { naoDono(); return null; }
    reler = true;
    if (modo === 'bloquear') E.bloqueados[a.pessoa] = { pessoa: a.pessoa, ate: (r.dados && r.dados.ate) || null }; else delete E.bloqueados[a.pessoa];
  }
  const av = reler ? { ...ef.aviso, textoOk: ef.aviso.texto, texto: `${ef.aviso.texto} ${t('app.adm.mod.recarga_pos_acao')}`, reler: true } : ef.aviso;
  return { foco: aoFim(av, a.pessoa) };
}
// a = { pessoa, nome, n (violações em 12 meses), volta }
export function abrirPausa(a, ctx) {
  abrirDialogo({
    titulo: t('app.adm.env.titulo', { nome: a.nome }), corpo: corpoPausa(a.nome, a.n), ok: rotuloOk(prazoDe(a.n)), perigo: true, volta: a.volta, foco: 'input[name="env-motivo"]',
    ligar: (dlg, mudarOk) => {
      // Com o prazo já decidido pelos termos (segunda violação sem caso grave), a escolha dá lugar ao prazo que vai valer.
      for (const i of dlg.querySelectorAll('input[type="radio"]')) i.addEventListener('change', () => {
        if (a.n >= 2) { const so = soTrinta(a.n, escolhido(dlg, 'env-motivo')?.value); for (const [id, some] of [['env-prazos', so], ['env-texto', so], ['env-trinta', !so]]) dlg.querySelector('#' + id).hidden = some; }
        mudarOk(rotuloOk(prazoAtual(dlg, a.n)));
      });
      const b = dlg.querySelector('#env-nota-abrir'), bloco = dlg.querySelector('#env-nota-bloco');
      b.onclick = () => { bloco.hidden = !bloco.hidden; b.setAttribute('aria-expanded', String(!bloco.hidden)); if (!bloco.hidden) dlg.querySelector('#env-nota').focus(); };
    },
    valido: (dlg) => {   // sem motivo confirmado, ou sem prazo, não pausa
      const falta = faltaMotivo(dlg); if (falta || prazoAtual(dlg, a.n) !== null) return falta;
      dlg.querySelector('input[name="env-prazo"]').focus(); return t('app.adm.env.erro_prazo');
    },
    fazer: (dlg) => mandar({ secao: 'envio_bloquear', pessoa: a.pessoa, dias: prazoAtual(dlg, a.n) === '30' ? 30 : null, motivo: escolhido(dlg, 'env-motivo').value, nota: dlg.querySelector('#env-nota').value.trim() || undefined }, 'bloquear', a, ctx),
  });
}
export function abrirLiberar(a, ctx) {
  abrirDialogo({
    titulo: t('app.adm.env.desbloquear_titulo', { nome: a.nome }), ok: t('app.adm.env.desbloquear'), volta: a.volta,
    corpo: `<ul><li>${esc(comNome('app.adm.env.desbloquear_1', a.nome))}</li><li>${esc(t('app.adm.env.desbloquear_2'))}</li></ul>`,
    fazer: () => mandar({ secao: 'envio_desbloquear', pessoa: a.pessoa }, 'desbloquear', a, ctx),
  });
}
