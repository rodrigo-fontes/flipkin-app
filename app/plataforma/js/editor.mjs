// FlipKin · o editor da nota (Issues #811 e #892). A nota é um campo editável com formatação de verdade (negrito, itálico e
// sublinhado) e continua sendo gravada como TEXTO markdown:
//   **negrito**   *itálico*   ++sublinhado++      (o sublinhado não existe no markdown; ++ não conflita com ** nem com *)
// Um caractere literal * ou \ ou ++ no texto da pessoa é gravado com barra (\* \\ \+), então a ida e a volta nunca perdem texto.
// Notas antigas seguem lidas: "# " e "- " no começo da linha ficam como texto no campo (e a leitura formatada ainda os mostra).
//
// O modelo é {s, f}: s é o texto puro (com \n) e f guarda uma máscara de marcas por caractere (B, I, U).
// Tudo aqui é função pura (sem DOM real): o DOM entra por lerDom(), que só olha nodeType, nodeName e texto. Nada do texto
// da pessoa vira HTML sem escape; o único HTML que sai daqui usa a lista branca b, strong, i, em, u, br, h3, p, ul, li.

export const TETO_NOTA = 4000;   // o mesmo de app_anotar e app_nota_editar: maior é recusado, nunca cortado (contado no markdown gravado)
export const B = 1, I = 2, U = 4;
export const MARCAS = { negrito: B, italico: I, sublinhado: U };
const ESP = /\s/;

// ---------- markdown -> modelo ----------
function lerLinha(l) {
  const it = [];
  for (let i = 0; i < l.length;) {
    const c = l[i];
    if (c === '\\' && i + 1 < l.length && '\\*+'.includes(l[i + 1])) { it.push({ c: l[i + 1] }); i += 2; continue; }
    if (c === '*' || c === '+') {
      let j = i; while (j < l.length && l[j] === c) j++;
      const antes = i > 0 ? l[i - 1] : '', depois = j < l.length ? l[j] : '', n = j - i;
      const tok = (k, src) => ({ k, src, abre: k === 'b' ? depois !== '' : depois !== '' && !ESP.test(depois), fecha: k === 'b' ? antes !== '' : antes !== '' && !ESP.test(antes) });
      if (c === '+' && n % 2) it.push({ c: '+' });
      for (let p = 0; p < Math.floor(n / 2); p++) it.push(tok(c === '*' ? 'b' : 'u', c + c));
      if (c === '*' && n % 2) it.push(tok('i', '*'));
      i = j; continue;
    }
    it.push({ c }); i++;
  }
  const estado = { b: -1, i: -1, u: -1 }, texto = [0];   // texto[k]: quantos caracteres de texto vieram antes do item k
  it.forEach((x, k) => { texto.push(texto[k] + (x.c !== undefined ? 1 : 0)); });
  it.forEach((x, idx) => {
    if (!x.k) return;
    const o = estado[x.k];
    if (o < 0) { if (x.abre) estado[x.k] = idx; else x.lit = true; return; }
    const conteudo = texto[idx] - texto[o + 1] > 0;
    if (x.fecha && conteudo) { it[o].par = true; x.par = true; estado[x.k] = -1; return; }
    if (!conteudo) { it[o].lit = true; if (x.abre) estado[x.k] = idx; else { estado[x.k] = -1; x.lit = true; } return; }
    x.lit = true;
  });
  for (const k of ['b', 'i', 'u']) if (estado[k] >= 0) it[estado[k]].lit = true;
  let s = '', f = [], cur = 0;
  const bit = { b: B, i: I, u: U };
  for (const x of it) {
    if (x.k && x.par && !x.lit) { cur ^= bit[x.k]; continue; }
    const t = x.k ? x.src : x.c;
    for (const ch of t) { s += ch; f.push(cur); }   // t tem sempre unidades simples (ASCII), exceto c, que é uma unidade UTF-16
  }
  return { s, f };
}

export function lerMd(md) {
  const linhas = String(md ?? '').split('\n'); let s = '', f = [];
  linhas.forEach((l, k) => { if (k) { s += '\n'; f.push(0); } const r = lerLinha(l); s += r.s; for (const x of r.f) f.push(x); });
  return { s, f };
}

// ---------- modelo -> markdown ----------
const delim = (de, para) => {   // fecha por dentro primeiro (i, b, u) e abre por fora primeiro (u, b, i): ++**a**++
  const fecha = de & ~para, abre = para & ~de;
  return (fecha & I ? '*' : '') + (fecha & B ? '**' : '') + (fecha & U ? '++' : '') + (abre & U ? '++' : '') + (abre & B ? '**' : '') + (abre & I ? '*' : '');
};

function escapar(t, iniFora, fimFora) {   // iniFora/fimFora: há delimitador colado antes/depois do trecho
  let o = '';
  for (let k = 0; k < t.length; k++) {
    const c = t[k], prox = t[k + 1], ant = t[k - 1];
    if (c === '*') o += '\\*';
    else if (c === '\\') o += ((prox !== undefined && '\\*+'.includes(prox)) || (prox === undefined && fimFora)) ? '\\\\' : '\\';
    else if (c === '+') o += (ant === '+' || prox === '+' || (k === 0 && iniFora) || (k === t.length - 1 && fimFora)) ? '\\+' : '+';
    else o += c;
  }
  return o;
}

function paraMdLinha(t, f) {
  const g = f.slice();
  for (let a = 0; a < t.length;) {   // espaço na ponta de um trecho marcado fica fora da marca (a marca precisa tocar a letra)
    if (!g[a]) { a++; continue; }
    let b = a; while (b < t.length && g[b] === g[a]) b++;
    let x = a, y = b; while (x < y && ESP.test(t[x])) x++; while (y > x && ESP.test(t[y - 1])) y--;
    for (let k = a; k < b; k++) if (k < x || k >= y) g[k] = 0;
    a = b;
  }
  const segs = [];
  for (let k = 0; k < t.length; k++) { const u = segs[segs.length - 1]; if (u && u.f === g[k]) u.t += t[k]; else segs.push({ f: g[k], t: t[k] }); }
  let cur = 0, out = '';
  segs.forEach((sg, idx) => {
    out += delim(cur, sg.f); cur = sg.f;
    out += escapar(sg.t, sg.f !== 0 || idx > 0, sg.f !== 0 || idx < segs.length - 1);
  });
  return out + delim(cur, 0);
}

export function paraMd(doc) {
  const out = []; let a = 0;
  for (;;) {
    const k = doc.s.indexOf('\n', a), b = k < 0 ? doc.s.length : k;
    out.push(paraMdLinha(doc.s.slice(a, b), doc.f.slice(a, b)));
    if (k < 0) break; a = k + 1;
  }
  return out.join('\n');
}

// ---------- modelo -> HTML (só a lista branca) ----------
const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function inline(t, f, forte) {
  const tag = (bit) => (bit === B ? (forte ? 'strong' : 'b') : bit === I ? (forte ? 'em' : 'i') : 'u');
  let o = '';
  for (let a = 0; a < t.length;) {
    let b = a; while (b < t.length && f[b] === f[a]) b++;
    let x = escHtml(t.slice(a, b));
    for (const bit of [I, B, U]) if (f[a] & bit) x = `<${tag(bit)}>${x}</${tag(bit)}>`;   // u por fora, depois b, depois i
    o += x; a = b;
  }
  return o;
}
// Conteúdo do campo editável: \n vira <br>; texto que termina em \n ganha um <br> a mais (a linha onde fica o cursor).
export function htmlDoCampo(doc) {
  const linhas = doc.s.split('\n'); let a = 0, o = '';
  linhas.forEach((l, k) => { if (k) o += '<br>'; o += inline(l, doc.f.slice(a, a + l.length), false); a += l.length + 1; });
  return doc.s.endsWith('\n') ? o + '<br>' : o;
}

// A nota guardada, lida formatada (lista da página Notas). Título e lista de notas antigas ainda aparecem; o HTML da pessoa é escapado.
export function notaHtml(texto) {
  const out = []; let lista = null;
  const fecharLista = () => { if (lista) { out.push('<ul>' + lista.join('') + '</ul>'); lista = null; } };
  const lin = (l) => { const d = lerLinha(l); return inline(d.s, d.f, true); };
  for (const l of String(texto || '').split('\n')) {
    if (/^- /.test(l)) { (lista = lista || []).push('<li>' + lin(l.slice(2)) + '</li>'); continue; }
    fecharLista();
    if (/^# /.test(l)) out.push('<h3>' + lin(l.slice(2)) + '</h3>');
    else if (l.trim()) out.push('<p>' + lin(l) + '</p>');
  }
  fecharLista();
  return out.join('');
}

// ---------- DOM -> modelo ----------
const BLOCOS = new Set(['DIV', 'P', 'LI', 'UL', 'OL', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'PRE', 'TR', 'TABLE']);
const IGNORA = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'HEAD']);
function marcasDe(no, fl) {
  const n = String(no.nodeName || '').toUpperCase();
  if (n === 'B' || n === 'STRONG') fl |= B;
  if (n === 'I' || n === 'EM') fl |= I;
  if (n === 'U') fl |= U;
  const st = no.style;   // Safari às vezes troca a tag por estilo
  if (st) {
    if (st.fontWeight === 'bold' || st.fontWeight === 'bolder' || +st.fontWeight >= 600) fl |= B;
    if (st.fontStyle === 'italic') fl |= I;
    if (/underline/.test(st.textDecoration || '') || /underline/.test(st.textDecorationLine || '')) fl |= U;
  }
  return fl;
}
// Lê o conteúdo do campo. alvos: [{no, desloc}] (como a Selection); devolve as posições deles no texto puro.
// Só o texto e três marcas são lidos: qualquer outro elemento (e todo atributo) é ignorado, o texto dentro dele fica.
export function lerDom(raiz, alvos = []) {
  let s = '', f = [], quebra = false; const pos = alvos.map(() => null);
  const fimLinha = () => s === '' || s[s.length - 1] === '\n';
  const solta = () => { if (quebra) { quebra = false; if (!fimLinha()) { s += '\n'; f.push(0); } } };
  const marca = (no, d) => alvos.forEach((a, k) => { if (a && a.no === no && a.desloc === d && pos[k] === null) pos[k] = s.length; });
  const visita = (no, fl, raizNo) => {
    if (no.nodeType === 3) {
      const dado = String(no.data || '').replace(/\r\n?/g, '\n').replace(/ /g, ' ');
      if (dado) solta();
      alvos.forEach((a, k) => { if (a && a.no === no && pos[k] === null) pos[k] = s.length + Math.min(a.desloc, dado.length); });
      for (const ch of dado) { s += ch; f.push(ch === '\n' ? 0 : fl); }
      return;
    }
    if (no.nodeType !== 1) return;
    const nome = String(no.nodeName || '').toUpperCase();
    if (IGNORA.has(nome)) return;
    if (nome === 'BR') { solta(); s += '\n'; f.push(0); return; }
    const bloco = !raizNo && BLOCOS.has(nome);
    if (bloco) { if (!fimLinha()) { s += '\n'; f.push(0); } quebra = false; }
    const fl2 = marcasDe(no, fl), filhos = no.childNodes || [];
    for (let k = 0; k < filhos.length; k++) { marca(no, k); visita(filhos[k], fl2, false); }
    marca(no, filhos.length);
    if (bloco) quebra = true;
  };
  visita(raiz, 0, true);
  if (s.endsWith('\n')) { s = s.slice(0, -1); f.pop(); }   // o <br> final é só o lugar do cursor
  return { doc: { s, f }, pos: pos.map((p) => (p === null ? s.length : Math.min(p, s.length))) };
}

// Onde (no, desloc) fica a posição p do texto puro num campo desenhado por htmlDoCampo (texto, b, i, u, br).
export function noNaPosicao(raiz, p) {
  let resto = p, achado = null;
  const visita = (no) => {
    if (achado) return;
    if (no.nodeType === 3) { const n = String(no.data || '').length; if (resto <= n) achado = { no, desloc: resto }; else resto -= n; return; }
    if (no.nodeType !== 1) return;
    if (String(no.nodeName).toUpperCase() === 'BR') {
      if (resto === 0) achado = { no: no.parentNode, desloc: Array.prototype.indexOf.call(no.parentNode.childNodes, no) }; else resto -= 1;
      return;
    }
    for (const c of no.childNodes) visita(c);
  };
  visita(raiz);
  return achado || { no: raiz, desloc: (raiz.childNodes || []).length };
}

// ---------- ações ----------
// Liga ou desliga uma marca nos caracteres [ini, fim) (a quebra de linha não leva marca). Todos já marcados: tira; senão: põe em todos.
// É o que o botão faz quando o navegador não tem execCommand; com execCommand o desfazer é o do próprio navegador.
export function marcar(doc, ini, fim, bit) {
  const a = Math.max(0, Math.min(ini, doc.s.length)), b = Math.max(a, Math.min(fim, doc.s.length)), f = doc.f.slice();
  const idx = []; for (let k = a; k < b; k++) if (doc.s[k] !== '\n') idx.push(k);
  if (!idx.length) return { s: doc.s, f };
  const todos = idx.every((k) => f[k] & bit);
  for (const k of idx) f[k] = todos ? f[k] & ~bit : f[k] | bit;
  return { s: doc.s, f };
}
export const marcado = (doc, ini, fim, bit) => { let n = 0, m = 0; for (let k = ini; k < fim && k < doc.s.length; k++) if (doc.s[k] !== '\n') { n++; if (doc.f[k] & bit) m++; } return n > 0 && n === m; };

// Põe um texto (a fala transcrita) no lugar do cursor, com uma separação das palavras vizinhas. Recebe e devolve markdown;
// ini e fim são posições no texto puro. O texto novo entra sem marcas.
export function inserir(md, ini, fim, novo) {
  const doc = lerMd(md), n = String(novo || '').trim(); if (!n) return { texto: String(md || ''), ini, fim };
  const a = Math.max(0, Math.min(ini ?? doc.s.length, doc.s.length)), b = Math.max(a, Math.min(fim ?? a, doc.s.length));
  const antes = a > 0 && !/\s$/.test(doc.s.slice(0, a)) ? ' ' : '', depois = b < doc.s.length && !/^\s/.test(doc.s.slice(b)) ? ' ' : '';
  const meio = antes + n + depois;
  const s = doc.s.slice(0, a) + meio + doc.s.slice(b);
  const f = [...doc.f.slice(0, a), ...Array(meio.length).fill(0), ...doc.f.slice(b)];
  return { texto: paraMd({ s, f }), ini: a + meio.length, fim: a + meio.length };
}
