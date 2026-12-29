// FlipKin · motor dos pets: monta cada quadro da tela de pontos (44 × 32) para qualquer espécie, fase e animação.
// As espécies só desenham o corpo (especies.mjs); as animações são camadas comuns a todas, presas aos olhos ('e'),
// à boca ('m') e ao topo da cabeça de cada desenho, como o motor da Traça faz hoje.
// No canto de cima à esquerda, uma carinha (só os olhos, estilo japonês) mostra o sentimento atual.
// Relógio: 2 quadros por segundo; `t` conta os quadros desde o começo da animação.

export const LARGURA = 44, ALTURA = 32, CHAO = 30;
export const ANIMACOES = ['parado', 'dormindo', 'comer', 'ler', 'feliz', 'triste', 'evoluir'];
export const DURACAO = { parado: 12, dormindo: 12, comer: 10, ler: 12, feliz: 8, triste: 12, evoluir: 16 };   // quadros por volta

const LIVRO = ['######', '#..#.#', '#..#.#', '#..#.#', '######'];
const LIVRO_ABERTO = ['##.##', '#.#.#', '#.#.#', '#####'];
const LIVRO_VIRANDO = ['##..#', '#.#.#', '#.#.#', '#####'];
const CORACAO = ['.#.#.', '#####', '#####', '.###.', '..#..'];
const ZZZ = ['###', '..#', '.#.', '###'];
const BRILHO = ['.#.', '###', '.#.'];

// Carinha no canto da tela: dois olhos no estilo japonês que mostram o sentimento da animação (3 × 3 cada).
const OLHO = {
  aberto: ['...', '.#.', '.#.'],   // • •
  fechado: ['...', '...', '###'],  // - -
  feliz: ['.#.', '#.#', '...'],    // ^ ^
  baixo: ['...', '...', '.#.'],    // . .  (olhando o livro)
  triste: ['###', '.#.', '.#.'],   // T T
  susto: ['###', '#.#', '###'],    // O O
  maior: ['#..', '.#.', '#..'],    // > (o direito é espelhado: <)
};
const espelhar = (s) => s.map((l) => [...l].reverse().join(''));
export const CANTO = { x: 1, y: 1, largura: 9, altura: 3 };

// Quais olhos cada animação mostra no quadro t.
export function carinha(animacao, t = 0) {
  switch (animacao) {
    case 'parado': return t % 6 === 5 ? 'fechado' : 'aberto';
    case 'dormindo': return 'fechado';
    case 'comer': return t % 2 ? 'maior' : 'feliz';
    case 'ler': return (t >> 1) % 3 === 2 ? 'fechado' : 'baixo';
    case 'feliz': return 'feliz';
    case 'triste': return 'triste';
    case 'evoluir': return t < 10 ? 'susto' : 'feliz';
    default: return 'aberto';
  }
}

function pintarCarinha(buf, animacao, t) {
  const tipo = carinha(animacao, t), olho = OLHO[tipo];
  sprite(buf, olho, CANTO.x, CANTO.y);
  sprite(buf, tipo === 'maior' ? espelhar(olho) : olho, CANTO.x + 6, CANTO.y);
  if (tipo === 'triste' && t % 4 < 2) acender(buf, CANTO.x + 1, CANTO.y + 3 + (t % 2));   // lágrima escorre do T
}

// Lê um desenho e devolve os pontos acesos no quadro pedido, mais as âncoras (olhos, boca, topo e lados).
export function corpo(desenho, { quadro = 'a', olhosFechados = false, boca = false } = {}) {
  const pontos = [], olhos = [], bocas = [];
  let topo = Infinity;
  desenho.forEach((linha, y) => [...linha].forEach((ch, x) => {
    if (ch === 'e') olhos.push([x, y]);
    if (ch === 'm') bocas.push([x, y]);
    const aceso = ch === '#' || (ch === 'a' && quadro === 'a') || (ch === 'b' && quadro === 'b') ||
      (ch === 'e' && olhosFechados) || (ch === 'm' && boca);
    if (aceso) { pontos.push([x, y]); if (y < topo) topo = y; }
  }));
  const largura = Math.max(...desenho.map((l) => l.length)), altura = desenho.length;
  const centro = (lista) => lista.length ? [lista.reduce((s, p) => s + p[0], 0) / lista.length, lista.reduce((s, p) => s + p[1], 0) / lista.length] : null;
  return { pontos, largura, altura, topo: topo === Infinity ? 0 : topo, olhos, boca: centro(bocas), olho: centro(olhos) };
}

function tela() { return new Uint8Array(LARGURA * ALTURA); }
function acender(buf, x, y) { if (x >= 0 && y >= 0 && x < LARGURA && y < ALTURA) buf[y * LARGURA + x] = 1; }
function sprite(buf, s, x0, y0) { s.forEach((l, j) => [...l].forEach((ch, i) => { if (ch === '#') acender(buf, x0 + i, y0 + j); })); }
function chao(buf) { for (let i = 0; i < LARGURA; i += 2) acender(buf, i, CHAO); }

// Posição do pet: centralizado, com os pés logo acima do chão.
function posicao(c, dy = 0) { return { ox: Math.floor((LARGURA - c.largura) / 2), oy: CHAO - 1 - c.altura + dy }; }
function pintarCorpo(buf, c, ox, oy) { c.pontos.forEach(([x, y]) => acender(buf, ox + x, oy + y)); }
// De que lado fica a boca (o livro aparece desse lado): 1 = direita, -1 = esquerda.
function ladoDaBoca(c) { return !c.boca || c.boca[0] >= c.largura / 2 ? 1 : -1; }

export function quadro(especie, nFase, animacao = 'parado', t = 0) {
  const buf = tela();
  const fases = especie.fases;
  const fase = fases[Math.max(0, Math.min(fases.length - 1, nFase))];
  const ab = t % 2 ? 'b' : 'a';
  chao(buf);

  if (animacao === 'evoluir') {                                  // pisca a tela, alterna velho e novo e comemora
    const nova = fases[Math.min(fases.length - 1, nFase + 1)];
    if (t < 6 && t % 2 === 0) { buf.fill(1); return buf; }
    pintarCarinha(buf, animacao, t);
    const desenho = t < 6 ? fase.d : t < 10 ? (t % 2 ? nova.d : fase.d) : nova.d;
    const c = corpo(desenho, { quadro: ab });
    const { ox, oy } = posicao(c);
    pintarCorpo(buf, c, ox, oy);
    if (t >= 10) {
      const k = t - 10;
      [[-5, 2], [c.largura + 2, 0], [-3, c.altura - 4], [c.largura + 1, c.altura - 6]].forEach(([x, y], i) => {
        if ((k + i) % 2 === 0) sprite(buf, BRILHO, ox + x, oy + y);
      });
    }
    return buf;
  }

  const piscar = animacao === 'parado' && t % 6 === 5;
  const opcoes = {
    parado: { quadro: ab, olhosFechados: piscar },
    dormindo: { quadro: 'a', olhosFechados: true },
    comer: { quadro: ab, boca: t % 2 === 1 },
    ler: { quadro: (t >> 1) % 2 ? 'b' : 'a' },
    feliz: { quadro: ab, boca: true },
    triste: { quadro: 'a' },
  }[animacao] || { quadro: ab };
  const c = corpo(fase.d, opcoes);
  const pulo = animacao === 'feliz' && t % 2 ? -2 : 0;
  const caido = animacao === 'triste' ? 1 : 0;
  const respira = animacao === 'dormindo' && (t >> 1) % 2 ? 1 : 0;
  const lado = ladoDaBoca(c);
  let { ox, oy } = posicao(c, pulo + caido + respira);
  if ((animacao === 'comer' || animacao === 'ler') && c.boca) {  // abre espaço para o livro do lado da boca
    ox = lado > 0 ? Math.min(ox, LARGURA - c.largura - 7) : Math.max(ox, 7);
  }
  pintarCorpo(buf, c, ox, oy);
  pintarCarinha(buf, animacao, t);

  const bocaY = c.boca ? oy + Math.round(c.boca[1]) : oy + c.altura - 5;
  const xLivro = lado > 0 ? ox + c.largura + 1 : ox - 7;

  if (animacao === 'dormindo') sprite(buf, ZZZ, ox + c.largura + 1, Math.max(0, oy + c.topo - 6 + (t % 3 === 2 ? -1 : 0)));

  const temBoca = !!c.boca;                                      // ovo, pupa e crisálida não comem nem leem: só balançam
  if (animacao === 'comer' && temBoca) {                         // o livro some aos pedaços, do lado da boca
    const passo = ((t % DURACAO.comer) + DURACAO.comer) % DURACAO.comer;
    const resta = Math.max(0, 6 - Math.floor(passo / 1.5));
    const yl = Math.min(CHAO - 6, Math.max(0, bocaY - 2));
    const cortado = LIVRO.map((l) => (lado > 0 ? l.slice(6 - resta) : l.slice(0, resta)));
    sprite(buf, cortado, lado > 0 ? xLivro + (6 - resta) : xLivro, yl);
    if (resta < 6 && passo % 2) acender(buf, lado > 0 ? xLivro + 5 : xLivro, CHAO - 1);   // farelo
  }

  if (animacao === 'ler' && temBoca) {                           // livro aberto na frente, a página vira
    const yl = Math.min(CHAO - 5, Math.max(0, bocaY - 1));
    sprite(buf, (t >> 1) % 3 === 2 ? LIVRO_VIRANDO : LIVRO_ABERTO, lado > 0 ? ox + c.largura : ox - 5, yl);
  }

  if (animacao === 'feliz') sprite(buf, CORACAO, ox + Math.floor(c.largura / 2) - 2, Math.max(0, oy + c.topo - 7));

  if (animacao === 'triste') {                                   // uma lágrima cai do olho
    const olho = c.olhos.length ? c.olhos.reduce((a, b) => (b[0] < a[0] ? b : a)) : [Math.floor(c.largura / 2), c.topo + 1];   // o olho mais à esquerda
    const yy = oy + olho[1] + 1 + (t % 4);
    if (yy < CHAO) acender(buf, ox + olho[0], yy);
  }
  return buf;
}

// Em texto (para testes e para conferir no terminal): '#' aceso, '.' apagado.
export function emTexto(buf) {
  const linhas = [];
  for (let y = 0; y < ALTURA; y++) { let l = ''; for (let x = 0; x < LARGURA; x++) l += buf[y * LARGURA + x] ? '#' : '.'; linhas.push(l); }
  return linhas.join('\n');
}
