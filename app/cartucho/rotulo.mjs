// FlipKin · rótulo do cartucho em SVG, no estilo das capas de gibi dos anos 80 e 90 (decidido em 05/12; não é pixel art),
// no mesmo formato do rótulo do app (200 × 190: faixa do título, arte, tira creme) e, em cartucho(), com o casco do app.
// A semente sorteia a arte uma vez: o cenário (raios, céu, mar, montanhas, cidade, floresta ou espaço), as cores da
// capa, a cor da faixa do título, a cor do casco e as cores do pet. Os dados do roteiro e da pessoa entram por cima:
// "Cartucho de" + nome, o selo de edição com o número de série, o nome do roteiro em letras de gibi, livros e páginas
// num recordatório, o ícone do tema e os selos dos países. No concluído, a citação favorita sai num balão de fala.
// A mesma semente com a mesma espécie sempre dá a mesma arte; nada aqui depende de relógio ou de Math.random.
// Textos vêm do catálogo (textos/<lingua>.json, seções `cartucho` e `unidades`), passado por quem chama.
// Fonte das letras de gibi: Bangers (quem mostra o SVG carrega a fonte; sem ela, cai em Impact).

import { ilustrar, tomDaEspecie } from './ilustracoes.mjs?v=b716e84';

export const LARGURA_ROTULO = 200, ALTURA_ROTULO = 190;
export const CENARIOS = ['raios', 'ceu', 'mar', 'montanhas', 'cidade', 'floresta', 'espaco'];
export const CASCOS = ['cinza', 'grafite', 'cor', 'creme'];
export const ESTADOS = ['vazio', 'andamento', 'concluido'];
const MAX_SELOS = 8;
const LETRA = "Bangers, 'Comic Neue', Impact, 'Arial Black', sans-serif";
const TRACO = 'stroke="#111" stroke-width="2.4" stroke-linejoin="round"';

// As cores de gibi: chapadas, saturadas, poucas.
const QUADRINHO = [
  { nome: 'amarelo', cor: '#ffd23f', tom: 47 }, { nome: 'vermelho', cor: '#ee4035', tom: 4 }, { nome: 'azul', cor: '#2f7fd6', tom: 211 },
  { nome: 'ciano', cor: '#4cc9f0', tom: 194 }, { nome: 'laranja', cor: '#f78c2b', tom: 28 }, { nome: 'roxo', cor: '#8e5cd9', tom: 266 },
  { nome: 'verde', cor: '#5cc46a', tom: 127 }, { nome: 'rosa', cor: '#ff6fae', tom: 332 },
];

// Ícones dos temas, em vetor (caixa 20 × 20).
export const TEMAS = {
  amor: 'M10 17 L3 10 Q0 6 3.5 3.5 Q7 1.5 10 5 Q13 1.5 16.5 3.5 Q20 6 17 10Z',
  aventura: 'M10 2 A8 8 0 1 1 9.99 2Z M10 4 L12.4 10 L10 16 L7.6 10Z',
  misterio: 'M8 3 A5 5 0 1 1 7.99 3Z M11.6 11.6 L17 17',
  fantasia: 'M10 1.5 L12.4 7.2 L18.5 7.6 L13.8 11.5 L15.3 17.5 L10 14.2 L4.7 17.5 L6.2 11.5 L1.5 7.6 L7.6 7.2Z',
  ciencia: 'M7 2 H13 M8.5 2 V8 L3.5 16.5 Q3 18 4.6 18 H15.4 Q17 18 16.5 16.5 L11.5 8 V2',
  historia: 'M3 7 L10 2.5 L17 7Z M4 8.5 H16 M5.5 9.5 V15.5 M10 9.5 V15.5 M14.5 9.5 V15.5 M3 17 H17',
  familia: 'M3 10 L10 3 L17 10 V17 H3Z M8 17 V12 H12 V17',
  natureza: 'M4 16 Q4 4 16 4 Q16 16 4 16Z M4 16 L12 8',
  viagem: 'M2 10 L18 3 L13 17 L10 11Z M10 11 L18 3',
  guerra: 'M4 4 L16 16 M16 4 L4 16 M3 13 L7 17 M13 17 L17 13',
  poesia: 'M16 2 Q6 4 5 15 L4 18 M5 15 Q14 12 16 2',
  humor: 'M10 2 A8 8 0 1 1 9.99 2Z M7 8 V9 M13 8 V9 M6 12 Q10 16 14 12',
};

// ---------- sorteio ----------
function hash(texto) {                                     // FNV-1a de 32 bits
  let h = 0x811c9dc5;
  for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
function gerador(semente) {                                // mulberry32
  let a = hash(semente);
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const escolher = (r, lista) => lista[Math.floor(r() * lista.length)];
const hsl = (h, s, l) => `hsl(${Math.round(((h % 360) + 360) % 360)} ${Math.round(s)}% ${Math.round(l)}%)`;
const distancia = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

// A arte: depende só da semente e da espécie. O pet fica no tom natural da espécie (com variação da semente) e a
// capa usa cores de gibi longe desse tom, para o pet saltar do fundo.
export function arte(semente, especieId) {
  const r = gerador(`${semente}|${especieId}`);
  const tomPet = tomDaEspecie(especieId) + (r() - 0.5) * 40;
  const cenario = escolher(r, CENARIOS), casco = escolher(r, CASCOS);
  const longe = QUADRINHO.filter((q) => distancia(q.tom, tomPet) > 55);
  const fundo = escolher(r, longe);
  const segundo = escolher(r, longe.filter((q) => q !== fundo));
  const faixa = escolher(r, [...QUADRINHO.filter((q) => q !== fundo), { nome: 'preto', cor: '#161616', tom: 0 }]);
  const pet = {
    corpo: hsl(tomPet, 62 + r() * 18, 52),
    claro: hsl(tomPet + 15, 70, 82),
    detalhe: hsl(tomPet + (r() < 0.5 ? 160 : 200), 75, 52),
  };
  return {
    cenario, casco, giro: Math.floor(r() * 12) * 30,
    paleta: {
      fundo: fundo.cor, segundo: segundo.cor, faixa: faixa.cor,
      textoFaixa: ['amarelo', 'ciano', 'verde', 'rosa', 'laranja'].includes(faixa.nome) ? '#111' : '#fff',
      casco: { cinza: '#b9b6ae', grafite: '#4a4a50', creme: '#e8e0cc', cor: segundo.cor }[casco],
    },
    pet,
  };
}

// ---------- textos ----------
// `contagem` escolhe o plural (um/outros); o número em si já chega formatado em vars.n.
function texto(cat, chave, vars = {}, contagem = null) {
  let t = chave.split('.').reduce((o, k) => (o == null ? o : o[k]), cat);
  if (t && typeof t === 'object') t = contagem === 1 ? t.um : t.outros;
  if (typeof t !== 'string') return chave;
  return t.replace(/\{([a-z0-9_]+)\}/g, (_, v) => (v in vars ? vars[v] : `{${v}}`));
}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Corta pelo número de letras (o SVG não mede texto); conta letras de verdade, não unidades UTF-16.
function caber(s, max) { const l = [...String(s ?? '').trim()]; return l.length <= max ? l.join('') : l.slice(0, max - 1).join('').trimEnd() + '…'; }
// Quebra em até `linhas` linhas de `largura` letras; se sobrar texto, a última linha termina em reticências.
export function quebrar(s, largura, linhas) {
  const palavras = String(s ?? '').trim().split(/\s+/).filter(Boolean), out = [];
  let atual = '', usadas = 0;
  for (const p of palavras) {
    const tenta = atual ? `${atual} ${p}` : p;
    if ([...tenta].length <= largura) { atual = tenta; usadas++; continue; }
    if (out.length === linhas - 1) break;
    if (atual) out.push(atual);
    atual = caber(p, largura); usadas++;
  }
  if (atual) out.push(atual);
  if (usadas < palavras.length) out[out.length - 1] = caber(`${out[out.length - 1]} …`, largura + 1).replace(/ …$|…$/, '') + '…';
  return out.slice(0, linhas);
}

// Força o texto a caber em `max` de largura (com Bangers ou com a fonte reserva, mais larga): só aperta o que passa.
function ajustar(txt, tam, max, fator = 0.6) {
  return [...String(txt)].length * tam * fator > max ? ` textLength="${max}" lengthAdjust="spacingAndGlyphs"` : '';
}

// ---------- cenários (área da capa: x 16–184, y 60–220; horizonte em y 168) ----------
const X0 = 16, Y0 = 60, X1 = 184, Y1 = 220, HORIZONTE = 168;

function raios(cx, cy, n, cor1, cor2, giro) {
  let s = `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="${cor1}"/>`;
  for (let i = 0; i < n; i += 2) {
    const a1 = ((i / n) * 360 + giro) * Math.PI / 180, a2 = (((i + 1) / n) * 360 + giro) * Math.PI / 180;
    s += `<path d="M${cx} ${cy} L${(cx + 300 * Math.cos(a1)).toFixed(1)} ${(cy + 300 * Math.sin(a1)).toFixed(1)} L${(cx + 300 * Math.cos(a2)).toFixed(1)} ${(cy + 300 * Math.sin(a2)).toFixed(1)}Z" fill="${cor2}"/>`;
  }
  return s;
}
function nuvem(x, y, k) {
  return `<path d="M${x} ${y} q${-12 * k} 0 ${-10 * k} ${-9 * k} q${2 * k} ${-10 * k} ${13 * k} ${-7 * k} q${5 * k} ${-11 * k} ${17 * k} ${-4 * k} q${12 * k} ${-3 * k} ${13 * k} ${8 * k} q${10 * k} ${2 * k} ${6 * k} ${12 * k}Z" fill="#fff" ${TRACO}/>`;
}
function chao(cor) { return `<rect x="${X0}" y="${HORIZONTE}" width="${X1 - X0}" height="${Y1 - HORIZONTE}" fill="${cor}"/><path d="M${X0} ${HORIZONTE} H${X1}" ${TRACO}/>`; }

function cenario(tipo, p, id, giro) {
  const ceu = `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="${p.fundo}"/>`;
  const retic = `<rect x="${X0}" y="${Y0 + 50}" width="${X1 - X0}" height="${HORIZONTE - Y0 - 50}" fill="url(#${id}retc)" opacity=".5"/>`;
  switch (tipo) {
    case 'raios': return raios(100, 118, 28, p.fundo, p.segundo, giro);
    case 'ceu': return ceu + retic + nuvem(52, 92, 1) + nuvem(160, 80, 0.8) + nuvem(150, 130, 0.6) + chao('#7ccf6b');
    case 'mar': {
      let s = ceu + `<circle cx="150" cy="100" r="18" fill="#fff6c2" ${TRACO}/>` + retic + `<rect x="${X0}" y="${HORIZONTE - 18}" width="${X1 - X0}" height="${Y1 - HORIZONTE + 18}" fill="#2f7fd6"/>`;
      for (let y = HORIZONTE - 18; y < Y1; y += 12) {
        let d = `M${X0} ${y}`;
        for (let x = X0; x < X1; x += 16) d += ' q4 -6 8 0 t8 0';
        s += `<path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
      }
      return s + `<path d="M${X0} ${HORIZONTE - 18} H${X1}" ${TRACO}/>` + `<ellipse cx="100" cy="${HORIZONTE + 8}" rx="54" ry="12" fill="#f3d9a4" ${TRACO}/>`;
    }
    case 'montanhas': return ceu + retic +
      `<path d="M${X0} ${HORIZONTE} L50 104 L82 ${HORIZONTE}Z" fill="#8a7bb5" ${TRACO}/><path d="M60 ${HORIZONTE} L120 88 L${X1} ${HORIZONTE}Z" fill="#6c5c9e" ${TRACO}/>` +
      `<path d="M106 107 L120 88 L134 107 L127 102 L120 109 L113 102Z" fill="#fff" ${TRACO}/><path d="M42 115 L50 104 L58 115 L50 112Z" fill="#fff" ${TRACO}/>` + chao('#7ccf6b');
    case 'cidade': {
      let s = ceu + retic;
      const predios = [[16, 110, 22], [36, 96, 18], [52, 120, 24], [74, 84, 20], [92, 106, 26], [116, 92, 18], [132, 114, 22], [152, 100, 20], [170, 118, 16]];
      predios.forEach(([x, y, w], i) => {
        s += `<rect x="${x}" y="${y}" width="${w}" height="${HORIZONTE - y}" fill="${i % 2 ? '#3d3b5c' : '#4f4c74'}" ${TRACO}/>`;
        for (let yy = y + 6; yy < HORIZONTE - 6; yy += 9) for (let xx = x + 4; xx < x + w - 4; xx += 7) if ((xx * 7 + yy * 3 + i) % 5 < 3) s += `<rect x="${xx}" y="${yy}" width="3.4" height="4.4" fill="#ffd23f"/>`;
      });
      return s + chao('#8b8b95');
    }
    case 'floresta': {
      let s = ceu + retic;
      [[24, 120, 1], [46, 104, 1.2], [150, 108, 1.15], [174, 122, 0.9], [70, 128, 0.8], [130, 126, 0.85]].forEach(([x, y, k]) => {
        s += `<rect x="${x - 3 * k}" y="${HORIZONTE - 12 * k}" width="${6 * k}" height="${12 * k}" fill="#7a4b2a" ${TRACO}/>` +
          `<path d="M${x} ${y} L${x + 16 * k} ${HORIZONTE - 10 * k} H${x - 16 * k}Z M${x} ${y - 14 * k} L${x + 12 * k} ${y + 14 * k} H${x - 12 * k}Z" fill="#2e8b57" ${TRACO}/>`;
      });
      return s + chao('#5cc46a');
    }
    default: {                                                // espaço
      let s = `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="#1b1d4a"/>`;
      for (let i = 0; i < 26; i++) { const x = X0 + ((i * 53) % 166), y = Y0 + ((i * 37) % 100); s += `<path d="M${x} ${y - 2.6} L${x + 0.8} ${y - 0.8} L${x + 2.6} ${y} L${x + 0.8} ${y + 0.8} L${x} ${y + 2.6} L${x - 0.8} ${y + 0.8} L${x - 2.6} ${y} L${x - 0.8} ${y - 0.8}Z" fill="#fff"/>`; }
      return s + `<ellipse cx="150" cy="92" rx="26" ry="6" fill="none" stroke="#ffd23f" stroke-width="3" transform="rotate(-18 150 92)"/><circle cx="150" cy="92" r="14" fill="${p.segundo}" ${TRACO}/>` +
        `<path d="M126 98 Q150 88 174 86" fill="none" stroke="#ffd23f" stroke-width="3" transform="rotate(-18 150 92)"/>` +
        `<path d="M${X0} ${HORIZONTE + 6} Q100 ${HORIZONTE - 14} ${X1} ${HORIZONTE + 6} V${Y1} H${X0}Z" fill="#9a9ab0" ${TRACO}/><ellipse cx="44" cy="${HORIZONTE + 16}" rx="9" ry="3" fill="#7d7d96"/><ellipse cx="160" cy="${HORIZONTE + 22}" rx="6" ry="2" fill="#7d7d96"/>`;
    }
  }
}

// Explosão de gibi (estrela de pontas irregulares) com texto dentro.
function explosao(cx, cy, r, cor, txt, tam, rot = -10) {
  let d = '';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2, rr = i % 2 ? r * 0.68 : r * (0.95 + ((i * 7) % 5) * 0.03);
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)} `;
  }
  return `<g transform="rotate(${rot} ${cx} ${cy})"><path d="${d}Z" fill="${cor}" ${TRACO}/>` +
    `<text x="${cx}" y="${cy + tam * 0.36}" text-anchor="middle" font-family="${LETRA}" font-size="${tam}" fill="#111"${ajustar(txt, tam, r * 1.25)}>${esc(txt)}</text></g>`;
}

function selo(x, y, codigo, cheio, rot) {
  const w = 17, h = 13;
  if (!cheio) return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="rgba(255,255,255,.35)" stroke="#111" stroke-width="1" stroke-dasharray="2 1.6"/>`;
  return `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fffdf4" stroke="#111" stroke-width="1.4" stroke-dasharray="1.4 .7"/>` +
    `<text x="${x + w / 2}" y="${y + 9.6}" text-anchor="middle" font-family="${LETRA}" font-size="8.6" fill="#111">${esc(codigo)}</text></g>`;
}

// ---------- o rótulo (igual ao do app: 200 × 190, faixa do título em cima, arte no meio, tira creme embaixo) ----------
const ARTE = { y0: 34, y1: 166, horizonte: 140 };
// Os cenários são desenhados na caixa x 16–184, y 60–220 (horizonte 168); aqui viram a área da arte do rótulo,
// na mesma escala nos dois eixos (o que sobra em cima e embaixo fica fora do recorte).
const K = 200 / 168, CENA = `translate(${(-16 * K).toFixed(2)} ${(ARTE.horizonte - 168 * K).toFixed(2)}) scale(${K.toFixed(4)})`;
const PIXEL = "Silkscreen, 'Courier New', monospace";

// dados: { semente, especie, estado, roteiro, materia?, pessoa, numero, livros, paginas, paises: ['BR', …], paisesTotal,
//          tema, data, citacao, lingua, textos }
// `materia` (roteiro de estudo, #476): quando vem, a faixa do título mostra a matéria no lugar do nome do roteiro. Sem desenho novo.
export function rotulo(dados) {
  const { semente, especie, roteiro = '', pessoa = '', numero = 1, livros = 0, paginas = 0, tema = null, lingua = 'pt', textos: cat = {} } = dados;
  const titulo = String(dados.materia || '').trim() || roteiro;      // o que vai na faixa e na descrição (#476)
  const estado = ESTADOS.includes(dados.estado) ? dados.estado : 'andamento';
  const a = arte(semente, especie.id);
  const p = a.paleta;
  const ouro = '#e2b13c';
  const id = `r${hash(`${semente}|${especie.id}|${estado}|${numero}`).toString(36)}`;   // ids únicos na página
  const num = new Intl.NumberFormat(lingua);
  const out = [];

  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 190" width="200" height="190" role="img" aria-label="${esc(caber(titulo, 60))}">`);
  out.push(`<defs><clipPath id="${id}c"><rect x="0" y="${ARTE.y0}" width="200" height="${ARTE.y1 - ARTE.y0}"/></clipPath>` +
    `<pattern id="${id}retc" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="2" cy="2" r="1.1" fill="#fff" opacity=".6"/></pattern></defs>`);
  out.push('<rect width="200" height="190" fill="#fdfaf0"/>');

  // arte: cenário, pet e o que fica por cima, recortados na faixa do meio
  out.push(`<g clip-path="url(#${id}c)"><g transform="${CENA}">${cenario(a.cenario, p, id, a.giro)}</g>`);

  // pet, herói da capa (caixa 120 × 110 com o chão em y 104), com sombra no chão
  const k = estado === 'concluido' ? 0.76 : 0.82;
  const cx = estado === 'concluido' ? 84 : 104, chaoY = ARTE.horizonte + 18;
  out.push(`<ellipse cx="${cx}" cy="${chaoY}" rx="${42 * k}" ry="5" fill="rgba(0,0,0,.28)"/>`);
  out.push(`<g transform="translate(${(cx - 60 * k).toFixed(1)} ${(chaoY - 104 * k).toFixed(1)}) scale(${k})">${ilustrar(especie.id, a.pet, `${id}p`, { silhueta: estado === 'vazio' })}</g>`);
  if (estado === 'vazio') {
    out.push(`<text x="${cx}" y="${chaoY - 34}" text-anchor="middle" font-family="${LETRA}" font-size="40" fill="#fff" stroke="#111" stroke-width="1.5">?</text>`);
    out.push(explosao(36, 120, 21, p.segundo, caber(texto(cat, 'cartucho.lacrado'), 9).toUpperCase(), 9.5, -12));
  }

  // selo de edição no canto de cima, como nos gibis
  const serie = texto(cat, 'cartucho.serie', { n: '' }).trim();
  out.push(`<rect x="5" y="${ARTE.y0 + 4}" width="28" height="25" fill="#fff" ${TRACO}/>` +
    `<text x="19" y="${ARTE.y0 + 11.5}" text-anchor="middle" font-family="${LETRA}" font-size="6.5" fill="#111">${esc(serie)}</text>` +
    `<text x="19" y="${ARTE.y0 + 25.5}" text-anchor="middle" font-family="${LETRA}" font-size="14" fill="#111">${esc(String(numero).padStart(3, '0'))}</text>`);

  // recordatório amarelo com livros e páginas
  const info = `${texto(cat, 'unidades.livros', { n: num.format(livros) }, livros)} · ${texto(cat, 'unidades.paginas', { n: num.format(paginas) }, paginas)}`;
  const larg = Math.min(estado === 'concluido' ? 70 : 120, [...info].length * 4.1 + 10), xInfo = 38;
  out.push(`<g transform="rotate(-2 ${xInfo + larg / 2} ${ARTE.y0 + 11})"><rect x="${xInfo}" y="${ARTE.y0 + 5}" width="${larg}" height="12" fill="#fff3a8" ${TRACO}/>` +
    `<text x="${xInfo + larg / 2}" y="${ARTE.y0 + 13.8}" text-anchor="middle" font-family="${LETRA}" font-size="8" letter-spacing=".3" fill="#111"${ajustar(info, 8, larg - 8)}>${esc(info.toUpperCase())}</text></g>`);

  // ícone do tema num círculo, no canto de cima à direita
  if (tema && TEMAS[tema]) {
    const tx = estado === 'concluido' ? 19 : 185, ty = estado === 'concluido' ? ARTE.y0 + 42 : ARTE.y0 + 16;
    out.push(`<g><title>${esc(texto(cat, `cartucho.temas.${tema}`))}</title><circle cx="${tx}" cy="${ty}" r="10" fill="#fff" ${TRACO}/>` +
      `<g transform="translate(${tx - 6.3} ${ty - 6.3}) scale(.63)"><path d="${TEMAS[tema]}" fill="${p.segundo}" stroke="#111" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></g></g>`);
  }

  // selos dos países, em coluna à direita: cheios os visitados; no vazio e no andamento, encaixes para os que faltam
  const visitados = [...new Set((dados.paises || []).map((c) => String(c).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3)).filter(Boolean))];
  const total = Math.min(MAX_SELOS, Math.max(visitados.length, dados.paisesTotal || 0));
  const mostrar = estado === 'vazio' ? [] : visitados.slice(0, MAX_SELOS);
  const vagas = estado === 'concluido' ? 0 : Math.max(0, total - mostrar.length);
  const nSelos = mostrar.length + vagas;
  if (nSelos) {                                               // até 4 por coluna, a segunda coluna à esquerda da primeira
    const pos = (i) => [200 - 22 - Math.floor(i / 4) * 19, ARTE.y1 - 17 - (i % 4) * 15];
    mostrar.forEach((c, i) => { const [x, y] = pos(i); out.push(selo(x, y, c, true, ((i * 5) % 7) - 3)); });
    for (let i = 0; i < vagas; i++) { const [x, y] = pos(mostrar.length + i); out.push(selo(x, y, '', false, 0)); }
  }

  // concluído: faixa de edição especial e a citação favorita num balão de fala saindo do pet
  if (estado === 'concluido') {
    if (dados.citacao) {
      const linhas = quebrar(`“${dados.citacao}”`, 18, 3);
      const h = 8 + linhas.length * 8.5, x0 = 116, x1 = 196, y = ARTE.y0 + 22;
      out.push(`<path d="M${x0 + 4} ${y} H${x1 - 4} Q${x1} ${y} ${x1} ${y + 4} V${y + h - 4} Q${x1} ${y + h} ${x1 - 4} ${y + h} H${x0 + 22} L${x0 + 2} ${y + h + 14} L${x0 + 12} ${y + h} H${x0 + 4} Q${x0} ${y + h} ${x0} ${y + h - 4} V${y + 4} Q${x0} ${y} ${x0 + 4} ${y}Z" fill="#fff" ${TRACO}/>`);
      linhas.forEach((l, i) => out.push(`<text x="${(x0 + x1) / 2}" y="${y + 10 + i * 8.5}" text-anchor="middle" font-family="${LETRA}" font-size="7.4" letter-spacing=".2" fill="#111"${ajustar(l, 7.4, x1 - x0 - 8)}>${esc(l.toUpperCase())}</text>`));
    }
    const ed = caber(texto(cat, 'cartucho.edicao_especial'), 24).toUpperCase();
    out.push(`<g transform="rotate(-4 60 ${ARTE.y1 - 9})"><rect x="6" y="${ARTE.y1 - 16}" width="104" height="12" fill="${ouro}" ${TRACO}/>` +
      `<text x="58" y="${ARTE.y1 - 7.4}" text-anchor="middle" font-family="${LETRA}" font-size="8.4" letter-spacing="1" fill="#111"${ajustar(`★ ${ed} ★`, 8.4, 96)}>★ ${esc(ed)} ★</text></g>`);
  }
  out.push('</g>');
  out.push(`<path d="M0 ${ARTE.y0} H200 M0 ${ARTE.y1} H200" stroke="#111" stroke-width="2.4"/>`);

  // faixa do título, em cima: o nome do roteiro em letras de gibi com contorno e sombra
  const faixa = estado === 'concluido' ? ouro : p.faixa;
  const corNome = estado === 'concluido' || p.faixa === '#ffd23f' ? '#fff' : '#ffd23f';
  out.push(`<rect x="0" y="0" width="200" height="${ARTE.y0}" fill="${faixa}"/>`);
  const nome = caber(titulo, 30).toUpperCase(), n_ = [...nome].length;
  const tam = n_ > 22 ? 14 : n_ > 14 ? 18 : 23, yNome = 17 + tam * 0.36;
  out.push(`<text x="101.5" y="${yNome + 1.5}" text-anchor="middle" font-family="${LETRA}" font-size="${tam}" letter-spacing=".8" fill="#111" stroke="#111" stroke-width="4.5" stroke-linejoin="round"${ajustar(nome, tam, 188, 0.68)}>${esc(nome)}</text>` +
    `<text x="100" y="${yNome}" text-anchor="middle" font-family="${LETRA}" font-size="${tam}" letter-spacing=".8" fill="${corNome}" stroke="#111" stroke-width="3.2" stroke-linejoin="round" paint-order="stroke"${ajustar(nome, tam, 188, 0.68)}>${esc(nome)}</text>`);

  // tira creme embaixo, como no app: o dono à esquerda; à direita a data (concluído) ou "feito para ler"
  const dono = caber(texto(cat, 'cartucho.de', { nome: caber(pessoa, 14) }), 22).toUpperCase();
  const direita = (estado === 'concluido' && dados.data ? caber(dados.data, 10) : caber(texto(cat, 'cartucho.feito_para_ler'), 16)).toUpperCase();
  out.push(`<text x="8" y="182" font-family="${PIXEL}" font-size="8" fill="#123"${ajustar(dono, 8, 104, 0.78)}>${esc(dono)}</text>`);
  out.push(`<text x="192" y="182" text-anchor="end" font-family="${PIXEL}" font-size="7.5" fill="#123"${ajustar(direita, 7.5, 70, 0.78)}>${esc(direita)}</text>`);
  out.push('</svg>');
  return out.join('');
}

// Rótulo padrão do polvo companheiro (#1720): fora da estante/coleção, estático, contraste AA.
export function rotuloPolvo(cat = {}) {
  const nome = caber(texto(cat, 'cartucho.polvo_nome'), 20).toUpperCase();
  const legenda = caber(texto(cat, 'cartucho.polvo_legenda'), 24).toUpperCase();
  const alt = caber(texto(cat, 'cartucho.polvo_alt'), 120);
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 190" width="200" height="190" role="img" aria-label="${esc(alt)}">`);
  out.push('<defs><clipPath id="rpolvoc"><rect x="0" y="34" width="200" height="132"/></clipPath></defs>');
  out.push('<rect width="200" height="190" fill="#fdfaf0"/>');
  out.push('<g clip-path="url(#rpolvoc)">');
  // fundo oceano no estilo gibi (estático)
  out.push('<rect x="0" y="34" width="200" height="132" fill="#1f6ea8"/>');
  out.push('<path d="M0 124 Q35 114 70 124 T140 124 T200 124 V166 H0 Z" fill="#154d7a"/>');
  out.push('<path d="M0 144 Q45 136 90 144 T180 144 T200 144 V166 H0 Z" fill="#0f3859"/>');
  out.push('<circle cx="28" cy="58" r="5" fill="#7be0ff" opacity=".7"/><circle cx="38" cy="72" r="3" fill="#7be0ff" opacity=".7"/>');
  out.push('<circle cx="170" cy="54" r="6" fill="#7be0ff" opacity=".7"/><circle cx="158" cy="68" r="3.5" fill="#7be0ff" opacity=".7"/>');
  // polvo companheiro centrado: silhueta única (manto + tentáculos conectados, sem vãos)
  out.push('<ellipse cx="100" cy="149" rx="46" ry="6" fill="rgba(0,0,0,.28)"/>');
  out.push('<g stroke="#111" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">');
  // tentáculos traseiros saindo direto da base do corpo
  out.push('<path d="M76 110 C60 116 48 128 52 138 C56 146 68 140 76 126 Z" fill="#d9482b"/>');
  out.push('<path d="M124 110 C140 116 152 128 148 138 C144 146 132 140 124 126 Z" fill="#d9482b"/>');
  // corpo + tentáculos frontais numa forma contínua
  out.push('<path d="M68 92 C68 68 82 56 100 56 C118 56 132 68 132 92 C132 104 128 112 125 117 C132 126 138 138 131 146 C124 151 116 140 114 126 C111 128 109 128 107 129 C108 140 106 150 100 150 C94 150 92 140 93 129 C91 128 89 128 86 126 C84 140 76 151 69 146 C62 138 68 126 75 117 C72 112 68 104 68 92 Z" fill="#ff7a5c"/>');
  out.push('</g>');
  out.push('<ellipse cx="86" cy="70" rx="8" ry="4" transform="rotate(-20 86 70)" fill="#ffb4a3" opacity=".85"/>');
  out.push('<circle cx="88" cy="89" r="6.5" fill="#fff" stroke="#111" stroke-width="2"/><circle cx="112" cy="89" r="6.5" fill="#fff" stroke="#111" stroke-width="2"/>');
  out.push('<circle cx="89" cy="89" r="3.2" fill="#111"/><circle cx="111" cy="89" r="3.2" fill="#111"/>');
  out.push('<circle cx="90.2" cy="87.6" r="1.1" fill="#fff"/><circle cx="112.2" cy="87.6" r="1.1" fill="#fff"/>');
  out.push('<path d="M93 102 Q100 108 107 102" fill="none" stroke="#111" stroke-width="2.4" stroke-linecap="round"/>');
  out.push('</g>');
  out.push('<path d="M0 34 H200 M0 166 H200" stroke="#111" stroke-width="2.4"/>');
  // faixa noite (#1d1b3a) + título amarelo (#ffd23f): contraste 9,3:1 (AA)
  out.push('<rect x="0" y="0" width="200" height="34" fill="#1d1b3a"/>');
  out.push(`<text x="100" y="25" text-anchor="middle" font-family="${LETRA}" font-size="22" letter-spacing="1" fill="#ffd23f"${ajustar(nome, 22, 184, 0.72)}>${esc(nome)}</text>`);
  // tira creme (#fdfaf0) + legenda #123: contraste 11,9:1 (AA)
  out.push(`<text x="100" y="182" text-anchor="middle" font-family="${PIXEL}" font-size="8.5" letter-spacing=".8" fill="#123"${ajustar(legenda, 8.5, 180, 0.78)}>${esc(legenda)}</text>`);
  out.push('</svg>');
  return out.join('');
}

// ---------- o cartucho inteiro (casco igual ao do app, com o rótulo encaixado) ----------
// Medidas do app (.costas .cartucho), com u = 4: casco 57u × 66u, cantos 0,6u em cima e 1,4u embaixo, relevo com
// frisos e FLIPKIN nos 24% de cima, rótulo rebaixado com 84% da largura e uma seta embaixo.
export const LARGURA_CARTUCHO = 228, ALTURA_CARTUCHO = 264;
const CASCO_COR = { cinza: ['#b4b1bb', '#a19ea8'], grafite: ['#5a5862', '#47454e'], creme: ['#e6e0cf', '#d2cab5'] };

// Cor do casco (#1829): a mesma regra da miniatura, para o 3D usar o plástico da mesma cor. Pura: só semente, espécie e estado.
export function corDoCasco({ semente, especie, estado }) {
  const a = arte(semente, especie && especie.id !== undefined ? especie.id : especie);
  const [c1, c2] = estado === 'concluido' ? ['#f2d27a', '#d6aa3c'] : CASCO_COR[a.casco] || [a.paleta.segundo, a.paleta.segundo];
  return { c1, c2 };
}
// Os dois tons do casco como lista [c1, c2] (a ordem que o console e a estante usam).
export function cascoDe(dados) { const { c1, c2 } = corDoCasco(dados); return [c1, c2]; }

export function cartucho(dados) {
  const estado = ESTADOS.includes(dados.estado) ? dados.estado : 'andamento';
  const a = arte(dados.semente, dados.especie.id);
  const id = `c${hash(`${dados.semente}|${dados.especie.id}|${estado}|${dados.numero}`).toString(36)}`;
  const [c1, c2] = cascoDe({ semente: dados.semente, especie: dados.especie, estado });
  const W = LARGURA_CARTUCHO, H = ALTURA_CARTUCHO, u = 4;
  const relevo = H * 0.24, ry0 = relevo + u, ry1 = H - 7.2 * u, rw = W * 0.84, rx0 = (W - rw) / 2;
  const pad = 1.2 * u, iw = rw - 2 * pad, ih = ry1 - ry0 - 2 * pad;
  const lw = Math.min(iw, ih * 200 / 190), lh = lw * 190 / 200;      // o SVG do rótulo encaixa como no app (meet)
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(caber(String(dados.materia || '').trim() || dados.roteiro, 60))}">`);
  out.push(`<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>`);
  const r1 = 0.6 * u, r2 = 1.4 * u;
  out.push(`<path d="M${r1} 0 H${W - r1} Q${W} 0 ${W} ${r1} V${H - r2} Q${W} ${H} ${W - r2} ${H} H${r2} Q0 ${H} 0 ${H - r2} V${r1} Q0 0 ${r1} 0Z" fill="url(#${id}g)"/>`);
  out.push(`<path d="M2 ${H - r2} V${r1 + 1} Q2 2 ${r1 + 1} 2 H${W - r1 - 1}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>` +
    `<path d="M${W - 2} ${r1 + 2} V${H - r2} Q${W - 2} ${H - 2} ${W - r2} ${H - 2} H${r2}" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2.5"/>`);
  // frisos e FLIPKIN em relevo
  for (let y = relevo * 0.22; y < relevo * 0.82; y += 2 * u) {
    out.push(`<rect x="${W * 0.03}" y="${y.toFixed(1)}" width="${W * 0.94}" height="${0.55 * u}" fill="rgba(0,0,0,.16)"/><rect x="${W * 0.03}" y="${(y + 0.55 * u).toFixed(1)}" width="${W * 0.94}" height="${0.25 * u}" fill="rgba(255,255,255,.25)"/>`);
  }
  const pw = 13.5 * 3.2 * u * 0.62 + 10 * u, ph = 3.2 * u + 3.2 * u;
  out.push(`<rect x="${(W - pw) / 2 - 1.4 * u}" y="${relevo / 2 - ph / 2 - 1.4 * u}" width="${pw + 2.8 * u}" height="${ph + 2.8 * u}" rx="${ph}" fill="${c2}"/>` +
    `<rect x="${(W - pw) / 2}" y="${relevo / 2 - ph / 2}" width="${pw}" height="${ph}" rx="${ph / 2}" fill="rgba(0,0,0,.06)" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/>` +
    `<text x="${W / 2 + 1}" y="${relevo / 2 + 1.1 * u + 1}" text-anchor="middle" font-family="${PIXEL}" font-size="${3.2 * u}" letter-spacing="${0.12 * 3.2 * u}" fill="rgba(255,255,255,.5)">FLIPKIN</text>` +
    `<text x="${W / 2}" y="${relevo / 2 + 1.1 * u}" text-anchor="middle" font-family="${PIXEL}" font-size="${3.2 * u}" letter-spacing="${0.12 * 3.2 * u}" fill="rgba(0,0,0,.3)">FLIPKIN</text>`);
  // rótulo rebaixado
  out.push(`<rect x="${rx0}" y="${ry0}" width="${rw}" height="${ry1 - ry0}" rx="${0.8 * u}" fill="rgba(0,0,0,.14)" stroke="rgba(0,0,0,.22)" stroke-width="1.5"/>`);
  const conteudo = rotulo({ ...dados, estado }).replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 190" width="200" height="190"',
    `<svg x="${(rx0 + pad + (iw - lw) / 2).toFixed(2)}" y="${(ry0 + pad + (ih - lh) / 2).toFixed(2)}" width="${lw.toFixed(2)}" height="${lh.toFixed(2)}" viewBox="0 0 200 190"`);
  out.push(conteudo);
  // seta para baixo
  const sy = ry1 + 2 * u;
  out.push(`<path d="M${W / 2 - 3.4 * u + 1} ${sy + 1} H${W / 2 + 3.4 * u + 1} L${W / 2 + 1} ${sy + 3 * u + 1}Z" fill="rgba(255,255,255,.45)"/><path d="M${W / 2 - 3.4 * u} ${sy} H${W / 2 + 3.4 * u} L${W / 2} ${sy + 3 * u}Z" fill="rgba(0,0,0,.25)"/>`);
  out.push('</svg>');
  return out.join('');
}
