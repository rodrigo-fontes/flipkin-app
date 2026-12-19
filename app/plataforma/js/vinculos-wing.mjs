// O inventário autenticado vem do estado da Biblioteca (vinculos_wing).
// A API de vinculação devolve o novo inventário após salvar. A revisão cobre a
// lista do Wing e os vínculos atuais, e uma revisão desatualizada recebe 409.
// A gravação em lote precisa validar unanimemente a edição, a posse e a revisão
// no servidor. Só a resposta do servidor pode informar o estado sincronizado.
import { t, num } from './textos.js?v=73c28d0';
import { esc } from './ui.js?v=73c28d0';
import { assinaturaReader } from '../marca/logo.mjs?v=73c28d0';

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

function botao(acao, texto, classe = 'sec', arg = '', ocupado = false) {
  return `<button type="button" class="btn ${classe}" data-acao="wing_vinculo" data-arg="${esc(acao + (arg !== '' ? ':' + arg : ''))}"${ocupado ? ' disabled aria-busy="true"' : ''}>${titulo(texto)}</button>`;
}
const controles = (...botoes) => `<div class="wing-acoes">${botoes.join('')}</div>`;
const detalhe = (l) => `<strong>${esc(l.titulo)}</strong><small>${esc(l.autor)}</small>`;
const isbnHtml = (l) => l.isbn ? titulo('isbn', { isbn: l.isbn }) : titulo('sem_isbn');
const paginas = (l) => l?.paginas ? titulo('paginas', { n: num(l.paginas) }) : titulo('sem_paginas');

export const rotuloVinculoWing = (livro) => livro?.vinculo ? t('app.vinculos_wing.' + livro.vinculo.estado) : '';

export function seloWing(livro) {
  return livro?.vinculo ? `<span class="wing-selo">${iconeWing}${titulo(livro.vinculo.estado)}</span>` : '';
}

export function atalhoVinculosWing(inventario) {
  const n = pendentesWing(inventario).length;
  return n ? `<div class="wing-atalho"><button type="button" class="btn sec" data-acao="wing_vinculo" data-arg="abrir">${iconeWing}${titulo('pendentes_n', { n: num(n) })}</button></div>` : '';
}

export function cartaoVinculoWing(livro) {
  if (!livro) return '';
  const n = livro.opcoes.length;
  return `<section class="wing-cartao"><h3>${assinaturaReader()}</h3>
    ${seloWing(livro)}
    ${livro.vinculo ? `<p>${esc(livro.vinculo.titulo)}</p>` : `<p>${titulo(n === 2 ? 'dois_livros' : n ? 'escolha' : 'sem_opcoes')}</p>`}
    ${n ? controles(botao(livro.vinculo ? 'trocar' : 'livro', livro.vinculo ? 'trocar' : 'vincular', 'sec', livro.id)) : ''}
  </section>`;
}

export function folhaVinculosWing({ tela, inventario, livro, arquivo, fila = [], salvos = 0, ocupada = false, erro = '', voltar = 'pendentes' }) {
  const pendentes = pendentesWing(inventario);
  const emLote = sugeridosWing(inventario);
  let h, corpo, acoes;
  const finalizar = '<button type="button" class="btn discreto" data-acao="fechar">' + titulo('fechar') + '</button>';
  const lista = (itens) => `<ul class="wing-lista">${itens.join('')}</ul>`;
  const abrirLivro = (l) => botao('livro', 'escolher', 'sec', l.id);
  switch (tela) {
    case 'lote': {
      h = 'vincular_tudo';
      const revisar = pendentes.filter((l) => !emLote.some((p) => p.livro.id === l.id));
      corpo = `<p>${titulo('prontos', { n: num(emLote.length) })}</p>` +
        lista(emLote.map(({ livro: l, arquivo: f }) => `<li>${detalhe(l)}<small>${titulo('resumo_paginas', { wing: paginas(f), ficha: paginas(l) })}</small></li>`)) +
        (revisar.length ? `<p><b>${titulo('continuam_revisao')}</b></p>${lista(revisar.map((l) => `<li>${detalhe(l)}</li>`))}` : '') +
        `<p>${titulo('preservado')}</p><p>${titulo('minutos_guardados')}</p>`;
      acoes = controles(botao('pendentes', 'voltar', 'sec', '', ocupada), botao('salvar_lote', ocupada ? 'salvando' : 'confirmar_lote', '', '', ocupada || !emLote.length));
      break;
    }
    case 'escolher':
      h = 'escolher_livro';
      corpo = `<div class="wing-livro">${detalhe(livro)}</div>${fila.length ? `<p>${titulo('restam', { n: num(fila.length) })}</p>` : ''}` +
        (livro.opcoes.length ? lista(livro.opcoes.map((f, n) => `<li>
          <strong>${esc(f.titulo)}</strong><small>${esc(f.autor)} · ${paginas(f)} · ${isbnHtml(f)}</small>
          <small>${titulo(f.id === livro.vinculo?.id ? 'atual' : f.outro_livro ? 'outro_vinculo' : isbnIgual(livro, f) ? 'mesmo_isbn' : divergente(livro, f) ? 'isbn_diferente' : 'conferir')}</small>
          ${f.id === livro.vinculo?.id || f.outro_livro ? '' : botao('opcao', 'escolher', 'sec', n)}</li>`)) : `<p>${titulo('sem_opcoes')}</p>`);
      acoes = controles(botao(voltar, 'voltar'), fila.length ? botao('pular', 'pular') : finalizar);
      break;
    case 'edicao':
      h = 'conferir';
      corpo = `<div class="wing-comparar"><div>${detalhe(livro)}<small>${isbnHtml(livro)}</small></div><div>${detalhe(arquivo)}<small>${isbnHtml(arquivo)}</small></div></div><p>${titulo('isbn_diferente_msg')}</p>`;
      acoes = controles(botao('escolher', 'escolher_outro'), '<button type="button" class="btn sec" data-acao="bib_abrir">' + titulo('outra_ficha') + '</button>');
      break;
    case 'revise':
    case 'substituir': {
      const troca = tela === 'substituir';
      h = troca ? 'confirmar_troca' : 'revise';
      corpo = `<div class="wing-livro">${detalhe(livro)}<small>${esc(livro.edicao)} ${isbnHtml(livro)}</small></div>
        <p>${titulo(isbnIgual(livro, arquivo) ? 'mesmo_isbn' : 'conferir')}</p>
        <div class="wing-comparar"><div><small>${titulo('no_wing')}</small>${detalhe(arquivo)}<b>${paginas(arquivo)}</b><small>${titulo('estimativa')}</small></div><div><small>${titulo('na_ficha')}</small><b>${paginas(livro)}</b><small>${titulo(livro.edicao_validada ? 'validada' : 'cadastrada')}</small></div></div>
        ${troca ? `<p>${titulo('troca_aviso', { anterior: livro.vinculo.titulo, novo: arquivo.titulo })}</p>` : ''}
        <p>${titulo('preservado')}</p>
        <p>${titulo('minutos_guardados')}</p>
        <details><summary>${titulo('motivo_paginas')}</summary><p>${titulo('paginas_explicacao')}</p></details>`;
      const acao = !troca && livro.vinculo ? 'substituir' : 'salvar';
      acoes = controles(botao(troca ? 'revise' : 'escolher', 'voltar', 'sec', '', ocupada),
        botao(acao, ocupada ? 'salvando' : troca ? 'confirmar_troca' : livro.vinculo ? 'revisar_troca' : 'vincular', '', '', ocupada));
      break;
    }
    case 'salvo':
      h = salvos === 1 ? 'salvo' : 'salvo_plural';
      corpo = `<p>${titulo('salvos_n', { n: num(salvos) })}</p><p>${titulo('sincronizar')}</p>`;
      acoes = controles(botao('pendentes', 'pendentes'), finalizar);
      break;
    default:
      h = 'pendentes';
      corpo = pendentes.length ? lista(pendentes.map((l) => `<li>${detalhe(l)}${abrirLivro(l)}</li>`)) : `<p>${titulo('tudo_em_dia')}</p>`;
      acoes = controles(finalizar, ...(pendentes.length ? [botao('fila', 'revisar_um'), ...(emLote.length ? [botao('lote', 'vincular_tudo', '')] : [])] : []));
  }
  return `<section class="wing-vinculos" data-wing-folha data-wing-tela="${esc(tela)}" aria-busy="${ocupada ? 'true' : 'false'}"><h2>${titulo(h)}</h2><div class="wing-live" role="status" aria-live="polite">${erro ? titulo(erro) : ocupada ? titulo('salvando') : ''}</div>${corpo}${acoes}</section>`;
}
