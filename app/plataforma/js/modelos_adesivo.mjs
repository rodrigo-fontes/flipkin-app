// FlipKin · 7 modelos de adesivo (#1357). Sangria de 3 mm em todos; os que não são retângulo trazem a faca de corte à parte.
import { C, campo, circulo, retangulo } from './modelos_base.mjs?v=a6abd67';

const modelo = (id, nome, descricao, [largura, altura, forma], m) => ({
  id: `adesivo-${id}`, tipo: 'adesivo', nome, descricao, medidas: { unidade: 'mm', largura, altura, sangria: 3, forma }, lados: ['frente'], verniz: false, faca: !!m._faca, campos: m.extras, ...m,
});
// contorno de cantos macios a partir de pontos
function macio(p, r) {
  return p.map(([x, y], i) => {
    const [a, b] = p[(i + p.length - 1) % p.length], [c, e] = p[(i + 1) % p.length], d1 = Math.hypot(a - x, b - y), d2 = Math.hypot(c - x, e - y), q = Math.min(r, d1 / 2, d2 / 2);
    return `${i ? 'L' : 'M'}${(x + (a - x) * q / d1).toFixed(3)} ${(y + (b - y) * q / d1).toFixed(3)}Q${x.toFixed(3)} ${y.toFixed(3)} ${(x + (c - x) * q / d2).toFixed(3)} ${(y + (e - y) * q / d2).toFixed(3)}`;
  }).join('') + 'z';
}
// texto em arco, letra por letra. baixo: lê por baixo do círculo
function arco(k, { t, cx, cy, r, s, f, cor, espaco = 0, baixo = false, max = 300, campo: c }) {
  let corpo = s, e = espaco; const texto = t.trim().toLocaleUpperCase('pt-BR'), graus = (v) => v / r * 180 / Math.PI;
  const total = () => graus(k.largura(texto, f, corpo, e)); if (total() > max) { const q = Math.max(.62, max / total()); corpo *= q; e *= q; }
  if (total() > max * 1.01) k.P({ t: texto, x: 0, y: 0, s: corpo, min: corpo, max: max * r * Math.PI / 180, linhas: 1, f, cor, campo: c });
  let a = -total() / 2;
  return `<g role="img" aria-label="${texto.replace(/[&<>"]/g, '')}">` + [...texto].map((l) => { const w = k.largura(l, f, corpo), g = a + graus(w / 2); a += graus(w + e); if (l === ' ') return ''; const ang = baixo ? -g : g; return `<g transform="rotate(${ang.toFixed(2)} ${cx} ${cy})">${k.T({ t: l, x: cx - w / 2, y: baixo ? cy + r + corpo * .7 : cy - r, s: corpo, f, cor })}</g>`; }).join('') + '</g>';
}
const LIVRO = 2.59, LX = 6.9, LY = 7.4; // símbolo do adesivo recortado
const CONTORNO_LIVRO = macio([[-1.5, 11.6], [-.5, 11.6], [-.5, 1.4], [9.6, 1.4], [9.6, .5], [14.4, .5], [14.4, 1.4], [17.5, 1.4], [17.5, -1.5], [23.5, -1.5], [23.5, 1.4], [24.5, 1.4], [24.5, 11.6], [25.5, 11.6], [25.5, 17.5], [-1.5, 17.5]].map(([x, y]) => [LX + x * LIVRO, LY + y * LIVRO]), 2.4);

export const ADESIVOS = [
  modelo('redondo', 'Redondo', 'O símbolo e o nome sobre noite', [50, 50, 'redondo'], {
    extras: [], _faca: () => circulo(28, 28, 25),
    _frente: (d, k) => k.R(0, 0, 56, 56, C.papel) + k.O(28, 28, 22.6, C.noite2) + k.emblema(14.6, 15.4, 1.12) + k.marca(14.8, 42.8, 5.4, C.papel),
  }),
  modelo('selo', 'Selo de lido', 'Para colar no livro que você terminou', [40, 40, 'redondo'], {
    extras: [campo.texto('titulo', 'Palavra do meio', 'Lido', 8), campo.texto('volta', 'Texto em volta', 'Mais um para a estante', 30)], _faca: () => circulo(23, 23, 20),
    _frente(d, k) {
      return k.R(0, 0, 46, 46, C.co) + k.O(23, 23, 17.9, 'none', `stroke="${C.papel}" stroke-width=".6"`) + arco(k, { t: d.volta, cx: 23, cy: 23, r: 13.4, s: 2.7, f: 'pixel', espaco: .3, cor: C.papel, max: 250, campo: 'volta' })
        + k.T({ t: d.titulo, x: 23, y: 27, s: 10, max: 24, f: 'russo', alta: true, ancora: 'meio', cor: C.papel, campo: 'titulo' }) + k.marca(16.6, 35.6, 2.8, C.papel, { mono: C.papel });
    },
  }),
  modelo('livro', 'Livro recortado', 'O símbolo com faca no contorno', [70, 50, 'contorno'], {
    extras: [], _faca: () => CONTORNO_LIVRO,
    _frente: (d, k) => k.R(0, 0, 76, 56, C.noite2) + k.emblema(LX, LY, LIVRO),
  }),
  modelo('etiqueta', 'Este livro é de', 'Etiqueta de dono para a primeira página', [80, 50, 'retangulo'], {
    extras: [campo.texto('titulo', 'Título', 'Este livro é de', 26), campo.texto('dono', 'Nome', '', 40, { ajuda: 'Vazio deixa a linha para escrever à mão' }), campo.texto('recado', 'Recado', 'Se achou, me devolve?', 40)],
    _frente: (d, k) => k.R(0, 0, 86, 56, C.papel) + k.faixa(0, 0, 8, 56, false) + k.emblema(62, 8, .72) + k.T({ t: d.titulo, x: 14, y: 17, s: 5.6, max: 44, f: 'russo', cor: C.indigo, campo: 'titulo' })
      + k.T({ t: d.dono, x: 14, y: 31.6, s: 7, max: 64, f: 'livroB', cor: C.noite2, campo: 'dono' }) + k.fio(14, 34, 78, 34, C.noite2, .35, .6) + k.T({ t: d.recado, x: 14, y: 46.6, s: 3, max: 38, f: 'nunito', cor: C.coEsc, campo: 'recado' }) + k.marca(59.4, 46.8, 3.8, C.indigo),
  }),
  modelo('faixa', 'Faixa', 'Comprido, para notebook e caderno', [100, 25, 'retangulo'], {
    extras: [campo.lema], _corteClaro: ['frente'],
    _frente: (d, k) => k.R(0, 0, 106, 31, C.noite2) + k.barras(74, -3, 5, 7.6, 37) + k.emblema(8.4, 8.6, .82) + k.marca(33, d.lema ? 17.6 : 19.4, 9, C.papel, { barras: false }) + (d.lema ? k.lema({ x: 32, y: 23.4, s: 1.8, espaco: .1, cor: C.lilas, max: 37 }) : ''),
  }),
  modelo('console', 'Console', 'O console de bolso recortado, com texto na tela', [50, 70, 'contorno'], {
    extras: [campo.texto('tela', 'Texto da tela', 'Só mais um capítulo', 32)], _faca: () => retangulo(3, 3, 50, 70, 6),
    _frente(d, k) {
      const dp = (x, y, c) => k.R(x - 2, y - 6, 4, 12, c, 'rx=".7"') + k.R(x - 6, y - 2, 12, 4, c, 'rx=".7"');
      return k.R(0, 0, 56, 76, C.papel) + k.R(5, 5, 46, 66, C.roxo, 'rx="4.4"') + k.R(9, 9, 38, 32, C.noite2, 'rx="2"') + k.R(12.4, 12, 31.2, 23, C.lcd) + k.grade(12.4, 12, 31.2, 23, 1) + k.emblema(23.2, 14, .4, [C.lcdT, C.lcd])
        + k.P({ t: d.tela, x: 28, y: 25.6, s: 2.8, min: 1.9, max: 28, linhas: 3, entre: 1.4, f: 'pixel', alta: true, ancora: 'meio', cor: C.lcdT, campo: 'tela' }).svg + k.marca(21.6, 39.4, 2.6, C.papel)
        + dp(17, 53.6, '#2b2168') + dp(17, 53, C.noite2) + [[43, 50], [36, 56]].map(([x, y]) => k.O(x, y + .6, 3.1, '#2b2168') + k.O(x, y, 3.1, C.am)).join('') + [22, 29].map((x) => k.R(x, 65, 5, 1.6, C.noite2, 'rx=".8"')).join('');
    },
  }),
  modelo('cartucho', 'Cartucho', 'Etiqueta de jogo com o título que você quiser', [60, 60, 'contorno'], {
    extras: [campo.texto('titulo', 'Título', 'Minha biblioteca', 28), campo.escolha('cor', 'Cor da etiqueta', [['am', 'Amarela'], ['az', 'Azul'], ['vd', 'Verde'], ['co', 'Coral']])],
    _faca: () => macio([[3, 3], [63, 3], [63, 57], [57, 63], [9, 63], [3, 57]], 3),
    _frente(d, k) {
      const cor = C[d.cor];
      return k.R(0, 0, 66, 66, C.papel) + k.D(macio([[5, 5], [61, 5], [61, 56], [56, 61], [10, 61], [5, 56]], 2), '#3a3785') + [0, 1, 2, 3].map((i) => k.R(16, 8 + i * 1.8, 34, .8, '#1f1c50')).join('') + k.R(10, 18, 46, 38, cor, 'rx="2"')
        + k.icone('voxel', 33 - k.iconeLargura('voxel', 20) / 2, 20, 20) + k.D('M10 42h46v12a2 2 0 0 1-2 2h-42a2 2 0 0 1-2-2z', C.noite2) + k.T({ t: d.titulo, x: 33, y: 48.4, s: 4.4, max: 40, f: 'russo', ancora: 'meio', cor: C.papel, campo: 'titulo' }) + k.marca(27, 53.8, 2.4, C.papel);
    },
  }),
];
