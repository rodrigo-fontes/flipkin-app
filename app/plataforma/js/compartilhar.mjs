// FlipKin · imagem do progresso para compartilhar (Issue #364, escopo do beta). Desenhada no navegador (canvas), sem enviar nada
// ao servidor. Só números e o pet: nada de título, trecho ou capa de livro (docs/PRINCIPIOS.md, seção 2b).
import { t, num } from './textos.js?v=4c345c6';

export const LARGURA_IMG = 1080, ALTURA_IMG = 1350;

// Os números da imagem, a partir do estado do app. Null quando não há roteiro para mostrar.
export function dadosDaImagem(E, roteiro) {
  if (!roteiro) return null;
  const p = roteiro.estado_app.painel || {}, sem = p.semana || [];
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
  while (tam > 18 && c.measureText(texto).width > max) { tam -= 2; c.font = fonteDe(tam); }
  return tam;
}

// Desenha em qualquer contexto 2D (o do canvas, ou um falso nos testes). pet: { buf, largura, altura } do motor de pets, ou null.
export function desenhar(c, d, pet) {
  const L = LARGURA_IMG, A = ALTURA_IMG, titulo = (n) => `${n}px "Russo One", system-ui, sans-serif`, corpo = (n) => `${n}px Inter, system-ui, sans-serif`;
  const g = c.createLinearGradient(0, 0, 0, A); g.addColorStop(0, '#1d1b3a'); g.addColorStop(1, '#2a2566');
  c.fillStyle = g; c.fillRect(0, 0, L, A);
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  c.fillStyle = '#ffd23f'; c.font = titulo(64); c.fillText('FlipKin', 80, 140);
  c.fillStyle = '#c9c2ff'; c.font = corpo(34);
  if (d.nome) { caber(c, t('app.compartilhar.de', { nome: d.nome }), L - 160, corpo, 38); c.fillText(t('app.compartilhar.de', { nome: d.nome }), 80, 205); }
  // Pet em pontos, grande, no centro de cima.
  if (pet && pet.buf) {
    const k = 14, px = pet.largura * k, py = pet.altura * k, x0 = (L - px) / 2, y0 = 260;
    c.fillStyle = '#c9cfa0'; c.fillRect(x0 - 24, y0 - 24, px + 48, py + 48);
    c.fillStyle = '#2f3a1f';
    for (let i = 0; i < pet.buf.length; i++) if (pet.buf[i]) c.fillRect(x0 + (i % pet.largura) * k, y0 + ((i / pet.largura) | 0) * k, k, k);
  }
  const y = 260 + 32 * 14 + 24 + 140;
  c.fillStyle = '#ffffff'; c.font = titulo(120); c.textAlign = 'center';
  c.fillText(`${d.pct}%`, L / 2, y);
  c.fillStyle = '#c9c2ff'; c.font = corpo(34);
  c.fillText(t('app.compartilhar.do_roteiro', { lidos: num(d.livrosLidos), total: num(d.livrosTotal) }), L / 2, y + 56);
  c.textAlign = 'left';
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(80, y + 90, L - 160, 28);
  c.fillStyle = '#ffd23f'; c.fillRect(80, y + 90, Math.round((L - 160) * d.pct / 100), 28);
  // Números da semana e da sequência
  const base = y + 190, metade = L / 2;
  c.fillStyle = '#ffffff'; c.font = titulo(72);
  c.fillText(num(d.paginasSemana), 80, base); c.fillText(num(d.sequencia), metade + 20, base);
  c.fillStyle = '#c9c2ff'; c.font = corpo(30);
  c.fillText(t('app.compartilhar.paginas_semana'), 80, base + 46); c.fillText(t('app.compartilhar.sequencia'), metade + 20, base + 46);
  if (d.metaAno) {
    const ym = base + 120;
    c.fillStyle = '#ffffff'; c.font = corpo(34);
    c.fillText(t('app.compartilhar.meta_ano', { ano: d.metaAno.ano, pct: d.metaAno.pct }), 80, ym);
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(80, ym + 22, L - 160, 20);
    c.fillStyle = '#4fae32'; c.fillRect(80, ym + 22, Math.round((L - 160) * d.metaAno.pct / 100), 20);
  }
  c.fillStyle = '#8f89d6'; c.font = corpo(30); c.textAlign = 'center';
  c.fillText('flipkin.com.br', L / 2, A - 60);
}

// No navegador: desenha num canvas e devolve o PNG (Blob).
export function gerarPng(d, pet, doc = globalThis.document) {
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
