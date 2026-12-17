import { t } from './textos.js?v=8f2ef53';
import { esc } from './ui.js?v=8f2ef53';

const texto = (chave) => t('app.pareamento.' + chave);
const codigoValido = /^[ACDEFGHJKMNPQRTUWXY23456789]{8}$/;
export const normalizarCodigoWing = (valor) => String(valor ?? '').toUpperCase().replace(/[\s-]/g, '');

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

function botao(chave, acao, discreto = false) {
  return `<button type="button" class="btn${discreto ? ' discreto' : ''}" data-acao="${acao}">${esc(texto(chave))}</button>`;
}

export function telaPareamentoWing(estado, icone) {
  const s = estado || { etapa: 'entrada' };
  const indicador = s.busy ? `<p class="fraco" role="status">${esc(texto('aguarde'))}</p>` : '';
  const mensagem = s.erro ? `<p class="fraco" role="alert">${esc(texto(s.erro))}</p>` : '';
  const volta = botao('voltar_ajustes', 'wing_ajustes', true);
  const cartao = (titulo, corpo, conectado = false) => `<section class="cartao aj-cx" aria-busy="${!!s.busy}">
    <div class="aj-cab"><span class="ico">${icone('console', '#c9c2ff')}</span>
    <p class="rot">${esc(texto(titulo))}</p>${conectado ? `<span class="st on">${esc(texto('conectado'))}</span>` : ''}</div>
    ${corpo}${indicador}${mensagem}</section>`;
  const aparelho = (nome) => `<div class="wing-aparelho"><b>${esc(nome ?? '')}</b></div>`;
  if (s.etapa === 'sessao') return cartao('abrir', `<p class="fraco">${esc(texto('sessao'))}</p>${volta}`);
  if (s.etapa === 'conferido') return cartao('confirmar', `<p class="fraco">${esc(texto('conferir_nome'))}</p>
    ${aparelho(s.nome)}<p class="fraco">${esc(texto('conta'))}</p>
    ${s.substituicao ? `<p class="fraco" role="alert">${esc(s.substituicao)}</p>` : ''}
    <div class="aj-botoes">${s.busy ? '' : botao('conectar', 'wing_confirmar')}${s.busy ? '' : botao('voltar_codigo', 'wing_codigo', true)}</div>`);
  if (s.etapa === 'confirmado') return cartao('meu_aparelho', `${aparelho(s.nome)}
    <p class="fraco">${esc(texto('concluir_wing'))}</p>
    <div class="aj-botoes">${s.busy ? '' : botao('atualizar', 'wing_atualizar')}${volta}</div>`);
  if (s.etapa === 'conectado') return cartao('meu_aparelho', `${aparelho(s.nome)}
    <p class="fraco">${esc(texto('sincronizar'))}</p>
    <div class="aj-botoes">${botao('outro', 'wing_codigo', true)}${volta}</div>`, true);
  return cartao('abrir', `<p class="fraco">${esc(texto('instrucoes'))}</p>
    <form class="wing-codigo" data-acao-form="wing_conferir">
      <label class="campo" for="wingCodigo"><span>${esc(texto('codigo'))}</span></label>
      <input id="wingCodigo" class="lcdin" name="codigo" value="${esc(s.codigo || '')}" maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" required${s.busy ? ' disabled' : ''}>
      <button type="submit" class="btn"${s.busy ? ' disabled' : ''}>${esc(texto('conferir'))}</button>
    </form>`);
}
