// FlipKin · base dos modelos do Estúdio (#1357): cores, letras em curvas com medida real, logo, moldura e limpeza dos dados.
// Interface pública e documentação: modelos.mjs.
import { GLIFOS } from './admin_cartao_glifos.mjs?v=a80ded0';
import { GLIFOS_MODELOS, ICONES, QR_SITE } from './modelos_glifos.mjs?v=a80ded0';

export const C = {
  noite: '#14122b', noite2: '#1d1b3a', indigo: '#2e2b6e', roxo: '#4d3b9e', papel: '#fdfaf0', creme: '#f4f0e4', areia: '#e4dcc4',
  am: '#ffd23f', vd: '#4fae32', az: '#3aa6e8', co: '#e85a3c', coEsc: '#c23f26', lilas: '#c9c2ff', lcd: '#c9c5a3', lcdT: '#22241c', branco: '#ffffff',
};
export const F4 = [C.am, C.vd, C.az, C.co];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const n3 = (v) => +(+v).toFixed(3);

// ---------- campos ----------
const T = (id, rotulo, padrao, max, extra = {}) => ({ id, rotulo, tipo: 'texto', padrao, max, ...extra });
export const campo = {
  nome: T('nome', 'Nome', 'Seu Nome', 50, { lado: 'verso' }),
  cargo: T('cargo', 'Cargo', 'Seu cargo · FlipKin', 40, { lado: 'verso' }),
  email: { id: 'email', rotulo: 'E-mail', tipo: 'email', padrao: 'contato@flipkin.com.br', max: 60, lado: 'verso' },
  site: T('site', 'Site', 'www.flipkin.com.br', 50, { lado: 'verso' }),
  tel: T('tel', 'Telefone', '', 30, { lado: 'verso', ajuda: 'Opcional' }),
  qr: { id: 'qr', rotulo: 'QR Code do site oficial', tipo: 'liga', padrao: true, lado: 'verso' },
  lema: { id: 'lema', rotulo: 'Lema na frente', tipo: 'liga', padrao: true, lado: 'frente' },
  furo: { id: 'furo', rotulo: 'Marcar o furo da fita', tipo: 'liga', padrao: true },
  emblema: { id: 'emblema', rotulo: 'Símbolo do livro', tipo: 'liga', padrao: true },
  texto: T,
  longo: (id, rotulo, padrao, max, extra = {}) => ({ id, rotulo, tipo: 'longo', padrao, max, ...extra }),
  escolha: (id, rotulo, opcoes, extra = {}) => ({ id, rotulo, tipo: 'escolha', opcoes: opcoes.map(([i, r]) => ({ id: i, rotulo: r })), padrao: opcoes[0][0], ...extra }),
};
export const PESSOA = [campo.nome, campo.cargo, campo.email, campo.site, campo.tel];
export const CAMPOS_VERNIZ = [
  { id: 'verniz', rotulo: 'Verniz localizado na frente', tipo: 'liga', padrao: true, lado: 'frente' },
  campo.escolha('vernizArea', 'Onde vai o verniz', [['nome', 'Nome e barras'], ['simbolo', 'Mais o símbolo']], { lado: 'frente' }),
];

const camposDe = (m) => m.campos;
export const padroes = (m) => Object.fromEntries(camposDe(m).map((c) => [c.id, c.padrao]));
const IMAGEM = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
export function limparDados(m, dados) {
  const d = dados && typeof dados === 'object' ? dados : {};
  return Object.fromEntries(camposDe(m).map((c) => {
    const v = Object.hasOwn(d, c.id) ? d[c.id] : undefined;
    if (v === undefined || v === null) return [c.id, c.padrao];
    if (c.tipo === 'liga') return [c.id, v === true];
    if (c.tipo === 'escolha') return [c.id, c.opcoes.some((o) => o.id === v) ? v : c.padrao];
    if (c.tipo === 'imagem') return [c.id, typeof v === 'string' && IMAGEM.test(v) ? v : ''];
    // eslint-disable-next-line no-control-regex
    const limpo = String(v).normalize('NFC').replace(c.tipo === 'longo' ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]+/g, c.tipo === 'longo' ? '' : ' ');
    return [c.id, c.max ? [...limpo].slice(0, c.max).join('') : limpo];
  }));
}

// ---------- letras ----------
const FONTE = {
  russo: { t: GLIFOS.russo, css: "'Russo One',sans-serif", peso: 400 },
  pixel: { t: GLIFOS.silk, css: 'Silkscreen,monospace', peso: 400 },
  inter: { t: GLIFOS_MODELOS.inter500, css: 'Inter,sans-serif', peso: 500 },
  interB: { t: GLIFOS_MODELOS.inter700, css: 'Inter,sans-serif', peso: 700 },
  livro: { t: GLIFOS_MODELOS.crimson400, css: "'Crimson Pro',serif", peso: 400 },
  livroB: { t: GLIFOS_MODELOS.crimson700, css: "'Crimson Pro',serif", peso: 700 },
  nunito: { t: GLIFOS_MODELOS.nunito700, css: 'Nunito,sans-serif', peso: 700 },
};
// kerning invertido uma vez: { a: { b: ajuste } }
for (const f of Object.values(FONTE)) {
  f.k = {};
  for (const [a, linhas] of Object.entries(f.t.k || {})) { f.k[a] = {}; for (const [v, bs] of Object.entries(linhas)) for (const b of bs) f.k[a][b] = Number(v); }
}
const avancoDe = (f, c, prox) => (Object.hasOwn(f.t.g, c) ? f.t.g[c][0] : f.t.u * 0.6) + ((f.k[c] && f.k[c][prox]) || 0);
export function largura(t, fonte, s, espaco = 0) {
  const f = FONTE[fonte], l = [...t];
  return l.reduce((a, c, i) => a + avancoDe(f, c, l[i + 1]) * s / f.t.u + (i < l.length - 1 ? espaco : 0), 0);
}
const temGlifos = (t, fonte) => [...t].every((c) => Object.hasOwn(FONTE[fonte].t.g, c));
function curvas(t, fonte, s, x, y, espaco) {
  const f = FONTE[fonte], l = [...t], e = s / f.t.u; let cx = x;
  return l.map((c, i) => {
    const ini = cx; cx += avancoDe(f, c, l[i + 1]) * e + espaco;
    return f.t.g[c][1].replace(/(-?\d+) (-?\d+)/g, (_, a, b) => `${n3(ini + a * e)} ${n3(y + b * e)}`);
  }).join('');
}

// ---------- caixa de desenho: k ----------
let serie = 0;
const LINHAS = [[3, 6, 6], [3, 8, 5], [3, 10, 6], [15, 6, 6], [15, 8, 6], [15, 10, 4]];
const CONTORNO = 'M0 13h1V3h10V2h2v1h7V2h-1V1h1V0h1v1h1v1h-1v1h2v10h1v3H0z';

export function caixa(avisos = [], rotulos = {}) {
  const id = `m${(++serie).toString(36)}`; let sub = 0;
  const avisar = (cmp, aviso) => { if (!avisos.some((a) => a.aviso === aviso)) avisos.push({ campo: cmp || null, aviso }); };
  const nomeDe = (cmp) => rotulos[cmp] || 'Texto';
  const k = {
    id: () => `${id}-${++sub}`,
    largura,
    R: (x, y, w, h, f, extra = '') => `<rect x="${n3(x)}" y="${n3(y)}" width="${n3(w)}" height="${n3(h)}" fill="${esc(f)}"${extra ? ` ${extra}` : ''}/>`,
    D: (d, f, extra = '') => `<path d="${esc(d)}" fill="${esc(f)}"${extra ? ` ${extra}` : ''}/>`,
    O: (x, y, r, f, extra = '') => `<circle cx="${n3(x)}" cy="${n3(y)}" r="${n3(r)}" fill="${esc(f)}"${extra ? ` ${extra}` : ''}/>`,
    fio: (x1, y1, x2, y2, cor, w = .25, op = 1) => `<path d="M${n3(x1)} ${n3(y1)}L${n3(x2)} ${n3(y2)}" fill="none" stroke="${esc(cor)}" stroke-width="${w}" stroke-opacity="${op}"/>`,
    // uma linha: { t, x, y, s, f, cor, max?, min?, ancora?, espaco?, alta?, campo?, op? }
    T(o) {
      let t = String(o.t ?? '').replaceAll('…', '...').trim(); if (!t) return '';
      if (o.alta) t = t.toLocaleUpperCase('pt-BR');
      let { s, espaco = 0 } = o; const min = o.min ?? s * .6;
      if (o.max) {
        const w = largura(t, o.f, s, espaco);
        if (w > o.max) { const q = o.max / w; s = Math.max(min, s * q); espaco *= s / o.s; if (largura(t, o.f, s, espaco) > o.max * 1.004) avisar(o.campo, `${nomeDe(o.campo)}: texto longo demais para este modelo.`); }
      }
      const w = largura(t, o.f, s, espaco), x = o.ancora === 'meio' ? o.x - w / 2 : o.ancora === 'fim' ? o.x - w : o.x, op = o.op ? ` opacity="${o.op}"` : '';
      if (temGlifos(t, o.f)) return `<path role="img" aria-label="${esc(t)}" fill="${esc(o.cor)}"${op} d="${curvas(t, o.f, s, x, o.y, espaco)}"/>`;
      avisar(o.campo, `${nomeDe(o.campo)}: há um símbolo que não vira curva; a gráfica pode trocar a letra.`);
      return `<text x="${n3(x)}" y="${n3(o.y)}" font-family="${esc(FONTE[o.f].css)}" font-weight="${FONTE[o.f].peso}" font-size="${n3(s)}" letter-spacing="${n3(espaco)}" fill="${esc(o.cor)}"${op}>${esc(t)}</text>`;
    },
    // várias linhas: mede, quebra e diminui até caber em `linhas`. Devolve { svg, fim, s, n }; fim = base da última linha.
    P(o) {
      const { max, linhas = 4, entre = 1.2, espaco = 0 } = o, min = o.min ?? o.s * .55; let s = o.s, l;
      const bruto = String(o.t ?? '').trim(); if (!bruto) return { svg: '', fim: o.y, s, n: 0 };
      const t = o.alta ? bruto.toLocaleUpperCase('pt-BR') : bruto;
      const quebrar = (corpo) => { const r = []; for (const par of t.split('\n')) { let a = ''; for (const p of par.split(/\s+/).filter(Boolean)) { const j = a ? `${a} ${p}` : p; if (a && largura(j, o.f, corpo, espaco) > max) { r.push(a); a = p; } else a = j; } if (a) r.push(a); } return r; };
      const cabe = () => l.length <= linhas && l.every((x) => largura(x, o.f, s, espaco) <= max * 1.004);
      for (l = quebrar(s); !cabe() && s > min; l = quebrar(s)) s = Math.max(min, s * .96);
      if (!cabe()) { avisar(o.campo, `${nomeDe(o.campo)}: texto longo demais para este modelo.`); l = l.slice(0, linhas); }
      const y0 = o.base === 'meio' ? o.y - (l.length - 1) * s * entre / 2 : o.base === 'fim' ? o.y - (l.length - 1) * s * entre : o.y;
      return { svg: l.map((x, i) => k.T({ ...o, t: x, s, alta: false, max: undefined, y: y0 + i * s * entre })).join(''), ini: y0, fim: y0 + (l.length - 1) * s * entre, s, n: l.length };
    },
    // símbolo 24 × 16 em pixels. mono: [tinta, vazado]
    emblema(x, y, s, mono) {
      const [b, p, l, lo, e] = mono ? [mono[0], mono[1], mono[0], mono[0], mono[0]] : [C.az, C.papel, C.indigo, C.co, C.am], r = (a, q, w, h, f) => `<path fill="${esc(f)}" d="M${a} ${q}h${w}v${h}h-${w}z"/>`;
      const pag = mono ? r(1, 3, 10, 11, b) + r(2, 4, 8, 9, p) + r(13, 3, 10, 11, b) + r(14, 4, 8, 9, p) : r(1, 3, 10, 11, p) + r(13, 3, 10, 11, p);
      return `<g transform="translate(${n3(x)} ${n3(y)}) scale(${n3(s)})" shape-rendering="crispEdges">${r(0, 13, 24, 3, b)}${pag}${LINHAS.map((q) => r(q[0], q[1], q[2], 1, l)).join('')}${r(11, 2, 2, 13, lo)}${r(20, 0, 1, 3, e)}${r(19, 1, 3, 1, e)}</g>`;
    },
    silhueta: (x, y, s, cor) => `<path transform="translate(${n3(x)} ${n3(y)}) scale(${n3(s)})" fill="${esc(cor)}" d="${CONTORNO}"/>`,
    // nome inclinado e quatro barras, nas proporções do PDF. x,y = pé do F; s = corpo. largura total = s × 4,92
    marca(x, y, s, cor, { mono = null, barras = true } = {}) {
      const e = s / 8.5, nome = `<path role="img" aria-label="FlipKin" fill="${esc(cor)}" transform="translate(${n3(x)} ${n3(y)}) skewX(-12)" d="${curvas('FlipKin', 'russo', s, 0, 0, -.1 * e)}"/>`;
      return nome + (barras ? k.barras(x + 33.1 * e, y - 6.1 * e, 1.5 * e, 2.4 * e, 6.6 * e, mono) : '');
    },
    barras: (x, y, w, passo, h, mono = null) => `<g transform="translate(${n3(x)} ${n3(y)}) skewX(-12)">${F4.map((c, i) => `<path fill="${esc(mono || c)}" d="M${n3(i * passo)} 0h${n3(w)}v${n3(h)}h-${n3(w)}z"/>`).join('')}</g>`,
    faixa: (x, y, w, h, deitada = true) => F4.map((c, i) => (deitada ? k.R(x + i * w / 4, y, w / 4 + (i < 3 ? .02 : 0), h, c) : k.R(x, y + i * h / 4, w, h / 4 + (i < 3 ? .02 : 0), c))).join(''),
    qr: (x, y, t, cor, fundo) => `${fundo ? k.R(x - t * .1, y - t * .1, t * 1.2, t * 1.2, fundo, `rx="${n3(t * .06)}"`) : ''}<svg x="${n3(x)}" y="${n3(y)}" width="${n3(t)}" height="${n3(t)}" viewBox="0 0 25 25" shape-rendering="crispEdges"><path fill="${esc(cor)}" d="${QR_SITE}"/></svg>`,
    // símbolos 3D do press kit; h = altura
    icone(nome, x, y, h) { const { caixa: [a, b, w, t], svg } = ICONES[nome], u = k.id(); return `<svg x="${n3(x)}" y="${n3(y)}" width="${n3(h * w / t)}" height="${n3(h)}" viewBox="${a} ${b} ${w} ${t}">${svg.replaceAll('@@', `${u}-`)}</svg>`; },
    iconeLargura: (nome, h) => h * ICONES[nome].caixa[2] / ICONES[nome].caixa[3],
    // degradê: devolve [defs, url]. pontos em unidades do desenho
    linear(x1, y1, x2, y2, cores) { const u = k.id(); return [`<defs><linearGradient id="${u}" gradientUnits="userSpaceOnUse" x1="${n3(x1)}" y1="${n3(y1)}" x2="${n3(x2)}" y2="${n3(y2)}">${cores.map(([o, c, op = 1]) => `<stop offset="${o}" stop-color="${esc(c)}"${op < 1 ? ` stop-opacity="${op}"` : ''}/>`).join('')}</linearGradient></defs>`, `url(#${u})`]; },
    radial(cx, cy, r, cores) { const u = k.id(); return [`<defs><radialGradient id="${u}" gradientUnits="userSpaceOnUse" cx="${n3(cx)}" cy="${n3(cy)}" r="${n3(r)}">${cores.map(([o, c]) => `<stop offset="${o}" stop-color="${esc(c)}"/>`).join('')}</radialGradient></defs>`, `url(#${u})`]; },
    // recorte por caminho
    recorte(d, miolo) { const u = k.id(); return `<defs><clipPath id="${u}"><path d="${esc(d)}"/></clipPath></defs><g clip-path="url(#${u})">${miolo}</g>`; },
    // grade de pontos da tela do console
    grade(x, y, w, h, passo, cor = C.lcdT, op = .09) { let d = ''; for (let a = passo; a < w; a += passo) d += `M${n3(x + a)} ${n3(y)}V${n3(y + h)}`; for (let a = passo; a < h; a += passo) d += `M${n3(x)} ${n3(y + a)}H${n3(x + w)}`; return `<path d="${d}" fill="none" stroke="${esc(cor)}" stroke-opacity="${op}" stroke-width="${n3(passo * .12)}"/>`; },
    // estrelas em pixel, sempre no mesmo lugar
    estrelas(lista, cor, s) { return lista.map(([x, y, g = 1]) => { const q = s * g; return g > 1 ? k.D(`M${n3(x - q * .5)} ${n3(y - q * 1.5)}h${n3(q)}v${n3(q)}h${n3(q)}v${n3(q)}h-${n3(q)}v${n3(q)}h-${n3(q)}v-${n3(q)}h-${n3(q)}v-${n3(q)}h${n3(q)}z`, cor) : k.R(x, y, q, q, cor); }).join(''); },
    lema: (o) => k.T({ t: 'SISTEMA PORTÁTIL DE LEITURA', f: 'pixel', espaco: o.s * .2, ...o }),
  };
  return k;
}

export const retangulo = (x, y, w, h, r = 0) => (r ? `M${n3(x + r)} ${n3(y)}h${n3(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${n3(h - 2 * r)}a${r} ${r} 0 0 1 -${r} ${r}h-${n3(w - 2 * r)}a${r} ${r} 0 0 1 -${r} -${r}v-${n3(h - 2 * r)}a${r} ${r} 0 0 1 ${r} -${r}z` : `M${n3(x)} ${n3(y)}h${n3(w)}v${n3(h)}h-${n3(w)}z`);
export const circulo = (cx, cy, r) => `M${n3(cx - r)} ${n3(cy)}a${n3(r)} ${n3(r)} 0 1 0 ${n3(2 * r)} 0a${n3(r)} ${n3(r)} 0 1 0 -${n3(2 * r)} 0z`;

// ---------- moldura: a arte em cada vista ----------
const ROSA = '#ff2e88';
export function moldura(m, d, { lado, vista, rotulo, avisos }) {
  const { largura: l, altura: a, sangria: s, unidade } = m._medidas ? m._medidas(d) : m.medidas;
  const L = l + 2 * s, A = a + 2 * s, k = caixa(avisos || [], Object.fromEntries(m.campos.map((c) => [c.id, c.rotulo])));
  const reto = !m._faca, linha = reto ? retangulo(s, s, l, a) : m._faca(d);
  const abre = (vb, w, h, nome) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(n3).join(' ')}" width="${n3(w)}${unidade}" height="${n3(h)}${unidade}" role="img" aria-label="${esc(rotulo || nome)}">`;
  const inteiro = (nome, miolo) => `${abre([0, 0, L, A], L, A, nome)}${miolo}</svg>`;
  const nome = `${m.nome}${m.lados.length > 1 ? `, ${lado}` : ''}`;
  const arte = () => m[`_${lado}`](d, k);
  if (vista === 'faca') return inteiro(`Faca de corte: ${m.nome}`, `<path d="${linha}" fill="none" stroke="#ff00ff" stroke-width=".25"/>`);
  if (vista === 'mascara' || vista === 'verniz') {
    const area = (cor) => m._verniz(d, k, cor) + (d.vernizArea === 'simbolo' && m._simbolo ? k.silhueta(...m._simbolo, cor) : '');
    if (vista === 'mascara') return inteiro(`Máscara do verniz: ${m.nome}`, k.R(0, 0, L, A, '#fff') + area('#000') + marcas(L, A, s, '#000', .6));
    const u = k.id(), [gd, gu] = k.linear(0, 0, L, A, [[.3, '#fff', .1], [.46, '#fff', .8], [.6, '#fff', .1]]);
    return inteiro(`Verniz sobre a frente: ${m.nome}`, `${gd}<defs><mask id="${u}" maskUnits="userSpaceOnUse" x="0" y="0" width="${L}" height="${A}">${area('#fff')}</mask><filter id="${u}f" x="-10%" y="-10%" width="120%" height="120%"><feMorphology operator="dilate" radius=".35"/></filter></defs>${arte()}${k.R(0, 0, L, A, '#0b0a18', 'opacity=".62"')}<g filter="url(#${u}f)">${area(ROSA)}</g><g mask="url(#${u})">${arte()}${k.R(0, 0, L, A, gu)}</g>`);
  }
  if (vista === 'sangria') return inteiro(nome, `${arte()}<path d="M0 0H${L}V${A}H0Z${linha}" fill="#fff" fill-opacity=".22" fill-rule="evenodd"/><path d="${linha}" fill="none" stroke="${ROSA}" stroke-width=".3" stroke-dasharray="1.4 1"/>`);
  if (vista === 'arquivo') return inteiro(nome, arte() + (s && reto ? marcas(L, A, s, m._corteClaro && m._corteClaro.includes(lado) ? '#fff' : C.noite2, .45) : ''));
  return `${abre([s, s, l, a], l, a, nome)}${reto ? arte() : k.recorte(linha, arte())}</svg>`;
}
function marcas(L, A, s, cor, op) {
  const e = .26, c = s - 1, x2 = L - s, y2 = A - s;
  const v = (x, y) => `M${n3(x)} ${n3(y)}h${e}v${c}h-${e}z`, h = (x, y) => `M${n3(x)} ${n3(y)}h${c}v${e}h-${c}z`;
  return `<path fill="${esc(cor)}" fill-opacity="${op}" d="${v(s, 0)}${h(0, s)}${v(x2 - e, 0)}${h(L - c, s)}${v(s, A - c)}${h(0, y2 - e)}${v(x2 - e, A - c)}${h(L - c, y2 - e)}"/>`;
}
