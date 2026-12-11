// Cor da citação no mural (#1441): uma função só decide a cor que se vê (mural, folha, compartilhamento e e-mail).
// A coluna citacoes.cor guarda um dos 4 nomes antigos ou "#rrggbb"; qualquer outra coisa vira amarelo.
export const CORES_NOMES = ['amarelo', 'verde', 'rosa', 'azul'];
export const FITAS_HEX = { amarelo: '#ffd23f', verde: '#4fae32', rosa: '#ff6fae', azul: '#3aa6e8' };
export const PAPEL_CLARO = '#fdfaf0';
export const FUNDO_ESCURO = '#1d1b3a';
export const CONTRASTE_MIN = 3;
const HEX = /^#[0-9a-f]{6}$/;

export const ehHex = (v) => typeof v === 'string' && HEX.test(v.trim().toLowerCase());
export const corValida = (v) => CORES_NOMES.includes(v) || ehHex(v);

const canais = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const paraHex = (rgb) => '#' + rgb.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
export function luminancia(hex) {
  const [r, g, b] = canais(hex).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function razaoContraste(a, b) {
  const x = luminancia(a), y = luminancia(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
const passaNosDois = (hex) => razaoContraste(hex, PAPEL_CLARO) >= CONTRASTE_MIN && razaoContraste(hex, FUNDO_ESCURO) >= CONTRASTE_MIN;

function hexParaHsl(hex) {
  const [r, g, b] = canais(hex).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hslParaHex([h, s, l]) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return paraHex([(r + m) * 255, (g + m) * 255, (b + m) * 255]);
}
// Ajuste só de luminosidade (matiz e saturação ficam): vai do L original até a primeira que passa nos dois contrastes.
export function ajustarContraste(hex) {
  if (passaNosDois(hex)) return hex;
  const [h, s, l] = hexParaHsl(hex), claro = luminancia(hex) > 0.2;   // acima do meio: escurece; abaixo: clareia
  let ok = null;
  for (let i = 1; i <= 200; i++) {
    const nl = claro ? l - (l * i) / 200 : l + ((1 - l) * i) / 200, c = hslParaHex([h, s, nl]);
    if (passaNosDois(c)) { ok = c; break; }
  }
  if (ok) return ok;
  for (let L = 0; L <= 1.0001; L += 0.005) { const c = hslParaHex([h, s, L]); if (passaNosDois(c)) return c; }
  return '#7a6a3a';
}
// Devolve { cor, hex, nome, ajustada }: `cor` é o que se guarda (nome antigo ou #rrggbb minúsculo), `hex` é o que se pinta
// (os 4 nomes antigos mantêm o tom de sempre; o "#rrggbb" escolhido é ajustado), `nome` só existe para os 4 antigos.
export function normalizarCor(valor) {
  const v = typeof valor === 'string' ? valor.trim().toLowerCase() : '';
  if (CORES_NOMES.includes(v)) return { cor: v, hex: FITAS_HEX[v], nome: v, ajustada: false };
  if (HEX.test(v)) { const hex = ajustarContraste(v); return { cor: v, hex, nome: null, ajustada: hex !== v }; }
  return { cor: 'amarelo', hex: FITAS_HEX.amarelo, nome: 'amarelo', ajustada: false };
}
