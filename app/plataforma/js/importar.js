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

// Índice do que a pessoa já tem, para a prévia: todos os títulos, as chaves com autor e os títulos sem autor.
export function indiceJaTem(livros) {
  const todos = new Set(), comAutor = new Set(), semAutor = new Set();
  for (const l of livros) {
    const t = normaliza(l.titulo), a = sem(l.autor);
    todos.add(t);
    if (a) comAutor.add(`${t}|${a}`); else semAutor.add(t);
  }
  return { todos, comAutor, semAutor };
}
export const jaTemNoIndice = (indice, titulo, autor) => {
  const t = normaliza(titulo), a = sem(autor);
  return a ? (indice.comAutor.has(`${t}|${a}`) || indice.semAutor.has(t)) : indice.todos.has(t);
};

const COLUNAS = {
  titulo: ['title', 'titulo', 'livro', 'book'], autor: ['author', 'autor', 'autora', 'autor(a)', 'authors'],
  paginas: ['number of pages', 'paginas', 'pages', 'numero de paginas', 'n paginas'],
  estado: ['exclusive shelf', 'status', 'estado', 'situacao', 'shelf', 'estante', 'read status'], dia: ['date read', 'data', 'data de leitura', 'lido em', 'data lida', 'fim', 'date', 'last date read'],
};
const LIDO = new Set(['read', 'lido', 'lida', 'leido', 'finalizado', 'terminado']), QUERO = new Set(['to-read', 'quero', 'quero ler', 'ler', 'a ler', 'to read', 'wishlist', 'desejo', 'quiero', 'por leer']);

// A data pode vir 2020/03/14 (Goodreads), 2020-03-14 ou 14/03/2020. Devolve AAAA-MM-DD ou null.
export function lerData(x) {
  const v = String(x || '').trim(); let m;
  if ((m = v.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/))) return fechar(+m[1], +m[2], +m[3]);
  if ((m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) return fechar(+m[3], +m[2], +m[1]);
  return null;
}
function fechar(a, mes, d) { const t = new Date(Date.UTC(a, mes - 1, d)); return t.getUTCFullYear() === a && t.getUTCMonth() === mes - 1 && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : null; }

// "Dom Casmurro (Série, #1)" → "Dom Casmurro": o Goodreads põe a série entre parênteses no título.
const limparTitulo = (t) => String(t || '').replace(/\s*\([^()]*#\s*\d[^()]*\)\s*$/, '').replace(/\s+/g, ' ').trim();
// O Goodreads escreve o ISBN assim: ="9788535914849". Não usamos, mas não deve virar lixo.

// Devolve { fonte, itens: [{ titulo, autor, paginas, estado, dia }], ignorados, invalidos, repetidos, truncado, semEstado } ou { erro }.
export function lerPlanilha(texto, hoje) {
  const linhas = lerCSV(texto);
  if (linhas.length < 2) return { erro: 'vazia' };
  const cab = linhas[0].map(sem), col = {};
  for (const [k, nomes] of Object.entries(COLUNAS)) col[k] = cab.findIndex((c) => nomes.includes(c));
  if (col.titulo < 0) return { erro: 'sem_titulo' };
  const goodreads = cab.includes('exclusive shelf') && cab.includes('book id');
  const semEstado = col.estado < 0;
  const itens = [], vistos = new Set(), vistosSem = new Set(), vistosTodos = new Set(); let ignorados = 0, invalidos = 0, repetidos = 0, truncado = false;
  for (const l of linhas.slice(1)) {
    const titulo = limparTitulo(l[col.titulo]);
    if (!titulo || titulo.length > 200) { invalidos++; continue; }
    const autor = String(l[col.autor] || '').trim().slice(0, 120);
    const rotulo = semEstado ? '' : sem(l[col.estado]);
    const estado = semEstado ? null : LIDO.has(rotulo) ? 'lido' : QUERO.has(rotulo) ? 'quero' : null;
    if (!estado && !semEstado) { ignorados++; continue; }   // lendo agora, abandonado, estante própria...
    // Título + autor (Issue #2225): mesmo título de autores diferentes não é repetido; autor vazio de um dos lados decide pelo título.
    const t = normaliza(titulo), a = sem(autor);
    if (a ? (vistos.has(`${t}|${a}`) || vistosSem.has(t)) : vistosTodos.has(t)) { repetidos++; continue; }
    const paginas = Math.max(0, parseInt(String(l[col.paginas] || '').replace(/\D/g, ''), 10) || 0);
    let dia = col.dia >= 0 ? lerData(l[col.dia]) : null;
    if (dia && (dia > hoje || dia < '1900-01-01')) dia = null;
    if (estado === 'quero') dia = null;
    if (paginas > 20000) { invalidos++; continue; }
    if (itens.length >= LIMITE_LINHAS) { truncado = true; break; }
    vistos.add(`${t}|${a}`); vistosTodos.add(t); if (!a) vistosSem.add(t);
    itens.push(semEstado ? { titulo, autor, paginas, estado, dia, diaLido: dia } : { titulo, autor, paginas, estado, dia });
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
  const novos = lido.itens.filter((i) => !jaTemNoIndice(indice, i.titulo, i.autor)), existentes = lido.itens.length - novos.length;
  return { novos, existentes, semData: novos.filter((i) => i.estado === 'lido' && !i.dia).length, lidos: novos.filter((i) => i.estado === 'lido').length, quero: novos.filter((i) => i.estado === 'quero').length };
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
