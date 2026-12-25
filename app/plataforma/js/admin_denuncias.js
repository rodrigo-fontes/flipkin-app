// FlipKin · moderação: fila de denúncias de cartucho (Issue #1758). Bloco próprio (#denuncias-raiz), fora do redesenho do painel.
// Decisões do dono: Ocultar (o remetente deixa de enviar aquele roteiro e os links param) ou Manter (encerra só aquela denúncia).
// A meta de resposta (7 dias) é interna: aparece só aqui, nunca para quem denuncia.
import { painelAdmin } from './banco.js?v=3611c55';
import { esc, dataHora, vazio } from './admin_vis.mjs?v=3611c55';
import { icoSecao } from './admin_icones.mjs?v=3611c55';
import { t } from './textos.js?v=3611c55';
import { abrir as abrirEnvio, desenharEnvio, bloqueada } from './admin_envio.js?v=3611c55';

export const META_DIAS = 7;
const MOTIVOS = ['direito_autoral', 'dados_pessoais', 'ofensivo', 'outro'];
export const D = { itens: null, erro: '', aviso: null, confirmando: null, fazendo: false };

const motivo = (m) => t('app.adm.den.motivo.' + (MOTIVOS.includes(m) ? m : 'outro'));
const quem = (x) => x.de_nome || t('app.adm.den.removido');
const titulo = (x) => (x.amostra && x.amostra.nome) || t('app.adm.den.removido');

// A amostra guardada na hora da denúncia: livros e trechos (nota ou citação), com limite para a fila continuar leve.
function amostra(a) {
  if (!a) return `<p class="fraco">${esc(t('app.adm.den.sem_amostra'))}</p>`;
  const livros = (a.livros || []).slice(0, 10).map((l) => `<li>${esc([l.titulo, l.autor].filter(Boolean).join(' · '))}</li>`).join('');
  const trechos = (a.trechos || []).slice(0, 5).map((x) => `<blockquote class="citacao"><p class="fraco">${esc(t('app.adm.den.trecho_' + (x.tipo === 'nota' ? 'nota' : 'citacao')))}</p><p>${esc(String(x.texto || '').slice(0, 300))}</p></blockquote>`).join('');
  return `<details class="tab"><summary>${esc(t('app.adm.den.ver_conteudo'))}</summary>${livros ? `<ul>${livros}</ul>` : ''}${trechos}</details>`;
}

function item(x) {
  const atrasada = Number(x.dias) >= META_DIAS, n = Number(x.outras) || 0, nome = titulo(x);
  const decidir = D.confirmando === x.id
    ? `<div class="aviso" role="group" aria-label="${esc(t('app.adm.den.confirmar_aria', { titulo: nome }))}"><p>${esc(t('app.adm.den.ocultar_confirma'))}</p>
        <div class="linha"><button class="btn" data-den="${esc(x.id)}:ocultar" ${D.fazendo ? 'disabled' : ''}>${esc(t('app.adm.den.ocultar'))}</button>
        <button class="btn discreto" data-den-voltar="1">${esc(t('app.adm.den.voltar'))}</button></div></div>`
    : `<div class="linha"><button class="btn" data-den-pedir="${esc(x.id)}" aria-label="${esc(t('app.adm.den.ocultar_aria', { titulo: nome }))}">${esc(t('app.adm.den.ocultar'))}</button>
       <button class="btn sec" data-den="${esc(x.id)}:descartar" ${D.fazendo ? 'disabled' : ''} aria-label="${esc(t('app.adm.den.manter_aria', { titulo: nome }))}">${esc(t('app.adm.den.manter'))}</button></div>`;
  const chips = [n ? t('app.adm.den.contagem', { n: n + 1 }) : '', atrasada ? t('app.adm.den.passou_meta', { dias: META_DIAS }) : '', x.envio_bloqueado ? t('app.adm.den.envio_ja_bloqueado') : ''].filter(Boolean).map((c) => `<span class="chip">${esc(c)}</span>`).join(' ');
  return `<article class="cartao den"><h3>${esc(nome)}</h3>
    <p class="fraco">${esc(t('app.adm.den.de', { nome: quem(x) }))} · ${esc(motivo(x.motivo))} · ${esc(dataHora(x.criado_em))}</p>
    ${chips ? `<p>${chips}</p>` : ''}${x.texto ? `<p>${esc(x.texto)}</p>` : ''}${amostra(x.amostra)}
    ${decidir}</article>`;
}

// Depois de Ocultar: oferece a segunda etapa (bloquear os envios de quem enviou), a menos que a conta já esteja bloqueada ou removida.
function oferta() {
  const o = D.aviso && D.aviso.oferta; if (!o || !o.pessoa || bloqueada(o.pessoa)) return '';
  return ` <button type="button" class="btn sec" data-den-bloquear="${esc(o.pessoa)}" data-nome="${esc(o.nome)}">${esc(t('app.adm.env.oferta', { nome: o.nome }))}</button>`;
}

export function html() {
  const cab = `<section><h2>${icoSecao('denuncias')}${esc(t('app.adm.den.titulo'))}</h2>`;
  if (D.itens === null) return `${cab}${vazio(D.erro || t('app.adm.carregando'))}</section>`;
  return `${cab}${D.itens.length ? `<p class="fraco intro">${esc(t('app.adm.den.intro', { dias: META_DIAS }))}</p>` : ''}
    <div class="aviso${D.aviso && D.aviso.erro ? ' erro' : ''}" role="status" aria-live="polite">${D.aviso ? `<b>${esc(D.aviso.titulo)}</b> ${esc(D.aviso.texto)}` : ''}${oferta()}</div>
    ${D.itens.length ? `<div class="pilha">${D.itens.map(item).join('')}</div>` : vazio(t('app.adm.den.nenhuma'))}</section>`;
}

// Resultado de uma decisão: devolve o aviso a mostrar e se a denúncia sai da fila.
export function efeitoDaDecisao(decisao, x, d) {
  if (!d || (d.erro && d.erro !== 'denuncia')) return { aviso: { erro: true, titulo: '', texto: t('app.adm.den.erro_decidir') }, sai: false };
  if (decisao === 'ocultar') return { aviso: { titulo: t('app.adm.den.ocultado_t'), texto: t('app.adm.den.ocultado_d', { titulo: titulo(x) }), oferta: x.remetente ? { pessoa: x.remetente, nome: x.de_nome || t('app.adm.env.sem_nome') } : null }, sai: true };
  return { aviso: { titulo: '', texto: t('app.adm.den.mantido') }, sai: true };
}

export function desenharDenuncias(acesso, naoDono) {
  const raiz = document.getElementById('denuncias-raiz'); if (!raiz) return;
  raiz.innerHTML = html();
  const de = (e) => { if (e && e.codigo === 'acao') return naoDono(); D.aviso = { erro: true, titulo: '', texto: t('app.adm.den.erro_decidir') }; };
  for (const b of raiz.querySelectorAll('button[data-den-pedir]')) b.onclick = () => { D.confirmando = Number(b.dataset.denPedir); desenharDenuncias(acesso, naoDono); raiz.querySelector('[data-den$=":ocultar"]')?.focus(); };
  for (const b of raiz.querySelectorAll('button[data-den-bloquear]')) b.onclick = () => { abrirEnvio(b.dataset.denBloquear, b.dataset.nome, 'bloquear'); desenharEnvio(acesso, naoDono); };
  for (const b of raiz.querySelectorAll('button[data-den-voltar]')) b.onclick = () => { D.confirmando = null; desenharDenuncias(acesso, naoDono); raiz.querySelector('[data-den-pedir]')?.focus(); };
  for (const b of raiz.querySelectorAll('button[data-den]')) b.onclick = async () => {
    const [id, decisao] = b.dataset.den.split(':'), x = D.itens.find((i) => String(i.id) === id); if (!x || D.fazendo) return;
    D.fazendo = true; b.disabled = true;
    try {
      const r = await painelAdmin(acesso, { secao: 'denuncia_decidir', id: Number(id), decisao }), ef = efeitoDaDecisao(decisao, x, r && r.dados);
      D.aviso = ef.aviso; D.confirmando = null;
      if (ef.sai) { const l = await painelAdmin(acesso, { secao: 'denuncias' }); D.itens = (l && l.dados) || []; }   // Ocultar encerra outras do mesmo cartucho: relê a fila
    } catch (e) { de(e); }
    D.fazendo = false; desenharDenuncias(acesso, naoDono);
  };
}
export async function carregarDenuncias(acesso, naoDono) {
  try { const r = await painelAdmin(acesso, { secao: 'denuncias' }); D.itens = (r && r.dados) || []; D.erro = ''; }
  catch (e) { if (e && e.codigo === 'acao') return naoDono(); D.erro = t('app.adm.den.erro_carregar'); }
  desenharDenuncias(acesso, naoDono);
}
