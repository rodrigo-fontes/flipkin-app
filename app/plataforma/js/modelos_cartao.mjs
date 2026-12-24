// FlipKin · 14 modelos de cartão de visitas (#1357). 90 × 50 mm, arquivo de 96 × 56 mm (sangria de 3 mm).
// Área segura do texto: x de 7 a 89, y de 7 a 49. Interface: modelos.mjs.
import { C, campo, PESSOA, CAMPOS_VERNIZ } from './modelos_base.mjs?v=52a6648';

const MEDIDAS = { unidade: 'mm', largura: 90, altura: 50, sangria: 3, forma: 'retangulo' };
const modelo = (id, nome, descricao, m) => ({
  id: `cartao-${id}`, tipo: 'cartao', nome, descricao, medidas: MEDIDAS, lados: ['frente', 'verso'], verniz: true, faca: false,
  campos: [...PESSOA, ...(m.semQr ? [] : [campo.qr]), ...(m.extras || []), CAMPOS_VERNIZ[0], ...(m._simbolo ? [CAMPOS_VERNIZ[1]] : [])], ...m,
});
const fundo = (k, cor) => k.R(0, 0, 96, 56, cor);
const nome = (d, k, x, y, s, cor, max, extra = {}) => k.T({ t: d.nome, x, y, s, f: 'russo', cor, max, min: 2.4, campo: 'nome', ...extra });
const cargo = (d, k, x, y, s, cor, max, extra = {}) => k.T({ t: d.cargo, x, y, s, f: 'pixel', cor, max, espaco: s * .14, alta: true, campo: 'cargo', ...extra });
// site em negrito, e-mail e telefone; linha vazia não deixa buraco. y = base da ÚLTIMA linha
function contatos(d, k, { x, y, passo = 5, s = 2.8, forte, cor, max = 58, f = 'inter', fb = 'interB', ancora }) {
  const l = [['site', d.site, forte, fb], ['email', d.email, cor, f], ['tel', d.tel, cor, f]].filter((i) => i[1].trim());
  return l.map(([c, t, tinta, fonte], i) => k.T({ t, x, y: y - (l.length - 1 - i) * passo, s, f: fonte, cor: tinta, max, campo: c, ancora })).join('');
}
const lema = (d, k, o) => (d.lema ? k.lema(o) : '');
const qr = (d, k, ...a) => (d.qr ? k.qr(...a) : '');
const lcd = (k, x, y, w, h) => k.R(x, y, w, h, C.lcd) + k.grade(x, y, w, h, 1);

const BARRAS4 = (k, mono) => k.barras(59, -4, 6.4, 9.6, 66, mono);
// lombadas da estante: [largura, altura, cor, enfeite, cor do enfeite]
const LOMBADAS = [[7.5, 34, C.az, 'f', C.papel], [5.5, 29, C.papel, 'p', C.indigo], [8.5, 37, C.co, 'g', C.am], [5, 31, C.roxo, 'f', C.lilas], [9, 27, C.am, 'p', C.noite2], [6, 35, C.papel, 'g', C.co], [7.5, 31, C.vd, 'f', C.papel], [5, 36, C.lilas, 'p', C.indigo]];
function estante(k, base, mono) {
  let x = 0, r = '';
  for (const [w, h, cor, e, c2] of LOMBADAS) {
    const y = base - h; r += k.R(x, y, w - .5, h, mono || cor);
    if (!mono) r += e === 'f' ? k.R(x, y + 3, w - .5, 1, c2) + k.R(x, y + 5, w - .5, .5, c2) + k.R(x, base - 7, w - .5, 1, c2)
      : e === 'g' ? k.R(x + w / 2 - 1.75, y + 5, 3, 13, c2) : k.R(x + w / 2 - .75, y + 4, 1, 1, c2) + k.R(x + w / 2 - .75, y + 6, 1, 1, c2) + k.R(x + w / 2 - .75, y + 8, 1, 1, c2);
    x += w;
  }
  return r;
}
const tombado = (k, base, mono) => `<g transform="translate(57 ${base}) rotate(-16)">${k.R(0, -33, 7, 33, mono || C.am)}${mono ? '' : k.R(0, -29, 7, 1, C.noite2) + k.R(0, -27, 7, .5, C.noite2) + k.R(0, -6, 7, 1, C.noite2)}</g>`;
const CEU = [[10, 10], [22, 46, 2], [31, 12], [42, 8], [47, 16, 2], [60, 48], [58, 7], [72, 6.5], [88, 47], [38, 49], [18, 17, 2], [87, 8]];
const parafuso = (k, x, y) => k.O(x, y, 1.5, '#0f0e22') + `<path d="M${x - .8} ${y - .8}l1.6 1.6M${x + .8} ${y - .8}l-1.6 1.6" stroke="${C.lilas}" stroke-opacity=".6" stroke-width=".35"/>`;

export const CARTOES = [
  modelo('original', 'Original', 'O cartão da gráfica, igual ao PDF aprovado', {
    extras: [campo.lema], _simbolo: [38.89, 12.145, .75], _corteClaro: ['frente'],
    _frente(d, k) {
      const [g1, f1] = k.linear(10, -10, 86, 66, [[0, '#14122b'], [.52, '#27215d'], [.82, '#5a43a8'], [1, '#b96779']]);
      const [g2, f2] = k.linear(0, -7.937, 0, 2.382, [[0, '#fff'], [.44, '#e9e6ff'], [.46, '#8f82ff'], [.72, '#c9c2ff'], [1, '#fff']]);
      const varre = Array.from({ length: 71 }, (_, i) => `M0 ${+(i * .79375).toFixed(4)}h96v.26458H0z`).join('');
      const w = (o, c) => k.marca(27.172 + o * .7874, 34.406 + o, 8.5, c, { barras: false });
      return g1 + g2 + fundo(k, f1) + k.D(varre, '#000', 'fill-opacity=".14"') + k.faixa(0, 51.5, 96, 4.5)
        + k.silhueta(39.79, 13.045, .75, C.co) + k.emblema(38.89, 12.145, .75) + w(1.2, C.co) + w(.6, C.indigo) + w(0, f2)
        + k.barras(60.232, 28.328, 1.5, 2.4, 6.6) + lema(d, k, { x: 22.82, y: 41.283, s: 2.2, espaco: .45, cor: C.am });
    },
    _verso: (d, k) => fundo(k, C.papel) + k.faixa(0, 0, 5.2, 56, false) + nome(d, k, 11, 12.965, 5.4, C.noite2, 76) + cargo(d, k, 11, 18.256, 2.6, C.co, 76, { espaco: .3 })
      + k.R(11, 21.68, 76, .3, C.indigo, 'fill-opacity=".18"')
      + [['site', d.site, 'interB', C.noite2], ['email', d.email, 'inter', C.indigo], ['tel', d.tel, 'inter', C.indigo]].filter((l) => l[1].trim()).map(([c, t, f, cor], i) => k.T({ t, x: 11, y: 27.517 + i * 5.2915, s: 2.9, f, cor, max: d.qr ? 58 : 76, campo: c })).join('')
      + qr(d, k, 71.96, 33.58, 15, C.noite2),
    _verniz: (d, k, c) => k.marca(27.172, 34.406, 8.5, c, { barras: false }) + k.barras(60.232, 28.328, 1.5, 2.4, 6.6, c),
  }),
  modelo('barras', 'Barras', 'As quatro cores em tamanho grande', {
    extras: [campo.lema], _simbolo: [9, 9, .5], _corteClaro: ['frente', 'verso'],
    _frente: (d, k) => fundo(k, C.noite2) + BARRAS4(k) + k.emblema(9, 9, .5) + k.marca(8.6, 43, 7.4, C.papel, { barras: false }) + lema(d, k, { x: 8.6, y: 48, s: 1.75, espaco: .16, cor: C.lilas }),
    _verso: (d, k) => fundo(k, C.noite2) + k.barras(9.6, 9, 1.7, 2.6, 7.4) + nome(d, k, 8.6, 29, 6, C.papel, d.qr ? 56 : 80) + cargo(d, k, 8.6, 34, 2.3, C.am, d.qr ? 56 : 80)
      + contatos(d, k, { x: 8.6, y: 48, passo: 4.5, s: 2.7, forte: C.papel, cor: C.lilas, max: 56 }) + qr(d, k, 71, 32, 16, C.noite2, C.papel),
    _verniz: (d, k, c) => BARRAS4(k, c) + k.marca(8.6, 43, 7.4, c, { barras: false }),
  }),
  modelo('papel', 'Papel', 'Claro na frente, noite no verso', {
    extras: [campo.lema], _simbolo: [9, 19.4, .92], _corteClaro: ['verso'],
    _frente: (d, k) => fundo(k, C.papel) + k.emblema(9, 19.4, .92) + k.marca(35.5, 33.2, 8.6, C.indigo) + lema(d, k, { x: 34.2, y: 40, s: 1.85, espaco: .34, cor: C.co }),
    _verso: (d, k) => fundo(k, C.noite2) + k.faixa(0, 51.5, 96, 4.5) + nome(d, k, 9, 16, 5.6, C.papel, 78) + cargo(d, k, 9, 21.4, 2.4, C.am, 78)
      + contatos(d, k, { x: 9, y: 46, forte: C.papel, cor: C.lilas }) + qr(d, k, 72, 31, 14.5, C.noite2, C.papel),
    _verniz: (d, k, c) => k.marca(35.5, 33.2, 8.6, c, { mono: c }),
  }),
  modelo('lcd', 'LCD', 'A tela do console do app', {
    extras: [campo.lema], _simbolo: [33.6, 9, 1.2],
    _frente: (d, k) => lcd(k, 0, 0, 96, 56) + k.emblema(33.6, 9, 1.2, [C.lcdT, C.lcd]) + k.marca(31.8, 39, 6.6, C.lcdT, { mono: C.lcdT }) + lema(d, k, { x: 48, y: 46, s: 1.9, ancora: 'meio', cor: C.lcdT }),
    _verso: (d, k) => lcd(k, 0, 0, 96, 56) + k.R(0, 0, 96, 13, C.lcdT) + cargo(d, k, 9, 9.6, 2.5, C.lcd, 78) + nome(d, k, 9, 23.4, 5, C.lcdT, 78, { f: 'pixel' })
      + contatos(d, k, { x: 9, y: 47, s: 2.5, forte: C.lcdT, cor: C.lcdT, f: 'pixel', fb: 'pixel' }) + qr(d, k, 72, 32, 15, C.lcdT),
    _verniz: (d, k, c) => k.marca(31.8, 39, 6.6, c, { mono: c }),
  }),
  modelo('citacao', 'Citação', 'Uma frase na frente, com obra e autor', {
    extras: [campo.longo('frase', 'Frase', 'Ler é sonhar pela mão de outrem.', 120, { lado: 'frente' }), campo.texto('fonte', 'Autor e obra', 'Fernando Pessoa, Livro do Desassossego', 80, { lado: 'frente', ajuda: 'Citação sai sempre com autor e obra' })],
    _frente(d, k) {
      const p = k.P({ t: d.frase, x: 9, y: 24.5, s: 7.4, min: 4, max: 78, linhas: 3, entre: 1.04, f: 'livro', cor: C.noite2, campo: 'frase' });
      return fundo(k, C.papel) + k.T({ t: '“', x: 8.2, y: 22, s: 20, f: 'livroB', cor: C.co }) + p.svg + k.T({ t: d.fonte, x: 9, y: 47.3, s: 2.5, f: 'inter', cor: C.indigo, max: 48, campo: 'fonte' }) + k.marca(66, 47.4, 4.4, C.indigo);
    },
    _verso: (d, k) => fundo(k, C.papel) + k.R(0, 0, 96, 4.6, C.co) + nome(d, k, 9, 18.6, 7, C.noite2, 78, { f: 'livroB' }) + cargo(d, k, 9, 23.8, 2.3, C.coEsc, 78)
      + contatos(d, k, { x: 9, y: 47, forte: C.noite2, cor: C.indigo }) + qr(d, k, 72, 32, 15, C.noite2),
    _verniz: (d, k, c) => k.marca(66, 47.4, 4.4, c, { mono: c }) + k.T({ t: '“', x: 8.2, y: 22, s: 20, f: 'livroB', cor: c }),
  }),
  modelo('livro', 'Livro aberto', 'O símbolo sangrando na borda', {
    _simbolo: [8, 12, 4.4], _corteClaro: ['frente'],
    _frente: (d, k) => fundo(k, C.indigo) + k.emblema(8, 12, 4.4) + k.marca(9, 13.6, 5.4, C.papel),
    _verso: (d, k) => fundo(k, C.am) + nome(d, k, 9, 16.4, 6, C.noite2, 78) + cargo(d, k, 9, 21.8, 2.4, C.noite2, 78)
      + contatos(d, k, { x: 9, y: 47, forte: C.noite2, cor: C.noite2 }) + qr(d, k, 71.5, 31.5, 15.5, C.noite2),
    _verniz: (d, k, c) => k.marca(9, 13.6, 5.4, c, { mono: c }),
  }),
  modelo('estante', 'Estante', 'Lombadas nas cores da marca', {
    extras: [campo.lema], _corteClaro: ['frente'],
    _frente: (d, k) => fundo(k, C.noite2) + estante(k, 56) + tombado(k, 55.6) + k.marca(61, 15, 5.2, C.papel) + (d.lema ? k.lema({ t: 'SISTEMA PORTÁTIL', x: 86.4, y: 20.4, s: 1.8, ancora: 'fim', cor: C.lilas }) + k.lema({ t: 'DE LEITURA', x: 86.4, y: 23.4, s: 1.8, ancora: 'fim', cor: C.lilas }) : ''),
    _verso(d, k) {
      let x = 0; const pe = [...LOMBADAS, ...LOMBADAS].map(([w, h, c]) => { const a = 4 + (h % 4) * .7, r = x < 96 ? k.R(x, 56 - a, w - .4, a, c === C.papel ? C.indigo : c) : ''; x += w; return r; }).join('');
      return fundo(k, C.papel) + pe + nome(d, k, 9, 15.4, 5.8, C.noite2, 78) + cargo(d, k, 9, 20.6, 2.4, C.coEsc, 78) + contatos(d, k, { x: 9, y: 44, forte: C.noite2, cor: C.indigo }) + qr(d, k, 72.5, 29.5, 14.5, C.noite2);
    },
    _verniz: (d, k, c) => k.marca(61, 15, 5.2, c, { mono: c }) + estante(k, 56, c) + tombado(k, 55.6, c),
  }),
  modelo('cartucho', 'Cartucho', 'Etiqueta de jogo na frente, contatos no verso', {
    extras: [campo.texto('titulo', 'Título da etiqueta', 'Edição de bolso', 26, { lado: 'frente' })], _simbolo: null, _corteClaro: ['frente', 'verso'],
    _frente(d, k) {
      const sulcos = [0, 1, 2, 3].map((i) => k.R(0, 4.8 + i * 1.7, 96, .7, '#1f1c50')).join('');
      return fundo(k, '#3a3785') + sulcos + k.R(9.6, 14.6, 76.8, 36, '#1f1c50', 'rx="2"') + k.R(10, 14, 76, 36, C.papel, 'rx="2"')
        + k.recorte('M12 14h72a2 2 0 0 1 2 2v32a2 2 0 0 1-2 2h-72a2 2 0 0 1-2-2v-32a2 2 0 0 1 2-2z', k.R(48, 14, 38, 36, C.am) + `<g transform="translate(48 14)">${[0, 1, 2, 3, 4, 5].map((i) => k.R(0, i * 6, 38, 3, C.co, 'fill-opacity=".16"')).join('')}</g>` + k.icone('voxel', 50.4, 19.4, 24) + k.faixa(10, 47, 38, 3))
        + k.marca(14, 29, 5.6, C.indigo) + k.T({ t: d.titulo, x: 14, y: 36, s: 2.1, f: 'pixel', alta: true, espaco: .2, cor: C.coEsc, max: 31, campo: 'titulo' });
    },
    _verso(d, k) {
      const pinos = Array.from({ length: 14 }, (_, i) => k.R(7.6 + i * 5.9, 49, 4.1, 7, i % 2 ? '#f0bd22' : C.am)).join('');
      return fundo(k, C.noite2) + k.R(0, 47.6, 96, 8.4, C.noite) + pinos + nome(d, k, 9, 15.4, 5.8, C.papel, 78) + cargo(d, k, 9, 20.6, 2.4, C.am, 78)
        + contatos(d, k, { x: 9, y: 42, passo: 4.8, forte: C.papel, cor: C.lilas }) + qr(d, k, 73, 28, 13.5, C.noite2, C.papel);
    },
    _verniz: (d, k, c) => k.marca(14, 29, 5.6, c, { mono: c }) + k.D('M48 14h36a2 2 0 0 1 2 2v32a2 2 0 0 1-2 2h-36z', c),
  }),
  modelo('ficha', 'Ficha de biblioteca', 'Pautada, com carimbo de lido', {
    extras: [campo.longo('livros', 'Livros da ficha', 'Dom Casmurro\nIracema\nMensagem', 110, { lado: 'frente', ajuda: 'Um por linha, até três' }), campo.texto('carimbo', 'Carimbo', 'Lido', 10, { lado: 'frente' })],
    _frente(d, k) {
      const l = d.livros.split('\n').map((t) => t.trim()).filter(Boolean).slice(0, 3), pauta = [0, 1, 2, 3].map((i) => k.fio(0, 25 + i * 7.2, 96, 25 + i * 7.2, C.az, .22, .75)).join('');
      return fundo(k, C.papel) + pauta + k.fio(62, 17.8, 62, 56, C.co, .28, .8) + k.fio(0, 17.8, 96, 17.8, C.co, .4) + k.marca(9, 13.4, 5, C.indigo)
        + k.T({ t: 'FICHA DE LEITURA', x: 88, y: 12.6, s: 2.1, f: 'pixel', espaco: .25, ancora: 'fim', cor: C.coEsc })
        + l.map((t, i) => k.T({ t, x: 9, y: 23.6 + i * 7.2, s: 4.6, f: 'livro', cor: C.noite2, max: 50, campo: 'livros' })).join('')
        + (d.carimbo.trim() ? `<g transform="rotate(-9 76 35)"><rect x="65" y="28.4" width="22" height="13" rx="1.2" fill="none" stroke="${C.co}" stroke-width=".9"/><rect x="66.4" y="29.8" width="19.2" height="10.2" rx=".6" fill="none" stroke="${C.co}" stroke-width=".3"/>${k.T({ t: d.carimbo, x: 76, y: 37.4, s: 6.4, f: 'russo', alta: true, ancora: 'meio', cor: C.co, max: 17, campo: 'carimbo' })}</g>` : '');
    },
    _verso(d, k) {
      const rot = (t, y) => k.T({ t, x: 9, y, s: 1.75, f: 'pixel', espaco: .2, cor: C.coEsc });
      return fundo(k, C.papel) + [18.6, 27.4].map((y) => k.fio(0, y, 96, y, C.az, .22, .75)).join('') + k.fio(0, 5.2, 96, 5.2, C.co, .4) + rot('NOME', 10.4) + nome(d, k, 9, 16.8, 6, C.noite2, 78, { f: 'livroB' })
        + cargo(d, k, 9, 24.6, 2.3, C.indigo, 78) + rot('CONTATO', 33) + contatos(d, k, { x: 9, y: 47.4, passo: 4.6, s: 2.8, forte: C.noite2, cor: C.indigo }) + qr(d, k, 73, 32.6, 14.5, C.noite2);
    },
    _verniz: (d, k, c) => k.marca(9, 13.4, 5, c, { mono: c }) + (d.carimbo.trim() ? `<g transform="rotate(-9 76 35)"><rect x="65" y="28.4" width="22" height="13" rx="1.2" fill="none" stroke="${c}" stroke-width=".9"/>${k.T({ t: d.carimbo, x: 76, y: 37.4, s: 6.4, f: 'russo', alta: true, ancora: 'meio', cor: c, max: 17 })}</g>` : ''),
  }),
  modelo('console', 'Console', 'O cartão é o próprio console, com tela e botões', {
    extras: [campo.texto('tela', 'Texto da tela', 'Página 48', 16, { lado: 'frente' })], _simbolo: [34.8, 14, 1.1], _corteClaro: ['frente', 'verso'],
    _frente(d, k) {
      const dp = (x, y, c) => k.R(x - 2, y - 6, 4, 12, c, 'rx=".7"') + k.R(x - 6, y - 2, 12, 4, c, 'rx=".7"');
      return fundo(k, C.roxo) + k.R(0, 0, 96, 6.4, '#5f4cb8') + dp(14.2, 25.6, '#2b2168') + dp(14.2, 25, C.noite2) + [[84, 21.4], [77, 28.8]].map(([x, y]) => k.O(x, y + .6, 3.2, '#2b2168') + k.O(x, y, 3.2, C.am)).join('')
        + [0, 1, 2, 3].map((i) => `<g transform="translate(${77.6 + i * 2.4} 42) rotate(24)">${k.R(0, 0, .9, 6, '#2b2168', 'rx=".45"')}</g>`).join('') + [10.4, 15.6].map((x) => k.R(x, 43, 3.6, 1.3, C.noite2, 'rx=".65"')).join('')
        + k.R(24, 8, 48, 40, C.noite2, 'rx="2.4"') + lcd(k, 28, 11.4, 40, 30) + k.emblema(34.8, 14, 1.1, [C.lcdT, C.lcd])
        + k.T({ t: d.tela, x: 48, y: 38, s: 3, f: 'pixel', alta: true, ancora: 'meio', cor: C.lcdT, max: 36, campo: 'tela' }) + k.marca(41.6, 46, 2.6, C.papel);
    },
    _verso: (d, k) => fundo(k, C.roxo) + [[8.4, 8.4], [87.6, 8.4], [8.4, 47.6], [87.6, 47.6]].map((p) => parafuso(k, ...p)).join('') + k.R(13, 8, 70, 40, C.papel, 'rx="1.4"') + k.faixa(13, 24.4, 70, 1)
      + nome(d, k, 17, 15.8, 5, C.noite2, 62) + cargo(d, k, 17, 20.6, 2.1, C.coEsc, 62) + contatos(d, k, { x: 17, y: 44, passo: 4.8, s: 2.6, forte: C.noite2, cor: C.indigo, max: d.qr ? 44 : 62 }) + qr(d, k, 65, 29.6, 14.6, C.noite2),
    _verniz: (d, k, c) => k.R(28, 11.4, 40, 30, c) + [[84, 21.4], [77, 28.8]].map(([x, y]) => k.O(x, y, 3.2, c)).join('') + k.marca(41.6, 46, 2.6, c, { mono: c }),
  }),
  modelo('ceu', 'Céu de leitura', 'Livro iluminado sob estrelas de pixel', {
    extras: [campo.lema], _corteClaro: ['frente', 'verso'],
    _frente(d, k) {
      const [g, f] = k.radial(74, 32, 62, [[0, '#6a55c4'], [.42, '#37307c'], [1, C.noite]]);
      return g + fundo(k, f) + k.estrelas(CEU, C.am, .7) + k.icone('lume', 49, 11.4, 31) + k.marca(9, 28.6, 6.8, C.papel) + lema(d, k, { t: 'SISTEMA PORTÁTIL', x: 8.4, y: 35, s: 1.9, cor: C.am }) + lema(d, k, { t: 'DE LEITURA', x: 8.4, y: 38.2, s: 1.9, cor: C.am });
    },
    _verso: (d, k) => fundo(k, C.noite) + k.estrelas([[70, 8], [83, 24, 2], [88, 7], [58, 7], [70, 24], [62, 30], [88, 28]], C.am, .7) + nome(d, k, 9, 17, 6, C.papel, d.nome.length > 18 ? 78 : 58) + cargo(d, k, 9, 22.4, 2.4, C.am, 58)
      + contatos(d, k, { x: 9, y: 47, forte: C.papel, cor: C.lilas }) + qr(d, k, 72, 32, 14.5, C.noite2, C.papel),
    _verniz: (d, k, c) => k.marca(9, 28.6, 6.8, c, { mono: c }) + k.estrelas(CEU, c, .7),
  }),
  modelo('dobra', 'Página dobrada', 'Canto virado que mostra as quatro cores', {
    extras: [campo.lema], _simbolo: [9.4, 9, .62],
    _frente(d, k) {
      const canto = k.recorte('M96 14L54 56H96z', k.barras(66, 8, 7.4, 9.6, 52) + '');
      return fundo(k, C.papel) + k.D('M96 14L54 56H96z', C.noite2) + canto + k.D('M96 14L54 56L58.6 20.4Q59.4 14.4 65.4 14.2z', '#d9cfb2') + k.D('M96 14L54 56L58 22.2Q58.8 17 64 16.8z', C.creme)
        + k.emblema(9.4, 9, .62) + k.marca(8.6, 41, 7, C.indigo, { barras: false }) + lema(d, k, { x: 8.6, y: 46.6, s: 1.7, espaco: .12, cor: C.coEsc, max: 44 });
    },
    _verso: (d, k) => fundo(k, C.papel) + k.D('M0 0H16L0 16z', C.am) + k.D('M16 0L0 16L13.4 14.4Q15 14 15.2 12.4z', C.areia) + nome(d, k, 20, 14.4, 5.8, C.noite2, 68) + cargo(d, k, 20, 19.8, 2.4, C.coEsc, 68)
      + contatos(d, k, { x: 20, y: 47, forte: C.noite2, cor: C.indigo, max: d.qr ? 49 : 68 }) + qr(d, k, 73, 32.4, 14.6, C.noite2),
    _verniz: (d, k, c) => k.marca(8.6, 41, 7, c, { barras: false }) + k.recorte('M96 14L54 56H96z', k.barras(66, 8, 7.4, 9.6, 52, c)),
  }),
  modelo('letra', 'Letra gigante', 'O F do logo cortado pela borda', {
    _simbolo: null, _corteClaro: [],
    _frente: (d, k) => fundo(k, C.az) + `<g transform="translate(-2 67) skewX(-12)">${k.T({ t: 'F', x: 0, y: 0, s: 92, f: 'russo', cor: C.noite2 })}</g>` + k.marca(61.2, 47.4, 5.4, C.noite2, { mono: C.papel }),
    _verso: (d, k) => fundo(k, C.papel) + k.R(0, 0, 96, 28, C.az) + nome(d, k, 9, 17, 6.4, C.noite2, 78) + cargo(d, k, 9, 22.6, 2.4, C.noite2, 78)
      + contatos(d, k, { x: 9, y: 47, passo: 4.8, forte: C.noite2, cor: C.indigo }) + qr(d, k, 73, 32.6, 14.4, C.noite2),
    _verniz: (d, k, c) => `<g transform="translate(-2 67) skewX(-12)">${k.T({ t: 'F', x: 0, y: 0, s: 92, f: 'russo', cor: c })}</g>` + k.marca(61.2, 47.4, 5.4, c, { mono: c }),
  }),
  modelo('exlibris', 'Ex-líbris', 'Clássico e centrado, com moldura', {
    semQr: true, extras: [campo.texto('titulo', 'Texto do alto', 'Dos livros de', 24, { lado: 'frente' })], _simbolo: [40.8, 11.4, .6], _corteClaro: ['frente'],
    _frente(d, k) {
      const q = (m, w) => `<rect x="${m}" y="${m}" width="${96 - 2 * m}" height="${56 - 2 * m}" fill="none" stroke="${C.am}" stroke-width="${w}"/>`;
      return fundo(k, C.indigo) + q(7, .5) + q(8.3, .2) + [[7, 7], [89, 7], [7, 49], [89, 49]].map(([x, y]) => k.R(x - 1.3, y - 1.3, 2.6, 2.6, C.am)).join('') + k.emblema(40.8, 11.4, .6)
        + k.T({ t: d.titulo, x: 48, y: 28, s: 3.6, f: 'livro', ancora: 'meio', cor: C.lilas, max: 66, campo: 'titulo' }) + nome(d, k, 48, 35.8, 7.4, C.papel, 70, { f: 'livroB', ancora: 'meio' }) + k.marca(38.4, 45.2, 3.9, C.papel);
    },
    _verso: (d, k) => fundo(k, C.papel) + k.faixa(36, 8.6, 24, 1.1) + nome(d, k, 48, 19.4, 7, C.noite2, 76, { f: 'livroB', ancora: 'meio' }) + cargo(d, k, 48, 24.8, 2.3, C.coEsc, 76, { ancora: 'meio' })
      + contatos(d, k, { x: 48, y: 46, passo: 5, s: 2.9, forte: C.noite2, cor: C.indigo, max: 76, ancora: 'meio' }),
    _verniz: (d, k, c) => k.marca(38.4, 45.2, 3.9, c, { mono: c }) + nome(d, k, 48, 35.8, 7.4, c, 70, { f: 'livroB', ancora: 'meio' }),
  }),
];
