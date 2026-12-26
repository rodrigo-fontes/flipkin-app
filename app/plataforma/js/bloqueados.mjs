// FlipKin · Bloqueios (Issue #2223), subtela de Mais aberta pelos Recebidos: quem a pessoa recusou e bloqueou, com Desbloquear.
// O servidor devolve o primeiro nome de quem enviou (o mesmo que aparecia na caixa) e o id do bloqueio, nunca o id da outra pessoa.
// Desbloquear só deixa a pessoa enviar de novo: o que foi recusado na hora do bloqueio não volta.
import { t, num, data } from './textos.js?v=7eaf03b';
import { esc } from './ui.js?v=7eaf03b';

export const listaDeBloqueados = (r) => (r && Array.isArray(r.bloqueados) ? r.bloqueados.filter((x) => x && typeof x.id === 'string') : []);
// v = { lista (null = ainda não leu), erro, fazendo (id do bloqueio sendo desfeito) }
export const novosBloqueios = () => ({ lista: null, erro: false, fazendo: null });
export const subBloqueios = (v) => (!v || v.erro || !v.lista ? '' : v.lista.length ? t('app.bloqueados.sub', { n: num(v.lista.length) }, v.lista.length) : t('app.bloqueados.sub_nenhuma'));

const PESSOA = '<svg viewBox="0 0 10 10" aria-hidden="true"><path fill="#c9c2ff" fill-rule="evenodd" d="M3 0h4v1h1v3H7v1H3V4H2V1h1zM1 6h8v1h1v3H0V7h1z"/></svg>';
const voltar = () => `<button class="btn sm sec" data-acao="bloqueios_voltar">${esc(t('app.bloqueados.voltar'))}</button>`;
const cartao = (tit, frase, botao, extra = '') => `<section class="vazio bloq-vazio"${extra}>${PESSOA}<h2 class="forte">${esc(tit)}</h2><p class="fraco">${esc(frase)}</p>${botao}</section>`;

function linha(x, fazendo) {
  const nome = x.nome || t('app.bloqueados.sem_nome'), meu = fazendo === x.id;
  return `<li class="bloq-linha"><span class="bloq-ini" aria-hidden="true">${x.nome ? esc([...x.nome][0].toUpperCase()) : PESSOA}</span><span class="bloq-txt"><b>${esc(nome)}</b>${x.em ? `<small>${esc(t('app.bloqueados.desde', { data: data(x.em, 'diames') }))}</small>` : ''}</span><button class="btn sm sec" id="bloq-${esc(x.id)}" data-acao="cart_desbloquear" data-arg="${esc(x.id)}" aria-label="${esc(x.nome ? t('app.bloqueados.desbloquear_aria', { nome }) : t('app.bloqueados.desbloquear_sem_nome'))}"${fazendo ? ' disabled' : ''}${meu ? ' aria-busy="true"' : ''}>${esc(t(meu ? 'app.bloqueados.desbloqueando' : 'app.bloqueados.desbloquear'))}</button></li>`;
}
export function telaBloqueios(v) {
  if (!v || (!v.lista && !v.erro)) return `<p class="bloq-intro" role="status">${esc(t('app.bloqueados.carregando'))}</p>`;
  if (v.erro) return cartao(t('app.bloqueados.erro_ler'), t('app.bloqueados.erro_ler_d'), `<button class="btn sm" data-acao="bloqueios_ler">${esc(t('app.bloqueados.tentar'))}</button>`, ' role="alert"');
  if (!v.lista.length) return cartao(t('app.bloqueados.vazio'), t('app.bloqueados.vazio_d'), voltar());
  return `<p class="bloq-intro">${esc(t('app.bloqueados.explica'))}</p><ul class="cartao bloq-lista">${v.lista.map((x) => linha(x, v.fazendo)).join('')}</ul>`;
}
