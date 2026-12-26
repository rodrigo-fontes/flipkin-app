// FlipKin · 15 modelos de post (#1357). Os 9 presets e os 3 geradores do estúdio antigo viraram modelos; 3 são novos.
// Medidas em px. Com o campo 'formato', o mesmo desenho se ajeita em 4:5, 1:1 e 9:16 (no story, 250 px no alto e 300 px no pé
// ficam livres dos botões do aplicativo). Interface: modelos.mjs.
import { C, campo } from './modelos_base.mjs?v=f4ffa9a';

const FORMATOS = { retrato: [1080, 1350], quadrado: [1080, 1080], story: [1080, 1920] };
const FORMATO = campo.escolha('formato', 'Formato', [['retrato', 'Retrato 4:5'], ['quadrado', 'Quadrado 1:1'], ['story', 'Story 9:16']]);
const px = (largura, altura) => ({ unidade: 'px', largura, altura, sangria: 0, forma: 'retangulo' });
const TITULO = (padrao, max = 120) => campo.longo('titulo', 'Título', padrao, max);
const APOIO = (padrao, max = 140) => campo.longo('apoio', 'Texto de apoio', padrao, max);
const TAG = (padrao) => campo.texto('tag', 'Etiqueta', padrao, 28);
function modelo(id, nome, descricao, m) {
  const fixo = m.fixo && px(...m.fixo);
  return { id: `post-${id}`, tipo: 'post', nome, descricao, medidas: fixo || px(...FORMATOS[m.inicial || 'retrato']), lados: ['frente'], verniz: false, faca: false,
    campos: [...m.extras, ...(fixo ? [] : [{ ...FORMATO, padrao: m.inicial || 'retrato' }])], ...(fixo ? {} : { _medidas: (d) => px(...FORMATOS[d.formato]) }),
    ...m, _frente: (d, k) => { const [w, h] = fixo ? m.fixo : FORMATOS[d.formato], st = h === 1920; return m._post(d, k, { w, h, topo: st ? 250 : 84, pe: st ? h - 300 : h - 84, st, q: h === 1080 }); } };
}
const pe = (k, a, cor, y = a.pe) => k.T({ t: 'FLIPKIN.COM.BR', x: a.w - 84, y, s: 26, f: 'pixel', espaco: 2, ancora: 'fim', cor });
const faixa = (k, a, h = 26) => k.faixa(0, a.h - h, a.w, h);
const etiqueta = (d, k, x, y, fundo, tinta, max = 700) => { if (!d.tag.trim()) return ''; const w = Math.min(max, k.largura(d.tag.trim().toLocaleUpperCase('pt-BR'), 'pixel', 28, 3)); return k.R(x, y, w + 44, 56, fundo) + k.T({ t: d.tag, x: x + 22, y: y + 38, s: 28, f: 'pixel', alta: true, espaco: 3, cor: tinta, max, campo: 'tag' }); };
// título e apoio, um embaixo do outro, centrados na altura entre y0 e y1
function bloco(d, k, { x, y0, y1, max, s, f = 'russo', cor, corApoio, linhas = 5, ancora, entre = 1.12, sa = 36, alta, fa = 'nunito', centro = true }) {
  const espaco = y1 - y0, ap = (y) => k.P({ t: d.apoio || '', x, y, s: sa, min: 26, max, linhas: 4, entre: 1.38, f: fa, cor: corApoio, ancora, campo: 'apoio' });
  let corpo = s, t, a; do { t = k.P({ t: d.titulo, x, y: 0, s: corpo, min: corpo * .5, max, linhas, entre, f, cor, ancora, alta, campo: 'titulo' }); a = ap(0); corpo *= .94; } while (t.fim + t.s * .8 + (a.n ? a.fim + sa * 2 + t.s * .35 : 0) > espaco && corpo > s * .45);
  const alt = t.fim + t.s * .75 + (a.n ? a.fim + sa * 1.7 + t.s * .35 : 0), ini = (centro ? y0 + Math.max(0, espaco - alt) / 2 : y0) + t.s * .75;
  return k.P({ t: d.titulo, x, y: ini, s: t.s, min: t.s * .8, max, linhas, entre, f, cor, ancora, alta, campo: 'titulo' }).svg + ap(ini + t.fim + sa * 1.3 + t.s * .35).svg;
}

// ---------- consoles de bolso (três carcaças) ----------
const CARCACAS = {
  cinza: { fundo: ['#1d1b3a', '#2a2566'], corpo: ['#ebe7de', '#d8d3c7', '#c2bcae'], bisel: '#55586a', dpad: '#2c2b33', ab: C.co, tinta: C.indigo, tela: ['#d1cdb0', '#c4c09c'], letra: C.lcdT, rodape: C.lilas },
  coral: { fundo: ['#f2c94c', '#e3b536'], corpo: ['#ff8a6b', '#ff7a5c', '#e85a3c'], bisel: '#3b3530', dpad: '#3b3530', ab: '#fffaf0', tinta: '#3b1b12', tela: ['#d5ddd0', '#bcc6b4'], letra: '#26301f', rodape: C.noite2 },
  indigo: { fundo: ['#14122b', '#231f4d'], corpo: ['#3c4a94', '#2e3b7a', '#1f2959'], bisel: '#1a1d30', dpad: '#181a29', ab: C.am, tinta: C.lilas, tela: ['#224075', '#132445'], letra: '#e8f1ff', rodape: C.lilas },
};
const consoleDe = (nome) => (d, k, a) => {
  const c = CARCACAS[nome], m = 84, x = m, w = a.w - 2 * m, y = a.topo - 14, h = a.pe - 62 - y, ctrl = a.q ? 236 : Math.min(400, h * .33), [g0, f0] = k.linear(0, 0, a.w, a.h, [[0, c.fundo[0]], [1, c.fundo[1]]]), [g1, f1] = k.linear(0, y, 0, y + h, [[0, c.corpo[0]], [.5, c.corpo[1]], [1, c.corpo[2]]]);
  const tx = x + 48, ty = y + 48, tw = w - 96, th = h - ctrl - 48, lx = tx + 52, ly = ty + 62, lw = tw - 104, lh = th - 124, [g2, f2] = k.linear(0, ly, 0, ly + lh, [[0, c.tela[0]], [1, c.tela[1]]]);
  const cy = ty + th + ctrl / 2 + 4, z = Math.min(1, ctrl / 330), dp = (cx, yy, cor) => k.R(cx - 32 * z, yy - 92 * z, 64 * z, 184 * z, cor, 'rx="12"') + k.R(cx - 92 * z, yy - 32 * z, 184 * z, 64 * z, cor, 'rx="12"');
  const r = 50 * z, ab = [[x + w - 100, cy - 38 * z], [x + w - 226 * (z > .8 ? 1 : .9), cy + 40 * z]];
  return g0 + g1 + g2 + k.R(0, 0, a.w, a.h, f0) + k.R(x, y + 14, w, h, '#000', 'rx="56" opacity=".28"') + k.R(x, y, w, h, f1, 'rx="56"') + k.R(tx, ty, tw, th, c.bisel, 'rx="30"') + k.R(lx, ly, lw, lh, f2) + (nome === 'indigo' ? '' : k.grade(lx, ly, lw, lh, 9, c.letra, .07))
    + k.T({ t: d.tag, x: tx + 52, y: ty + 41, s: 22, f: 'pixel', alta: true, espaco: 3, cor: '#ffffff', max: tw - 104, campo: 'tag', op: .85 }) + bloco(d, k, { x: lx + 40, y0: ly + 26, y1: ly + lh - 26, max: lw - 80, s: nome === 'cinza' ? 62 : 68, f: nome === 'cinza' ? 'pixel' : 'russo', alta: nome === 'cinza', cor: c.letra, corApoio: c.letra, sa: 32, linhas: 6, entre: nome === 'cinza' ? 1.2 : 1.1 })
    + k.marca(tx + tw / 2 - 72, ty + th - 17, 34, '#ffffff') + dp(x + 162, cy + 7, 'rgba(0,0,0,.25)') + dp(x + 162, cy, c.dpad) + ab.map(([p, q]) => k.O(p, q + 7, r, 'rgba(0,0,0,.25)') + k.O(p, q, r, c.ab)).join('')
    + [0, 1].map((i) => k.R(a.w / 2 - 84 + i * 92, cy + 62 * z, 76, 22, c.dpad, 'rx="11"')).join('') + pe(k, a, c.rodape, a.pe - 4 + (a.st ? 10 : 0)) + k.barras(m + 14, a.pe - 24, 10, 18, 26) + faixa(k, a);
};

const estrelasPx = (k, a, s = 9) => k.estrelas([[90, 130], [240, 70, 2], [430, 150], [700, 60], [860, 170, 2], [1000, 90], [60, 420, 2], [1020, 470], [40, 760], [1045, 840], [1010, 1400], [200, 1760, 2], [900, 1780], [500, 1730]].filter((p) => p[1] < a.h - 90), C.am, s);
const FOTO_VAZIA = (k, a) => k.R(0, 0, a.w, a.h, '#4a3f86') + k.O(a.w * .72, a.h * .3, 150, '#f2a65a') + k.D(`M0 ${a.h * .62}L${a.w * .34} ${a.h * .4}L${a.w * .6} ${a.h * .6}L${a.w * .8} ${a.h * .48}L${a.w} ${a.h * .64}V${a.h}H0z`, '#2f2867');

export const POSTS = [
  modelo('console', 'FlipKin Reader', 'Moldura do console amarelo', {
    extras: [TAG('FlipKin Reader'), TITULO('Seu console portátil de leitura em qualquer lugar.'), APOIO('Planos leves, registros no app ou no Telegram e sua evolução no seu ritmo.')],
    _post(d, k, a) {
      const [g, f] = k.linear(0, 0, a.w, a.h, [[0, C.noite2], [1, '#2a2662']]), y = a.st ? 210 : 42, b = a.st ? a.h - 250 : a.h - 42, x = 42, w = a.w - 84;
      return g + k.R(0, 0, a.w, a.h, C.am) + k.R(x, y, w, b - y, f, 'rx="34"') + k.recorte(`M${x} ${y + 40}h${w}v${b - y - 80}h-${w}z`, k.grade(x, y, w, b - y, 48, C.lilas, .1)) + k.icone('voxel', 90, y + 60, a.q ? 210 : 400) + etiqueta(d, k, 100, y + (a.q ? 306 : 510), C.am, C.noite2)
        + bloco(d, k, { x: 100, y0: y + (a.q ? 390 : 600), y1: b - 130, max: 880, s: a.q ? 72 : 92, cor: C.papel, corApoio: C.lilas, centro: false, sa: 38 }) + k.marca(100, b - 52, 44, C.papel) + k.T({ t: 'FLIPKIN.COM.BR', x: a.w - 100, y: b - 56, s: 26, f: 'pixel', espaco: 2, ancora: 'fim', cor: C.am });
    },
  }),
  modelo('bolso-cinza', 'Console cinza', 'Tela LCD e letra de pixel', { extras: [TAG('Console FlipKin'), TITULO('Leia e estude mais, se divertindo.'), APOIO('Tela LCD oficial do app, com leveza de pixel.')], _post: consoleDe('cinza') }),
  modelo('bolso-coral', 'Console coral', 'Alegre, fundo amarelo', { extras: [TAG('Anos 90 no bolso'), TITULO('Seu hábito de leitura cabe no bolso.'), APOIO('Registre páginas em segundos pelo app ou pelo Telegram.')], _post: consoleDe('coral') }),
  modelo('bolso-indigo', 'Console índigo', 'Tela acesa, leitura noturna', { extras: [TAG('Tela acesa'), TITULO('Leitura noturna sem pressa e sem culpa.'), APOIO('Tela retroiluminada índigo, do jeito dos anos 2000.')], _post: consoleDe('indigo') }),
  modelo('papel', 'Papel', 'Texto seu, em letra de livro', {
    extras: [TAG('Para lembrar'), TITULO('Uma página por dia muda a relação inteira que você tem com os livros.', 200), APOIO('FlipKin, sistema portátil de leitura')],
    _post: (d, k, a) => k.R(0, 0, a.w, a.h, C.papel) + `<rect x="42" y="42" width="${a.w - 84}" height="${a.h - 110}" fill="none" stroke="${C.indigo}" stroke-width="5"/><rect x="56" y="56" width="${a.w - 112}" height="${a.h - 138}" fill="none" stroke="${C.indigo}" stroke-width="1.5"/>`
      + etiqueta(d, k, 112, a.topo + 40, C.co, C.papel) + bloco(d, k, { x: 112, y0: a.topo + 130, y1: a.pe - 130, max: 850, s: a.q ? 84 : 104, f: 'livro', fa: 'inter', cor: C.noite2, corApoio: C.indigo, sa: 30, linhas: 8, entre: 1.05 }) + k.marca(112, a.pe - 50, 44, C.indigo) + k.T({ t: 'FLIPKIN.COM.BR', x: a.w - 112, y: a.pe - 54, s: 26, f: 'pixel', espaco: 2, ancora: 'fim', cor: C.indigo }) + faixa(k, a),
  }),
  modelo('lume', 'Livro iluminado', 'Livro aceso no céu de pixel', {
    extras: [TAG('Capítulo aceso'), TITULO('Cada capítulo iluminado no seu mapa de leituras.'), APOIO('Acompanhe sua jornada com clareza e leveza.')],
    _post(d, k, a) {
      const h = a.q ? 300 : 430, y = a.topo + (a.q ? 0 : 30), [g, f] = k.radial(a.w / 2, y + h / 2, a.h * .72, [[0, '#6a55c4'], [.45, '#37307c'], [1, C.noite]]);
      return g + k.R(0, 0, a.w, a.h, f) + estrelasPx(k, a) + k.icone('lume', a.w / 2 - k.iconeLargura('lume', h) / 2, y, h) + k.T({ t: d.tag, x: a.w / 2, y: y + h + 62, s: 30, f: 'pixel', alta: true, espaco: 4, ancora: 'meio', cor: C.am, max: 860, campo: 'tag' })
        + bloco(d, k, { x: a.w / 2, y0: y + h + 90, y1: a.pe - 70, max: 880, s: a.q ? 64 : 80, ancora: 'meio', cor: C.papel, corApoio: C.lilas, sa: 36 }) + k.marca(84, a.pe, 40, C.papel) + pe(k, a, C.lilas) + faixa(k, a);
    },
  }),
  modelo('novidade', 'Novidade', 'Para anunciar o que chegou', {
    extras: [TAG('Novidade'), TITULO('Registre páginas no app, no Telegram ou no FlipKin Reader.'), APOIO('Seu ritmo, sem cobrança.')],
    _post(d, k, a) {
      const [g, f] = k.linear(0, 0, a.w * .7, a.h, [[0, '#2b1c66'], [.6, C.noite], [1, '#123659']]);
      return g + k.R(0, 0, a.w, a.h, f) + k.barras(a.q ? 700 : 640, -20, 62, 104, a.q ? 330 : a.st ? 640 : 470) + etiqueta(d, k, 84, a.topo, C.am, C.noite2, 480) + bloco(d, k, { x: 84, y0: a.q ? 350 : a.st ? 700 : 510, y1: a.pe - 90, max: 910, s: a.q ? 84 : 100, cor: C.papel, corApoio: '#8fd0f7', sa: 42 }) + k.marca(84, a.pe, 44, C.papel) + pe(k, a, C.lilas) + faixa(k, a);
    },
  }),
  modelo('foto', 'Foto', 'Sua foto com o texto por cima', {
    extras: [{ id: 'foto', rotulo: 'Foto', tipo: 'imagem', padrao: '', ajuda: 'JPG, PNG ou WebP. Só foto sua ou com autorização.' }, TAG('Lendo agora'), TITULO('Hoje foi dia de ler ao sol.'), APOIO('Quinze minutos já contam.')],
    _post(d, k, a) {
      const [g, f] = k.linear(0, a.h * .3, 0, a.h * .72, [[0, C.noite, .01], [1, C.noite, .9]]), veu = g + k.R(0, 0, a.w, a.h, f);
      return (d.foto ? `<image href="${d.foto}" x="0" y="0" width="${a.w}" height="${a.h}" preserveAspectRatio="xMidYMid slice"/>` : FOTO_VAZIA(k, a)) + veu + etiqueta(d, k, 84, a.topo, C.am, C.noite2) + bloco(d, k, { x: 84, y0: a.h * .56, y1: a.pe - 80, max: 910, s: a.q ? 76 : 96, linhas: 4, cor: C.papel, corApoio: C.papel, sa: 40 }) + k.marca(84, a.pe, 44, C.papel) + pe(k, a, C.am) + faixa(k, a);
    },
  }),
  modelo('citacao', 'Citação', 'Trecho de livro, sempre com autor e obra', {
    inicial: 'quadrado', extras: [campo.longo('titulo', 'Citação', 'Ler é sonhar pela mão de outrem.', 280), campo.texto('autor', 'Autor', 'Fernando Pessoa', 60), campo.texto('obra', 'Obra', 'Livro do Desassossego', 80)],
    _post: (d, k, a) => k.R(0, 0, a.w, a.h, C.noite2) + k.T({ t: '“', x: 72, y: a.topo + 250, s: 420, f: 'livroB', cor: C.am }) + bloco({ titulo: d.titulo }, k, { x: 84, y0: a.topo + 190, y1: a.pe - 220, max: 912, s: a.q ? 104 : 124, f: 'livro', cor: C.papel, linhas: 9, entre: 1.05 })
      + k.R(84, a.pe - 176, 72, 8, C.co) + k.T({ t: d.autor, x: 84, y: a.pe - 118, s: 38, f: 'nunito', cor: C.papel, max: 912, campo: 'autor' }) + k.T({ t: d.obra, x: 84, y: a.pe - 74, s: 32, f: 'inter', cor: C.lilas, max: 912, campo: 'obra' }) + k.marca(84, a.pe + 6, 38, C.papel) + pe(k, a, C.lilas, a.pe + 4) + faixa(k, a),
  }),
  modelo('chamada', 'Chamada', 'Convite com botão, bom para story', {
    inicial: 'story', extras: [TITULO('Leia e estude mais, se divertindo.'), APOIO('Seus livros, seu ritmo e um companheiro que torce por você.'), campo.texto('botao', 'Texto do botão', 'Comece em flipkin.com.br', 32)],
    _post(d, k, a) {
      const h = a.q ? 210 : a.st ? 420 : 300, y = a.topo + 20;
      return k.R(0, 0, a.w, a.h, C.am) + k.R(0, y + h * .78, a.w, a.h, C.papel) + k.icone('voxel', a.w / 2 - k.iconeLargura('voxel', h) / 2, y, h) + bloco(d, k, { x: a.w / 2, y0: y + h + 20, y1: a.pe - 190, max: 900, s: a.q ? 76 : 108, ancora: 'meio', cor: C.indigo, corApoio: C.noite2, sa: a.q ? 36 : 42 })
        + k.R(140, a.pe - 170, a.w - 280, 112, C.noite2, 'rx="20"') + k.T({ t: d.botao, x: a.w / 2, y: a.pe - 100, s: 42, f: 'nunito', ancora: 'meio', cor: C.am, max: a.w - 340, campo: 'botao' }) + k.marca(a.w / 2 - 98, a.pe + 10, 40, C.indigo) + faixa(k, a);
    },
  }),
  modelo('meta', 'Número do dia', 'Um número enorme e o que ele quer dizer', {
    extras: [campo.texto('numero', 'Número', '30', 5), TITULO('páginas hoje', 60), APOIO('Um capítulo, um café e nenhuma pressa.')],
    _post: (d, k, a) => k.R(0, 0, a.w, a.h, C.lcd) + k.grade(0, 0, a.w, a.h, 12) + k.emblema(84, a.topo - 10, 7, [C.lcdT, C.lcd]) + k.T({ t: d.numero, x: a.w / 2, y: a.topo + (a.q ? 470 : a.st ? 800 : 640), s: a.q ? 460 : 620, f: 'pixel', ancora: 'meio', cor: C.lcdT, max: 912, min: 120, campo: 'numero' })
      + bloco(d, k, { x: a.w / 2, y0: a.topo + (a.q ? 510 : a.st ? 860 : 690), y1: a.pe - 80, max: 912, s: a.q ? 78 : 92, f: 'pixel', alta: true, linhas: 3, ancora: 'meio', cor: C.lcdT, corApoio: C.lcdT, sa: 38 }) + k.marca(84, a.pe + 6, 44, C.lcdT, { mono: C.lcdT }) + pe(k, a, C.lcdT, a.pe + 4),
  }),
  modelo('lista', 'Lista de livros', 'Até cinco livros nas lombadas', {
    extras: [TITULO('Clássicos curtos para começar hoje', 70), campo.longo('livros', 'Livros', 'O Alienista, Machado de Assis\nIracema, José de Alencar\nMensagem, Fernando Pessoa\nA Metamorfose, Franz Kafka', 260, { ajuda: 'Um por linha, até cinco. Escreva título e autor.' })],
    _post(d, k, a) {
      const l = d.livros.split('\n').map((t) => t.trim()).filter(Boolean).slice(0, 5), cores = [[C.am, C.noite2], [C.az, C.noite2], [C.papel, C.indigo], [C.vd, C.noite2], [C.lilas, C.noite2]], h = a.q ? 104 : a.st ? 160 : 132, base = a.pe - 70;
      return k.R(0, 0, a.w, a.h, C.indigo) + bloco({ titulo: d.titulo }, k, { x: 84, y0: a.topo - 10, y1: base - l.length * h - 40, max: 912, s: a.q ? 84 : 110, linhas: 4, cor: C.papel })
        + l.map((t, i) => { const x = [0, 46, 18, 70, 30][i], w = a.w - 84 - [40, 0, 90, 20, 60][i] - x, y = base - (l.length - i) * h, [c, tinta] = cores[i], [tit, ...aut] = t.split(/,\s*/), autor = aut.join(', '); return k.R(x, y, w, h - 8, c) + k.R(x + w - 44, y, 10, h - 8, tinta, 'opacity=".5"') + k.T({ t: tit, x: 84, y: y + h * (autor ? .47 : .58), s: h * .33, f: 'russo', cor: tinta, max: w - 170 + x, campo: 'livros' }) + k.T({ t: autor, x: 84, y: y + h * .76, s: h * .23, f: 'inter', cor: tinta, max: w - 170 + x, campo: 'livros' }); }).join('')
        + k.R(0, base - 8, a.w, 8, C.noite) + k.marca(84, a.pe + 8, 42, C.papel) + pe(k, a, C.lilas, a.pe + 6) + faixa(k, a);
    },
  }),
  modelo('pergunta', 'Pergunta', 'Para puxar conversa nos comentários', {
    inicial: 'quadrado', extras: [TITULO('Qual livro você leria de novo pela primeira vez?', 110), APOIO('Conte nos comentários.', 70)],
    _post: (d, k, a) => k.R(0, 0, a.w, a.h, C.co) + `<g transform="translate(${a.w - 470} ${a.h * .93}) rotate(12)">${k.T({ t: '?', x: 0, y: 0, s: a.h * .8, f: 'russo', cor: '#f07a5f' })}</g>` + k.R(84, a.topo + 10, 78, 14, C.am) + bloco(d, k, { x: 84, y0: a.topo + 40, y1: a.pe - 90, max: 880, s: a.q ? 104 : 126, linhas: 7, entre: 1.06, cor: C.noite2, corApoio: C.noite2, sa: 44 }) + k.marca(84, a.pe + 6, 44, C.noite2, { mono: C.papel }) + pe(k, a, C.noite2, a.pe + 4) + k.R(0, a.h - 26, a.w, 26, C.noite2),
  }),
  modelo('link', 'Prévia de link', 'A imagem que aparece ao colar o endereço', {
    fixo: [1200, 630], extras: [TITULO('Leia e estude mais, se divertindo.', 90), APOIO('Sistema portátil de leitura: app, Telegram e FlipKin Reader.')],
    _post(d, k, a) { const [g, f] = k.radial(960, 260, 760, [[0, '#6a55c4'], [.4, '#37307c'], [1, C.noite]]); return g + k.R(0, 0, a.w, a.h, f) + k.estrelas([[720, 70], [830, 40, 2], [1120, 90], [1150, 480, 2], [700, 520], [640, 60, 2], [60, 50], [1080, 560]], C.am, 7) + k.icone('voxel', 730, 150, 290) + k.marca(76, 122, 60, C.papel) + bloco(d, k, { x: 76, y0: 160, y1: 560, max: 620, s: 70, linhas: 4, cor: C.papel, corApoio: C.lilas, sa: 30 }) + faixa(k, a, 20); },
  }),
  modelo('destaque', 'Capa de destaque', 'Ícone redondo para os destaques do perfil', {
    fixo: [1080, 1080], extras: [campo.texto('titulo', 'Palavra', 'Ajuda', 12), campo.escolha('cor', 'Cor', [['am', 'Amarela'], ['az', 'Azul'], ['co', 'Coral'], ['indigo', 'Índigo'], ['lcd', 'LCD']])],
    _post(d, k, a) { const esc = d.cor === 'indigo', t = esc ? C.papel : C.noite2; return k.R(0, 0, a.w, a.h, C[d.cor]) + k.O(540, 540, 400, 'none', `stroke="${t}" stroke-width="14"`) + (esc ? k.emblema(372, 330, 14) : k.emblema(372, 330, 14, [C.noite2, C[d.cor]])) + k.T({ t: d.titulo, x: 540, y: 716, s: 100, f: 'russo', ancora: 'meio', cor: t, max: 600, campo: 'titulo' }); },
  }),
];
