// FlipKin · imagem do progresso para compartilhar (Issue #364, escopo do beta). Desenhada no navegador (canvas), sem enviar nada
// ao servidor. Só números e o pet: nada de título, trecho ou capa de livro (docs/PRINCIPIOS.md, seção 2b).
import { avulsosNoPresente, contadasNoPresente } from './dados.js?v=fbf4f62';
import { t, num } from './textos.js?v=fbf4f62';

export const LARGURA_IMG = 1080, ALTURA_IMG = 1350;

// Cartão e imagem usam a contagem do servidor ou, em caches antigos, as sessões locais.
export function semanaDoRoteiro(E, roteiro) {
  const cont = contadasNoPresente(E);
  const p = roteiro.estado_app.painel || {};
  const av = cont ? cont.avulsas : avulsosNoPresente(E).semana;
  const dias = cont ? cont.para(roteiro.id) : (p.semana || []);
  const semana = av.map((v, i) => v + (dias[i] || 0));
  return { semana, hoje: cont ? semana[6] : (p.hojePaginas || 0) + av[6] };
}

// Os números da imagem, a partir do estado do app. Null quando não há roteiro para mostrar.
export function dadosDaImagem(E, roteiro) {
  if (!roteiro) return null;
  const p = roteiro.estado_app.painel || {}, sem = semanaDoRoteiro(E, roteiro).semana;
  const nome = String((E.pessoa && E.pessoa.nome) || '').trim().split(/\s+/)[0] || '';
  const m = E.meta_ano || null;
  return {
    nome, pct: Math.max(0, Math.min(100, Math.round((p.pct || 0) * 100))),
    livrosLidos: p.livrosLidos || 0, livrosTotal: p.livrosTotal || 0,
    paginasSemana: sem.reduce((a, b) => a + (b || 0), 0), sequencia: p.sequencia || 0,
    metaAno: m ? { tipo: m.tipo, feito: m.feito, meta: m.meta, ano: m.ano, pct: Math.min(100, Math.round((m.feito / m.meta) * 100)) } : null,
  };
}

// Texto que cabe: reduz o corpo até caber na largura.
function caber(c, texto, max, fonteDe, inicial) {
  let tam = inicial; c.font = fonteDe(tam);
  while (tam > 14 && c.measureText(texto).width > max) { tam -= 2; c.font = fonteDe(tam); }
  return tam;
}

// As cores da marca (as quatro barras do logotipo) e as da noite.
const AM = '#ffd23f', VD = '#4fae32', AZ = '#3aa6e8', CORAL = '#e85a3c', MARCA = [AM, VD, AZ, CORAL], LILAS = '#c9c2ff';

// Retângulo de cantos "escada", no estilo dos pontos do console.
function pxRect(c, x, y, w, h, r) { c.fillRect(x + r, y, w - 2 * r, r); c.fillRect(x, y + r, w, h - 2 * r); c.fillRect(x + r, y + h - r, w - 2 * r, r); }
// Acaso fixo (o mesmo cartão sai igual): os pontos de cor das laterais.
function sorteio(semente) { let x = (semente * 2654435761 + 12345) >>> 0; return () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; }

// Desenha em qualquer contexto 2D (o do canvas, ou um falso nos testes). pet: { buf, largura, altura } do motor de pets, ou null.
export function desenhar(c, d, pet) {
  const L = LARGURA_IMG, A = ALTURA_IMG, titulo = (n) => `${n}px "Russo One", system-ui, sans-serif`, corpo = (n) => `${n}px Inter, system-ui, sans-serif`, pixel = (n) => `${n}px Silkscreen, ui-monospace, monospace`;
  const g = c.createLinearGradient(0, 0, 0, A); g.addColorStop(0, '#1d1b3a'); g.addColorStop(1, '#2a2566');
  c.fillStyle = g; c.fillRect(0, 0, L, A);
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';

  // Poucos pontos de cor nas laterais, só para dar vida.
  const rnd = sorteio(d.livrosLidos * 31 + d.pct * 7 + d.sequencia + 1);
  for (let i = 0; i < 12; i++) {
    const x = Math.round((rnd() < 0.5 ? 20 + rnd() * 100 : 960 + rnd() * 90) / 6) * 6, y = Math.round((300 + rnd() * 460) / 6) * 6;
    c.fillStyle = MARCA[(rnd() * 4) | 0]; c.globalAlpha = 0.6; c.fillRect(x, y, 12, 12);
  }
  c.globalAlpha = 1;

  // Logotipo: palavra inclinada com sombra coral e as quatro barras coloridas.
  c.save(); c.transform(1, 0, -0.2126, 1, 80 + 22, 0);
  c.font = titulo(92); c.fillStyle = '#2e2b6e'; c.fillText('FlipKin', 8, 158); c.fillStyle = CORAL; c.fillText('FlipKin', 4, 154);
  const gw = c.createLinearGradient(0, 80, 0, 160); gw.addColorStop(0, '#ffffff'); gw.addColorStop(0.5, '#e9e6ff'); gw.addColorStop(0.52, '#a99dff'); gw.addColorStop(1, '#ffffff');
  c.fillStyle = gw; c.fillText('FlipKin', 0, 150);
  const lw = c.measureText('FlipKin').width;
  MARCA.forEach((cor, i) => { c.fillStyle = cor; c.fillRect(lw + 22 + i * 15, 82, 10, 70); });
  c.restore();
  if (d.nome) { const txt = t('app.compartilhar.de', { nome: d.nome }); c.fillStyle = LILAS; caber(c, txt, 520, corpo, 36); c.fillText(txt, 84, 214); }

  // O console: carcaça creme, telinha com o pet, setas e botões.
  const sw = 740, sx = (L - sw) / 2, sy = 244, sh = 558, k = 11;
  c.fillStyle = '#11102a'; pxRect(c, sx + 12, sy + 12, sw, sh, 24);
  c.fillStyle = '#e8e4d4'; pxRect(c, sx, sy, sw, sh, 24);
  c.fillStyle = '#d4cfbc'; c.fillRect(sx + 24, sy + sh - 14, sw - 48, 14);
  MARCA.forEach((cor, i) => { c.fillStyle = cor; c.fillRect(sx + sw - 130 + i * 24, sy + 30, 14, 26); });
  const lx = (L - (44 * k + 32)) / 2, ly = sy + 66;
  c.fillStyle = '#3b3a4a'; c.fillRect(lx - 8, ly - 8, 44 * k + 48, 32 * k + 48);
  c.fillStyle = '#c9cfa0'; c.fillRect(lx, ly, 44 * k + 32, 32 * k + 32);
  if (pet && pet.buf) {
    const px = pet.largura * k, x0 = lx + 16 + Math.round((44 * k - px) / 2), y0 = ly + 16;
    c.fillStyle = '#2f3a1f';
    for (let i = 0; i < pet.buf.length; i++) if (pet.buf[i]) c.fillRect(x0 + (i % pet.largura) * k, y0 + ((i / pet.largura) | 0) * k, k, k);
  }
  const cy = ly + 32 * k + 32 + 8 + 44;
  c.fillStyle = '#3b3a4a'; c.fillRect(sx + 70, cy - 8, 66, 22); c.fillRect(sx + 92, cy - 30, 22, 66);
  c.fillStyle = CORAL; pxRect(c, sx + sw - 166, cy - 14, 40, 40, 8); c.fillStyle = AZ; pxRect(c, sx + sw - 110, cy - 28, 40, 40, 8);
  c.fillStyle = '#e8e4d4'; c.font = pixel(18); c.textAlign = 'center'; c.fillText('A', sx + sw - 146, cy + 12); c.fillText('B', sx + sw - 90, cy - 2); c.textAlign = 'left';

  // O avanço: porcentagem grande e barra de blocos nas cores da marca.
  c.fillStyle = '#ffffff'; c.font = titulo(124); c.textAlign = 'center';
  c.fillStyle = '#11102a'; c.fillText(`${d.pct}%`, L / 2 + 6, 926); c.fillStyle = '#ffffff'; c.fillText(`${d.pct}%`, L / 2, 920);
  c.fillStyle = LILAS; c.font = corpo(32);
  c.fillText(t('app.compartilhar.do_roteiro', { lidos: num(d.livrosLidos), total: num(d.livrosTotal) }), L / 2, 964); c.textAlign = 'left';
  const N = 20, gap = 6, bwid = (L - 160 - gap * (N - 1)) / N, cheios = d.pct / 100 * N;
  for (let i = 0; i < N; i++) {
    const x = 80 + i * (bwid + gap), f = Math.max(0, Math.min(1, cheios - i));
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(Math.round(x), 988, Math.round(bwid), 36);
    if (f > 0) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(x), 988, Math.max(4, Math.round(bwid * f)), 36); }
  }

  // Dois números, sem caixas: páginas da semana e dias seguidos.
  const ty = 1060, metade = L / 2;
  c.textAlign = 'center';
  for (const [x, v, rot, cor] of [[metade - 230, d.paginasSemana, t('app.compartilhar.paginas_semana'), AM], [metade + 230, d.sequencia, t('app.compartilhar.sequencia'), CORAL]]) {
    c.fillStyle = cor; c.font = titulo(84); c.fillText(num(v), x, ty + 70);
    c.fillStyle = LILAS; const r = rot.toLocaleUpperCase(); caber(c, r, 400, pixel, 20); c.fillText(r, x, ty + 116);
  }
  c.textAlign = 'left';
  if (d.metaAno) { c.textAlign = 'center'; c.fillStyle = '#8fd97a'; c.font = corpo(30); c.fillText(t('app.compartilhar.meta_ano', { ano: d.metaAno.ano, pct: d.metaAno.pct }), metade, ty + 190); c.textAlign = 'left'; }
  c.fillStyle = '#8f89d6'; c.font = pixel(24); c.textAlign = 'center';
  c.fillText('FLIPKIN.COM.BR', L / 2, A - 32);
  MARCA.forEach((cor, i) => { c.fillStyle = cor; c.fillRect(i * (L / 4), A - 14, L / 4, 14); });
}

// No navegador: desenha num canvas e devolve o PNG (Blob).
export async function gerarPng(d, pet, doc = globalThis.document) {
  // Espera as fontes da marca, senão o canvas desenha com a reserva.
  try { if (doc.fonts) await Promise.all(['92px "Russo One"', '20px Silkscreen', '30px Inter'].map((f) => doc.fonts.load(f, 'FlipKin 0123456789 ÁÇ'))); } catch (e) { /* segue com o que houver */ }
  const cv = doc.createElement('canvas'); cv.width = LARGURA_IMG; cv.height = ALTURA_IMG;
  desenhar(cv.getContext('2d'), d, pet);
  return new Promise((ok, erro) => cv.toBlob((b) => (b ? ok(b) : erro(new Error('png'))), 'image/png'));
}

// Abre a folha de compartilhar do aparelho, ou baixa o arquivo. Devolve 'compartilhou', 'baixou' ou 'cancelou'.
export async function compartilharPng(blob, nome = 'flipkin-progresso.png', nav = globalThis.navigator, doc = globalThis.document) {
  const arquivo = new File([blob], nome, { type: 'image/png' });
  if (nav && nav.canShare && nav.canShare({ files: [arquivo] })) {
    try { await nav.share({ files: [arquivo] }); return 'compartilhou'; } catch (e) { if (e && e.name === 'AbortError') return 'cancelou'; }
  }
  const url = URL.createObjectURL(blob), a = doc.createElement('a');
  a.href = url; a.download = nome; doc.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'baixou';
}
