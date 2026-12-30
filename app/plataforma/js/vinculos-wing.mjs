// O inventário autenticado vem do estado da Biblioteca (vinculos_wing).
// A API de vinculação devolve o novo inventário após salvar. A revisão cobre a
// lista do Wing e os vínculos atuais, e uma revisão desatualizada recebe 409.
// A gravação em lote precisa validar unanimemente a edição, a posse e a revisão
// no servidor. Só a resposta do servidor pode informar o estado sincronizado.
import { t, num } from './textos.js?v=0b1b05d';
import { esc } from './ui.js?v=0b1b05d';
import { assinaturaReader } from '../marca/logo.mjs?v=0b1b05d';

const titulo = (chave, vars) => esc(t('app.vinculos_wing.' + chave, vars));
const inteiro = (n) => Number.isInteger(n) && n > 0;
const codigo = (v) => typeof v === 'string' && v.length > 0;
function isbn(v) {
  if (typeof v !== 'string' || !/^97[89][0-9]{10}$/.test(v)) return false;
  const soma = [...v].reduce((n, digito, i) => n + Number(digito) * (i % 2 ? 3 : 1), 0);
  return soma % 10 === 0;
}
const iconeWing = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="2" width="15" height="20" rx="2"/><path d="M7 17h9M8 8h7M8 12h7"/></svg>';

const lerArquivo = (f) => ({
  id: f.id, titulo: f.titulo, autor: f.autor || '', isbn: isbn(f.isbn) ? f.isbn : '',
  paginas: inteiro(f.paginas) ? f.paginas : null, outro_livro: codigo(f.outro_livro) ? f.outro_livro : null,
});
const arquivoValido = (f) => f && codigo(f.id) && codigo(f.titulo);

export function lerVinculosWing(valor) {
  if (!valor || !codigo(valor.revisao) || !Array.isArray(valor.livros)) return null;
  const livros = valor.livros.filter((b) => b && codigo(b.id) && codigo(b.titulo) && Array.isArray(b.opcoes)).map((b) => ({
    id: b.id, titulo: b.titulo, autor: b.autor || '', isbn: isbn(b.isbn) ? b.isbn : '',
    paginas: inteiro(b.paginas) ? b.paginas : null, total_estimado: b.total_estimado === true,
    ficha_do_reader: b.ficha_do_reader === true, edicao: b.edicao || '',
    edicao_validada: b.edicao_validada === true,
    vinculo: codigo(b.vinculo?.id) ? {
      id: b.vinculo.id, titulo: b.vinculo.titulo || b.titulo,
      estado: ['sincronizado', 'aguardando_wing', 'sem_arquivo'].includes(b.vinculo.estado) ? b.vinculo.estado : 'aguardando_wing',
      confirmacao: ['automatico', 'pendente', 'confirmado'].includes(b.vinculo.confirmacao) ? b.vinculo.confirmacao : null,
      disponivel: b.vinculo.disponivel === true,
    } : null,
    opcoes: b.opcoes.filter(arquivoValido).map(lerArquivo),
  }));
  const semFicha = Array.isArray(valor.sem_ficha) ? valor.sem_ficha.filter(arquivoValido).map(lerArquivo) : [];
  // Pares sem dúvida, calculados pelo servidor e prontos para o modo 'automatico' (#2274). Ausente em servidor antigo.
  const automaticos = Array.isArray(valor.automaticos)
    ? valor.automaticos.filter((p) => p && codigo(p.livro) && codigo(p.arquivo))
      .map((p) => ({ livro: p.livro, arquivo: p.arquivo, anterior: codigo(p.anterior) ? p.anterior : null })) : null;
  return { revisao: valor.revisao, livros, ...(Array.isArray(valor.sem_ficha) ? { semFicha } : {}), ...(automaticos ? { automaticos } : {}) };
}

// Só a revisão individual do par atual pode confirmar uma associação automática ou antiga.
export function edicaoAConfirmarWing(livro) {
  const v = livro?.vinculo;
  if (!v?.disponivel || v.estado !== 'aguardando_wing' || !['automatico', 'pendente'].includes(v.confirmacao)) return null;
  return livro.opcoes.find((a) => a.id === v.id && !a.outro_livro) ?? null;
}

// Um servidor antigo chamava a ficha automática de sincronizada. Sem prova explícita
// da escolha, o app só pode mostrar o estado de espera, inclusive no contador.
export function estadoVinculoWing(livro, inventario) {
  const v = livro?.vinculo;
  if (!v) return inventario?.revisao && Array.isArray(inventario.livros) ? 'sem_vinculo' : null;
  if (v.estado === 'sem_arquivo') return 'sem_arquivo';
  if (edicaoAConfirmarWing(livro)) return 'a_confirmar';
  return v.disponivel && v.confirmacao === 'confirmado' && v.estado === 'sincronizado' ? 'sincronizado' : 'aguardando_wing';
}

export function pendentesWing(inventario) {
  const avulsos = inventario?.semFicha || [];
  const ids = new Set(avulsos.map((arquivo) => arquivo.id));
  const lista = inventario?.livros || [];
  const exatos = new Set(lista.flatMap((l) => l.vinculo ? [] : l.opcoes
    .filter((a) => !a.outro_livro && isbnIgual(l, a)).map((a) => a.id)));
  const disponivel = (livro, arquivo) => !arquivo.outro_livro && !ids.has(arquivo.id) &&
    (!exatos.has(arquivo.id) || !divergente(livro, arquivo));
  const livros = lista.filter((l) => !l.vinculo && l.opcoes.some((a) => disponivel(l, a))).map((l) => ({
    ...l, opcoes: l.opcoes.filter((a) => disponivel(l, a)),
  }));
  return lista.filter(edicaoAConfirmarWing).concat(livros, avulsos.map((arquivo) => ({
    ...arquivo, id: 'arquivo-' + arquivo.id.replace(':', '-'), arquivo, opcoes: [arquivo], semFicha: true,
  })));
}
export const isbnIgual = (l, f) => !!(l?.isbn && f?.isbn && l.isbn === f.isbn);
export const divergente = (l, f) => !!(l?.isbn && f?.isbn && l.isbn !== f.isbn);

export function sugeridosWing(inventario) {
  const opcoes = pendentesWing(inventario).filter((livro) => !livro.vinculo && !livro.semFicha).map((l) => ({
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

const chaveTexto = (valor = '') => String(valor).normalize('NFD').replace(/\p{M}/gu, '')
  .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export const mesmaObraWing = (l, f) => !!chaveTexto(l.autor) && chaveTexto(l.autor) === chaveTexto(f.autor) &&
  !!chaveTexto(l.titulo) && chaveTexto(l.titulo) === chaveTexto(f.titulo);

// Outras fichas livres da mesma obra que podem receber o arquivo já vinculado (modo 'trocar', #2274).
export function destinosDaTrocaWing(inventario, livro) {
  const id = livro?.vinculo?.disponivel && inventario?.automaticos ? livro.vinculo.id : null;
  return id ? inventario.livros.filter((l) => l.id !== livro.id && l.vinculo?.confirmacao !== 'confirmado' &&
    l.opcoes.some((a) => a.id === id && (isbnIgual(l, a) || mesmaObraWing(l, a)))) : [];
}

export function fichaParaProgressoWing(inventario, arquivo) {
  if (!arquivo || !chaveTexto(arquivo.autor)) return null;
  const fichas = (inventario?.livros || []).filter((livro) => (!livro.vinculo || edicaoAConfirmarWing(livro)?.id === arquivo.id) &&
    divergente(livro, arquivo) && chaveTexto(livro.titulo) === chaveTexto(arquivo.titulo) &&
    chaveTexto(livro.autor) === chaveTexto(arquivo.autor) &&
    livro.opcoes.some((opcao) => opcao.id === arquivo.id && !opcao.outro_livro));
  return fichas.length === 1 ? fichas[0] : null;
}

function tituloEEdicao(titulo) {
  const partes = titulo.match(/^(.+?)\s*\(([^()]*)\)\s*$/u);
  const complemento = chaveTexto(partes?.[2]);
  return /\b(?:ed|editora|editorial|trad|traducao|traduccion)\b/.test(complemento)
    ? [chaveTexto(partes[1]), complemento] : [chaveTexto(titulo), ''];
}

export function sinaisWing(livro, arquivo) {
  if (isbnIgual(livro, arquivo)) return ['mesmo_isbn'];
  if (divergente(livro, arquivo)) return [];
  const [obra] = tituloEEdicao(livro.titulo);
  const [titulo, complemento] = tituloEEdicao(arquivo.titulo);
  const autor = chaveTexto(livro.autor);
  if (!obra || obra !== titulo || !autor || autor !== chaveTexto(arquivo.autor)) return [];
  const sinais = ['mesma_obra'];
  const [primeiro, segundo] = (livro.edicao || '').split(' · ');
  const soAno = /^(?:19|20)\d{2}$/.test(primeiro) && !segundo;
  const nomeEditora = soAno ? '' : chaveTexto(primeiro).replace(/^(?:editora|editorial) /, '');
  const ano = soAno ? primeiro : segundo;
  const editoraArquivo = complemento.match(/(?:^| )(?:ed|editora|editorial) (.+?)(?= trad(?:ucao|uccion)? | (?:19|20)\d{2}(?: |$)|$)/)?.[1];
  const anoArquivo = complemento.match(/\b(?:19|20)\d{2}\b/)?.[0];
  if (ano && anoArquivo && ano !== anoArquivo) return sinais;
  if (nomeEditora && editoraArquivo === nomeEditora) sinais.push('mesma_editora');
  if (ano && ano === anoArquivo) sinais.push('mesmo_ano');
  return sinais;
}

function pontosCapa(arquivo, foto = '') {
  if (!foto) return 0;
  const isbns = foto.match(/\b97[89](?:[ -]?[0-9]){10}\b/g) || [];
  if (arquivo.isbn && isbns.some((n) => n.replace(/[^0-9]/g, '') === arquivo.isbn)) return 3;
  const texto = ` ${chaveTexto(foto)} `;
  const titulo = chaveTexto(arquivo.titulo);
  if (titulo.length >= 8 && texto.includes(` ${titulo} `)) return 2;
  const [obra] = tituloEEdicao(arquivo.titulo);
  const sobrenome = chaveTexto(arquivo.autor).split(' ').at(-1);
  return obra !== titulo && obra.length >= 8 && sobrenome.length >= 5 &&
    texto.includes(` ${obra} `) && texto.includes(` ${sobrenome} `) ? 1 : 0;
}

export const capaCoincideWing = (arquivo, foto) => pontosCapa(arquivo, foto) > 0;

export function ordenarOpcoesWing(livro, foto) {
  const peso = (sinais) => sinais.includes('mesmo_isbn') ? 10 : sinais.length;
  return livro.opcoes.map((arquivo) => ({
    arquivo, peso: divergente(livro, arquivo) ? -1 : peso(sinaisWing(livro, arquivo)) + pontosCapa(arquivo, foto),
  }))
    .sort((a, b) => Number(Boolean(a.arquivo.outro_livro)) - Number(Boolean(b.arquivo.outro_livro)) || b.peso - a.peso)
    .map(({ arquivo }) => arquivo);
}

export function filaDeRevisaoWing(inventario) {
  const prontas = [], restantes = [];
  for (const livro of pendentesWing(inventario)) {
    const sugestao = livro.semFicha ? null : sugestaoWing(livro);
    const pronta = livro.semFicha ? !!livro.isbn : sugestao && sinaisWing(livro, sugestao).length > 0;
    (pronta ? prontas : restantes).push(livro.id);
  }
  return [...prontas, ...restantes];
}

export function sugestaoWing(livro) {
  const disponiveis = ordenarOpcoesWing(livro).filter((arquivo) => !arquivo.outro_livro && !divergente(livro, arquivo));
  const [primeiro, segundo] = disponiveis;
  if (!primeiro) return null;
  if (!segundo) return primeiro;
  const sinais = sinaisWing(livro, primeiro), outros = sinaisWing(livro, segundo);
  if (sinais.includes('mesmo_isbn') && !outros.includes('mesmo_isbn')) return primeiro;
  if (!sinais.includes('mesmo_isbn') && sinais.includes('mesma_editora') && sinais.length > outros.length) return primeiro;
  return null;
}

export function revisaoWing(inventario, excluidos = new Set()) {
  const isbn = loteWing(inventario);
  const porLivro = new Map(isbn.map(({ livro, arquivo }) => [livro.id, arquivo]));
  const pendentes = pendentesWing(inventario);
  const titulos = new Map();
  for (const { isbn, semFicha } of pendentes) {
    if (semFicha && isbn) titulos.set(isbn, (titulos.get(isbn) || 0) + 1);
  }
  const candidatos = pendentes.flatMap((livro) => {
    if (livro.vinculo) return [];
    if (livro.semFicha) return livro.isbn && titulos.get(livro.isbn) === 1 ? [{ livro, arquivo: livro.arquivo }] : [];
    const arquivo = porLivro.get(livro.id) ?? sugestaoWing(livro);
    if (!arquivo || !porLivro.has(livro.id) && !sinaisWing(livro, arquivo).includes('mesma_editora')) return [];
    return [{ livro, arquivo }];
  });
  const usos = new Map();
  for (const { arquivo } of candidatos) usos.set(arquivo.id, (usos.get(arquivo.id) || 0) + 1);
  return candidatos.filter(({ livro, arquivo }) => usos.get(arquivo.id) === 1 && !excluidos.has(livro.id)).slice(0, 100);
}

export function gruposDaRevisaoWing(inventario, analise, excluidos) {
  const pendentes = pendentesWing(inventario);
  const vinculados = (inventario?.livros || []).filter((livro) => livro.vinculo && !edicaoAConfirmarWing(livro));
  const prontas = revisaoWing(inventario, excluidos).filter(({ livro }) => !livro.semFicha);
  const usados = new Set(prontas.map(({ arquivo }) => arquivo.id));
  const isbnsAvulsos = new Map();
  for (const { arquivo } of pendentes.filter((livro) => livro.semFicha)) {
    if (arquivo.isbn) isbnsAvulsos.set(arquivo.isbn, (isbnsAvulsos.get(arquivo.isbn) || 0) + 1);
  }
  for (const livro of pendentes) {
    if (!livro.semFicha || excluidos?.has(livro.id) || usados.has(livro.arquivo.id)) continue;
    const arquivo = livro.arquivo, proposta = analise?.propostas.get(arquivo.id);
    if (!proposta?.candidato || proposta.fonte !== 'isbn' && fichaParaProgressoWing(inventario, arquivo) ||
        arquivo.isbn && isbnsAvulsos.get(arquivo.isbn) !== 1) continue;
    prontas.push({ livro, arquivo });
  }
  prontas.splice(100);
  const sugeridos = new Set(prontas.map(({ livro }) => livro.id));
  return { vinculados, prontas, atencao: pendentes.filter((livro) => !sugeridos.has(livro.id)) };
}

function botao(acao, texto, classe = 'sec', arg = '', ocupado = false, vars) {
  return `<button type="button" class="btn ${classe}" data-acao="wing_vinculo" data-arg="${esc(acao + (arg !== '' ? ':' + arg : ''))}"${ocupado ? ' disabled aria-busy="true"' : ''}>${titulo(texto, vars)}</button>`;
}
function avancarPara({ acao, rotulo, destino, ocupado = false, desabilitado = false, vars }, ...secundarios) {
  const seta = '<svg class="wing-avancar-seta" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
  return `<div class="wing-rodape-fluxo">
    <div class="wing-rodape-destino">
      ${destino ? '<p id="wing-proximo-destino">' + destino + '</p>' : ''}
      <button type="button" class="btn pri wing-avancar" data-acao="wing_vinculo" data-arg="${esc(acao)}"
        ${destino ? 'aria-describedby="wing-proximo-destino"' : ''}${ocupado ? ' disabled aria-busy="true"' : desabilitado ? ' disabled' : ''}>
        <span>${titulo(ocupado ? 'salvando' : rotulo, vars)}</span>${seta}
      </button>
    </div>
    <div class="wing-rodape-navegacao">${controles(...secundarios)}</div>
  </div>`;
}

const controles = (...botoes) => `<div class="wing-acoes">${botoes.join('')}</div>`;
const detalhe = (l) => `<strong>${esc(l.titulo)}</strong><small>${esc(l.autor)}</small>`;
const isbnHtml = (l) => l.isbn ? titulo('isbn', { isbn: l.isbn }) : titulo('sem_isbn');
const paginas = (l) => l?.paginas ? (l.total_estimado ? '≈ ' : '') + titulo('paginas', { n: num(l.paginas) }) : titulo('sem_paginas');
const etiqueta = (chave, tom) => `<span class="wing-etiqueta wing-tom-${tom}">${titulo(chave)}</span>`;
const ajudaVinculos = () => `<button class="btn discreto wing-ajuda" type="button" data-acao="wing_tour">${titulo('guia_abrir')}</button>`;

export function rotuloVinculoWing(livro, inventario) {
  const estado = estadoVinculoWing(livro, inventario);
  return estado ? t('app.vinculos_wing.' + estado) : '';
}

const selos = {
  sincronizado: ['verde', 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7'],
  a_confirmar: ['amarelo', 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6'],
  sem_vinculo: ['neutro', 'M14 6l1.5-1.5a3.9 3.9 0 1 1 5.5 5.5L19 12M10 18l-1.5 1.5A3.9 3.9 0 1 1 3 14l2-2M9 3v3M3 9h3M15 18v3M18 15h3'],
  sem_arquivo: ['azul', 'M12 4H6a3 3 0 0 0-3 3v11a3 3 0 0 1 3-3h6M3 18a3 3 0 0 0 3 3h10v-4m-6-7h11m-4-4 4 4-4 4'],
  aguardando_wing: ['amarelo', 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2'],
};

const iconeEstado = (estado, classe = '') => `<svg${classe} width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${esc(selos[estado][1])}"/></svg>`;
// A lupa do selo "a confirmar" também marca os botões de escolher outra ficha (#2928).
export const ICONE_BUSCA = iconeEstado('a_confirmar', ' class="ico-busca"');

export function seloWing(livro, inventario) {
  const estado = estadoVinculoWing(livro, inventario);
  if (!estado) return '';
  return `<span class="wing-selo wing-etiqueta wing-tom-${esc(selos[estado][0])}" title="${titulo(estado)}">${iconeEstado(estado)}<span class="wing-selo-completo">${titulo(estado)}</span><span class="wing-selo-curto">${titulo(estado + '_curto')}</span></span>`;
}

export function atalhoVinculosWing(inventario) {
  const n = pendentesWing(inventario).length;
  const estados = (inventario?.livros || []).map((livro) => estadoVinculoWing(livro, inventario));
  const vinculados = estados.filter((e) => e === 'sincronizado').length;
  const confirmar = estados.filter((e) => e === 'a_confirmar').length;
  const acao = inventario
    ? `<button type="button" class="btn pri" data-acao="wing_vinculo" data-arg="abrir">${n ? titulo('pendentes_n', { n: num(n) }) : titulo('ver_vinculos')}</button>`
    : `<button type="button" class="btn sec" data-acao="wing_abrir">${titulo('abrir_ajustes')}</button>`;
  return `<section class="wing-atalho" aria-labelledby="wing-biblioteca">
    <div class="wing-atalho-info"><span class="wing-simbolo" aria-hidden="true">${iconeWing}</span><div>
      <h2 id="wing-biblioteca">${titulo('livros_reader')}</h2>
      <p>${titulo(!inventario ? 'biblioteca_sem_inventario' : n ? 'biblioteca_com_pendencias' : 'biblioteca_sem_pendencias')}</p>
      ${vinculados ? `<span class="wing-etiqueta wing-tom-verde">${titulo(vinculados === 1 ? 'vinculado_um' : 'vinculados_n', { n: num(vinculados) })}</span>` : ''}
      ${confirmar ? `<span class="wing-etiqueta wing-tom-amarelo">${titulo(confirmar === 1 ? 'confirmar_um' : 'confirmar_n', { n: num(confirmar) })}</span>` : ''}
    </div></div><div class="wing-atalho-acoes">${acao}${ajudaVinculos()}</div>
  </section>`;
}

// O cartão do Reader na ficha do livro: assinatura, estado numa frase, arquivo, uma ação e, se houver, a segunda como link.
export function cartaoVinculoWing(livro, inventario) {
  const estado = estadoVinculoWing(livro, inventario);
  if (!livro && estado !== 'sem_vinculo') return '';
  const cartao = (...partes) => `<section class="cartao wing-cartao">${assinaturaReader()}
    ${estado ? `<p class="wing-cartao-estado wing-tom-${esc(selos[estado][0])}">${iconeEstado(estado)}<span>${titulo(estado)}</span></p>` : ''}
    ${partes.join('')}</section>`;
  if (!livro) return cartao(`<p class="fraco">${titulo('sem_vinculo_info')}</p>`, botao('abrir_lista', 'ver_vinculos', 'sec cheio'));
  const n = livro.opcoes.length, confirmar = edicaoAConfirmarWing(livro);
  return cartao(
    // Arquivo sem título chega com o próprio código (k1:…): aí a linha não diz nada a ninguém.
    livro.vinculo ? (/^k1:/.test(livro.vinculo.titulo) ? '' : `<p class="wing-cartao-arquivo">${titulo('arquivo_no_reader', { titulo: livro.vinculo.titulo })}</p>`)
      : `<p class="fraco">${titulo(n === 2 ? 'dois_livros' : n ? 'escolha' : 'sem_opcoes')}</p>`,
    estado === 'sincronizado' ? `<p class="fraco">${titulo('paginas_explicacao')}</p>` : '',
    confirmar ? botao('livro', 'conferir_edicao', 'sec cheio', livro.id)
      : n ? botao(livro.vinculo ? 'trocar' : 'livro', livro.vinculo ? 'trocar' : 'vincular', 'sec cheio', livro.id) : '',
    destinosDaTrocaWing(inventario, livro).length
      ? `<button type="button" class="btn discreto wing-cartao-link" data-acao="paginas_reader" data-arg="trocar|${esc(livro.id)}|ficha">${ICONE_BUSCA}${esc(t('app.paginas_reader.trocar'))}</button>` : '');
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

export function folhaVinculosWing({ proposta = null, buscando = false, fichaProgresso = null, analise = null, sucesso = null,
  tela, inventario, livro, arquivo, fila = [], salvos = 0, ocupada = false, erro = '', mensagem = '',
  gravacao = null, revisados = 0, capaDoLivro = () => null, validarCapa = () => null,
  voltar = 'pendentes', grupo = 'pendentes', paginas: paginaAtual = {}, emLote = true, excluidos, selecionados = new Map(), listar = false, pausada = false, pausaLivro, adiados = new Set(), foto = '', lendoCapa = false,
}) {
  const pendentes = pendentesWing(inventario);
  const grupos = analise ? gruposDaRevisaoWing(inventario, analise, excluidos) : null;
  const sugestoes = grupos?.prontas ?? revisaoWing(inventario, excluidos);
  let h, corpo, acoes, opcoesCabecalho;
  const finalizar = ocupada ? '' : '<button type="button" class="btn discreto" data-acao="fechar">' + titulo('fechar') + '</button>';
  const lista = (itens) => `<ul class="wing-lista">${itens.join('')}</ul>`;
  const abrirLivro = (l) => `<button type="button" class="btn sec wing-escolher-curto" data-acao="wing_vinculo" data-arg="livro:${esc(l.id)}" aria-label="${titulo('escolher_ficha', { titulo: l.titulo })}">${titulo('escolher_curto')}</button>`;
  const retomar = pausada ? botao('retomar', pausaLivro ? 'continuar_com_livro' : 'retomar_revisao',
    'pri', '', ocupada, { titulo: pausaLivro?.titulo }) : '';
  const idsEmLote = new Set(sugestoes.map(({ livro: l }) => l.id));
  const totalRevisao = revisados + fila.length;
  const barraProgresso = (chave, atual, total) => {
    const percent = num(Math.round(100 * atual / total));
    return `<div class="wing-revisao-progresso wing-medidor">
      <div><strong id="wing-medidor-label">${titulo(chave, { n: num(atual), total: num(total) })}</strong>
      <span>${titulo('analise_percentual', { n: percent })}</span></div>
      <progress aria-labelledby="wing-medidor-label" value="${esc(atual)}" max="${esc(total)}"></progress></div>`;
  };
  const barra = gravacao ? barraProgresso('lote_gravado_n', gravacao.feitos, gravacao.total)
    : tela === 'painel' && analise?.total ? barraProgresso('analisados_n', analise.conferidos, analise.total)
    : emLote && totalRevisao && fila.length ? barraProgresso(analise ? 'revisados_curto_n' : 'revisados_n', revisados, totalRevisao) : '';
  const capa = (url, mini = false) => `<span class="wing-capa${mini ? ' wing-capa-mini' : ''}">
    ${iconeWing}${mini ? '' : '<small>' + titulo('capa_indisponivel') + '</small>'}${url
      ? '<img src="' + esc(url) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : ''}</span>`;
  const colunaLivro = (l, reader, url, outra, mostrarNome) => `<div class="wing-comparacao-livro">
    <span class="wing-origem">${titulo(reader ? 'no_wing' : outra ? 'outra_edicao_flipkin' : 'edicao_flipkin')}</span>${capa(url)}
    <div class="wing-dados-edicao">${l ? (mostrarNome ? detalhe(l) : '')
      + '<b class="wing-total-paginas">' + (reader ? titulo(l.paginas ? 'paginas_estimadas_n' : 'estimativa_indisponivel', { n: num(l.paginas) }) : paginas(l)) + '</b>'
      + (l.edicao || l.ano ? '<small>' + titulo('publicacao_edicao', { edicao: l.edicao || l.ano }) + '</small>' : '')
      + '<small class="wing-isbn">' + isbnHtml(l) + '</small>' : '<strong>' + titulo('edicao_sem_confirmacao') + '</strong>'}</div></div>`;
  const comparar = (livroApp, reader, candidato = null) => {
    const edicao = candidato || livroApp;
    const mesmaObra = edicao && chaveTexto(reader.autor) && chaveTexto(reader.autor) === chaveTexto(edicao.autor)
      && chaveTexto(reader.titulo) === chaveTexto(edicao.titulo);
    return `<div class="wing-comparacao">
      ${mesmaObra ? '<header class="wing-obra-comum">' + detalhe(reader) + '</header>' : ''}
      <div class="wing-comparar">${colunaLivro(reader, true, reader.capaReader, false, !mesmaObra)}
        <span class="wing-direcao" aria-hidden="true">→</span>
        ${colunaLivro(edicao, false, candidato ? validarCapa(candidato) : edicao && capaDoLivro(edicao.id), divergente(edicao, reader), !mesmaObra)}
      </div></div>`;
  };
  const evidencias = (l, f) => {
    const sinais = sinaisWing(l, f);
    if (capaCoincideWing(f, foto)) sinais.push('capa_pista');
    return `<div class="wing-evidencias"><strong>${titulo(sinais.length ? 'por_que_sugerimos' : 'conferir_dados')}</strong><p>${sinais.length ? sinais.map((sinal) => titulo(sinal)).join(' · ') : titulo('poucos_dados')}</p></div>`;
  };
  const pendentesPorId = new Map(pendentes.map((l) => [l.id, l]));
  const filaNavegavel = fila.length ? `<aside class="wing-fila-navegavel" data-wing-tour="livros">
    <h3>${titulo('fila_titulo')}</h3>
    <input type="search" data-wing-filtrar aria-label="${titulo('filtrar_livros')}" placeholder="${titulo('filtrar_livros')}">
    <ul class="wing-lista">${fila.map((id) => pendentesPorId.get(id)).filter(Boolean).map((l) => {
      const f = l.arquivo ?? l.opcoes[0];
      return `<li data-wing-item><button type="button" class="btn discreto" data-acao="wing_vinculo" data-arg="fila_livro:${esc(l.id)}"${l.id === livro?.id ? ' aria-current="step"' : ''}${ocupada ? ' disabled' : ''}>
        ${capa(f?.capaReader, true)}<span>${detalhe(l)}</span></button></li>`;
    }).join('')}</ul>
    <p class="wing-nota" data-wing-sem-filtro hidden>${titulo('nenhum_na_lista')}</p></aside>` : '';
  const privacidade = `<p class="wing-nota">${titulo('preservado')}</p><details><summary>${titulo('uso_dados')}</summary><p>${titulo('minutos_guardados')}</p></details>`;
  const voltarOuPausar = fila.length ? botao('pausar', 'continuar_depois', 'discreto', '', ocupada) : botao(voltar, 'voltar', 'sec', '', ocupada);
  const pular = fila.length ? botao('pular', 'pular', 'sec', '', ocupada) : '';
  const progressoAlternativo = fichaParaProgressoWing(inventario, arquivo);
  const linkProgresso = progressoAlternativo
    ? botao('revisar_progresso', 'vincular_so_progresso', 'discreto', '', ocupada) : '';
  const seguir = (...alternativas) => {
    const proximo = pendentes.find((item) => item.id === fila[1]);
    return fila.length ? avancarPara({
      acao: 'pular', rotulo: proximo ? 'seguir_proximo' : 'adiar_ver_resumo',
      destino: proximo ? titulo('proximo_livro', { livro: proximo.titulo }) : titulo('depois_resumo'),
      ocupado: ocupada,
    }, ...alternativas, voltarOuPausar) : controles(voltarOuPausar, ...alternativas);
  };
  switch (tela) {
    case 'painel': {
      h = 'painel_titulo';
      const { vinculados, prontas, atencao } = grupos;
      const progressoEmCurso = analise.conferidos < analise.total;
      if (progressoEmCurso) {
        corpo = '<p class="wing-nota">' + titulo('painel_buscando') + '</p>';
        acoes = controles(retomar, finalizar);
        break;
      }
      const n = prontas.length, faltam = atencao.length;
      const prontasHtml = prontas.length ? `<section class="wing-grupo wing-tom-lilas" data-wing-tour="modos">
        <h3>${titulo(n === 1 ? 'painel_pronta' : 'painel_prontas', { n })}</h3><p>${titulo('painel_confirme')}</p>
        ${controles(botao('ver_confirmacao_lote', n === 1 ? 'painel_confirmar_um' : 'painel_confirmar', retomar ? 'sec' : 'pri', '', ocupada, { n }),
          botao('lote', 'painel_ver_sugestoes', 'discreto'))}</section>` : '';
      const atencaoHtml = atencao.length ? `<section class="wing-grupo" data-wing-tour="modos">
        <h3>${titulo(faltam === 1 ? 'painel_atencao_um' : 'painel_atencao', { n: faltam })}</h3><p>${titulo('painel_atencao_info')}</p>
        ${retomar ? '' : controles(botao('fila', faltam === 1 ? 'painel_revisar_um' : 'painel_revisar_atencao', prontas.length ? 'sec' : 'pri', '', ocupada, { n: faltam }))}</section>` : '';
      const vinculadosHtml = vinculados.length ? `<section class="wing-grupo wing-painel-vinculados" data-wing-tour="livros">
        <h3>${titulo(vinculados.length === 1 ? 'painel_vinculado' : 'painel_vinculados', { n: vinculados.length })}</h3><p>${titulo('painel_vinculados_info')}</p>
        ${controles(botao('ver_vinculados', 'painel_revisar_vinculados', 'sec'))}
        ${vinculados.some((l) => l.vinculo.estado === 'aguardando_wing') ? `<p class="wing-nota">${titulo('sincronizar')}</p>` : ''}</section>` : '';
      corpo = (retomar ? controles(retomar) : '') + (prontasHtml || atencaoHtml || vinculadosHtml ? `<div class="wing-painel-grupos">
        <div>${prontasHtml}${atencaoHtml}</div>${vinculadosHtml}</div>` : '<p>' + titulo('sem_pendencias_titulo') + '</p>');
      acoes = controles(ajudaVinculos(), finalizar);
      break;
    }
    case 'confirmar_lote': {
      h = 'lote_confirmar_titulo';
      const n = num(gravacao?.total ?? sugestoes.length);
      corpo = `<p>${titulo('lote_confirmar_n', { n })}</p>` + privacidade;
      acoes = ocupada ? '' : controles(botao('cancelar_lote', 'voltar'), botao('confirmar_prontas', 'vincular_n', 'pri', '', false, { n }));
      break;
    }
    case 'lote': {
      h = 'titulo_lote';
      const paginasSugestao = paginaDe(sugestoes, paginaAtual.lote, 1);
      const sugestao = paginasSugestao.itens[0];
      const marcados = sugestoes.filter(({ livro: l, arquivo: f }) => selecionados.get(l.id) === f.id).length;
      const marcado = sugestao && selecionados.get(sugestao.livro.id) === sugestao.arquivo.id;
      const comIsbn = sugestoes.filter(({ livro: l, arquivo: f }) => !l.semFicha && isbnIgual(l, f));
      const preparadas = sugestoes.filter(({ livro: l }) => l.semFicha && !selecionados.has(l.id));
      const marcarIsbn = comIsbn.some(({ livro: l, arquivo: f }) => selecionados.get(l.id) !== f.id);
      corpo = `<p class="wing-nota">${titulo('orientacao_lote')}</p>` +
        (marcarIsbn ? controles(botao('selecionar_isbn', 'marcar_isbn', 'sec', '', ocupada, { n: num(comIsbn.length) })) : '') +
        (preparadas.length ? controles(botao('selecionar_fichas', 'marcar_fichas', 'sec', '', ocupada, { n: num(preparadas.length) })) : '') +
        (sugestao ? (sugestao.livro.semFicha
          ? '<div class="wing-livro">' + detalhe(sugestao.arquivo) + '<small>' + isbnHtml(sugestao.arquivo) + '</small></div><p>' + titulo('ficha_do_arquivo') + '</p>'
          : comparar(sugestao.livro, sugestao.arquivo) + evidencias(sugestao.livro, sugestao.arquivo)) +
          `<button type="button" class="btn sec wing-marcar" data-acao="wing_vinculo" data-arg="selecionar_lote:${esc(sugestao.livro.id)}" aria-pressed="${marcado ? 'true' : 'false'}"${ocupada ? ' disabled' : ''}>${titulo('incluir_no_lote')}</button>` +
          paginador('lote', paginasSugestao) : '') +
        `<p class="wing-nota">${titulo('selecionadas', { n: num(marcados) })}</p>` + privacidade;
      acoes = avancarPara({
        acao: 'salvar_lote', rotulo: 'vincular_n', vars: { n: num(marcados) },
        destino: titulo('depois_revisar'), ocupado: ocupada, desabilitado: !marcados,
      }, botao('voltar_lote', 'voltar', 'sec', '', ocupada), analise && sugestoes.length ? botao('ver_confirmacao_lote', 'lote_vincular_todos', 'sec', '', ocupada) : '');
      break;
    }
    case 'escolher': {
      h = 'escolher_livro';
      const opcoes = paginaDe(ordenarOpcoesWing(livro, foto), paginaAtual.opcoes, 1);
      corpo = `<div class="wing-livro">${detalhe(livro)}</div>` +
        (livro.opcoes.length ? lista(opcoes.itens.map((f) => `<li>
          <div><strong>${esc(f.titulo)}</strong><small>${esc(f.autor)} · ${paginas(f)} · ${isbnHtml(f)}</small></div>
          ${foto && capaCoincideWing(f, foto) ? etiqueta('capa_pista', 'verde') : ''}
          ${etiqueta(f.id === livro.vinculo?.id ? 'atual' : f.outro_livro ? 'outro_vinculo' : isbnIgual(livro, f) ? 'mesmo_isbn' : divergente(livro, f) ? 'isbn_diferente' : 'conferir', isbnIgual(livro, f) && !f.outro_livro ? 'verde' : 'amarelo')}
          ${f.id === livro.vinculo?.id && !edicaoAConfirmarWing(livro) || f.outro_livro ? '' : botao('opcao', 'conferir_edicao', 'pri', opcoes.atual)}</li>`)) : `<p>${titulo('sem_opcoes')}</p>`);
      corpo += paginador('opcoes', opcoes);
      if (livro.opcoes.length) corpo += `<label class="wing-capa-arquivo">${titulo('ler_capa')}<input type="file" accept="image/*" data-wing-capa${lendoCapa ? ' disabled' : ''}></label>`;
      acoes = seguir();
      break;
    }
    case 'preparar': {
      h = 'preparar_ficha_titulo';
      const candidato = proposta?.candidato;
      corpo = comparar(null, arquivo, candidato ? { ...candidato, isbn: candidato.isbn13 } : null)
         + '<p class="wing-nota">' + titulo(divergente(candidato ? { isbn: candidato.isbn13 } : null, arquivo) ? 'outra_edicao_explicacao' : 'ficha_do_arquivo') + '</p>' + privacidade;
      const alternativas = controles(
        '<button type="button" class="btn discreto" data-acao="bib_abrir">' + titulo('outra_ficha') + '</button>');
      if (!buscando) opcoesCabecalho = '<details class="wing-alternativas wing-detalhe-flutuante"><summary>' + titulo('mais_opcoes_curto') +
        '</summary><div class="wing-detalhe-conteudo"><label class="wing-capa-arquivo">' + titulo('ler_capa') +
        '<input type="file" accept="image/*" data-wing-capa' + (lendoCapa ? ' disabled' : '') + '></label>' + alternativas + ajudaVinculos() + '</div></details>';
      acoes = avancarPara({ acao: 'criar_ficha', rotulo: 'criar_ficha_vincular',
        ocupado: ocupada, desabilitado: buscando || lendoCapa }, proposta?.fonte === 'isbn' ? '' : linkProgresso, voltarOuPausar, pular);
      break;
    }
    case 'edicao':
      h = 'conferir';
      corpo = comparar(livro, arquivo) + `<p>${titulo('isbn_diferente_msg')}</p>`;
      acoes = seguir(livro.opcoes.some((a) => !a.outro_livro && a.id !== arquivo.id) ? botao('escolher', 'escolher_outro') : '', linkProgresso, '<button type="button" class="btn discreto" data-acao="bib_abrir">' + titulo('outra_ficha') + '</button>');
      break;
    case 'progresso': {
      h = 'vincular_so_progresso';
      corpo = comparar(fichaProgresso, arquivo) +
        '<p class="wing-nota">' + titulo('progresso_outra_edicao') + '</p>' + privacidade;
      acoes = avancarPara({
        acao: 'salvar_progresso', rotulo: 'confirmar_so_progresso', destino: titulo('ficha_recebe_posicao'), ocupado: ocupada,
      }, botao('voltar_progresso', 'voltar'), pular);
      break;
    }
    case 'revise':
    case 'substituir': {
      const troca = tela === 'substituir';
      const mesmoPar = edicaoAConfirmarWing(livro)?.id === arquivo.id;
      h = troca ? 'confirmar_troca' : 'mesma_edicao';
      const outra = botao(troca ? 'revise' : 'escolher', troca ? 'voltar' : 'outra_edicao', 'sec', '', ocupada);
      corpo = comparar(livro, arquivo) +
        (troca ? `<p>${titulo('troca_aviso', { anterior: livro.vinculo.titulo, novo: arquivo.titulo })}</p>
          <p role="status" aria-live="polite">${titulo('troca_aviso_progresso')}</p>` : '') +
        `<div class="wing-opcoes-inline">${outra}<details class="wing-detalhe-flutuante"><summary>${titulo('conferir_dados')}</summary>
          <div class="wing-detalhe-conteudo">${evidencias(livro, arquivo)}${privacidade}<p>${titulo('paginas_explicacao')}</p></div></details></div>`;
      const acao = !troca && livro.vinculo && !mesmoPar ? 'substituir' : 'salvar';
      const proximo = pendentes.find((item) => item.id === fila[1]);
      acoes = fila.length
        ? avancarPara({
          acao, rotulo: mesmoPar ? 'confirmar_edicao' : 'vincular_avancar', ocupado: ocupada,
          destino: proximo ? titulo('proximo_livro', { livro: proximo.titulo }) : titulo('depois_resumo'),
        }, voltarOuPausar, pular)
        : controles(voltarOuPausar, botao(acao, ocupada ? 'salvando' : mesmoPar ? 'confirmar_edicao' : troca ? 'confirmar_troca' : livro.vinculo ? 'revisar_troca' : 'vincular', 'pri', '', ocupada));
      break;
    }
    case 'salvo':
      h = emLote ? 'resumo_vinculos' : salvos === 1 ? 'salvo' : 'salvo_plural';
      corpo = `<div class="wing-grupo ${salvos ? 'wing-tom-verde' : 'wing-tom-lilas'}"><strong>${titulo('salvos_n', { n: num(salvos) })}</strong><p>${titulo('pendencias_n', { n: num(pendentes.length) })}</p>${adiados.size ? `<p>${titulo('adiados_n', { n: num(adiados.size) })}</p>` : ''}</div>` +
        (salvos ? `<p class="wing-nota">${titulo('sincronizar')}</p>` : '');
      acoes = inventario?.automaticos
        ? controles(botao('abrir', 'ver_vinculos', 'pri'), finalizar)
        : pendentes.length
        ? controles(botao('fila', 'revisar_pendentes_n', 'pri', '', false, { n: num(pendentes.length) }), botao(analise ? 'painel' : 'pendentes', analise ? 'painel_voltar' : 'pendentes'), finalizar)
        : controles(botao('ver_vinculados', 'ver_vinculados', 'pri'), finalizar);
      break;
    default: {
      h = 'titulo_vinculos';
      const vinculados = (inventario?.livros || []).filter((l) => l.vinculo && !edicaoAConfirmarWing(l));
      const verVinculados = grupo === 'vinculados';
      const livros = paginaDe(verVinculados ? vinculados : pendentes, paginaAtual[grupo]);
      const tab = (chave, texto, n) => `<button type="button" class="btn discreto" data-acao="wing_vinculo" data-arg="grupo:${esc(chave)}" aria-pressed="${chave === grupo ? 'true' : 'false'}">${titulo(texto)} (${num(n)})</button>`;
      corpo = `<div data-wing-tour="inicio">
        <div class="wing-modos" data-wing-tour="modos">
          ${retomar || (sugestoes.length ? botao('lote', 'revisar_lote_n', 'sec', '', false, { n: num(sugestoes.length) }) : '')}
          ${pendentes.length && !pausada ? botao('fila', 'revisar_um', 'pri') : ''}
        </div>
        ${pendentes.length ? `<p class="wing-nota wing-resumo">${titulo('pendencias_n', { n: num(pendentes.length) })}</p>` : ''}
        </div><div data-wing-tour="livros">
        ${controles(botao('lista', listar ? 'ocultar_lista' : 'ver_lista', 'discreto'))}
        ${listar ? `<div class="wing-grupos">${tab('pendentes', 'pendentes_aba', pendentes.length)}${tab('vinculados', 'vinculados_aba', vinculados.length)}</div>
        ${paginador(grupo, livros)}
        ${livros.itens.length ? lista(livros.itens.map((l) => verVinculados
          ? `<li><div>${detalhe(l)}</div>${seloWing(l)}${analise ? botao('revisar_vinculado', 'painel_ver_livro', 'discreto', l.id) : ''}</li>`
          : `<li><div>${detalhe(l)}${idsEmLote.has(l.id) ? etiqueta('edicao_sugerida', 'verde') : etiqueta('conferir', 'amarelo')}</div>${abrirLivro(l)}</li>`))
          : `<p class="wing-nota wing-resumo">${titulo(verVinculados ? 'sem_vinculados' : 'sem_pendencias_titulo')}</p>`}` : ''}
        </div>`;
      acoes = controles(analise ? botao('painel', 'painel_voltar', 'sec') : '', ajudaVinculos(), finalizar);
    }
  }
  const emRevisao = fila.length && ['revise', 'escolher', 'edicao', 'preparar', 'progresso'].includes(tela);
  if (emRevisao) {
    if (!opcoesCabecalho && sugestoes.length) {
      opcoesCabecalho = `<details class="wing-alternativas wing-detalhe-flutuante" data-wing-tour="modos"><summary>${titulo('mais_opcoes_curto')}</summary>
        <div class="wing-detalhe-conteudo">${controles(botao('lote', 'revisar_lote_n', 'sec', '', ocupada, { n: num(sugestoes.length) }), ajudaVinculos())}</div></details>`;
    }
    corpo = `<div class="wing-revisao-grade"><div>${filaNavegavel}</div><div class="wing-revisao-edicao">${corpo}</div></div>`;
  }
  const fixo = ['revise', 'preparar', 'escolher', 'edicao', 'progresso'].includes(tela) && fila.length > 0;
  const confirmacao = sucesso ? `<div class="wing-confirmacao" role="status" aria-live="polite">
    <strong>${titulo(sucesso.n === 1 ? 'vinculo_sucesso' : 'vinculos_sucesso', { n: num(sucesso.n) })}</strong>
    ${sucesso.livro ? '<span>' + esc(sucesso.livro) + '</span>' : ''}</div>` : '';
  const tituloTela = `<h2 data-wing-tour="inicio">${titulo(h)}</h2>`;
  const introducao = tela === 'painel' ? tituloTela + '<p class="wing-lead">' + titulo('painel_objetivo') + '</p>' + barra
    : fixo ? barra + '<header class="wing-cab-revisao">' + tituloTela + (opcoesCabecalho || ajudaVinculos()) + '</header>' : barra + tituloTela + (opcoesCabecalho || '');
  const conteudo = `${introducao}${confirmacao}<div class="wing-live" role="status" aria-live="polite">${erro ? titulo(erro) : lendoCapa ? titulo('lendo_capa') : ocupada ? titulo('salvando') : buscando ? titulo('procurando_edicao') : mensagem ? titulo(mensagem) : ''}</div>${corpo}`;
  return `<section class="wing-vinculos${fixo ? ' wing-fluxo-fixo' : ''}" data-wing-folha${ocupada ? ' data-wing-gravando' : ''} data-wing-tela="${esc(tela)}" data-wing-livro="${esc(livro?.id || '')}" aria-busy="${ocupada || lendoCapa || buscando || tela === 'painel' && analise.conferidos < analise.total ? 'true' : 'false'}">${fixo ? `<div class="wing-corpo-fluxo">${conteudo}</div>` : conteudo}${acoes}</section>`;
}
