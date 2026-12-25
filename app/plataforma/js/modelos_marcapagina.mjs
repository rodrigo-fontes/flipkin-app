// FlipKin · 8 modelos de marca-páginas (#1357). 50 × 150 mm, arquivo de 56 × 156 mm (sangria de 3 mm).
// Todos aceitam qualquer um dos quatro versos de anotar. O furo da fita fica em x 28, y 12, raio 2,6 (só uma marca na arte).
import { C, F4, campo } from './modelos_base.mjs?v=8b78d77';

const MEDIDAS = { unidade: 'mm', largura: 50, altura: 150, sangria: 3, forma: 'retangulo' };
const FRASE = 'Leia e estude mais, se divertindo.';
const VERSO = campo.escolha('verso', 'O que vai no verso', [['parei', 'Onde parei'], ['livros', 'Livros do ano'], ['dias', '30 dias de leitura'], ['notas', 'Palavras e ideias']], { lado: 'verso' });
const frase = (padrao = FRASE, max = 120) => campo.longo('frase', 'Frase', padrao, max, { lado: 'frente' });
const fonte = campo.texto('fonte', 'Autor e obra', 'Fernando Pessoa, Livro do Desassossego', 80, { lado: 'frente', ajuda: 'Citação sai sempre com autor e obra' });
const modelo = (id, nome, descricao, m) => ({
  id: `marcapagina-${id}`, tipo: 'marcapagina', nome, descricao, medidas: MEDIDAS, lados: ['frente', 'verso'], verniz: false, faca: false,
  campos: [...m.extras, VERSO, campo.site, campo.qr, campo.furo], _verso: verso, ...m,
});
const fundo = (k, cor) => k.R(0, 0, 56, 156, cor);
const furo = (d, k, cor) => (d.furo ? k.O(28, 12, 2.6, cor) : '');

// ---------- versos ----------
const rot = (k, t, x, y) => k.T({ t, x, y, s: 1.9, f: 'pixel', espaco: .15, cor: C.coEsc });
const linha = (k, x1, x2, y) => k.fio(x1, y, x2, y, C.indigo, .25, .4);
const VERSOS = {
  parei: ['Onde parei', (k) => rot(k, 'DIA', 8, 35) + rot(k, 'PÁGINA', 24, 35) + Array.from({ length: 13 }, (_, i) => linha(k, 8, 20, 43 + i * 6.6) + linha(k, 24, 48, 43 + i * 6.6)).join('')],
  livros: ['Livros do ano', (k) => Array.from({ length: 12 }, (_, i) => k.T({ t: String(i + 1), x: 11, y: 38.4 + i * 7.6, s: 2.4, f: 'pixel', ancora: 'fim', cor: C.coEsc }) + linha(k, 13.5, 48, 39 + i * 7.6)).join('')],
  dias: ['30 dias de leitura', (k) => k.P({ t: 'Pinte um quadradinho por dia em que você leu.', x: 8, y: 34, s: 2.6, max: 40, linhas: 2, entre: 1.3, f: 'inter', cor: C.indigo }).svg
    + Array.from({ length: 30 }, (_, i) => { const x = 8 + (i % 5) * 8.2, y = 43 + Math.floor(i / 5) * 13; return `<rect x="${x + .2}" y="${y + .2}" width="6.8" height="6.8" fill="#fff" stroke="${F4[Math.floor(i / 5) % 4]}" stroke-width=".6"/>` + k.T({ t: String(i + 1), x: x + 3.6, y: y + 10, s: 1.9, f: 'pixel', ancora: 'meio', cor: C.noite2 }); }).join('')],
  notas: ['Palavras e ideias', (k) => rot(k, 'PALAVRA NOVA', 8, 35) + Array.from({ length: 5 }, (_, i) => linha(k, 8, 48, 43 + i * 7)).join('') + rot(k, 'IDEIA PARA GUARDAR', 8, 82) + Array.from({ length: 5 }, (_, i) => linha(k, 8, 48, 90 + i * 7)).join('')],
};
function verso(d, k) {
  const [titulo, corpo] = VERSOS[d.verso];
  return fundo(k, C.papel) + furo(d, k, '#d9d3bf') + k.T({ t: titulo, x: 8, y: 27, s: 4.6, max: 40, f: 'russo', cor: C.noite2 }) + corpo(k) + (d.qr ? k.qr(8, 131, 13, C.noite2) : '')
    + k.T({ t: 'Leia no FlipKin', x: d.qr ? 24 : 8, y: 137, s: 2.6, f: 'interB', cor: C.noite2 }) + k.T({ t: d.site, x: d.qr ? 24 : 8, y: 141, s: 2.2, max: d.qr ? 25 : 40, min: 1.7, f: 'inter', cor: C.indigo, campo: 'site' });
}

// livro deitado da pilha: título na lombada
const PILHA = [[5, 46, 14, C.co, C.noite2], [9, 38, 9, C.am, C.noite2], [4, 44, 12, C.az, C.noite2], [8, 42, 9, C.papel, C.indigo], [3, 47, 11, C.vd, C.noite2], [7, 40, 10, C.lilas, C.noite2]];

export const MARCAPAGINAS = [
  modelo('registro', 'Onde parei', 'As barras na frente, dia e página no verso', {
    extras: [frase()], _corteClaro: ['frente'],
    _frente: (d, k) => fundo(k, C.noite2) + k.barras(24.6, 92, 6.4, 9.4, 70) + furo(d, k, C.noite) + k.emblema(8, 24, .95) + k.marca(8, 54, 7.2, C.papel, { barras: false })
      + k.P({ t: d.frase, x: 8, y: 64, s: 4, min: 3, max: 40, linhas: 5, entre: 1.3, f: 'nunito', cor: C.lilas, campo: 'frase' }).svg,
  }),
  modelo('citacao', 'Citação', 'Frase grande sobre papel, com obra e autor', {
    extras: [frase('Ler é sonhar pela mão de outrem.', 280), fonte],
    _frente(d, k) {
      const p = k.P({ t: d.frase, x: 8, y: 52, s: 8.6, min: 3.6, max: 40, linhas: d.frase.length > 110 ? 14 : 8, entre: 1.08, f: 'livro', cor: C.noite2, campo: 'frase' });
      return fundo(k, C.papel) + furo(d, k, '#d9d3bf') + k.T({ t: '“', x: 7, y: 46, s: 27, f: 'livroB', cor: C.co }) + p.svg + k.R(8, p.fim + 6, 8, .7, C.co)
        + k.P({ t: d.fonte, x: 8, y: p.fim + 12, s: 2.8, min: 2.2, max: 40, linhas: 3, entre: 1.35, f: 'inter', cor: C.indigo, campo: 'fonte' }).svg + k.marca(8, 146, 5, C.indigo);
    },
  }),
  modelo('lcd', 'LCD', 'A tela do console do app', {
    extras: [frase()],
    _frente: (d, k) => k.R(0, 0, 56, 156, C.lcd) + k.grade(0, 0, 56, 156, 1) + furo(d, k, '#a9a585') + k.emblema(11, 40, 1.42, [C.lcdT, C.lcd])
      + k.P({ t: d.frase, x: 28, y: 82, s: 3.4, min: 2.4, max: 40, linhas: 7, entre: 1.6, f: 'pixel', ancora: 'meio', cor: C.lcdT, campo: 'frase' }).svg + k.marca(14.4, 142, 5.6, C.lcdT, { mono: C.lcdT }),
  }),
  modelo('pilha', 'Pilha de livros', 'Seus livros empilhados, com o título na lombada', {
    extras: [campo.longo('livros', 'Livros da pilha', 'Dom Casmurro\nIracema\nMensagem\nO Cortiço\nOs Maias\nSenhora', 180, { lado: 'frente', ajuda: 'Um por linha, até seis' }), campo.texto('chamada', 'Chamada', 'Só mais um capítulo.', 40, { lado: 'frente' })], _corteClaro: ['frente'],
    _frente(d, k) {
      const l = d.livros.split('\n').map((t) => t.trim()).filter(Boolean).slice(0, 6); let y = 156;
      const pilha = l.map((t, i) => { const [x, w, h, cor, tinta] = PILHA[i]; y -= h; return k.R(x, y, w, h - .5, cor) + k.R(x + 2, y, .8, h - .5, tinta, 'fill-opacity=".55"') + k.R(x + w - 2.8, y, .8, h - .5, tinta, 'fill-opacity=".55"') + k.T({ t, x: x + w / 2, y: y + (h - (i ? 0 : 3)) / 2 + 1.2, s: 3.9, max: w - 9, f: i % 2 ? 'livroB' : 'russo', ancora: 'meio', cor: tinta, campo: 'livros' }); }).join('');
      return fundo(k, C.indigo) + furo(d, k, C.noite) + k.marca(8.6, 34, 7, C.papel) + k.P({ t: d.chamada, x: 8, y: 44, s: 4.4, max: 40, linhas: 3, entre: 1.25, f: 'nunito', cor: C.am, campo: 'chamada' }).svg + pilha + (l.length ? k.emblema(18, y - 15.6, .9) : '');
    },
  }),
  modelo('ceu', 'Céu de leitura', 'Livro iluminado sob estrelas de pixel', {
    extras: [frase('Cada capítulo, uma luz acesa.')], _corteClaro: ['frente'],
    _frente(d, k) {
      const [g, f] = k.radial(28, 104, 86, [[0, '#6a55c4'], [.45, '#37307c'], [1, C.noite]]);
      return g + fundo(k, f) + k.estrelas([[10, 22], [44, 28, 2], [20, 33], [36, 20], [30, 70], [46, 76, 2], [12, 74, 2], [8, 84], [48, 128], [9, 126, 2], [30, 130]], C.am, .9) + furo(d, k, C.noite)
        + k.icone('lume', 28 - k.iconeLargura('lume', 32) / 2, 86, 32) + k.P({ t: d.frase, x: 28, y: 61, s: 5, min: 3, max: 40, linhas: 5, entre: 1.25, base: 'fim', f: 'nunito', ancora: 'meio', cor: C.papel, campo: 'frase' }).svg + k.marca(12.4, 143, 6.4, C.papel);
    },
  }),
  modelo('console', 'Console', 'Um console de bolso inteiro, com a frase na tela', {
    extras: [frase('Você está na página 48. Continue?', 60)], _corteClaro: ['frente'],
    _frente(d, k) {
      const dp = (x, y, c) => k.R(x - 2.6, y - 8, 5.2, 16, c, 'rx=".9"') + k.R(x - 8, y - 2.6, 16, 5.2, c, 'rx=".9"');
      return fundo(k, C.co) + k.R(0, 0, 56, 20, '#f2745a') + furo(d, k, C.noite2) + k.R(7, 25, 42, 48, C.noite2, 'rx="3"') + k.R(11, 30, 34, 36, C.lcd) + k.grade(11, 30, 34, 36, 1)
        + k.emblema(21.4, 33, .55, [C.lcdT, C.lcd]) + k.P({ t: d.frase, x: 28, y: 48.4, s: 2.7, min: 1.9, max: 30, linhas: 4, entre: 1.55, f: 'pixel', ancora: 'meio', cor: C.lcdT, campo: 'frase' }).svg + k.R(27, 62.4, 2, 1, C.lcdT)
        + k.marca(20.6, 71, 3, C.papel) + dp(17, 95.8, C.coEsc) + dp(17, 95, C.noite2) + [[46, 90], [37.6, 99]].map(([x, y]) => k.O(x, y + .8, 4.2, C.coEsc) + k.O(x, y, 4.2, C.am)).join('')
        + [17, 31].map((x) => k.R(x, 119, 8, 2.6, C.noite2, 'rx="1.3"')).join('') + [0, 1, 2, 3, 4].map((i) => `<g transform="translate(${33.6 + i * 3.4} 133) rotate(24)">${k.R(0, 0, 1.3, 11, C.coEsc, 'rx=".65"')}</g>`).join('');
    },
  }),
  modelo('presente', 'Para presente', 'Espaço para escrever de quem e para quem', {
    extras: [campo.texto('titulo', 'Título', 'Este livro é para você', 40, { lado: 'frente' }), campo.texto('para', 'Para', '', 24, { lado: 'frente', ajuda: 'Vazio deixa a linha para escrever à mão' }), campo.texto('de', 'De', '', 24, { lado: 'frente' })],
    _frente(d, k) {
      const l = (rotulo, t, y, c) => rot(k, rotulo, 8, y) + (t.trim() ? k.T({ t, x: 8, y: y + 8, s: 5.4, max: 40, f: 'livroB', cor: C.noite2, campo: c }) : '') + k.fio(8, y + 10, 48, y + 10, C.noite2, .3, .6);
      return fundo(k, C.papel) + k.R(0, 0, 56, 70, C.am) + k.R(24.4, 0, 7.2, 70, C.co) + k.R(0, 38, 56, 7.2, C.co) + k.D('M28 41.6L14 32V51.2zM28 41.6L42 32V51.2z', C.noite2) + k.R(24.6, 38.2, 6.8, 6.8, C.papel) + furo(d, k, C.noite2)
        + k.P({ t: d.titulo, x: 8, y: 82, s: 6.2, min: 4, max: 40, linhas: 3, entre: 1.1, f: 'russo', cor: C.indigo, campo: 'titulo' }).svg + l('PARA', d.para, 106, 'para') + l('DE', d.de, 122, 'de') + k.marca(8, 145.6, 4.6, C.indigo);
    },
  }),
  modelo('letras', 'Letras em pé', 'O nome da marca de ponta a ponta', {
    extras: [campo.texto('chamada', 'Chamada', 'Sistema portátil de leitura', 40, { lado: 'frente' })],
    _frente: (d, k) => fundo(k, C.az) + furo(d, k, C.papel) + `<g transform="translate(41 148) rotate(-90)">${k.marca(0, 0, 30.6, C.noite2, { barras: false })}</g>` + k.barras(19.6, 19.5, 2.5, 4, 0)
      + `<g transform="translate(50.6 148.4) rotate(-90)">${k.T({ t: d.chamada, x: 0, y: 0, s: 3, max: 116, espaco: .4, f: 'pixel', alta: true, cor: C.noite2, campo: 'chamada' })}</g>` + k.faixa(0, 0, 5.6, 156, false),
  }),
];
