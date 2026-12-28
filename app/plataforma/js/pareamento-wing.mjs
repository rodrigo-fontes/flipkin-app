import { t, data, linguaAtual } from './textos.js?v=aa6108e';
import { urlPolitica } from './aviso_politica.mjs?v=aa6108e';
import { esc } from './ui.js?v=aa6108e';
import { campoCodigoHtml, normalizarCodigo } from './campo_codigo.mjs?v=aa6108e';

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

export const aparelhosVisiveis = (resposta) => Array.isArray(resposta?.aparelhos)
  ? resposta.aparelhos.filter((item) => ['ativo', 'pendente'].includes(item?.situacao) && typeof item.nome_aparelho === 'string')
  : [];

export const pendente = (item) => item.situacao === 'pendente';

export function novoAparelhoConectado(ativos, anteriores, nome) {
  if (!Array.isArray(anteriores)) return null;
  return ativos.find((aparelho) => aparelho.nome_aparelho === nome && typeof aparelho.aparelho_id === 'string' &&
    !anteriores.some((anterior) => anterior.aparelho_id === aparelho.aparelho_id && anterior.pareado_em === aparelho.pareado_em)) || null;
}

const ROXO = '#c9c2ff';
const seta = '<span class="aj-seta" aria-hidden="true">›</span>';
const conhecido = (ativos) => Array.isArray(ativos) && ativos.length > 0;

function botao(chave, acao, classe = '', { arg = '', desativado = false, ocupado = false, rotulo = '' } = {}) {
  return `<button type="button" class="btn${classe ? ' ' + classe : ''}" data-acao="${acao}"${arg ? ` data-arg="${esc(arg)}"` : ''}${rotulo ? ` aria-label="${esc(rotulo)}"` : ''}${ocupado ? ' aria-busy="true"' : ''}${desativado ? ' disabled' : ''}>${esc(texto(chave))}</button>`;
}

// O servidor manda a hora em UTC; a pessoa vê o dia dela. O ano só aparece quando não é o atual.
function dia(iso) {
  const d = new Date(iso || NaN);
  if (Number.isNaN(+d)) return '';
  const local = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return data(local, d.getFullYear() === new Date().getFullYear() ? 'curta' : 'longa');
}

// "2 × FlipKin Reader, FlipKin Bit, +1": até 2 nomes, e o +N conta dispositivos, para a soma bater com o selo (#2361).
export function resumoDosNomes(ativos) {
  const grupos = new Map();
  for (const item of ativos) {
    const nome = nomeAparelhoExibido(item.nome_aparelho);
    grupos.set(nome, (grupos.get(nome) || 0) + 1);
  }
  const mostrados = [...grupos].slice(0, 2);
  const resto = ativos.length - mostrados.reduce((soma, [, n]) => soma + n, 0);
  const montar = (vezes) => mostrados.map(([nome, n]) => (n > 1 ? `${n}${vezes}${nome}` : nome)).join(', ') + (resto ? `, +${resto}` : '');
  return { visual: montar(' × '), falado: montar(' ') };
}

// Passo em andamento (2 a 4). As outras etapas não mostram passos.
const PASSO_DA_ETAPA = { entrada: 2, conferido: 3, confirmado: 4 };
const casaDoPasso = (n, atual) => (n < atual ? 'feito' : n === atual ? 'atual' : '');
const marca = (n, atual) => (n < atual ? '✓' : n);

const seloHtml = (n) => `<span class="st${n ? ' on' : ''}">${esc(n > 1 ? t('app.pareamento.selo_n', { n }) : texto(n ? 'conectado' : 'nao_conectado'))}</span>`;

// O título recebe o foco quando a etapa muda (app.js).
const titulo = (chave, classe = 'rot disp-tit') => `<h2 class="${classe}" id="dispT" tabindex="-1">${esc(texto(chave))}</h2>`;
const politica = () => `<p class="fraco"><a href="${esc(urlPolitica(linguaAtual()))}" target="_blank" rel="noopener">${esc(texto('politica_link'))}</a></p>`;
const erroHtml = (erro) => (erro ? `<p class="wing-erro" role="alert" id="wingCodigoErro"><span class="wing-x" aria-hidden="true">!</span><span>${esc(texto(erro))}</span></p>` : '');

function guia(atual, icone) {
  const passos = [1, 2, 3, 4].map((n) => `<li class="${casaDoPasso(n, atual)}"${n === atual ? ' aria-current="step"' : ''}><span class="wing-n" aria-hidden="true">${marca(n, atual)}</span><span>${esc(texto('passo' + n))}</span></li>`).join('');
  return `<section class="cartao aj-cx wing-guia" aria-labelledby="wingComoT"><div class="aj-cab"><span class="ico">${icone('aparelhos', ROXO)}</span><p class="rot" id="wingComoT">${esc(texto('como'))}</p></div>
    <ol class="wing-passos">${passos}</ol></section>`;
}
const faixa = (atual) => `<ol class="wing-faixa" aria-label="${esc(texto('como'))}">${[1, 2, 3, 4].map((n) => `<li class="${casaDoPasso(n, atual)}"${n === atual ? ' aria-current="step"' : ''}><span class="wing-n" aria-hidden="true">${marca(n, atual)}</span></li>`).join('')}</ol>
    <p class="fraco wing-passo-txt"><b>${esc(t('app.pareamento.passo_de', { n: atual }))}</b> · ${esc(texto('passo' + atual))}</p>`;

// Um item por produto cujo firmware no main já pareia. FlipKin Bit e FlipKin Bookmark entram aqui quando os deles parearem (#2361).
const SIMBOLO_READER = 'M12 0h1v1H12zM11 1h3v1H11zM7 2h2v1H7zM12 2h1v1H12zM1 3h14v1H1zM1 4h1v1H1zM7 4h2v1H7zM14 4h1v1H14zM1 5h1v1H1zM7 5h2v1H7zM14 5h1v1H14zM1 6h1v1H1zM3 6h3v1H3zM7 6h2v1H7zM10 6h3v1H10zM14 6h1v1H14zM1 7h1v1H1zM7 7h2v1H7zM14 7h1v1H14zM1 8h1v1H1zM3 8h3v1H3zM7 8h2v1H7zM10 8h3v1H10zM14 8h1v1H14zM1 9h1v1H1zM7 9h2v1H7zM14 9h1v1H14zM1 10h1v1H1zM3 10h3v1H3zM7 10h2v1H7zM10 10h2v1H10zM14 10h1v1H14zM1 11h1v1H1zM7 11h2v1H7zM14 11h1v1H14zM0 12h16v1H0zM0 13h16v1H0zM0 14h16v1H0z';
const CAMINHOS = [{ nome: 'FlipKin Reader', chave: 'onde_reader', simbolo: SIMBOLO_READER }];
const ondeEncontro = (icone) => `<details class="aj-instalar disp-onde"><summary><span class="ico">${icone('info', ROXO)}</span><span class="aj-txt"><b>${esc(texto('onde_codigo'))}</b></span>${seta}</summary>
    <ul class="disp-caminhos">${CAMINHOS.map(({ nome, chave, simbolo }) => `<li><span class="disp-ico prod"><svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff" d="${esc(simbolo)}"/></svg></span><span class="aj-txt"><b>${esc(nome)}</b><small>${esc(texto(chave))}</small></span></li>`).join('')}</ul></details>`;

function listaHtml(s, lista, icone) {
  const ativos = lista.filter((item) => !pendente(item));
  const nomes = lista.map((item) => nomeAparelhoExibido(item.nome_aparelho) ?? '');
  let erroEmLinha = false;
  const linha = (item, i) => {
    const id = typeof item.aparelho_id === 'string' ? item.aparelho_id : '';
    const nome = nomes[i], pareado = dia(item.pareado_em), contato = dia(item.ultimo_contato);
    if (pendente(item) && !pareado) {
      return `<li><div class="disp-item"><b>${esc(nome)}</b> · <span role="status">${esc(texto('aguardando'))}</span></div></li>`;
    }
    const repetido = pareado && nomes.filter((outro) => outro === nome).length > 1;   // nomes iguais: a data diz qual é
    const confirmando = s.confirmandoDesconectar && s.aparelhoId === id;
    if (confirmando) erroEmLinha = true;
    const quem = !pendente(item) && repetido ? t('app.pareamento.nome_data', { nome, data: pareado }) : nome;
    const aviso = !pendente(item) && repetido ? t('app.pareamento.desconectar_aviso_data', { nome, data: pareado }) : t('app.pareamento.desconectar_aviso', { nome });
    const acoes = confirmando
      ? `<p class="wing-aviso" role="alert"><span class="wing-x" aria-hidden="true">!</span><span>${esc(aviso)}</span></p>${erroHtml(s.erro)}<div class="aj-botoes">${s.busy ? botao('desconectando', 'wing_desconectar_confirmar', 'sm perigo', { desativado: true, ocupado: true }) : botao('desconectar_confirmar', 'wing_desconectar_confirmar', 'sm perigo')}${botao('desconectar_cancelar', 'wing_desconectar_cancelar', 'sm discreto', { desativado: !!s.busy })}</div>`
      : botao('desconectar', 'wing_desconectar_abrir', 'sm destrutivo', { arg: id, desativado: !!s.busy, rotulo: `${texto('desconectar')}: ${quem}` });
    return `<li><details class="aj-instalar disp-item"${confirmando || (id && s.aberto === id) ? ' open' : ''}><summary><span class="disp-ico">${icone('aparelhos', ROXO)}</span><span class="aj-txt"><b>${esc(nome)}</b>${pendente(item) ? `<small role="status">${esc(texto('aguardando'))}</small>` : pareado ? `<small>${esc(t('app.pareamento.data_par', { data: pareado }))}</small>` : ''}${contato ? `<small>${esc(t('app.pareamento.data_contato', { data: contato }))}</small>` : ''}</span>${seta}</summary>
        ${id ? `<div class="disp-acoes">${acoes}</div>` : ''}</details></li>`;
  };
  const itens = lista.map(linha).join('');
  return `<div class="wing-grade so-um"><section class="cartao aj-lista disp-lista" aria-busy="${!!s.busy}"><div class="aj-cab">${titulo('meu_aparelho', 'rot')}${ativos.length ? seloHtml(ativos.length) : ''}</div>
      ${erroEmLinha ? '' : erroHtml(s.erro)}<ul class="wing-lista-aparelhos disp-ul">${itens}</ul>
      <div class="aj-botoes disp-pe">${botao('outro', 'wing_codigo', 'pri', { desativado: !!s.busy })}</div></section>
      <section class="cartao aj-lista"><details class="aj-instalar"><summary><span class="ico">${icone('info', ROXO)}</span><span class="aj-txt"><b>${esc(texto('sincronizar_t'))}</b></span>${seta}</summary><p class="fraco">${esc(texto('sincronizar_reader'))}</p></details></section>${politica()}</div>`;
}

export function telaPareamentoWing(estado, icone) {
  const s = estado || { etapa: 'carregando' };
  const atual = PASSO_DA_ETAPA[s.etapa] || 0;
  const cartao = (chave, corpo) => `<div class="wing-grade${atual ? '' : ' so-um'}">${atual ? guia(atual, icone) : ''}<section class="cartao aj-cx wing-etapa" aria-busy="${!!s.busy || s.etapa === 'carregando'}">${titulo(chave)}${atual ? faixa(atual) : ''}${corpo}</section></div>`;
  const aparelho = `<div class="wing-aparelho wing-nome"><span class="disp-ico">${icone('aparelhos', ROXO)}</span><div><small>${esc(texto('nome_aparelho'))}</small><b>${esc(nomeAparelhoExibido(s.nome) ?? '')}</b></div></div>`;
  const temOutros = conhecido(s.aparelhosAnteriores) || conhecido(s.pendentesAnteriores);
  const voltarLista = () => botao('voltar_lista', 'wing_lista', 'discreto', { desativado: !!s.busy && s.etapa !== 'confirmado' });

  if (s.etapa === 'carregando') return cartao('meu_aparelho', `<div class="espera" role="status"><span class="espera-fk" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="fraco">${esc(texto('lista_carregando'))}</span></div>`);
  if (s.etapa === 'falha') return cartao('meu_aparelho', `${erroHtml('lista_falhou')}<div class="aj-botoes">${botao('tentar', 'wing_atualizar', 'pri')}</div>`);
  if (s.etapa === 'sessao') return cartao('abrir', `<p class="fraco">${esc(texto('sessao'))}</p><div class="aj-botoes">${botao('voltar_codigo', 'wing_ajustes', 'discreto')}</div>`);
  if (s.etapa === 'conferido') return cartao('confirmar', `<p class="fraco">${esc(texto('conferir_nome'))}</p>${aparelho}<p class="fraco">${esc(texto('conta'))}</p>${erroHtml(s.erro)}
    <div class="aj-botoes">${s.busy ? botao('aguarde', 'wing_confirmar', 'pri', { desativado: true, ocupado: true }) : botao('conectar', 'wing_confirmar', 'pri')}${botao('voltar_codigo', 'wing_codigo', 'discreto', { desativado: !!s.busy })}</div>${politica()}`);
  if (s.etapa === 'confirmado') return cartao('abrir', `${aparelho}<div class="wing-aguarda" role="status"><span class="wing-ping" aria-hidden="true"></span><div><b>${esc(texto('aguardando'))}</b><p class="fraco">${esc(texto('concluir_wing'))}</p></div></div>
    <p class="fraco">${esc(texto('aguardando_wing'))}</p>${erroHtml(s.erro === 'aguardando_wing' ? '' : s.erro)}<div class="aj-botoes">${s.busy ? botao('aguarde', 'wing_atualizar', 'sec', { desativado: true, ocupado: true }) : botao('atualizar', 'wing_atualizar', 'sec')}${temOutros ? voltarLista() : botao('voltar_codigo', 'wing_ajustes', 'discreto')}</div>`);
  if (s.etapa === 'conectado') return listaHtml(s, conhecido(s.aparelhos) ? s.aparelhos : (s.nome ? [{ aparelho_id: s.aparelhoId, nome_aparelho: s.nome }] : []), icone);
  const n = normalizarCodigoWing(s.codigo).length;
  return cartao('abrir', `<p class="fraco">${esc(texto(temOutros ? 'instrucoes_outro' : 'instrucoes'))}</p>
    <form class="wing-form" data-acao-form="wing_conferir">
      <label class="campo" for="wingCodigo"><span class="rot">${esc(texto('codigo'))}</span></label>
      ${campoCodigoHtml({ id: 'wingCodigo', nome: 'codigo', valor: s.codigo, desativado: s.busy, erroId: s.erro ? 'wingCodigoErro' : '', descricaoId: 'wingDica', invalido: !!s.erro })}
      <p class="fraco wing-dica" id="wingDica">${esc(t('app.pareamento.contagem', { n }))}</p>${erroHtml(s.erro)}
      <button type="submit" class="btn pri"${s.busy || n < 8 ? ' disabled' : ''}>${esc(texto(s.busy ? 'conferindo' : 'conferir'))}</button>
    </form>${ondeEncontro(icone)}${temOutros ? `<div class="aj-botoes">${voltarLista()}</div>` : ''}${politica()}`);
}

// Cartão "Dispositivos FlipKin" da grade dos Ajustes (#1840, #2361). `ativos` = null enquanto não sei; [] = sem dispositivo.
export function cartaoAparelhoAjustes(lista, icone) {
  const ativos = lista?.filter((item) => !pendente(item));
  const aguardando = lista?.filter(pendente) || [];
  const tem = conhecido(ativos);
  let linha = esc(texto(Array.isArray(ativos) ? 'ajustes_nao' : 'resumo'));
  if (tem && ativos.length === 1) linha = esc(t('app.pareamento.ajustes_sim', { nome: nomeAparelhoExibido(ativos[0].nome_aparelho) }));
  if (tem && ativos.length > 1) {
    const { visual, falado } = resumoDosNomes(ativos);
    linha = visual === falado ? esc(visual) : `<span aria-hidden="true">${esc(visual)}</span><span class="so-leitor">${esc(falado)}</span>`;
  }
  return `<section class="cartao aj-cx" aria-labelledby="ajWingT"><div class="aj-cab"><span class="ico">${icone('aparelhos', ROXO)}</span><p class="rot" id="ajWingT">${esc(texto('titulo'))}</p>${tem || (Array.isArray(lista) && !aguardando.length) ? seloHtml(ativos.length) : ''}</div>
    ${aguardando.map((item) => `<p class="fraco" role="status"><b>${esc(texto('aguardando'))}</b> · ${esc(nomeAparelhoExibido(item.nome_aparelho))}</p>`).join('')}
    ${tem || !aguardando.length ? `<p class="fraco">${linha}</p>` : ''}
    <div class="aj-botoes"><button class="btn sm" data-acao="wing_abrir">${esc(texto(tem || aguardando.length ? 'gerenciar' : 'abrir'))}</button></div></section>`;
}
