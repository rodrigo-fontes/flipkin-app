// FlipKin · pedido de revisão pela moderação do país do autor e da capa (Issue #907). Módulo próprio: telas.js e app.js passam de 150 KB.
// O dado automático fica; quem reclama cria um pedido pendente e vê "em revisão" até o administrador decidir.
import { t } from './textos.js?v=87baad1';
import { esc } from './ui.js?v=87baad1';
import { revisaoDoBanco } from './banco.js?v=87baad1';
import { PADRAO } from './recursos.mjs?v=87baad1';

const chave = (livro, tipo) => livro + ':' + tipo;
// Estado da pessoa: pendentes { 'livro:tipo': true } e a última mensagem { livro, tipo, ok, texto }.
export const revisao = { pendentes: {}, msg: null };

// Bloco da ficha: só com banco e livro da pessoa. O botão do país só existe se a obra tem país (o que se contesta).
export function revisaoBloco(l, comPais) {
  if (!PADRAO.moderacaoRevisoes) return '';
  const um = (tipo) => revisao.pendentes[chave(l.id, tipo)]
    ? `<p class="fraco revisao-em" data-revisao-em="${tipo}">${esc(t('app.revisao.em_revisao_' + tipo))}</p>`
    : `<button class="btn discreto cheio" data-acao="revisao_pedir" data-arg="${esc(l.id)}:${tipo}" aria-label="${esc(t('app.revisao.rotulo_' + tipo))}">${esc(t('app.revisao.botao_' + tipo))}</button>`;
  const m = revisao.msg && revisao.msg.livro === l.id ? revisao.msg : null;
  return `<section class="cartao revisao" data-revisao="${esc(l.id)}">${comPais ? um('pais') : ''}${um('capa')}<p class="fraco" role="status" aria-live="polite">${m ? esc(m.texto) : ''}</p></section>`;
}

// Toque: marca como pendente na hora (retorno imediato), chama o servidor e desfaz com erro se falhar. `refazer` redesenha a ficha aberta.
export async function pedirRevisao(acesso, arg, refazer) {
  if (!PADRAO.moderacaoRevisoes) return;
  const [livro, tipo] = String(arg).split(':');
  if (!livro || (tipo !== 'pais' && tipo !== 'capa')) return;
  const k = chave(livro, tipo);
  if (revisao.pendentes[k]) return;
  revisao.pendentes[k] = true; revisao.msg = { livro, tipo, ok: true, texto: t('app.revisao.ok_' + tipo) }; refazer();
  try {
    const r = await revisaoDoBanco(acesso, { op: 'pedir', livro, tipo });
    if (!r || r.erro) throw new Error((r && r.erro) || 'x');
  } catch {
    delete revisao.pendentes[k]; revisao.msg = { livro, tipo, ok: false, texto: t('app.revisao.erro') };
  }
  refazer();
}

// Ao abrir a ficha: busca o que está pendente (os pedidos continuam valendo depois de fechar o app).
export async function carregarRevisoes(acesso, refazer) {
  if (!PADRAO.moderacaoRevisoes) return;
  try {
    const r = await revisaoDoBanco(acesso, { op: 'minhas' });
    const novos = {}; for (const p of (r && r.pendentes) || []) novos[chave(p.livro, p.tipo)] = true;
    const mudou = JSON.stringify(Object.keys(novos).sort()) !== JSON.stringify(Object.keys(revisao.pendentes).sort());
    revisao.pendentes = novos; if (mudou) refazer();
  } catch { /* sem rede: fica o que já se sabe */ }
}

// Troca só o bloco na ficha aberta (a sinopse que já chegou não se perde). Sem ficha aberta desse livro, não faz nada.
export function redesenharBloco(livro, comPais) {
  const el = [...document.querySelectorAll('[data-revisao]')].find((x) => x.dataset.revisao === livro.id);
  if (el) el.outerHTML = revisaoBloco(livro, comPais);
}
