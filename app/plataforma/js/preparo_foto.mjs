// FlipKin · preparo da foto antes da leitura (Issue #1437). O leitor (tesseract) perde letras quando o texto está sobre fundo
// que não é papel branco: seleção cinza do Kindle, marca-texto colorido, sombra da dobra da página. Aqui o fundo de cada região
// é estimado (o claro mais perto, que não é tinta) e dividido da imagem: papel, seleção e marca-texto viram branco e só a letra
// continua escura. Lógica pura (cinza em Uint8Array), testada em node; a foto não é guardada em lugar nenhum.

// Estima o fundo: máximo por blocos (passa por cima do traço da letra), máximo na vizinhança, suavizado, esticado ao tamanho
// original por interpolação. `janela` (px) deve ser bem maior que a espessura do traço da letra.
export function estimarFundo(img, janela, minimo = false) {
  const { dados, largura, altura } = img;
  const s = Math.max(1, Math.floor(janela / 3)), gw = Math.ceil(largura / s), gh = Math.ceil(altura / s);
  const a = new Float32Array(gw * gh).fill(minimo ? 255 : 0);
  for (let y = 0; y < altura; y++) { const gy = (y / s) | 0; for (let x = 0; x < largura; x++) { const k = gy * gw + ((x / s) | 0), v = dados[y * largura + x]; if (minimo ? v < a[k] : v > a[k]) a[k] = v; } }
  const maxViz = (src, r) => {
    const tmp = new Float32Array(gw * gh), out = new Float32Array(gw * gh);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { let m = minimo ? 255 : 0; for (let i = Math.max(0, x - r); i <= Math.min(gw - 1, x + r); i++) m = minimo ? Math.min(m, src[y * gw + i]) : Math.max(m, src[y * gw + i]); tmp[y * gw + x] = m; }
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { let m = minimo ? 255 : 0; for (let j = Math.max(0, y - r); j <= Math.min(gh - 1, y + r); j++) m = minimo ? Math.min(m, tmp[j * gw + x]) : Math.max(m, tmp[j * gw + x]); out[y * gw + x] = m; }
    return out;
  };
  const suave = (src) => { const out = new Float32Array(gw * gh); for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { let t = 0, n = 0; for (let j = Math.max(0, y - 1); j <= Math.min(gh - 1, y + 1); j++) for (let i = Math.max(0, x - 1); i <= Math.min(gw - 1, x + 1); i++) { t += src[j * gw + i]; n++; } out[y * gw + x] = t / n; } return out; };
  const g = suave(maxViz(a, 1));
  const fundo = new Uint8Array(largura * altura);   // 1 byte por pixel (não 4): a foto ampliada é grande e o iPhone tem pouca memória
  for (let y = 0; y < altura; y++) {
    const fy = Math.min(gh - 1, Math.max(0, y / s - 0.5)), y0 = Math.floor(fy), y1 = Math.min(gh - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < largura; x++) {
      const fx = Math.min(gw - 1, Math.max(0, x / s - 0.5)), x0 = Math.floor(fx), x1 = Math.min(gw - 1, x0 + 1), tx = fx - x0;
      fundo[y * largura + x] = 0.5 + (g[y0 * gw + x0] * (1 - tx) + g[y0 * gw + x1] * tx) * (1 - ty) + (g[y1 * gw + x0] * (1 - tx) + g[y1 * gw + x1] * tx) * ty;
    }
  }
  return fundo;
}

// Estica o contraste de cada região: o fundo (claro mais perto) vira 255 e a tinta mais escura mais perto vira 0. Letra clara
// (seleção do Kindle com reflexo, marca-texto) fica tão escura quanto a de papel normal. Região sem tinta (contraste baixo) fica branca.
export function prepararParaLeitura(img, { janela, contrasteMin = 45 } = {}) {
  const { dados, largura, altura } = img;
  const j = janela || Math.max(9, Math.round(Math.max(largura, altura) / 100));
  const fundo = estimarFundo(img, j), tinta = estimarFundo(img, j * 3, true), saida = new Uint8Array(dados.length);
  for (let i = 0; i < dados.length; i++) {
    const c = fundo[i] - tinta[i];
    if (c < contrasteMin) { saida[i] = 255; continue; }
    saida[i] = Math.max(0, Math.min(255, ((dados[i] - tinta[i]) / c) * 255));
  }
  return { dados: saida, largura, altura };
}

// Amplia a imagem em `k` vezes (interpolação bilinear). Letra pequena (foto de 800 px) só é lida bem com altura de uns 25 px.
export function ampliar(img, k) {
  const { dados, largura, altura } = img;
  if (k <= 1) return img;
  const w = Math.round(largura * k), h = Math.round(altura * k), saida = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const fy = Math.min(altura - 1, Math.max(0, (y + 0.5) / k - 0.5)), y0 = Math.floor(fy), y1 = Math.min(altura - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < w; x++) {
      const fx = Math.min(largura - 1, Math.max(0, (x + 0.5) / k - 0.5)), x0 = Math.floor(fx), x1 = Math.min(largura - 1, x0 + 1), tx = fx - x0;
      saida[y * w + x] = (dados[y0 * largura + x0] * (1 - tx) + dados[y0 * largura + x1] * tx) * (1 - ty) + (dados[y1 * largura + x0] * (1 - tx) + dados[y1 * largura + x1] * tx) * ty;
    }
  }
  return { dados: saida, largura: w, altura: h };
}

// Livro aberto em duas páginas: acha a calha (coluna do meio com quase nenhuma letra) e devolve a posição x dela, em px da
// imagem. Sem calha clara (página única, Kindle), devolve null. Letra = muitas trocas claro/escuro ao longo da coluna; a calha
// é sombra lisa, com poucas trocas, entre dois lados cheios de texto.
export function acharCalha(img) {
  const { dados, largura, altura } = img, passo = Math.max(1, Math.floor(Math.max(largura, altura) / 700));
  const cw = Math.floor(largura / passo), ch = Math.floor(altura / passo), trocas = new Float32Array(cw);
  for (let x = 0; x < cw; x++) {
    let ant = null, t = 0;
    for (let y = 0; y < ch; y++) { const v = dados[y * passo * largura + x * passo], b = ant === null ? v : ant; if (Math.abs(v - b) > 28) { t++; ant = v; } else if (ant === null) ant = v; }
    trocas[x] = t;
  }
  const suave = (x) => { let s = 0, n = 0; for (let i = Math.max(0, x - 3); i <= Math.min(cw - 1, x + 3); i++) { s += trocas[i]; n++; } return s / n; };
  const media = (a, b) => { let s = 0, n = 0; for (let x = Math.floor(cw * a); x < Math.floor(cw * b); x++) { s += suave(x); n++; } return n ? s / n : 0; };
  const esq = media(0.1, 0.38), dir = media(0.62, 0.9);
  if (esq < ch * 0.02 || dir < ch * 0.02) return null;
  let melhor = -1, menor = Infinity;
  for (let x = Math.floor(cw * 0.35); x <= Math.floor(cw * 0.65); x++) { const v = suave(x); if (v < menor) { menor = v; melhor = x; } }
  if (menor > Math.min(esq, dir) * 0.3) return null;
  return Math.round((melhor + 0.5) * passo);
}
