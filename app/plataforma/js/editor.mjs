// FlipKin · o editor da nota (Issue #811). A nota é texto simples com três marcas: "# " no começo da linha (título),
// **trecho** (negrito) e "- " no começo da linha (lista). Os botões agem no cursor e na seleção, não só no fim do texto.
// Funções puras: recebem o texto e a seleção (início e fim) e devolvem o texto novo e a seleção nova.

export const TETO_NOTA = 4000;   // o mesmo de app_anotar e app_nota_editar: maior é recusado, nunca cortado

const inicioDaLinha = (s, i) => s.lastIndexOf('\n', i - 1) + 1;
const fimDaLinha = (s, i) => { const k = s.indexOf('\n', i); return k < 0 ? s.length : k; };

// Liga ou desliga um prefixo de linha ("# " ou "- ") em todas as linhas tocadas pela seleção.
function prefixar(texto, ini, fim, pre) {
  const a = inicioDaLinha(texto, ini), b = fimDaLinha(texto, Math.max(ini, fim - (fim > ini && texto[fim - 1] === '\n' ? 1 : 0)));
  const linhas = texto.slice(a, b).split('\n');
  const todas = linhas.every((l) => l.startsWith(pre));
  const novas = linhas.map((l) => (todas ? l.slice(pre.length) : l.startsWith(pre) ? l : pre + l.replace(/^(#\s|-\s)/, '')));
  const meio = novas.join('\n'), delta = meio.length - (b - a);
  const primeira = novas[0].length - linhas[0].length;
  return { texto: texto.slice(0, a) + meio + texto.slice(b), ini: Math.max(a, ini + primeira), fim: Math.max(a, fim + delta) };
}

// Negrito: envolve a seleção em ** (ou tira, se já está); sem seleção, põe **** e deixa o cursor no meio.
function negritar(texto, ini, fim) {
  const sel = texto.slice(ini, fim);
  if (sel.length >= 4 && sel.startsWith('**') && sel.endsWith('**')) return { texto: texto.slice(0, ini) + sel.slice(2, -2) + texto.slice(fim), ini, fim: fim - 4 };
  if (texto.slice(ini - 2, ini) === '**' && texto.slice(fim, fim + 2) === '**' && ini >= 2) return { texto: texto.slice(0, ini - 2) + sel + texto.slice(fim + 2), ini: ini - 2, fim: fim - 2 };
  return { texto: texto.slice(0, ini) + '**' + sel + '**' + texto.slice(fim), ini: ini + 2, fim: fim + 2 };
}

export function formatar(texto, ini, fim, tipo) {
  const s = String(texto || ''); let a = Math.max(0, Math.min(ini ?? s.length, s.length)), b = Math.max(0, Math.min(fim ?? a, s.length));
  if (b < a) [a, b] = [b, a];
  if (tipo === 'titulo') return prefixar(s, a, b, '# ');
  if (tipo === 'lista') return prefixar(s, a, b, '- ');
  if (tipo === 'negrito') return negritar(s, a, b);
  return { texto: s, ini: a, fim: b };
}

// Põe um texto (a fala transcrita) no lugar do cursor, com uma separação das palavras vizinhas.
export function inserir(texto, ini, fim, novo) {
  const s = String(texto || ''), n = String(novo || '').trim(); if (!n) return { texto: s, ini, fim };
  const a = Math.max(0, Math.min(ini ?? s.length, s.length)), b = Math.max(a, Math.min(fim ?? a, s.length));
  const antes = a > 0 && !/\s$/.test(s.slice(0, a)) ? ' ' : '', depois = b < s.length && !/^\s/.test(s.slice(b)) ? ' ' : '';
  const meio = antes + n + depois;
  return { texto: s.slice(0, a) + meio + s.slice(b), ini: a + meio.length, fim: a + meio.length };
}

const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const negrito = (s) => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

// A aba Ver: o HTML da nota, escapado antes das marcas (o texto da pessoa nunca vira HTML).
export function notaHtml(texto) {
  const linhas = escHtml(String(texto || '')).split('\n'), out = []; let lista = null;
  const fecharLista = () => { if (lista) { out.push('<ul>' + lista.join('') + '</ul>'); lista = null; } };
  for (const l of linhas) {
    if (/^- /.test(l)) { (lista = lista || []).push('<li>' + negrito(l.slice(2)) + '</li>'); continue; }
    fecharLista();
    if (/^# /.test(l)) out.push('<h3>' + negrito(l.slice(2)) + '</h3>');
    else if (l.trim()) out.push('<p>' + negrito(l) + '</p>');
  }
  fecharLista();
  return out.join('');
}
