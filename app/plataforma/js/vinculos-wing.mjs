// O inventário autenticado vem do estado da Biblioteca (vinculos_wing).
// A API de vinculação devolve o novo inventário após salvar. A revisão cobre a
// lista do Wing e os vínculos atuais, e uma revisão desatualizada recebe 409.
// A gravação em lote precisa validar unanimemente a edição, a posse e a revisão
// no servidor. Só a resposta do servidor pode informar o estado sincronizado.
import { t, num } from './textos.js?v=ac37afc';
import { esc } from './ui.js?v=ac37afc';
import { assinaturaReader } from '../marca/logo.mjs?v=ac37afc';

const titulo = (chave, vars) => esc(t('app.vinculos_wing.' + chave, vars));
const inteiro = (n) => Number.isInteger(n) && n > 0;
const codigo = (v) => typeof v === 'string' && v.length > 0;
function isbn(v) {
  if (typeof v !== 'string' || !/^97[89][0-9]{10}$/.test(v)) return false;
  const soma = [...v].reduce((n, digito, i) => n + Number(digito) * (i % 2 ? 3 : 1), 0);
  return soma % 10 === 0;
}
const iconeWing = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="2" width="15" height="20" rx="2"/><path d="M7 17h9M8 8h7M8 12h7"/></svg>';

export function lerVinculosWing(valor) {
  if (!valor || !codigo(valor.revisao) || !Array.isArray(valor.livros)) return null;
  const livros = valor.livros.filter((b) => b && codigo(b.id) && codigo(b.titulo) && Array.isArray(b.opcoes)).map((b) => ({
    id: b.id, titulo: b.titulo, autor: b.autor || '', isbn: isbn(b.isbn) ? b.isbn : '',
    paginas: inteiro(b.paginas) ? b.paginas : null, edicao: b.edicao || '',
    edicao_validada: b.edicao_validada === true,
    vinculo: codigo(b.vinculo?.id) ? {
      id: b.vinculo.id, titulo: b.vinculo.titulo || b.titulo,
      estado: ['sincronizado', 'aguardando_wing', 'sem_arquivo'].includes(b.vinculo.estado) ? b.vinculo.estado : 'aguardando_wing',
    } : null,
    opcoes: b.opcoes.filter((f) => f && codigo(f.id) && codigo(f.titulo)).map((f) => ({
      id: f.id, titulo: f.titulo, autor: f.autor || '', isbn: isbn(f.isbn) ? f.isbn : '',
      paginas: inteiro(f.paginas) ? f.paginas : null, outro_livro: codigo(f.outro_livro) ? f.outro_livro : null,
    })),
  }));
  return { revisao: valor.revisao, livros };
}

export const pendentesWing = (inventario) => (inventario?.livros || []).filter((l) => !l.vinculo && l.opcoes.length);
export const isbnIgual = (l, f) => !!(l?.isbn && f?.isbn && l.isbn === f.isbn);
export const divergente = (l, f) => !!(l?.isbn && f?.isbn && l.isbn !== f.isbn);

export function sugeridosWing(inventario) {
  const opcoes = pendentesWing(inventario).map((l) => ({
    livro: l, arquivos: l.opcoes.filter((f) => isbnIgual(l, f) && !f.outro_livro),
  }));
  const usos = new Map();
  for (const { arquivos } of opcoes) {
    for (const { id } of arquivos) usos.set(id, (usos.get(id) || 0) + 1);
  }
  return opcoes.filter(({ arquivos }) => arquivos.length === 1 && usos.get(arquivos[0].id) === 1)
    .map(({ livro, arquivos }) => ({ livro, arquivo: arquivos[0] }));
}

// A chamada de vínculo aceita até cem pares por revisão.
export const loteWing = (inventario, excluidos = new Set()) =>
  sugeridosWing(inventario).filter(({ livro }) => !excluidos.has(livro.id)).slice(0, 100);

function botao(acao, texto, classe = 'sec', arg = '', ocupado = false, vars) {
  return `<button type="button" class="btn ${classe}" data-acao="wing_vinculo" data-arg="${esc(acao + (arg !== '' ? ':' + arg : ''))}"${ocupado ? ' disabled aria-busy="true"' : ''}>${titulo(texto, vars)}</button>`;
}
function avancarPara({ acao, rotulo, destino, ocupado = false, vars }, ...secundarios) {
  const seta = '<svg class="wing-avancar-seta" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
  return `<div class="wing-rodape-fluxo">
    <div class="wing-rodape-destino">
      <p id="wing-proximo-destino">${destino}</p>
      <button type="button" class="btn pri wing-avancar" data-acao="wing_vinculo" data-arg="${esc(acao)}"
        aria-describedby="wing-proximo-destino"${ocupado ? ' disabled aria-busy="true"' : ''}>
        <span>${titulo(ocupado ? 'salvando' : rotulo, vars)}</span>${seta}
      </button>
    </div>
    <div class="wing-rodape-navegacao">${controles(...secundarios)}</div>
  </div>`;
}

const controles = (...botoes) => `<div class="wing-acoes">${botoes.join('')}</div>`;
const detalhe = (l) => `<strong>${esc(l.titulo)}</strong><small>${esc(l.autor)}</small>`;
const isbnHtml = (l) => l.isbn ? titulo('isbn', { isbn: l.isbn }) : titulo('sem_isbn');
const paginas = (l) => l?.paginas ? titulo('paginas', { n: num(l.paginas) }) : titulo('sem_paginas');
const etiqueta = (chave, tom) => `<span class="wing-etiqueta wing-tom-${tom}">${titulo(chave)}</span>`;
const ajudaVinculos = () => `<button class="btn discreto wing-ajuda" type="button" data-acao="wing_tour">${titulo('guia_abrir')}</button>`;

export const rotuloVinculoWing = (livro) => livro?.vinculo ? t('app.vinculos_wing.' + livro.vinculo.estado) : '';

export function seloWing(livro) {
  if (!livro?.vinculo) return '';
  const estado = livro.vinculo.estado;
  const tom = estado === 'sincronizado' ? 'verde' : estado === 'aguardando_wing' ? 'amarelo' : 'azul';
  return `<span class="wing-selo wing-etiqueta wing-tom-${tom}" title="${titulo(estado)}">${iconeWing}<span class="wing-selo-completo">${titulo(estado)}</span><span class="wing-selo-curto">${titulo(estado + '_curto')}</span></span>`;
}

export function atalhoVinculosWing(inventario) {
  const n = pendentesWing(inventario).length;
  const vinculados = (inventario?.livros || []).filter((l) => l.vinculo?.estado === 'sincronizado').length;
  const acao = inventario
    ? `<button type="button" class="btn pri" data-acao="wing_vinculo" data-arg="abrir">${n ? titulo('pendentes_n', { n: num(n) }) : titulo('ver_vinculos')}</button>`
    : `<button type="button" class="btn sec" data-acao="wing_abrir">${titulo('abrir_ajustes')}</button>`;
  return `<section class="wing-atalho" aria-labelledby="wing-biblioteca">
    <div class="wing-atalho-info"><span class="wing-simbolo" aria-hidden="true">${iconeWing}</span><div>
      <h2 id="wing-biblioteca">${titulo('livros_reader')}</h2>
      <p>${titulo(!inventario ? 'biblioteca_sem_inventario' : n ? 'biblioteca_com_pendencias' : 'biblioteca_sem_pendencias')}</p>
      ${vinculados ? `<span class="wing-etiqueta wing-tom-verde">${titulo('vinculados_n', { n: num(vinculados) })}</span>` : ''}
    </div></div><div class="wing-atalho-acoes">${acao}${ajudaVinculos()}</div>
  </section>`;
}

export function cartaoVinculoWing(livro) {
  if (!livro) return '';
  const n = livro.opcoes.length;
  return `<section class="wing-cartao"><header>${assinaturaReader()}${seloWing(livro)}</header>
    ${livro.vinculo ? `<p>${esc(livro.vinculo.titulo)}</p>` : `<p>${titulo(n === 2 ? 'dois_livros' : n ? 'escolha' : 'sem_opcoes')}</p>`}
    ${n ? controles(botao(livro.vinculo ? 'trocar' : 'livro', livro.vinculo ? 'trocar' : 'vincular', 'sec', livro.id)) : ''}
  </section>`;
}

const porPagina = 5;
function paginaDe(itens, solicitada, tamanho = porPagina) {
  const total = Math.max(1, Math.ceil(itens.length / tamanho));
  const atual = Math.min(total - 1, Math.max(0, solicitada ?? 0));
  return { atual, total, itens: itens.slice(atual * tamanho, (atual + 1) * tamanho) };
}
function paginador(grupo, { atual, total }) {
  if (total < 2) return '';
  const pagina = (chave, destino) => `<button class="btn discreto" type="button" data-acao="wing_vinculo" data-arg="pagina:${esc(grupo)}:${esc(destino)}"${destino < 0 || destino >= total ? ' disabled' : ''}>${titulo(chave)}</button>`;
  return `<div class="wing-paginador">
    ${pagina('pagina_anterior', atual - 1)}
    <span role="status">${titulo('pagina_de', { atual: num(atual + 1), total: num(total) })}</span>
    ${pagina('pagina_proxima', atual + 1)}
  </div>`;
}

export function folhaVinculosWing({
  tela, inventario, livro, arquivo, fila = [], total = 0, salvos = 0, ocupada = false, erro = '', mensagem = '',
  voltar = 'pendentes', grupo = 'pendentes', paginas: paginaAtual = {}, emLote = true, excluidos, listar = false, pausada = false,
}) {
  const pendentes = pendentesWing(inventario);
  const sugestoes = loteWing(inventario, excluidos);
  let h, corpo, acoes;
  const finalizar = '<button type="button" class="btn discreto" data-acao="fechar">' + titulo('fechar') + '</button>';
  const lista = (itens) => `<ul class="wing-lista">${itens.join('')}</ul>`;
  const abrirLivro = (l) => `<button type="button" class="btn sec wing-escolher-curto" data-acao="wing_vinculo" data-arg="livro:${esc(l.id)}" aria-label="${titulo('escolher_ficha', { titulo: l.titulo })}">${titulo('escolher_curto')}</button>`;
  const idsEmLote = new Set(sugestoes.map(({ livro: l }) => l.id));
  const passos = emLote ? ['passo_pendencias', 'passo_isbn', 'passo_revisao', 'passo_resumo'] : ['passo_revisao', 'passo_resumo'];
  const passo = tela === 'pendentes' ? 0 : tela === 'lote' ? 1 : tela === 'salvo' ? passos.length - 1 : passos.length - 2;
  const etapas = `<div class="wing-etapa-info"><p>${titulo('etapa_de', { atual: num(passo + 1), total: num(passos.length) })}</p>
    <ol class="wing-etapas">${passos.map((chave, i) => `<li${i === passo ? ' aria-current="step"' : i < passo ? ' class="feito"' : ''}>${titulo(chave)}</li>`).join('')}</ol></div>`;
  const comparar = (l, f) => `<div class="wing-comparar"><div class="wing-tom-azul"><small>${titulo('no_wing')}</small>${detalhe(f)}<b>${paginas(f)}</b><small>${titulo('estimativa')} · ${isbnHtml(f)}</small></div><div class="wing-tom-lilas"><small>${titulo('na_ficha')}</small>${detalhe(l)}<b>${paginas(l)}</b><small>${titulo(l.edicao_validada ? 'validada' : 'cadastrada')} · ${isbnHtml(l)}</small></div></div>`;
  const privacidade = `<p class="wing-nota">${titulo('preservado')}</p><details><summary>${titulo('uso_dados')}</summary><p>${titulo('minutos_guardados')}</p></details>`;
  const progresso = fila.length ? `<p class="wing-progresso">${titulo('livro_de', { atual: num(total - fila.length + 1), total: num(total) })} · ${titulo('salvos_n', { n: num(salvos) })}</p>` : '';
  const voltarOuPausar = fila.length ? botao('pausar', 'continuar_depois', 'discreto', '', ocupada) : botao(voltar, 'voltar', 'sec', '', ocupada);
  const pular = fila.length ? botao('pular', 'pular', 'sec', '', ocupada) : '';
  switch (tela) {
    case 'lote': {
      h = 'titulo_lote';
      const paginasSugestao = paginaDe(sugestoes, paginaAtual.lote, 1);
      const sugestao = paginasSugestao.itens[0];
      corpo = avancarPara({
        acao: 'salvar_lote', rotulo: 'vincular_n', vars: { n: num(sugestoes.length) },
        destino: titulo(pendentes.length > sugestoes.length ? 'depois_revisar' : 'depois_resumo'),
        ocupado: ocupada || !sugestao,
      }, botao('pendentes', 'voltar', 'sec', '', ocupada)) +
        `<p class="wing-nota wing-resumo">${titulo('contagem_sugestoes', { isbn: num(sugestoes.length), revisar: num(pendentes.length - sugestoes.length) })}</p>` +
        (sugestao ? `<div class="wing-progresso">${etiqueta('mesmo_isbn', 'verde')}</div>${comparar(sugestao.livro, sugestao.arquivo)}
          <p class="wing-nota">${titulo('paginas_explicacao')}</p>${paginador('lote', paginasSugestao)}
          ${controles(botao('revisar_depois', 'revisar_depois', 'discreto', sugestao.livro.id, ocupada))}` : '') +
        privacidade;
      acoes = '';
      break;
    }
    case 'escolher': {
      h = 'escolher_livro';
      const opcoes = paginaDe(livro.opcoes, paginaAtual.opcoes, 1);
      corpo = `${progresso}<div class="wing-livro">${detalhe(livro)}</div>` +
        (livro.opcoes.length ? lista(opcoes.itens.map((f) => `<li>
          <div><strong>${esc(f.titulo)}</strong><small>${esc(f.autor)} · ${paginas(f)} · ${isbnHtml(f)}</small></div>
          ${etiqueta(f.id === livro.vinculo?.id ? 'atual' : f.outro_livro ? 'outro_vinculo' : isbnIgual(livro, f) ? 'mesmo_isbn' : divergente(livro, f) ? 'isbn_diferente' : 'conferir', isbnIgual(livro, f) && !f.outro_livro ? 'verde' : 'amarelo')}
          ${f.id === livro.vinculo?.id || f.outro_livro ? '' : botao('opcao', 'conferir_edicao', 'pri', opcoes.atual)}</li>`)) : `<p>${titulo('sem_opcoes')}</p>`);
      corpo += paginador('opcoes', opcoes);
      acoes = controles(voltarOuPausar, pular);
      break;
    }
    case 'edicao':
      h = 'conferir';
      corpo = progresso + comparar(livro, arquivo) + `<p>${titulo('isbn_diferente_msg')}</p>`;
      acoes = controles(botao('escolher', 'escolher_outro'), '<button type="button" class="btn sec" data-acao="bib_abrir">' + titulo('outra_ficha') + '</button>', fila.length ? voltarOuPausar : '', pular);
      break;
    case 'revise':
    case 'substituir': {
      const troca = tela === 'substituir';
      h = troca ? 'confirmar_troca' : 'conferir_edicao';
      corpo = progresso + etiqueta(isbnIgual(livro, arquivo) ? 'mesmo_isbn' : 'conferir', isbnIgual(livro, arquivo) ? 'verde' : 'amarelo') +
        comparar(livro, arquivo) +
        (troca ? `<p>${titulo('troca_aviso', { anterior: livro.vinculo.titulo, novo: arquivo.titulo })}</p>` : '') +
        `<div class="wing-opcoes">${botao(troca ? 'revise' : 'escolher', troca ? 'voltar' : 'outra_edicao', 'discreto', '', ocupada)}</div>` +
        privacidade + `<details><summary>${titulo('motivo_paginas')}</summary><p>${titulo('paginas_explicacao')}</p></details>`;
      const acao = !troca && livro.vinculo ? 'substituir' : 'salvar';
      const proximo = pendentes.find((item) => item.id === fila[1]);
      acoes = fila.length
        ? avancarPara({
          acao, rotulo: 'vincular_avancar', ocupado: ocupada,
          destino: proximo ? titulo('proximo_livro', { livro: proximo.titulo }) : titulo('depois_resumo'),
        }, voltarOuPausar, pular)
        : controles(voltarOuPausar, botao(acao, ocupada ? 'salvando' : troca ? 'confirmar_troca' : livro.vinculo ? 'revisar_troca' : 'vincular', 'pri', '', ocupada));
      break;
    }
    case 'salvo':
      h = emLote ? 'resumo_vinculos' : salvos === 1 ? 'salvo' : 'salvo_plural';
      corpo = `<div class="wing-grupo wing-tom-verde"><strong>${titulo('salvos_n', { n: num(salvos) })}</strong><p>${titulo('pendencias_n', { n: num(pendentes.length) })}</p></div>` +
        (salvos ? `<p class="wing-nota">${titulo('sincronizar')}</p>` : '');
      acoes = pendentes.length
        ? controles(botao('fila', 'revisar_pendentes_n', 'pri', '', false, { n: num(pendentes.length) }), botao('pendentes', 'pendentes'), finalizar)
        : controles(botao('ver_vinculados', 'ver_vinculados', 'pri'), finalizar);
      break;
    default: {
      h = 'titulo_vinculos';
      const vinculados = (inventario?.livros || []).filter((l) => l.vinculo);
      const verVinculados = grupo === 'vinculados';
      const livros = paginaDe(verVinculados ? vinculados : pendentes, paginaAtual[grupo]);
      const tab = (chave, texto, n) => `<button type="button" class="btn discreto" data-acao="wing_vinculo" data-arg="grupo:${esc(chave)}" aria-pressed="${chave === grupo ? 'true' : 'false'}">${titulo(texto)} (${num(n)})</button>`;
      corpo = `<div data-wing-tour="inicio">
        <div class="wing-modos" data-wing-tour="modos">
          ${pausada ? botao('retomar', 'retomar_revisao', 'pri') : sugestoes.length ? botao('lote', 'revisar_lote_n', 'pri', '', false, { n: num(sugestoes.length) }) : ''}
          ${pendentes.length && !pausada ? botao('fila', 'revisar_um', sugestoes.length ? 'sec' : 'pri') : ''}
        </div>
        ${pendentes.length ? `<p class="wing-nota wing-resumo">${titulo('contagem_sugestoes', { isbn: num(sugestoes.length), revisar: num(pendentes.length - sugestoes.length) })}</p>` : ''}
        </div><div data-wing-tour="livros">
        ${controles(botao('lista', listar ? 'ocultar_lista' : 'ver_lista', 'discreto'))}
        ${listar ? `<div class="wing-grupos">${tab('pendentes', 'pendentes_aba', pendentes.length)}${tab('vinculados', 'vinculados_aba', vinculados.length)}</div>
        ${paginador(grupo, livros)}
        ${livros.itens.length ? lista(livros.itens.map((l) => verVinculados
          ? `<li><div>${detalhe(l)}</div>${seloWing(l)}</li>`
          : `<li><div>${detalhe(l)}${idsEmLote.has(l.id) ? etiqueta('mesmo_isbn', 'verde') : etiqueta('conferir', 'amarelo')}</div>${abrirLivro(l)}</li>`))
          : `<p class="wing-nota wing-resumo">${titulo(verVinculados ? 'sem_vinculados' : 'sem_pendencias_titulo')}</p>`}` : ''}
        </div>`;
      acoes = controles(ajudaVinculos(), finalizar);
    }
  }
  const fixo = tela === 'revise' && fila.length > 0;
  const conteudo = `${etapas}<h2>${titulo(h)}</h2><div class="wing-live" role="status" aria-live="polite">${erro ? titulo(erro) : ocupada ? titulo('salvando') : mensagem ? titulo(mensagem) : ''}</div>${corpo}`;
  return `<section class="wing-vinculos${fixo ? ' wing-fluxo-fixo' : ''}" data-wing-folha data-wing-tela="${esc(tela)}" aria-busy="${ocupada ? 'true' : 'false'}">${fixo ? `<div class="wing-corpo-fluxo">${conteudo}</div>` : conteudo}${acoes}</section>`;
}
