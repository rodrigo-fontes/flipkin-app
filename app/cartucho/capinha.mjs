// FlipKin · encarte da capinha do cartucho em SVG (Issue #587): a capa de jogo (frente) e a contracapa (verso), no desenho da
// capinha da landing (flipkin-site/assets/founder.js): faixa coral com FLIPKIN e o número, arte em pixels, título inclinado.
// As quatro primeiras artes (plataforma, RPG, corrida e nave) são as da landing, desenhadas aqui em vetor a partir da mesma receita; as dez
// seguintes (oceano, floresta, cidade, deserto, neve, vulcão, biblioteca, fazenda, fliperama e jardim) são nossas, no mesmo estilo, com a
// semente do cartucho no lugar do nome digitado. Código puro: sem DOM, sem relógio, sem Math.random; a mesma semente com o mesmo
// estilo sempre dá o mesmo desenho. Nenhuma imagem de terceiros entra aqui (regra #150).
// Textos vêm do catálogo (textos/<lingua>.json, seção `cartucho`), passado por quem chama. Fontes: Silkscreen, Russo One, Press Start 2P e Inter
// (quem mostra o SVG as carrega; sem elas caem em monoespaçada e sem serifa).

export const ESTILOS = ['plataforma', 'rpg', 'corrida', 'nave', 'oceano', 'floresta', 'cidade', 'deserto', 'neve', 'vulcao', 'biblioteca', 'fazenda', 'fliperama', 'jardim'];
export const LARGURA_CAPA = 500, ALTURA_CAPA = 840;
export const AREA_ARTE = { x: 26, y: 130, w: 448, h: 510 };
const PIXEL = "Silkscreen, 'Courier New', monospace";
const TITULO = "'Russo One', 'Arial Black', system-ui, sans-serif";
const ATARI = "'Press Start 2P', 'Courier New', monospace";
const CORPO = "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n2 = (v) => (Math.round(v * 100) / 100).toString();

function texto(cat, chave, vars = {}, contagem = null) {
  let t = chave.split('.').reduce((o, k) => (o == null ? o : o[k]), cat);
  if (t && typeof t === 'object') t = contagem === 1 ? t.um : t.outros;
  if (typeof t !== 'string') return chave;
  return t.replace(/\{([a-z0-9_]+)\}/g, (_, v) => (v in vars ? vars[v] : `{${v}}`));
}
export const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export function sorteio(a) {   // o mesmo gerador da landing (mulberry32)
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const estiloValido = (e) => (ESTILOS.includes(e) ? e : 'plataforma');

// ---------- a arte (448 × 510), com a receita da landing ----------
const rect = (x, y, w, h, c, extra = '') => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="${c}"${extra}/>`;
const NITIDO = ' shape-rendering="crispEdges"';   // pixel de verdade: borda reta mesmo quando a capa é reduzida ou ampliada
const px = (x, y, s, c) => rect(Math.round(x), Math.round(y), s, s, c, NITIDO);
const sprite = (rows, x, y, s, c) => `<g${NITIDO}>${rows.map((r, j) => [...r].map((ch, i) => (ch === '#' ? rect(Math.round(x + i * s), Math.round(y + j * s), s, s, c) : '')).join('')).join('')}</g>`;
const circulo = (cx, cy, r, c, extra = '') => `<circle cx="${n2(cx)}" cy="${n2(cy)}" r="${r}" fill="${c}"${extra}/>`;
const elipse = (cx, cy, rx, ry, c, extra = '') => `<ellipse cx="${n2(cx)}" cy="${n2(cy)}" rx="${n2(rx)}" ry="${n2(ry)}" fill="${c}"${extra}/>`;
const colina = (cx, base, rx, ry, c) => `<path d="M${n2(cx - rx)} ${n2(base)}A${n2(rx)} ${n2(ry)} 0 0 1 ${n2(cx + rx)} ${n2(base)}Z" fill="${c}"/>`;
const NUVEM = ['.####.', '######', '.####.'];
const ESTRELA = ['..#..', '.###.', '#####', '.###.', '..#..'];
const poly = (pts, c, extra = '') => `<polygon points="${pts.map((q) => q.map(n2).join(',')).join(' ')}" fill="${c}"${extra}/>`;
const faixas = (w, y0, y1, cores) => cores.map((c, i) => rect(0, y0 + ((y1 - y0) * i) / cores.length, w, (y1 - y0) / cores.length + 1, c)).join('');   // céu em degraus, como pixel de verdade
const PEIXE = ['...###..#', '.######.##', '##########', '.######.##', '...###..#'];
const COGUMELO = ['..####..', '.######.', '########', '.######.', '...##...', '...##...'];
const CACTO = ['..#..', '#.#.#', '#.#.#', '#####', '..#..', '..#..', '..#..'];
const LIVRO_VOANDO = ['#######..', '#.....##.', '#######.#', '.#######.'];
const PINHEIRO = (x, base, a, c) => poly([[x, base - a * 2.4], [x - a * 0.5, base - a * 1.3], [x + a * 0.5, base - a * 1.3]], c) + poly([[x, base - a * 1.7], [x - a * 0.7, base - a * 0.6], [x + a * 0.7, base - a * 0.6]], c) + poly([[x, base - a], [x - a * 0.9, base], [x + a * 0.9, base]], c);

const ARTES = {
  plataforma(w, h, R) {
    const o = [rect(0, 0, w, h, '#5ec8ff')];
    for (let c = 0; c < 4; c++) { const cx = R() * w, cy = 40 + R() * h * 0.35; o.push(sprite(NUVEM, cx, cy, 14, '#fff')); }
    o.push(colina(w * 0.25, h, w * 0.4, h * 0.32, '#4fae32'), colina(w * 0.8, h, w * 0.35, h * 0.26, '#3d9126'));
    for (let b = 0; b < 5; b++) o.push(rect(w * 0.18 + b * 46, h * 0.5, 44, 44, b % 2 ? '#e8823c' : '#d4682a', ' stroke="#7a3a12" stroke-width="3"'));
    for (let s = 0; s < 6; s++) { const sx = 60 + R() * (w - 120), sy = h * 0.3 + R() * h * 0.15; o.push(sprite(ESTRELA, sx, sy, 6, '#ffd23f')); }
    o.push(rect(0, h - 54, w, 54, '#8a5a2b'));
    for (let t = 0; t < w; t += 36) o.push(rect(t, h - 54, 18, 18, '#6e4520'));
    return { defs: '', corpo: o.join('') };
  },
  rpg(w, h, R, id) {
    const o = [rect(0, 0, w, h, `url(#${id}rg)`)];
    for (let i = 0; i < 40; i++) { const sx = R() * w, sy = R() * h * 0.6, a = 0.4 + R() * 0.6; o.push(px(sx, sy, 4, `rgba(255,255,255,${n2(a)})`)); }
    o.push(circulo(w * 0.78, h * 0.2, 46, '#fdfaf0'), circulo(w * 0.78 + 18, h * 0.2 - 8, 40, '#1d1b4a'));
    o.push(`<path d="M0 ${h}L${n2(w * 0.3)} ${n2(h * 0.45)}L${n2(w * 0.55)} ${n2(h * 0.7)}L${n2(w * 0.8)} ${n2(h * 0.4)}L${w} ${n2(h * 0.6)}L${w} ${h}Z" fill="#2e2b6e"/>`);
    const cx = w * 0.42, cy = h * 0.42;
    for (const t of [[0, 60, 40, 120], [50, 30, 30, 150], [90, 70, 60, 110], [160, 40, 30, 140], [-40, 90, 40, 90]]) {
      o.push(rect(cx + t[0], cy + t[1], t[2], t[3], '#14123a'));
      for (let k = 0; k < t[2]; k += 12) o.push(rect(cx + t[0] + k, cy + t[1] - 10, 7, 10, '#14123a'));
    }
    for (let k = 0; k < 6; k++) o.push(px(cx + 10 + k * 30, cy + 110 + (k % 2) * 30, 8, '#ffd23f'));
    o.push(`<rect x="14" y="14" width="${w - 28}" height="${h - 28}" fill="none" stroke="#e0b52f" stroke-width="10"/><rect x="28" y="28" width="${w - 56}" height="${h - 56}" fill="none" stroke="#e0b52f" stroke-width="3"/>`);
    return { defs: `<linearGradient id="${id}rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1b4a"/><stop offset="1" stop-color="#6a3fa8"/></linearGradient>`, corpo: o.join('') };
  },
  corrida(w, h, R, id) {
    const horizonte = h * 0.55, o = [rect(0, 0, w, horizonte, `url(#${id}cg)`)];
    const listras = [];
    for (let i = 0; i < 9; i += 2) listras.push(rect(w / 2 - 150, h * 0.22 + i * 16, 300, 12, i < 4 ? '#ffd23f' : '#ff8a4c'));
    o.push(`<g clip-path="url(#${id}ct)"><g clip-path="url(#${id}cs)">${listras.join('')}</g></g>`);
    o.push(rect(0, horizonte, w, h * 0.45, '#1d1b3a'));
    let linhas = '';
    for (let l = 0; l < 12; l++) { const ty = horizonte + Math.pow(l / 12, 1.8) * h * 0.45; linhas += `<path d="M0 ${n2(ty)}H${w}"/>`; }
    for (let v = -6; v <= 6; v++) linhas += `<path d="M${n2(w / 2 + v * 14)} ${n2(horizonte)}L${n2(w / 2 + v * 120)} ${h}"/>`;
    o.push(`<g fill="none" stroke="#ff4f9a" stroke-width="3">${linhas}</g>`);
    o.push(`<path d="M${n2(w / 2 - 40)} ${n2(horizonte)}L${n2(w / 2 + 40)} ${n2(horizonte)}L${n2(w / 2 + 230)} ${h}L${n2(w / 2 - 230)} ${h}Z" fill="#2ec4b6" fill-opacity=".25"/>`);
    for (const p of [0.12, 0.86]) {
      const bx = w * p, by = horizonte;
      o.push(rect(bx - 4, by - 120, 8, 120, '#14123a'));
      for (let f = 0; f < 5; f++) o.push(elipse(bx + (f - 2) * 22, by - 120 + Math.abs(f - 2) * 10, 30, 8, '#14123a', ` transform="rotate(${n2((f - 2) * 0.5 * 180 / Math.PI)} ${n2(bx + (f - 2) * 22)} ${n2(by - 120 + Math.abs(f - 2) * 10)})"`));
    }
    o.push(sprite(['..######..', '.##....##.', '##########', '#.######.#', '##.####.##', '##......##'], w / 2 - 60, h * 0.76, 12, '#e85a3c'));
    o.push(rect(w / 2 - 60 + 12, h * 0.76 + 36, 12, 12, '#ffd23f'), rect(w / 2 - 60 + 96, h * 0.76 + 36, 12, 12, '#ffd23f'));
    return { defs: `<linearGradient id="${id}cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1458"/><stop offset="1" stop-color="#ff6b8b"/></linearGradient>` +
      `<clipPath id="${id}ct"><rect x="0" y="0" width="${w}" height="${n2(horizonte)}"/></clipPath><clipPath id="${id}cs"><circle cx="${w / 2}" cy="${n2(horizonte)}" r="150"/></clipPath>`, corpo: o.join('') };
  },
  nave(w, h, R) {
    const o = [rect(0, 0, w, h, '#0b0a22')];
    for (let i = 0; i < 90; i++) { const sx = R() * w, sy = R() * h, grande = R() > 0.85, lil = R() > 0.7; o.push(px(sx, sy, grande ? 6 : 3, lil ? '#c9c2ff' : '#fff')); }
    o.push(circulo(w * 0.75, h * 0.28, 80, '#7b5bd6'), circulo(w * 0.75 + 20, h * 0.28 + 16, 60, '#5b3fc4'));
    o.push(`<ellipse cx="${n2(w * 0.75)}" cy="${n2(h * 0.28)}" rx="130" ry="26" fill="none" stroke="#ffd23f" stroke-width="8" transform="rotate(${n2(-0.3 * 180 / Math.PI)} ${n2(w * 0.75)} ${n2(h * 0.28)})"/>`);
    o.push(sprite(['....##....', '...####...', '...#..#...', '..######..', '.##.##.##.', '##########', '#.#.##.#.#', '..#....#..'], w * 0.3, h * 0.58, 12, '#e2deff'));
    for (let s = 0; s < 3; s++) o.push(rect(w * 0.3 + 54, h * 0.52 - s * 40, 8, 22, '#ff4f9a'));
    for (let e = 0; e < 3; e++) o.push(sprite(['..#..', '.###.', '##.##', '.###.', '..#..'], 80 + e * 150, 90 + (e % 2) * 40, 8, '#4fae32'));
    return { defs: '', corpo: o.join('') };
  },
  oceano(w, h, R) {
    const o = [faixas(w, 0, h, ['#2a8fd6', '#2379c2', '#1c63ad', '#164f93', '#103b78', '#0b2a5c'])];
    o.push(poly([[w * 0.18, 0], [w * 0.3, 0], [w * 0.48, h], [w * 0.1, h]], 'rgba(255,255,255,.09)'), poly([[w * 0.62, 0], [w * 0.7, 0], [w * 0.9, h], [w * 0.66, h]], 'rgba(255,255,255,.07)'));
    for (let i = 0; i < 16; i++) o.push(circulo(R() * w, R() * h * 0.85, 4 + R() * 9, 'none', ' stroke="#bfe8ff" stroke-width="3"'));
    ['#ffd23f', '#ff8a4c', '#ff4f9a', '#ffd23f', '#7be0b0'].forEach((c, i) => o.push(sprite(PEIXE, 20 + R() * (w - 110), 50 + R() * h * 0.45, 6, c)));
    const cx = w * 0.5, cy = h * 0.66;
    o.push(rect(cx - 8, cy - 58, 14, 30, '#e0b52f'), rect(cx - 8, cy - 58, 38, 8, '#e0b52f'), elipse(cx, cy, 84, 38, '#ffd23f'), elipse(cx, cy + 12, 84, 24, '#e0b52f'));
    for (let k = -1; k <= 1; k++) o.push(circulo(cx + k * 38, cy - 2, 11, '#bfe8ff', ' stroke="#7a5a12" stroke-width="4"'));
    o.push(rect(cx + 82, cy - 18, 10, 36, '#7a5a12'), rect(cx + 90, cy - 26, 8, 52, '#e0b52f'));
    o.push(rect(0, h - 50, w, 50, '#d9b36a'));
    for (let k = 0; k < 7; k++) { const ax = 20 + k * 64 + R() * 20, ah = 40 + R() * 70; o.push(rect(ax, h - 50 - ah, 8, ah, '#2fae6a'), rect(ax - 10, h - 50 - ah * 0.6, 8, ah * 0.4, '#25905a')); }
    return { defs: '', corpo: o.join('') };
  },
  floresta(w, h, R) {
    const o = [faixas(w, 0, h, ['#1b2a4a', '#23385a', '#2b4a62', '#2e5a5a', '#1f4a3a', '#16352a'])];
    o.push(circulo(w * 0.78, h * 0.16, 36, '#fdfaf0'), circulo(w * 0.78, h * 0.16, 52, 'rgba(253,250,240,.12)'));
    for (let i = 0; i < 30; i++) o.push(px(R() * w, R() * h * 0.4, 3, 'rgba(255,255,255,.8)'));
    o.push(poly([[0, h * 0.7], [w * 0.2, h * 0.38], [w * 0.4, h * 0.7]], '#1d3f3c'), poly([[w * 0.5, h * 0.7], [w * 0.75, h * 0.34], [w, h * 0.7]], '#1d3f3c'));
    for (let i = 0; i < 9; i++) o.push(PINHEIRO(10 + i * 52 + R() * 20, h * 0.78, 40 + R() * 26, i % 2 ? '#12502f' : '#0e3d25'));
    o.push(rect(0, h * 0.78, w, h * 0.22, '#0e2a1c'));
    for (let i = 0; i < 4; i++) o.push(sprite(COGUMELO, 40 + i * 100 + R() * 30, h * 0.84, 7, i % 2 ? '#e85a3c' : '#ff4f9a'), rect(0, 0, 0, 0, 'none'));
    for (let i = 0; i < 22; i++) o.push(px(R() * w, h * 0.3 + R() * h * 0.6, 5, i % 3 ? '#ffd23f' : '#f6ff9a'));
    return { defs: '', corpo: o.join('') };
  },
  cidade(w, h, R) {
    const o = [faixas(w, 0, h, ['#0b0a22', '#15123a', '#201a52', '#2e2468', '#4a2f7a', '#7a3f86'])];
    for (let i = 0; i < 40; i++) o.push(px(R() * w, R() * h * 0.45, i % 5 ? 3 : 5, '#fff'));
    o.push(circulo(w * 0.74, h * 0.2, 44, '#fdfaf0'), circulo(w * 0.74 + 16, h * 0.2 - 8, 38, '#201a52'));
    let x = -10;
    while (x < w) {
      const bw = 44 + Math.floor(R() * 4) * 10, bh = 120 + Math.floor(R() * 8) * 36, c = R() > 0.5 ? '#14123a' : '#1b1750';
      o.push(rect(x, h - 40 - bh, bw, bh, c));
      for (let j = 14; j < bh - 14; j += 22) for (let k = 10; k < bw - 10; k += 16) if (R() > 0.55) o.push(rect(x + k, h - 40 - bh + j, 8, 10, R() > 0.8 ? '#ff8a4c' : '#ffd23f'));
      if (R() > 0.7) o.push(rect(x + bw / 2 - 2, h - 40 - bh - 30, 4, 30, c));
      x += bw + 4;
    }
    o.push(rect(0, h - 40, w, 40, '#0b0a22'), rect(0, h - 22, w, 4, '#ffd23f'));
    return { defs: '', corpo: o.join('') };
  },
  deserto(w, h, R) {
    const o = [faixas(w, 0, h * 0.7, ['#ffe08a', '#ffd06a', '#ffbd55', '#ffa944', '#ff9440', '#f77d3a'])];
    o.push(circulo(w * 0.7, h * 0.3, 70, '#fff3c4'), circulo(w * 0.7, h * 0.3, 52, '#ffd23f'));
    o.push(poly([[w * 0.1, h * 0.62], [w * 0.34, h * 0.36], [w * 0.58, h * 0.62]], '#c9852f'), poly([[w * 0.34, h * 0.36], [w * 0.58, h * 0.62], [w * 0.42, h * 0.62]], '#a96a22'));
    o.push(colina(w * 0.2, h, w * 0.5, h * 0.3, '#e0a24b'), colina(w * 0.8, h, w * 0.55, h * 0.24, '#c9852f'), rect(0, h * 0.86, w, h * 0.14, '#b8731f'));
    o.push(sprite(CACTO, w * 0.12, h * 0.6, 10, '#2f8f4a'), sprite(CACTO, w * 0.82, h * 0.66, 8, '#25773c'));
    for (let i = 0; i < 6; i++) o.push(px(R() * w, h * 0.9 + R() * 30, 5, '#8a5614'));
    for (let i = 0; i < 3; i++) o.push(sprite(['#...#', '.###.'], 30 + R() * (w - 90), 40 + R() * 80, 5, '#7a3a12'));
    return { defs: '', corpo: o.join('') };
  },
  neve(w, h, R) {
    const o = [faixas(w, 0, h, ['#0b1b3a', '#10284f', '#16386a', '#1e4f84', '#3a6fa0', '#7ea8c8'])];
    for (let i = 0; i < 40; i++) o.push(px(R() * w, R() * h * 0.45, i % 6 ? 3 : 5, '#fff'));
    o.push(poly([[0, 20], [w * 0.5, 0], [w * 0.7, h * 0.3], [0, h * 0.34]], 'rgba(80,255,170,.22)'), poly([[w * 0.3, 0], [w, 30], [w, h * 0.26], [w * 0.5, h * 0.2]], 'rgba(170,120,255,.2)'));
    o.push(poly([[0, h * 0.7], [w * 0.28, h * 0.32], [w * 0.55, h * 0.7]], '#dbe9f6'), poly([[w * 0.28, h * 0.32], [w * 0.55, h * 0.7], [w * 0.4, h * 0.7]], '#a9c4de'), poly([[w * 0.4, h * 0.7], [w * 0.7, h * 0.4], [w, h * 0.7]], '#c3d8ec'));
    o.push(rect(0, h * 0.7, w, h * 0.3, '#f2f8ff'));
    for (let i = 0; i < 6; i++) o.push(PINHEIRO(30 + i * 78 + R() * 20, h * 0.86, 34 + R() * 26, i % 2 ? '#1f6a4a' : '#175a3c'), rect(0, 0, 0, 0, 'none'));
    for (let i = 0; i < 26; i++) o.push(px(R() * w, R() * h, 4, 'rgba(255,255,255,.9)'));
    return { defs: '', corpo: o.join('') };
  },
  vulcao(w, h, R) {
    const o = [faixas(w, 0, h, ['#2a0a1e', '#4a1224', '#7a1a28', '#b2312a', '#e0562c', '#ff8a3c'])];
    for (let i = 0; i < 6; i++) o.push(circulo(w * 0.5 + (R() - 0.5) * 80, h * 0.2 - i * 14 + R() * 20, 24 + i * 7, `rgba(40,20,30,${n2(0.55 - i * 0.05)})`));
    o.push(poly([[w * 0.1, h], [w * 0.38, h * 0.4], [w * 0.62, h * 0.4], [w * 0.9, h]], '#2b1424'), poly([[w * 0.38, h * 0.4], [w * 0.62, h * 0.4], [w * 0.56, h * 0.44], [w * 0.5, h * 0.41], [w * 0.44, h * 0.45]], '#ffd23f'));
    o.push(poly([[w * 0.46, h * 0.45], [w * 0.5, h * 0.42], [w * 0.4, h * 0.8], [w * 0.34, h * 0.8]], '#ff6a2a'), poly([[w * 0.54, h * 0.44], [w * 0.58, h * 0.46], [w * 0.7, h * 0.85], [w * 0.62, h * 0.85]], '#ff8a3c'));
    o.push(rect(0, h - 70, w, 70, '#1b0c18'), rect(0, h - 70, w, 6, '#ff6a2a'));
    for (let i = 0; i < 26; i++) o.push(px(w * 0.3 + R() * w * 0.4, R() * h * 0.5, 4 + (i % 3) * 2, i % 2 ? '#ffd23f' : '#ff8a3c'));
    for (let i = 0; i < 8; i++) o.push(rect(R() * w, h - 50 + R() * 40, 20 + R() * 30, 14, '#3a1a2a'));
    return { defs: '', corpo: o.join('') };
  },
  biblioteca(w, h, R) {
    const o = [rect(0, 0, w, h, '#3b2414')];
    const cores = ['#e85a3c', '#ffd23f', '#4fae32', '#3aa6e8', '#9d5cff', '#ff4f9a', '#fdfaf0'];
    for (let r = 0; r < 4; r++) {
      const y = 20 + r * 118; o.push(rect(0, y + 96, w, 14, '#6e4520'), rect(0, y + 110, w, 4, '#2a190c'));
      let x = 10; while (x < w - 20) { const bw = 14 + Math.floor(R() * 3) * 6, bh = 60 + Math.floor(R() * 4) * 10; o.push(rect(x, y + 96 - bh, bw, bh, cores[Math.floor(R() * cores.length)], ' stroke="#2a190c" stroke-width="2"')); x += bw + 2; }
    }
    o.push(rect(w * 0.1, h * 0.5, 0, 0, 'none'));
    [[0.2, 0.2, '#ffd23f'], [0.62, 0.12, '#ff4f9a'], [0.72, 0.5, '#3aa6e8']].forEach(([a, b, c]) => o.push(sprite(LIVRO_VOANDO, w * a, h * b, 9, c)));
    o.push(rect(w * 0.44, h * 0.74, 44, 70, '#fdfaf0', ' stroke="#2a190c" stroke-width="3"'), rect(w * 0.44 + 18, h * 0.74 - 26, 8, 26, '#14123a'), poly([[w * 0.44 + 22, h * 0.74 - 58], [w * 0.44 + 10, h * 0.74 - 26], [w * 0.44 + 34, h * 0.74 - 26]], '#ffd23f'), poly([[w * 0.44 + 22, h * 0.74 - 46], [w * 0.44 + 16, h * 0.74 - 26], [w * 0.44 + 28, h * 0.74 - 26]], '#ff8a3c'));
    o.push(circulo(w * 0.44 + 22, h * 0.74 - 34, 60, 'rgba(255,210,63,.14)'));
    for (let i = 0; i < 18; i++) o.push(px(R() * w, R() * h, 3, 'rgba(255,230,150,.7)'));
    return { defs: '', corpo: o.join('') };
  },
  fazenda(w, h, R) {
    const o = [faixas(w, 0, h * 0.7, ['#9bd8ff', '#b4e2ff', '#ffe9b0', '#ffd890', '#ffc477'])];
    o.push(circulo(w * 0.2, h * 0.34, 44, '#ffd23f'), sprite(NUVEM, w * 0.55, 50, 12, '#fff'), sprite(NUVEM, w * 0.12, 110, 10, '#fff'));
    o.push(colina(w * 0.3, h * 0.78, w * 0.55, h * 0.24, '#7fcf4a'), colina(w * 0.85, h * 0.8, w * 0.5, h * 0.2, '#5fb23a'), rect(0, h * 0.78, w, h * 0.22, '#4fa22e'));
    const bx = w * 0.46, by = h * 0.52;
    o.push(rect(bx, by, 150, 112, '#d4402a'), poly([[bx - 14, by], [bx + 75, by - 56], [bx + 164, by]], '#8a2a1a'), rect(bx + 54, by + 44, 42, 68, '#7a1f12'), rect(bx + 54, by + 44, 42, 68, 'none', ' stroke="#fdfaf0" stroke-width="4"'), poly([[bx + 54, by + 44], [bx + 96, by + 112]].concat([[bx + 96, by + 44], [bx + 54, by + 112]]), 'none', ' stroke="#fdfaf0" stroke-width="3"'));
    const mx = w * 0.14, my = h * 0.48;
    o.push(poly([[mx - 20, my + 120], [mx + 20, my + 120], [mx + 10, my], [mx - 10, my]], '#fdfaf0', ' stroke="#8a5a2b" stroke-width="3"'));
    for (let k = 0; k < 4; k++) o.push(`<g transform="rotate(${k * 90 + 20} ${n2(mx)} ${n2(my)})"><rect x="${n2(mx - 4)}" y="${n2(my - 58)}" width="8" height="58" fill="#8a5a2b"/><rect x="${n2(mx - 14)}" y="${n2(my - 58)}" width="28" height="30" fill="#fdfaf0" opacity=".9"/></g>`);
    for (let i = 0; i < 10; i++) o.push(rect(10 + i * 46, h * 0.88, 6, 36, '#fdfaf0'), rect(0, h * 0.9, w, 5, '#fdfaf0'));
    for (let i = 0; i < 14; i++) o.push(rect(R() * w, h * 0.92 + R() * 30, 4, 14, '#e0b52f'));
    return { defs: '', corpo: o.join('') };
  },
  fliperama(w, h, R) {
    const o = [rect(0, 0, w, h, '#0d0a24')];
    for (let i = 0; i < 24; i++) o.push(px(R() * w, R() * h * 0.3, 3, 'rgba(255,255,255,.7)'));
    const cab = (x, cor, tela) => { o.push(poly([[x, h * 0.78], [x, h * 0.28], [x + 30, h * 0.2], [x + 120, h * 0.2], [x + 150, h * 0.28], [x + 150, h * 0.78]], '#1b1750', ` stroke="${cor}" stroke-width="5"`), rect(x + 18, h * 0.3, 114, 110, '#05040f', ` stroke="${cor}" stroke-width="3"`), rect(x + 26, h * 0.3 + 8, 98, 94, tela), rect(x + 14, h * 0.5 + 24, 122, 14, '#2e2468'), circulo(x + 44, h * 0.5 + 31, 7, '#ff4f9a'), circulo(x + 72, h * 0.5 + 31, 7, '#ffd23f'), rect(x + 100, h * 0.5 + 27, 20, 8, cor)); };
    cab(w * 0.05, '#ff4f9a', '#3a1458'); cab(w * 0.55, '#3aa6e8', '#14385a');
    o.push(sprite(['..#.#..', '.#####.', '##.#.##', '#######', '#.###.#'], w * 0.05 + 38, h * 0.3 + 30, 8, '#7be0b0'), sprite(['#####', '#.#.#', '#####', '.#.#.'], w * 0.55 + 46, h * 0.3 + 36, 9, '#ffd23f'));
    o.push(rect(0, h * 0.78, w, h * 0.22, '#14102e'));
    let linhas = '';
    for (let l = 0; l < 6; l++) linhas += `<path d="M0 ${n2(h * 0.78 + Math.pow(l / 6, 1.7) * h * 0.22)}H${w}"/>`;
    for (let v = -5; v <= 5; v++) linhas += `<path d="M${n2(w / 2 + v * 20)} ${n2(h * 0.78)}L${n2(w / 2 + v * 90)} ${h}"/>`;
    o.push(`<g fill="none" stroke="#ff4f9a" stroke-width="2">${linhas}</g>`, rect(w * 0.36, h * 0.12, 84, 24, '#ffd23f'), rect(w * 0.36 + 6, h * 0.12 + 6, 72, 12, '#14123a'));
    return { defs: '', corpo: o.join('') };
  },
  jardim(w, h, R) {
    const o = [faixas(w, 0, h * 0.62, ['#ffd1dc', '#ffc2d0', '#ffb3c4', '#ffa5b8', '#ff9aae'])];
    o.push(circulo(w * 0.5, h * 0.3, 80, '#e8343a'), poly([[0, h * 0.62], [w * 0.22, h * 0.4], [w * 0.5, h * 0.62]], 'rgba(120,70,120,.45)'), poly([[w * 0.45, h * 0.62], [w * 0.75, h * 0.36], [w, h * 0.62]], 'rgba(120,70,120,.45)'));
    const tx = w * 0.38, ty = h * 0.56;
    o.push(rect(tx - 40, ty - 46, 80, 46, '#8a2a1a'), rect(tx - 22, ty - 80, 44, 34, '#8a2a1a'), poly([[tx - 64, ty - 46], [tx, ty - 74], [tx + 64, ty - 46]], '#2a1a3a'), poly([[tx - 40, ty - 80], [tx, ty - 108], [tx + 40, ty - 80]], '#2a1a3a'), rect(tx - 8, ty - 28, 16, 28, '#14123a'), rect(tx - 3, ty - 120, 6, 16, '#2a1a3a'));
    o.push(rect(0, h * 0.62, w, h * 0.38, '#3a9ad0'), rect(0, h * 0.62, w, 6, '#2a7ab0'));
    for (let i = 0; i < 6; i++) o.push(rect(tx - 40 + R() * 20, h * 0.66 + i * 18, 70 + R() * 30, 5, 'rgba(255,255,255,.35)'));
    o.push(rect(w * 0.72, h * 0.34, 14, h * 0.3, '#5a3320'), rect(w * 0.72 - 40, h * 0.5, 40, 8, '#5a3320'));
    for (let i = 0; i < 9; i++) o.push(circulo(w * 0.72 + (R() - 0.35) * 160, h * 0.28 + R() * 90, 26 + R() * 20, i % 2 ? '#ff9ec0' : '#ffc2d8'));
    for (let i = 0; i < 22; i++) o.push(px(R() * w, R() * h * 0.8, 5, i % 2 ? '#ffc2d8' : '#fff'));
    o.push(rect(0, h - 40, w, 40, '#4a8f3a'));
    return { defs: '', corpo: o.join('') };
  },
};

// A arte sozinha (448 × 510): serve de miniatura na escolha do encarte.
export function arteSvg(estilo, semente, { titulo = '' } = {}) {
  const e = estiloValido(estilo), id = `a${hash(`${semente}|${e}`).toString(36)}`;
  const { defs, corpo } = ARTES[e](AREA_ARTE.w, AREA_ARTE.h, sorteio(hash(`${semente}|${e}`)), id);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${AREA_ARTE.w} ${AREA_ARTE.h}" role="img" aria-label="${esc(titulo)}"><defs>${defs}</defs>${corpo}</svg>`;
}

// ---------- pedaços comuns ----------
const num4 = (n) => String(Math.max(0, Math.floor(Number(n) || 0))).padStart(4, '0');
function corta(s, max) { const t = [...String(s ?? '').trim()]; return t.length > max ? t.slice(0, max - 1).join('') + '…' : t.join(''); }
// Tamanho de letra que cabe na largura (Russo One maiúscula mede cerca de 0,62 do corpo por letra).
function tamanhoQueCabe(textoMaiusculo, largura, maximo, minimo = 16) { const n = [...textoMaiusculo].length || 1; return Math.max(minimo, Math.min(maximo, Math.floor(largura / (0.62 * n)))); }
const t = (x, y, s, fam, cor, conteudo, extra = '') => `<text x="${x}" y="${y}" font-family="${fam}" font-size="${s}" fill="${cor}"${extra}>${esc(conteudo)}</text>`;

function moldura(id, miolo, rotulo) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LARGURA_CAPA} ${ALTURA_CAPA}" width="${LARGURA_CAPA}" height="${ALTURA_CAPA}" role="img" aria-label="${esc(rotulo)}">` +
    `<defs><clipPath id="${id}k"><rect width="${LARGURA_CAPA}" height="${ALTURA_CAPA}" rx="22"/></clipPath></defs>` +
    `<g clip-path="url(#${id}k)"><rect width="${LARGURA_CAPA}" height="${ALTURA_CAPA}" fill="#14123a"/>${miolo}</g>` +
    `<rect x="2" y="2" width="${LARGURA_CAPA - 4}" height="${ALTURA_CAPA - 4}" rx="22" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="4"/></svg>`;
}

// ---------- a frente: a capa de jogo ----------
// dados: { semente, estilo, roteiro, materia?, pessoa, numero, livros (quantos), lingua, textos }
export function encarteFrente(dados) {
  const { semente = '', roteiro = '', pessoa = '', numero = 1, lingua = 'pt', textos: cat = {} } = dados;
  const livros = Array.isArray(dados.livros) ? dados.livros.length : Math.max(0, Number(dados.livros) || 0);
  const e = estiloValido(dados.estilo), titulo = corta(String(dados.materia || '').trim() || roteiro, 40).toUpperCase() || '—';
  const id = `f${hash(`${semente}|${e}|f`).toString(36)}`;
  const tam = tamanhoQueCabe(titulo, 440, 92), nl = new Intl.NumberFormat(lingua);
  const quadrados = ['#ffd23f', '#4fae32', '#3aa6e8', '#fdfaf0'].map((c, i) => rect(350 + i * 30, 82, 22, 10, c)).join('');
  const arte = arteSvg(e, semente).replace('<svg xmlns="http://www.w3.org/2000/svg"', `<svg x="${AREA_ARTE.x}" y="${AREA_ARTE.y}" width="${AREA_ARTE.w}" height="${AREA_ARTE.h}"`).replace(/ role="img" aria-label="[^"]*"/, '');
  const baseline = Math.round(tam * 0.85);
  const camada = (dx, dy, fill) => `<text x="${dx}" y="${baseline + dy}" font-family="${TITULO}" font-size="${tam}" fill="${fill}">${esc(titulo)}</text>`;
  const miolo = rect(0, 0, 500, 104, '#e85a3c') +
    t(30, 38, 30, PIXEL, '#fdfaf0', 'FLIPKIN', ' dominant-baseline="central"') +
    t(30, 76, 18, PIXEL, '#fdfaf0', texto(cat, 'cartucho.de', { nome: corta(pessoa, 14) }).toUpperCase(), ' dominant-baseline="central"') +
    t(470, 52, 16, ATARI, '#fdfaf0', texto(cat, 'cartucho.serie', { n: num4(numero) }), ' text-anchor="end" dominant-baseline="central"') + quadrados + arte +
    rect(0, 640, 500, 200, 'rgba(20,18,58,.92)') +
    `<defs><linearGradient id="${id}t" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${tam}"><stop offset="0" stop-color="#fff"/><stop offset=".48" stop-color="#e9e6ff"/><stop offset=".5" stop-color="#8f82ff"/><stop offset=".75" stop-color="#c9c2ff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>` +
    `<g transform="translate(30 672) skewX(-11.31)">${camada(18, 8, '#e85a3c')}${camada(15, 5, '#2e2b6e')}${camada(10, 0, `url(#${id}t)`)}</g>` +
    t(30, 810, 20, PIXEL, '#c9c2ff', texto(cat, 'cartucho.encarte.genero').toUpperCase()) +
    t(470, 810, 20, PIXEL, '#ffd23f', texto(cat, 'cartucho.encarte.livros', { n: nl.format(livros) }, livros).toUpperCase(), ' text-anchor="end"');
  return moldura(id, miolo, `${titulo}`);
}

// ---------- o verso: a contracapa ----------
// dados: os da frente, mais { livros: [{ titulo, status ('lido' | 'lendo' | 'a_ler' | …), progresso (0–1), cor }], pct, lidas (livros lidos), paginasLidas,
//   paginasTotal, previsao ('18 de mar. de 2027' ou vazio) }
export function encarteVerso(dados) {
  const { semente = '', roteiro = '', pessoa = '', numero = 1, lingua = 'pt', textos: cat = {}, pct = 0, lidas = 0, paginasLidas = 0, paginasTotal = 0, previsao = '' } = dados;
  const lista = Array.isArray(dados.livros) ? dados.livros : [], nl = new Intl.NumberFormat(lingua);
  const titulo = corta(String(dados.materia || '').trim() || roteiro, 40).toUpperCase() || '—';
  const id = `v${hash(`${semente}|${dados.estilo}|v`).toString(36)}`, tam = tamanhoQueCabe(titulo, 440, 42);
  const caixa = (i, grande, rotulo) => { const w = (440 - 24) / 3, x = 30 + i * (w + 12);
    return `<rect x="${n2(x)}" y="202" width="${n2(w)}" height="92" rx="10" fill="none" stroke="#c9c2ff" stroke-width="3"/>` +
      t(n2(x + w / 2), 246, 30, TITULO, '#fdfaf0', grande, ' text-anchor="middle"') + t(n2(x + w / 2), 276, 14, PIXEL, '#c9c2ff', rotulo.toUpperCase(), ' text-anchor="middle"'); };
  let linhas = '';
  lista.slice(0, 5).forEach((l, i) => {
    const y = 382 + i * 66, p = Math.max(0, Math.min(1, l.status === 'lido' ? 1 : Number(l.progresso) || 0));
    const st = l.status === 'lido' ? texto(cat, 'cartucho.encarte.lido') : l.status === 'lendo' ? `${Math.round(p * 100)}%` : l.status === 'a_ler' ? texto(cat, 'cartucho.encarte.a_ler') : '';
    linhas += rect(30, y + 6, 38, 54, /^#[0-9a-f]{3,8}$/i.test(l.cor || '') ? l.cor : '#9d5cff', ' rx="3"') +
      t(84, y + 22, 23, CORPO, '#fdfaf0', corta(l.titulo, 26), ' font-weight="600"') + t(470, y + 22, 20, CORPO, '#ffd23f', st, ' font-weight="700" text-anchor="end"') +
      rect(84, y + 34, 386, 8, '#2e2b6e', ' rx="4"') + (p > 0 ? rect(84, y + 34, Math.max(8, 386 * p), 8, '#ffd23f', ' rx="4"') : '');
  });
  if (lista.length > 5) linhas += t(84, 382 + 5 * 66 + 22, 18, CORPO, '#c9c2ff', texto(cat, 'cartucho.encarte.mais', { n: nl.format(lista.length - 5) }, lista.length - 5 === 1 ? 1 : 2));
  const miolo = rect(0, 0, 500, 84, '#e85a3c') + t(30, 42, 28, PIXEL, '#fdfaf0', 'FLIPKIN', ' dominant-baseline="central"') +
    t(470, 42, 16, PIXEL, '#fdfaf0', texto(cat, 'cartucho.encarte.verso').toUpperCase(), ' text-anchor="end" dominant-baseline="central"') +
    t(30, 114, 16, PIXEL, '#c9c2ff', texto(cat, 'cartucho.encarte.o_roteiro').toUpperCase()) +
    t(33, 168 + 3, tam, TITULO, '#e85a3c', titulo) + t(30, 168, tam, TITULO, '#fdfaf0', titulo) +
    caixa(0, `${Math.round(pct)}%`, texto(cat, 'cartucho.encarte.concluido')) + caixa(1, `${nl.format(lidas)}/${nl.format(lista.length)}`, texto(cat, 'cartucho.encarte.livros_rot')) +
    caixa(2, nl.format(paginasLidas), texto(cat, 'cartucho.encarte.de_paginas', { n: nl.format(paginasTotal) })) +
    (previsao ? t(30, 336, 20, CORPO, '#e2deff', texto(cat, 'cartucho.encarte.termina', { data: previsao }), ' font-weight="500"') : '') +
    t(30, 368, 16, PIXEL, '#c9c2ff', texto(cat, 'cartucho.encarte.os_livros').toUpperCase()) + linhas +
    `<defs><pattern id="${id}b" width="10" height="44" patternUnits="userSpaceOnUse"><rect x="0" width="3" height="44" fill="#fdfaf0"/><rect x="5" width="1" height="44" fill="#fdfaf0"/></pattern></defs>` +
    `<rect x="30" y="752" width="210" height="44" fill="url(#${id}b)"/>` + t(30, 816, 12, ATARI, '#fdfaf0', texto(cat, 'cartucho.serie', { n: String(Math.max(0, Math.floor(Number(numero) || 0))).padStart(8, '0') })) +
    t(470, 772, 18, PIXEL, '#ffd23f', texto(cat, 'cartucho.feito_para_ler').toUpperCase(), ' text-anchor="end"') +
    t(470, 796, 14, PIXEL, '#c9c2ff', texto(cat, 'cartucho.de', { nome: corta(pessoa, 14) }).toUpperCase(), ' text-anchor="end"');
  return moldura(id, miolo, `${titulo}`);
}
