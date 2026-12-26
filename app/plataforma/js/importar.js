// FlipKin · ler a planilha que a pessoa escolheu (Issue #172). Tudo acontece no navegador: o arquivo não sobe inteiro,
// só os livros que a pessoa confirma na prévia. Duas formas de planilha: a exportação do Goodreads e uma planilha simples
// (colunas título, autor, páginas, status, data). Sem coluna de status, a prévia pergunta o estado (#2297).
// Sem dependências; funciona em Node para os testes.

export const LIMITE_LINHAS = 2000, LIMITE_BYTES = 2 * 1024 * 1024, LOTE = 40;

// CSV de verdade: aspas, aspas duplicadas, quebras de linha dentro de aspas, BOM, separador vírgula ou ponto e vírgula.
export function lerCSV(texto) {
  const s = String(texto).replace(/^﻿/, '');
  const primeira = s.split(/\r?\n/, 1)[0] || '', sep = (primeira.match(/;/g) || []).length > (primeira.match(/,/g) || []).length ? ';' : ',';
  const linhas = []; let campo = '', linha = [], aspas = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (aspas) { if (c === '"') { if (s[i + 1] === '"') { campo += '"'; i++; } else aspas = false; } else campo += c; }
    else if (c === '"') aspas = true;
    else if (c === sep) { linha.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; linha.push(campo); campo = ''; if (linha.some((x) => x.trim() !== '')) linhas.push(linha); linha = []; }
    else campo += c;
  }
  linha.push(campo); if (linha.some((x) => x.trim() !== '')) linhas.push(linha);
  return linhas;
}

const sem = (x) => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const normaliza = (t) => sem(t).replace(/\s+/g, ' ');   // mesma comparação do banco: sem acento nem maiúscula
// Chave título + autor (Issue #2225): título igual de autores diferentes é livro diferente. Autor vazio de um dos lados
// não desempata — sem autor não dá para dizer que é outro livro, que é o comportamento de antes.
export const chave = (titulo, autor) => `${normaliza(titulo)}|${sem(autor)}`;

// "Dom Casmurro (Série, #1)" → "Dom Casmurro": o Goodreads põe a série entre parênteses no título.
const semVolume = (t) => String(t || '').replace(/\s*\([^()]*#\s*\d[^()]*\)\s*$/, '').replace(/\s+/g, ' ').trim();
// O que identifica o volume no sufixo: o número inteiro, ou o texto inteiro quando não é um ("1.5", "1-3").
const volumeDe = (t) => {
  const m = String(t || '').match(/\([^()]*?#\s*(\d[^()]*?)\s*\)\s*$/);
  return m ? (/^\d+$/.test(m[1]) ? String(Number(m[1])) : sem(m[1])) : null;
};
// Base + volume: duas edições do mesmo volume, com nomes de série diferentes, são o mesmo livro.
const marca = (titulo, volume) => `${semVolume(titulo)}\u0000${volume}`;

// Índice do que a pessoa já tem, para a prévia: todos os títulos, as chaves com autor e os títulos sem autor.
export function indiceJaTem(livros) {
  const todos = new Set(), comAutor = new Set(), semAutor = new Set();
  for (const l of livros) {
    const a = sem(l.autor), v = volumeDe(l.titulo);
    for (const titulo of v ? [l.titulo, marca(l.titulo, v)] : [l.titulo]) {
      const t = normaliza(titulo);
      todos.add(t);
      if (a) comAutor.add(`${t}|${a}`); else semAutor.add(t);
    }
  }
  return { todos, comAutor, semAutor };
}
const temNoIndice = (indice, titulo, autor) => {
  const t = normaliza(titulo), a = sem(autor);
  return a ? (indice.comAutor.has(`${t}|${a}`) || indice.semAutor.has(t)) : indice.todos.has(t);
};
// `volume` vem no item que perdeu o sufixo; nos outros sai do próprio título (#2335). O volume 1 também casa com o
// título sem sufixo. `unico` (a planilha só tem este volume da base) faz o mesmo para os outros números: importações
// antigas tiravam o sufixo de qualquer volume (#2344).
export const jaTemNoIndice = (indice, titulo, autor, volume = volumeDe(titulo), unico = false) =>
  temNoIndice(indice, titulo, autor)
  || (!!volume && (temNoIndice(indice, marca(titulo, volume), autor) || ((volume === '1' || unico) && temNoIndice(indice, semVolume(titulo), autor))));

const COLUNAS = {
  titulo: ['title', 'titulo', 'livro', 'book'], autor: ['author', 'autor', 'autora', 'autor(a)', 'authors'],
  paginas: ['number of pages', 'paginas', 'pages', 'numero de paginas', 'n paginas'],
  estado: ['exclusive shelf', 'status', 'estado', 'situacao', 'shelf', 'estante', 'read status'], dia: ['date read', 'data', 'data de leitura', 'lido em', 'data lida', 'fim', 'date', 'last date read'],
  isbn13: ['isbn13'], isbn: ['isbn'],
};
const LIDO = new Set(['read', 'lido', 'lida', 'leido', 'finalizado', 'terminado']), QUERO = new Set(['to-read', 'quero', 'quero ler', 'ler', 'a ler', 'to read', 'wishlist', 'desejo', 'quiero', 'por leer']);
const LENDO = new Set(['currently-reading', 'currently reading', 'lendo', 'leyendo', 'reading']);

// A data pode vir 2020/03/14 (Goodreads), 2020-03-14 ou 14/03/2020. Devolve AAAA-MM-DD ou null.
export function lerData(x) {
  const v = String(x || '').trim(); let m;
  if ((m = v.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/))) return fechar(+m[1], +m[2], +m[3]);
  if ((m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) return fechar(+m[3], +m[2], +m[1]);
  return null;
}
function fechar(a, mes, d) { const t = new Date(Date.UTC(a, mes - 1, d)); return t.getUTCFullYear() === a && t.getUTCMonth() === mes - 1 && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : null; }

// Páginas da planilha (#2335): aceita 240, 1.200, 240 p e 240,0. Negativo, intervalo, fração e ambíguo valem 0, marcados
// para a prévia contar (o livro entra, mas o número não foi entendido).
const UNIDADE_PAGINAS = /\s*(p|pp|pág|pág\.|págs|pags|pag|páginas|paginas|pages|pg|pgs)\.?$/i;
export function lerPaginas(x) {
  const v = String(x ?? '').trim().replace(UNIDADE_PAGINAS, '').trim();
  if (v === '') return { paginas: 0, ambigua: false };
  if (!/^\d[\d.,]*$/.test(v)) return { paginas: 0, ambigua: true };          // negativo (-12), intervalo (1-320), texto
  let m;
  if (/^\d+$/.test(v)) return { paginas: Number(v), ambigua: false };                 // 240
  if ((m = v.match(/^(\d{1,3}(?:\.\d{3})+)(?:,0+)?$/))) return { paginas: Number(m[1].replace(/\./g, '')), ambigua: false };   // 1.200 e 1.200,0
  if (/^\d+,\d{3}$/.test(v)) return { paginas: 0, ambigua: true };                    // 1,200: milhar (en) ou decimal (pt)
  if ((m = v.match(/^(\d+)[.,]0+$/))) return { paginas: Number(m[1]), ambigua: false };   // 240,0 e 240.0: decimal só zero
  return { paginas: 0, ambigua: true };                                               // 1.20, 12,5, 1.2.3
}
// O Goodreads escreve o ISBN assim: ="9788535914849". ISBN-10 vira ISBN-13; o que não fecha fica de fora e o livro entra.
const isbn13Fecha = (s) => {
  if (!/^97[89]\d{10}$/.test(s)) return false;
  let soma = 0;
  for (let i = 0; i < 12; i++) soma += Number(s[i]) * (i % 2 === 0 ? 1 : 3);
  return String((10 - (soma % 10)) % 10) === s[12];
};
export function lerIsbn(x) {
  const s = String(x || '').replace(/[^0-9Xx]/g, '').toUpperCase();
  if (isbn13Fecha(s)) return s;
  if (!/^\d{9}[\dX]$/.test(s)) return null;
  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(s[i]) * (10 - i);
  const digito = (11 - (soma % 11)) % 11;
  if ((digito === 10 ? 'X' : String(digito)) !== s[9]) return null;
  const base = '978' + s.slice(0, 9);
  let soma13 = 0;
  for (let i = 0; i < 12; i++) soma13 += Number(base[i]) * (i % 2 === 0 ? 1 : 3);
  return base + String((10 - (soma13 % 10)) % 10);
}

// Devolve { fonte, itens: [{ titulo, autor, paginas, estado, dia }], ignorados, invalidos, repetidos, truncado, semEstado } ou { erro }.
export function lerPlanilha(texto, hoje) {
  const linhas = lerCSV(texto);
  if (linhas.length < 2) return { erro: 'vazia' };
  const cab = linhas[0].map(sem), col = {};
  for (const [k, nomes] of Object.entries(COLUNAS)) col[k] = nomes.map((n) => cab.indexOf(n)).find((i) => i >= 0) ?? -1;
  if (col.titulo < 0) return { erro: 'sem_titulo' };
  const goodreads = cab.includes('exclusive shelf') && cab.includes('book id');
  const semEstado = col.estado < 0;
  // #2335: só tiro "(Série, #1)" no Goodreads, e nunca quando a mesma base e autor tem dois volumes diferentes (ou o
  // título também sem sufixo). Os outros números ficam no título mesmo sozinhos (#2344): a conta só guarda o título, e
  // sem o número a série importada depois duplicaria este volume e não traria o 1. A conta olha a planilha inteira, em qualquer estante: mudar o livro de estante e
  // importar de novo não pode mudar o título dos outros volumes.
  // #2344: contagem e consulta usam o mesmo autor cortado em 120; sem isso a consulta não achava a base e estourava.
  const autorDe = (x) => String(x || '').trim().slice(0, 120);
  const bases = new Map();
  if (goodreads) for (const l of linhas.slice(1)) {
    const t0 = String(l[col.titulo] || '').replace(/\s+/g, ' ').trim();
    const k = `${normaliza(semVolume(t0))}|${sem(autorDe(l[col.autor]))}`;
    if (!bases.has(k)) bases.set(k, new Set());
    bases.get(k).add(volumeDe(t0) || '');
  }
  const limparTitulo = (t, autor) => {
    const v = String(t || '').replace(/\s+/g, ' ').trim();
    if (!goodreads) return { titulo: v };
    const b = semVolume(v), volume = volumeDe(v);
    if (b === v || bases.get(`${normaliza(b)}|${sem(autor)}`)?.size !== 1) return { titulo: v };
    return volume === '1' ? { titulo: b, volume } : { titulo: v, unico: true };
  };
  const itens = [], vistos = new Set(), vistosSem = new Set(), vistosTodos = new Set(); let ignorados = 0, invalidos = 0, repetidos = 0, truncado = false;
  for (const l of linhas.slice(1)) {
    const autor = autorDe(l[col.autor]);
    const { titulo, volume, unico } = limparTitulo(l[col.titulo], autor);
    if (!titulo || titulo.length > 200) { invalidos++; continue; }
    const rotulo = semEstado ? '' : sem(l[col.estado]);
    const estado = semEstado ? null : LIDO.has(rotulo) ? 'lido' : QUERO.has(rotulo) ? 'quero' : LENDO.has(rotulo) ? 'lendo' : null;
    if (!estado && !semEstado) { ignorados++; continue; }   // abandonado, estante própria...
    // Título + autor (Issue #2225): mesmo título de autores diferentes não é repetido; autor vazio de um dos lados decide pelo título.
    const v = volume || volumeDe(titulo), a = sem(autor);
    const nomes = (v ? [titulo, marca(titulo, v)] : [titulo]).map(normaliza);
    if (nomes.some((t) => (a ? (vistos.has(`${t}|${a}`) || vistosSem.has(t)) : vistosTodos.has(t)))) { repetidos++; continue; }
    const pg = lerPaginas(col.paginas >= 0 ? l[col.paginas] : '');
    let dia = col.dia >= 0 ? lerData(l[col.dia]) : null;
    if (dia && (dia > hoje || dia < '1900-01-01')) dia = null;
    if (estado === 'quero' || estado === 'lendo') dia = null;
    const isbn = lerIsbn(col.isbn13 >= 0 ? l[col.isbn13] : '') || (col.isbn >= 0 ? lerIsbn(l[col.isbn]) : null);
    if (pg.paginas > 20000) { invalidos++; continue; }
    if (itens.length >= LIMITE_LINHAS) { truncado = true; break; }
    for (const t of nomes) { vistos.add(`${t}|${a}`); vistosTodos.add(t); if (!a) vistosSem.add(t); }
    const item = semEstado ? { titulo, autor, paginas: pg.paginas, estado, dia, diaLido: dia } : { titulo, autor, paginas: pg.paginas, estado, dia };
    if (isbn) item.isbn = isbn;
    if (pg.ambigua) item.paginasAmbigua = true;
    if (volume) item.volume = volume;   // volume e unico são só para a prévia reconhecer o que já está na conta; não vão ao banco
    if (unico) item.unico = true;
    itens.push(item);
  }
  return { fonte: goodreads ? 'goodreads' : 'planilha', itens, ignorados, invalidos, repetidos, truncado, semEstado };
}

// Planilha sem coluna de estado: a escolha da prévia vale para todos os livros (#2297).
export function aplicarEstado(lido, estado) {
  if (!lido || !lido.semEstado || (estado !== 'lido' && estado !== 'quero')) return lido;
  for (const i of lido.itens) { i.estado = estado; i.dia = estado === 'quero' ? null : (i.diaLido || null); }
  return lido;
}

// Separa os que a pessoa já tem (o banco também não os toca) e conta o que vai entrar.
export function previa(lido, indice) {
  const novos = lido.itens.filter((i) => !jaTemNoIndice(indice, i.titulo, i.autor, i.volume, i.unico)), existentes = lido.itens.length - novos.length;
  return { novos, existentes, semData: novos.filter((i) => i.estado === 'lido' && !i.dia).length, lidos: novos.filter((i) => i.estado === 'lido').length, quero: novos.filter((i) => i.estado === 'quero').length,
    lendo: novos.filter((i) => i.estado === 'lendo').length, paginasAmbiguas: novos.filter((i) => i.paginasAmbigua).length };
}
export const emLotes = (itens, n = LOTE) => { const o = []; for (let i = 0; i < itens.length; i += n) o.push(itens.slice(i, i + n)); return o; };

// Setas no grupo da prévia (#2297): movem e escolhem, como o alternador de vista.
if (typeof document !== 'undefined') {
  document.addEventListener('keydown', (ev) => {
    const atual = ev.target && ev.target.closest && ev.target.closest('[data-acao="importar_estado"]');
    if (!atual || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const bs = [...atual.parentElement.querySelectorAll('[data-acao="importar_estado"]')];
    const i = bs.indexOf(atual);
    const alvo = { ArrowRight: bs[(i + 1) % bs.length], ArrowDown: bs[(i + 1) % bs.length], ArrowLeft: bs[(i + bs.length - 1) % bs.length], ArrowUp: bs[(i + bs.length - 1) % bs.length], Home: bs[0], End: bs[bs.length - 1] }[ev.key];
    if (!alvo) return;
    ev.preventDefault();
    alvo.click();
  });
}
