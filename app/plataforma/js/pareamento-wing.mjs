import { t, linguaAtual } from './textos.js?v=19566d4';
import { urlPolitica } from './aviso_politica.mjs?v=19566d4';
import { esc } from './ui.js?v=19566d4';
import { campoCodigoHtml, normalizarCodigo } from './campo_codigo.mjs?v=19566d4';
import { assinaturaReader } from '../marca/logo.mjs?v=19566d4';

const texto = (chave) => t('app.pareamento.' + chave);
const codigoValido = /^[ACDEFGHJKMNPQRTUWXY23456789]{8}$/;
export const nomeAparelhoExibido = (nome) => nome === 'FlipKin Wing' ? 'FlipKin Reader' : nome;
export const normalizarCodigoWing = normalizarCodigo;

export const codigoWingValido = (valor) => codigoValido.test(normalizarCodigoWing(valor));

export function avisoDoPareamento(resposta) {
  switch (resposta?.situacao) {
    case 'invalido':
    case 'expirado':
    case 'bloqueado':
      return resposta.situacao;
    default:
      return 'falhou';
  }
}

export const aparelhosAtivos = (resposta) => Array.isArray(resposta?.aparelhos)
  ? resposta.aparelhos.filter((item) => item?.situacao === 'ativo' && typeof item.nome_aparelho === 'string')
  : [];

export function novoAparelhoConectado(ativos, anteriores, nome) {
  if (!Array.isArray(anteriores)) return null;
  return ativos.find((aparelho) => aparelho.nome_aparelho === nome && typeof aparelho.aparelho_id === 'string' &&
    !anteriores.some((anterior) => anterior.aparelho_id === aparelho.aparelho_id && anterior.pareado_em === aparelho.pareado_em)) || null;
}

function botao(chave, acao, discreto = false, primario = false, desativado = false, arg = '') {
  return `<button type="button" class="btn${discreto ? ' discreto' : ''}${primario ? ' pri' : ''}" data-acao="${acao}"${arg ? ` data-arg="${esc(arg)}"` : ''}${desativado ? ' disabled' : ''}>${esc(texto(chave))}</button>`;
}

// Passo em andamento (1 a 4); 5 = tudo feito. A sessão expirada não mostra passos.
const PASSO_DA_ETAPA = { entrada: 2, conferido: 3, confirmado: 4, conectado: 5 };
const casaDoPasso = (n, atual) => (n < atual ? 'feito' : n === atual ? 'atual' : '');
const marca = (n, atual) => (n < atual ? '✓' : String(n));

function guia(atual, conectado, icone) {
  const passos = [1, 2, 3, 4].map((n) => `<li class="${casaDoPasso(n, atual)}"${n === atual ? ' aria-current="step"' : ''}><span class="wing-n" aria-hidden="true">${marca(n, atual)}</span><span>${esc(texto('passo' + n))}</span></li>`).join('');
  return `<section class="cartao aj-cx wing-guia" aria-labelledby="wingComoT"><div class="wing-fig" aria-hidden="true">${icone('console', '#c9c2ff')}</div>
    <div class="aj-cab"><p class="rot" id="wingComoT">${esc(texto('como'))}</p>${selo(conectado)}</div>
    <ol class="wing-passos">${passos}</ol></section>`;
}
const selo = (conectado, extra = '') => `<span class="st${conectado ? ' on' : ''}${extra}">${esc(texto(conectado ? 'conectado' : 'nao_conectado'))}</span>`;
const faixa = (atual) => `<ol class="wing-faixa" aria-label="${esc(texto('como'))}">${[1, 2, 3, 4].map((n) => `<li class="${casaDoPasso(n, atual)}"${n === atual ? ' aria-current="step"' : ''}><span class="wing-n" aria-hidden="true">${marca(n, atual)}</span></li>`).join('')}</ol>
    ${atual <= 4 ? `<p class="fraco wing-passo-txt"><b>${esc(t('app.pareamento.passo_de', { n: atual }))}</b> · ${esc(texto('passo' + atual))}</p>` : ''}`;

export function telaPareamentoWing(estado, icone) {
  const s = estado || { etapa: 'entrada' };
  const atual = PASSO_DA_ETAPA[s.etapa] || 0;
  const aguardando = s.etapa === 'confirmado' && s.erro === 'aguardando_wing';
  const mensagem = s.erro && !aguardando ? `<p class="wing-erro" role="alert" id="wingCodigoErro"><span class="wing-x" aria-hidden="true">!</span><span>${esc(texto(s.erro))}</span></p>` : '';
  const volta = botao('voltar_ajustes', 'wing_ajustes', true);
  const cartao = (titulo, corpo, conectado = false, passos = true) => `<div class="wing-grade${passos ? '' : ' so-um'}">${passos ? guia(atual, conectado, icone) : ''}<section class="cartao aj-cx wing-etapa" aria-busy="${!!s.busy}">
    ${assinaturaReader()}<div class="aj-cab"><p class="rot">${esc(texto(titulo))}</p>${selo(conectado, ' so-estreito')}</div>
    ${passos ? faixa(atual) : ''}${corpo}${mensagem}<p class="fraco"><a href="${esc(urlPolitica(linguaAtual()))}" target="_blank" rel="noopener">${esc(t('app.pareamento.politica_link'))}</a></p></section></div>`;
  const aparelho = (nome) => `<div class="wing-aparelho wing-nome"><span class="ico">${icone('console', '#c9c2ff')}</span><div><small>${esc(texto('nome_aparelho'))}</small><b>${esc(nomeAparelhoExibido(nome) ?? '')}</b></div></div>`;
  const lista = Array.isArray(s.aparelhos) && s.aparelhos.length
    ? s.aparelhos
    : (s.nome ? [{ aparelho_id: s.aparelhoId, nome_aparelho: s.nome }] : []);
  const linhaAparelho = (item) => {
    const id = typeof item.aparelho_id === 'string' ? item.aparelho_id : '';
    const nome = nomeAparelhoExibido(item.nome_aparelho) ?? '';
    const confirmando = s.confirmandoDesconectar && s.aparelhoId === id;
    const acoes = confirmando
      ? `<p class="wing-aviso" role="alert"><span class="wing-x" aria-hidden="true">!</span><span>${esc(t('app.pareamento.desconectar_aviso', { nome }))}</span></p>
    <div class="aj-botoes">${s.busy ? botao('desconectando', 'wing_desconectar_confirmar', false, true, true) : botao('desconectar_confirmar', 'wing_desconectar_confirmar', false, true)}${botao('desconectar_cancelar', 'wing_desconectar_cancelar', true, false, !!s.busy)}</div>`
      : (id ? `<div class="aj-botoes">${botao('desconectar', 'wing_desconectar_abrir', true, false, !!s.busy, id)}</div>` : '');
    return `<li class="wing-aparelho"><div class="wing-nome"><span class="ico">${icone('console', '#c9c2ff')}</span><div><small>${esc(texto('nome_aparelho'))}</small><b>${esc(nome)}</b></div></div>${acoes}</li>`;
  };
  if (s.etapa === 'sessao') return cartao('abrir', `<p class="fraco">${esc(texto('sessao'))}</p><div class="aj-botoes">${volta}</div>`, false, false);
  if (s.etapa === 'conferido') return cartao('confirmar', `<p class="fraco">${esc(texto('conferir_nome'))}</p>
    ${aparelho(s.nome)}<p class="fraco">${esc(texto('conta'))}</p>
    <div class="aj-botoes">${s.busy ? '' : botao('conectar', 'wing_confirmar', false, true)}${s.busy ? '' : botao('voltar_codigo', 'wing_codigo', true)}</div>`);
  if (s.etapa === 'confirmado') return cartao('meu_aparelho', `${aparelho(s.nome)}
    <p class="fraco">${esc(texto('concluir_wing'))}</p>
    ${aguardando ? `<div class="wing-aguarda" role="status"><span class="wing-ping" aria-hidden="true"></span><div><b>${esc(texto('aguardando'))}</b><p class="fraco">${esc(texto('aguardando_wing'))}</p></div></div>` : ''}
    <div class="aj-botoes">${s.busy ? '' : botao('atualizar', 'wing_atualizar', false, true)}${volta}</div>`);
  if (s.etapa === 'conectado') {
    return cartao('meu_aparelho', `<p class="fraco">${esc(texto(lista.length > 1 ? 'varios' : 'sincronizar'))}</p>
    <ul class="wing-lista-aparelhos">${lista.map(linhaAparelho).join('')}</ul>
    <div class="aj-botoes">${s.confirmandoDesconectar ? '' : botao('outro', 'wing_codigo', false, true)}${volta}</div>`, true);
  }
  const n = normalizarCodigoWing(s.codigo).length;
  return cartao('abrir', `<p class="fraco">${esc(texto('instrucoes'))}</p>
    <form class="wing-form" data-acao-form="wing_conferir">
      <label class="campo" for="wingCodigo"><span class="rot">${esc(texto('codigo'))}</span></label>
      ${campoCodigoHtml({ id: 'wingCodigo', nome: 'codigo', valor: s.codigo, desativado: s.busy, erroId: s.erro ? 'wingCodigoErro' : '', descricaoId: 'wingDica', invalido: !!s.erro })}
      <p class="fraco wing-dica" id="wingDica">${esc(t('app.pareamento.contagem', { n }))}</p>
      <button type="submit" class="btn pri"${s.busy || n < 8 ? ' disabled' : ''}>${esc(texto(s.busy ? 'conferindo' : 'conferir'))}</button>
    </form>`);
}

// Cartão "Parear eReader" da grade dos Ajustes (#1840). `ativos` = null enquanto não sei; [] = sem aparelho.
export function cartaoAparelhoAjustes(ativos) {
  const conectado = Array.isArray(ativos) && ativos.length > 0;
  const linha = !conectado
    ? texto(Array.isArray(ativos) ? 'ajustes_nao' : 'resumo')
    : ativos.length === 1
      ? t('app.pareamento.ajustes_sim', { nome: nomeAparelhoExibido(ativos[0].nome_aparelho) })
      : t('app.pareamento.ajustes_varios', { n: ativos.length });
  return `<section class="cartao aj-cx" aria-labelledby="ajWingT">${assinaturaReader()}<div class="aj-cab"><p class="rot" id="ajWingT">${esc(texto('abrir'))}</p>${Array.isArray(ativos) ? selo(conectado) : ''}</div>
    <p class="fraco">${esc(linha)}</p>
    <div class="aj-botoes"><button class="btn sm" data-acao="wing_abrir">${esc(texto('abrir'))}</button></div></section>`;
}
