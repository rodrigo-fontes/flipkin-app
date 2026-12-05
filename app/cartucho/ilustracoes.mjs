// FlipKin · ilustrações dos pets para o rótulo do cartucho, no estilo das capas de gibi dos anos 80 e 90:
// traço preto grosso, cores chapadas, brilho branco e retícula de pontos (Ben-Day) no lado da sombra.
// Cada espécie desenha a forma adulta numa caixa de 120 × 110, com o chão em y = 104 e o centro em x = 60.
// `cores` = { corpo, claro, detalhe, olho } (vêm da semente); `id` prefixa os ids internos (vários rótulos na página).
// `silhueta` pinta tudo de preto (cartucho lacrado).

const TRACO = 'stroke="#111" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

// Forma com sombra em retícula: a forma inteira recebe a retícula, e uma cópia da cor por cima, deslocada para a
// luz (em cima, à esquerda), deixa a retícula só na borda de baixo e da direita. O contorno vem por último.
function forma(tag, attrs, cor, id, n, s, desloc = [-5, -5]) {
  if (s.silhueta) return `<${tag} ${attrs} fill="#111" ${TRACO}/>`;
  const clip = `${id}k${n}`;
  return `<clipPath id="${clip}"><${tag} ${attrs}/></clipPath>` +
    `<g clip-path="url(#${clip})"><${tag} ${attrs} fill="${cor}"/><${tag} ${attrs} fill="url(#${id}ret)"/>` +
    `<g transform="translate(${desloc[0]} ${desloc[1]})"><${tag} ${attrs} fill="${cor}"/></g></g>` +
    `<${tag} ${attrs} fill="none" ${TRACO}/>`;
}
const chapado = (tag, attrs, cor, s) => `<${tag} ${attrs} fill="${s.silhueta ? '#111' : cor}" ${TRACO}/>`;
const linha = (d, s, w = 3) => `<path d="${d}" fill="none" stroke="#111" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const brilho = (x, y, rx, ry, s, rot = -30) => (s.silhueta ? '' : `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".85" transform="rotate(${rot} ${x} ${y})"/>`);

// Olho grande de desenho animado: branco, pupila e dois pontos de brilho.
function olho(x, y, r, s, olhar = [1, 0], iris = null) {
  if (s.silhueta) return `<circle cx="${x}" cy="${y}" r="${r}" fill="#111" ${TRACO}/>`;
  const px = x + olhar[0] * r * 0.25, py = y + olhar[1] * r * 0.25;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${TRACO}/>` +
    (iris ? `<circle cx="${px}" cy="${py}" r="${r * 0.7}" fill="${iris}"/><circle cx="${px}" cy="${py}" r="${r * 0.36}" fill="#111"/>` : `<circle cx="${px}" cy="${py}" r="${r * 0.55}" fill="#111"/>`) +
    `<circle cx="${px - r * 0.2}" cy="${py - r * 0.22}" r="${r * 0.2}" fill="#fff"/><circle cx="${px + r * 0.18}" cy="${py + r * 0.2}" r="${r * 0.09}" fill="#fff"/>`;
}
const sorriso = (x, y, w, s) => linha(`M${x - w} ${y} Q${x} ${y + w * 0.9} ${x + w} ${y}`, s, 2.6) +
  (s.silhueta ? '' : `<path d="M${x - w * 0.35} ${y + w * 0.32} Q${x} ${y + w * 0.75} ${x + w * 0.35} ${y + w * 0.32}Z" fill="#e8505b"/>`);
// Tubo com contorno (tentáculo, rabo, corpo de enguia): o traço preto largo por baixo e a cor por cima.
const tubo = (d, cor, w, s) => `<path d="${d}" fill="none" stroke="#111" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round"/>` +
  (s.silhueta ? '' : `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
// Asa de vidro (libélula, cigarra, efêmera): azul bem claro, translúcida, com nervuras.
const asaVidro = (tag, attrs, s, nervuras = '') => (s.silhueta ? `<${tag} ${attrs} fill="#111" ${TRACO}/>` :
  `<${tag} ${attrs} fill="#e3f6ff" opacity=".92" ${TRACO}/>` + (nervuras ? `<path d="${nervuras}" fill="none" stroke="#111" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>` : ''));
// Desenha a metade esquerda e a espelha para a direita; a luz continua vindo de cima à esquerda nas duas.
const par = (fn) => fn([-5, -5]) + `<g transform="matrix(-1 0 0 1 120 0)">${fn([5, -5])}</g>`;
const bochecha = (x, y, s) => (s.silhueta ? '' : `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="2.6" fill="#ff7a8a" opacity=".7"/>`);

export const ILUSTRACOES = {
  sapo: { tom: 110, desenho(c, id, s) {
    let n = 0;
    return [
      // pernas de trás dobradas
      forma('ellipse', 'cx="28" cy="88" rx="20" ry="14"', c.corpo, id, n++, s),
      forma('ellipse', 'cx="92" cy="88" rx="20" ry="14"', c.corpo, id, n++, s),
      chapado('path', 'd="M10 102 Q16 94 26 100 Q30 104 22 104 H12 Q8 104 10 102Z"', c.corpo, s),
      chapado('path', 'd="M110 102 Q104 94 94 100 Q90 104 98 104 H108 Q112 104 110 102Z"', c.corpo, s),
      // corpo e barriga
      forma('ellipse', 'cx="60" cy="72" rx="38" ry="30"', c.corpo, id, n++, s),
      chapado('ellipse', 'cx="60" cy="82" rx="24" ry="18"', c.claro, s),
      // mãos na frente, com dedinhos
      chapado('path', 'd="M33 103 Q31 96 38 94 Q46 93 47 100 Q47 104 44 104 H36 Q33 104 33 103Z"', c.corpo, s),
      chapado('path', 'd="M87 103 Q89 96 82 94 Q74 93 73 100 Q73 104 76 104 H84 Q87 104 87 103Z"', c.corpo, s),
      linha('M38 104 V100 M42 104 V100 M78 104 V100 M82 104 V100', s, 1.6),
      // bolsas dos olhos e olhos
      forma('circle', 'cx="38" cy="44" r="15"', c.corpo, id, n++, s, [-3, -3]),
      forma('circle', 'cx="82" cy="44" r="15"', c.corpo, id, n++, s, [-3, -3]),
      olho(38, 43, 10, s), olho(82, 43, 10, s),
      // manchas, boca larga e bochechas
      s.silhueta ? '' : `<circle cx="30" cy="70" r="4" fill="${c.detalhe}"/><circle cx="90" cy="66" r="3" fill="${c.detalhe}"/><circle cx="84" cy="78" r="2.4" fill="${c.detalhe}"/>`,
      linha('M34 64 Q60 80 86 64', s, 3), bochecha(32, 66, s), bochecha(88, 66, s),
      brilho(46, 52, 7, 3.5, s),
    ].join('');
  } },

  borboleta: { tom: 290, desenho(c, id, s) {
    let n = 0;
    const asa = (d, k) => forma('path', `d="${d}"`, k ? c.detalhe : c.corpo, id, n++, s, [-4, -4]);
    return [
      // asas de baixo e de cima, com desenhos
      asa('M58 62 Q30 66 22 86 Q22 100 40 98 Q54 94 58 74Z', 1),
      asa('M62 62 Q90 66 98 86 Q98 100 80 98 Q66 94 62 74Z', 1),
      asa('M58 56 Q40 18 14 20 Q2 24 6 44 Q12 64 58 64Z', 0),
      asa('M62 56 Q80 18 106 20 Q118 24 114 44 Q108 64 62 64Z', 0),
      s.silhueta ? '' : `<circle cx="26" cy="38" r="8" fill="${c.claro}" stroke="#111" stroke-width="2"/><circle cx="26" cy="38" r="3.4" fill="${c.detalhe}"/>` +
        `<circle cx="94" cy="38" r="8" fill="${c.claro}" stroke="#111" stroke-width="2"/><circle cx="94" cy="38" r="3.4" fill="${c.detalhe}"/>` +
        `<circle cx="36" cy="86" r="4.5" fill="${c.claro}" stroke="#111" stroke-width="2"/><circle cx="84" cy="86" r="4.5" fill="${c.claro}" stroke="#111" stroke-width="2"/>`,
      // corpo em gomos
      chapado('ellipse', 'cx="60" cy="74" rx="7" ry="22"', '#3a2f4a', s),
      linha('M54 70 H66 M54 78 H66 M55 86 H65', s, 2),
      // antenas
      linha('M56 40 Q46 20 40 14', s, 2.6), linha('M64 40 Q74 20 80 14', s, 2.6),
      chapado('circle', 'cx="40" cy="14" r="4"', c.detalhe, s), chapado('circle', 'cx="80" cy="14" r="4"', c.detalhe, s),
      // cabeça
      forma('circle', 'cx="60" cy="46" r="13"', '#3a2f4a', id, n++, s, [-3, -3]),
      olho(54, 45, 5.5, s), olho(66, 45, 5.5, s),
      sorriso(60, 52, 4, s),
      brilho(20, 30, 6, 2.6, s),
    ].join('');
  } },

  caranguejo: { tom: 8, desenho(c, id, s) {
    let n = 0;
    const perna = (x, dir) => linha(`M${x} 84 Q${x + dir * 14} 86 ${x + dir * 18} 102`, s, 4.2);
    return [
      // pernas
      perna(34, -1), perna(40, -1), perna(46, -1), perna(86, 1), perna(80, 1), perna(74, 1),
      // braços e pinças erguidas
      linha('M30 70 Q14 60 16 42', s, 6), linha('M90 70 Q106 60 104 42', s, 6),
      forma('path', 'd="M4 34 Q2 14 18 10 Q30 8 30 22 L22 26 L30 32 Q28 44 16 44 Q6 44 4 34Z"', c.corpo, id, n++, s, [-3, -3]),
      forma('path', 'd="M116 34 Q118 14 102 10 Q90 8 90 22 L98 26 L90 32 Q92 44 104 44 Q114 44 116 34Z"', c.corpo, id, n++, s, [-3, -3]),
      // carapaça
      forma('path', 'd="M20 76 Q22 48 60 46 Q98 48 100 76 Q98 94 60 94 Q22 94 20 76Z"', c.corpo, id, n++, s),
      s.silhueta ? '' : `<path d="M34 64 Q60 56 86 64" fill="none" stroke="${c.detalhe}" stroke-width="3" stroke-linecap="round"/>`,
      // olhos nas hastes
      linha('M48 50 V34', s, 4), linha('M72 50 V34', s, 4),
      olho(48, 30, 8, s, [0.5, 0.3]), olho(72, 30, 8, s, [-0.5, 0.3]),
      sorriso(60, 74, 9, s), bochecha(38, 76, s), bochecha(82, 76, s),
      brilho(36, 58, 8, 3.4, s),
    ].join('');
  } },

  abelha: { tom: 46, desenho(c, id, s) {
    let n = 0;
    return [
      // asas translúcidas
      s.silhueta ? chapado('ellipse', 'cx="42" cy="30" rx="16" ry="24" transform="rotate(-30 42 30)"', '#111', s) + chapado('ellipse', 'cx="78" cy="30" rx="16" ry="24" transform="rotate(30 78 30)"', '#111', s)
        : `<ellipse cx="42" cy="30" rx="16" ry="24" transform="rotate(-30 42 30)" fill="#dff6ff" opacity=".9" ${TRACO}/><ellipse cx="78" cy="30" rx="16" ry="24" transform="rotate(30 78 30)" fill="#dff6ff" opacity=".9" ${TRACO}/>` +
          linha('M40 22 Q44 34 50 42', s, 1.6) + linha('M80 22 Q76 34 70 42', s, 1.6),
      // ferrão
      chapado('path', 'd="M60 104 L54 94 H66Z"', '#111', s),
      // corpo listrado
      forma('ellipse', 'cx="60" cy="72" rx="34" ry="26"', c.corpo, id, n++, s),
      s.silhueta ? '' : `<clipPath id="${id}lis"><ellipse cx="60" cy="72" rx="34" ry="26"/></clipPath><g clip-path="url(#${id}lis)" fill="#1d1a14"><rect x="20" y="60" width="80" height="8"/><rect x="20" y="76" width="80" height="8"/><rect x="20" y="92" width="80" height="8"/></g>`,
      `<ellipse cx="60" cy="72" rx="34" ry="26" fill="none" ${TRACO}/>`,
      // perninhas
      linha('M44 96 L40 104', s, 3.4), linha('M76 96 L80 104', s, 3.4),
      // cabeça e antenas
      linha('M52 26 Q46 12 38 10', s, 2.6), linha('M68 26 Q74 12 82 10', s, 2.6),
      chapado('circle', 'cx="38" cy="10" r="4"', '#1d1a14', s), chapado('circle', 'cx="82" cy="10" r="4"', '#1d1a14', s),
      forma('circle', 'cx="60" cy="40" r="18"', c.corpo, id, n++, s, [-3, -3]),
      olho(52, 38, 6.5, s), olho(68, 38, 6.5, s),
      sorriso(60, 47, 5, s), bochecha(46, 47, s), bochecha(74, 47, s),
      brilho(48, 62, 8, 3.4, s),
    ].join('');
  } },

  joaninha: { tom: 2, desenho(c, id, s) {
    let n = 0;
    return [
      linha('M32 92 L22 104 M44 96 L40 104 M76 96 L80 104 M88 92 L98 104', s, 3.4),
      linha('M52 22 Q46 8 38 6', s, 2.6), linha('M68 22 Q74 8 82 6', s, 2.6),
      chapado('circle', 'cx="38" cy="6" r="4"', '#1d1a1e', s), chapado('circle', 'cx="82" cy="6" r="4"', '#1d1a1e', s),
      forma('path', 'd="M14 76 Q14 40 60 38 Q106 40 106 76 Q106 98 60 98 Q14 98 14 76Z"', c.corpo, id, n++, s),
      linha('M60 40 V98', s, 2.6),
      s.silhueta ? '' : '<g fill="#1d1a1e"><circle cx="38" cy="58" r="7"/><circle cx="82" cy="58" r="7"/><circle cx="32" cy="82" r="5.5"/><circle cx="88" cy="82" r="5.5"/><circle cx="48" cy="88" r="3.5"/><circle cx="72" cy="88" r="3.5"/></g>',
      forma('circle', 'cx="60" cy="32" r="16"', '#2a2530', id, n++, s, [-3, -3]),
      olho(53, 30, 5.6, s), olho(67, 30, 5.6, s),
      sorriso(60, 38, 4, s),
      brilho(34, 50, 9, 3.6, s),
    ].join('');
  } },

  agua_viva: { tom: 312, desenho(c, id, s) {
    let n = 0;
    const tent = ['M30 66 q-8 10 0 18 t0 18', 'M46 68 q8 9 0 17 t0 17', 'M60 68 q-8 10 0 18 t0 16', 'M74 68 q8 9 0 17 t0 17', 'M90 66 q-8 10 0 18 t0 18'];
    return [
      tent.map((d) => tubo(d, c.claro, 4.5, s)).join(''),
      forma('path', 'd="M14 64 Q12 12 60 12 Q108 12 106 64 Q98 72 90 64 Q82 72 75 64 Q68 72 60 64 Q52 72 45 64 Q38 72 30 64 Q22 72 14 64Z"', c.corpo, id, n++, s),
      s.silhueta ? '' : `<g fill="${c.claro}" stroke="#111" stroke-width="1.6"><circle cx="34" cy="34" r="5"/><circle cx="86" cy="30" r="4"/><circle cx="94" cy="48" r="3"/><circle cx="26" cy="52" r="3"/></g>`,
      olho(48, 42, 6.5, s), olho(72, 42, 6.5, s),
      sorriso(60, 51, 5, s), bochecha(38, 52, s), bochecha(82, 52, s),
      brilho(42, 22, 10, 3.6, s, -15),
    ].join('');
  } },

  mariposa: { tom: 32, desenho(c, id, s) {
    let n = 0;
    return [
      par((d) => forma('path', 'd="M56 62 Q32 74 30 92 Q40 102 56 82Z"', c.detalhe, id, n++, s, d)),
      par((d) => forma('path', 'd="M56 46 Q22 26 8 46 Q2 68 24 76 Q44 80 56 64Z"', c.corpo, id, n++, s, d)),
      s.silhueta ? '' : par(() => `<circle cx="27" cy="54" r="8" fill="${c.claro}" stroke="#111" stroke-width="2"/><circle cx="27" cy="54" r="3.6" fill="#111"/><path d="M14 44 Q24 40 34 44" fill="none" stroke="#111" stroke-width="1.6" opacity=".6"/>`),
      chapado('path', 'd="M60 46 Q72 50 70 66 Q72 82 60 96 Q48 82 50 66 Q48 50 60 46Z"', c.claro, s),
      linha('M53 66 H67 M54 76 H66 M56 86 H64', s, 1.8),
      linha('M54 34 Q44 16 34 12', s, 2.4), linha('M66 34 Q76 16 86 12', s, 2.4),
      linha('M50 25 l-6 2 M45 19 l-6 0 M40 15 l-5 -2 M70 25 l6 2 M75 19 l6 0 M80 15 l5 -2', s, 1.8),
      forma('circle', 'cx="60" cy="40" r="13"', c.claro, id, n++, s, [-3, -3]),
      olho(54, 39, 5.6, s), olho(66, 39, 5.6, s),
      sorriso(60, 46, 3.5, s),
      brilho(18, 48, 6, 2.6, s),
    ].join('');
  } },

  bicho_da_seda: { tom: 44, desenho(c, id, s) {
    let n = 0;
    const branco = '#fbf7ec';
    // contorno peludo: arcos pequenos em volta de uma elipse
    const fofo = (cx, cy, rx, ry, nArcos) => {
      const pts = Array.from({ length: nArcos }, (_, i) => { const a = (i / nArcos) * Math.PI * 2; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
      let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      pts.forEach((_, i) => { const [x, y] = pts[(i + 1) % nArcos]; d += ` A4 4 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`; });
      return d + 'Z';
    };
    return [
      par((d) => forma('path', 'd="M54 54 Q26 40 14 58 Q10 76 30 82 Q46 84 56 72Z"', c.claro, id, n++, s, d)),
      s.silhueta ? '' : par(() => `<path d="M20 62 Q32 58 44 64 M22 72 Q34 70 46 74" fill="none" stroke="${c.corpo}" stroke-width="2.4" stroke-linecap="round"/>`),
      forma('path', `d="${fofo(60, 76, 15, 20, 16)}"`, branco, id, n++, s),
      linha('M50 84 L46 98 M56 88 L54 100 M64 88 L66 100 M70 84 L74 98', s, 2.6),
      linha('M54 40 Q44 22 32 18', s, 2.4), linha('M66 40 Q76 22 88 18', s, 2.4),
      linha('M49 31 l-7 -2 M44 25 l-6 -3 M38 21 l-5 -4 M49 31 l-3 6 M44 25 l-4 5 M71 31 l7 -2 M76 25 l6 -3 M82 21 l5 -4 M71 31 l3 6 M76 25 l4 5', s, 1.6),
      forma('path', `d="${fofo(60, 48, 14, 13, 14)}"`, branco, id, n++, s, [-3, -3]),
      olho(54, 47, 5.8, s), olho(66, 47, 5.8, s),
      sorriso(60, 54, 3.2, s), bochecha(48, 54, s), bochecha(72, 54, s),
    ].join('');
  } },

  besouro: { tom: 165, desenho(c, id, s) {
    let n = 0;
    return [
      linha('M30 66 L14 60 L8 72 M28 82 L10 88 L8 100 M36 94 L28 104', s, 3.4),
      linha('M90 66 L106 60 L112 72 M92 82 L110 88 L112 100 M84 94 L92 104', s, 3.4),
      forma('path', 'd="M24 72 Q24 52 60 52 Q96 52 96 72 Q96 100 60 102 Q24 100 24 72Z"', c.corpo, id, n++, s),
      linha('M60 54 V101', s, 2.6),
      forma('path', 'd="M34 54 Q34 32 60 32 Q86 32 86 54 Q76 58 60 58 Q44 58 34 54Z"', c.corpo, id, n++, s, [-3, -3]),
      chapado('path', 'd="M54 34 Q50 16 62 4 Q60 18 68 24 Q70 30 66 34Z"', c.corpo, s),
      olho(50, 44, 5.8, s), olho(70, 44, 5.8, s),
      sorriso(60, 51, 3.6, s),
      brilho(38, 66, 9, 3.6, s), brilho(80, 70, 4, 2, s),
    ].join('');
  } },

  vaga_lume: { tom: 62, desenho(c, id, s) {
    let n = 0;
    const escuro = '#3b3355';
    return [
      s.silhueta ? '' : `<g stroke="${c.corpo}" stroke-width="3" stroke-linecap="round" opacity=".9"><path d="M60 104 V110 M38 96 L32 102 M82 96 L88 102 M30 84 H22 M90 84 H98"/></g><circle cx="60" cy="86" r="24" fill="${c.corpo}" opacity=".25"/>`,
      asaVidro('ellipse', 'cx="38" cy="54" rx="13" ry="24" transform="rotate(30 38 54)"', s, 'M44 42 Q38 56 30 66'),
      asaVidro('ellipse', 'cx="82" cy="54" rx="13" ry="24" transform="rotate(-30 82 54)"', s, 'M76 42 Q82 56 90 66'),
      forma('ellipse', 'cx="60" cy="86" rx="16" ry="14"', c.corpo, id, n++, s),
      s.silhueta ? '' : '<ellipse cx="55" cy="82" rx="6" ry="4" fill="#fff" opacity=".9"/>',
      forma('path', 'd="M44 72 Q42 50 60 48 Q78 50 76 72 Q68 80 60 80 Q52 80 44 72Z"', escuro, id, n++, s),
      linha('M60 50 V79', s, 2.2),
      linha('M44 80 L36 92 M76 80 L84 92', s, 2.8),
      linha('M54 30 Q48 16 40 12', s, 2.4), linha('M66 30 Q72 16 80 12', s, 2.4),
      forma('circle', 'cx="60" cy="38" r="13"', c.detalhe, id, n++, s, [-3, -3]),
      olho(54, 37, 5.4, s), olho(66, 37, 5.4, s),
      sorriso(60, 44, 3.4, s),
    ].join('');
  } },

  formiga: { tom: 16, desenho(c, id, s) {
    let n = 0;
    return [
      asaVidro('ellipse', 'cx="70" cy="40" rx="11" ry="24" transform="rotate(35 70 40)"', s, 'M66 30 Q72 42 80 50'),
      asaVidro('ellipse', 'cx="62" cy="38" rx="9" ry="20" transform="rotate(10 62 38)"', s),
      linha('M54 70 L44 86 L40 104 M60 72 L60 88 L64 104 M66 70 L78 84 L88 104', s, 3.2),
      forma('ellipse', 'cx="90" cy="70" rx="22" ry="18"', c.corpo, id, n++, s),
      s.silhueta ? '' : '<path d="M78 60 Q86 70 80 82 M90 54 Q98 70 92 86" fill="none" stroke="#111" stroke-width="2" opacity=".55"/>',
      forma('ellipse', 'cx="60" cy="64" rx="13" ry="10"', c.corpo, id, n++, s, [-3, -3]),
      linha('M26 40 Q18 26 24 14 M36 38 Q36 24 46 16', s, 2.4),
      forma('circle', 'cx="32" cy="56" r="17"', c.corpo, id, n++, s, [-3, -3]),
      chapado('path', 'd="M20 38 L22 28 L28 34 L32 24 L36 34 L42 28 L44 38Z"', '#ffd23f', s),
      olho(25, 54, 5.6, s, [-1, 0]), olho(39, 54, 5.6, s, [-1, 0]),
      sorriso(32, 62, 4, s), bochecha(20, 62, s),
      brilho(84, 62, 7, 3, s),
    ].join('');
  } },

  libelula: { tom: 196, desenho(c, id, s) {
    let n = 0;
    return [
      asaVidro('ellipse', 'cx="32" cy="40" rx="28" ry="9" transform="rotate(-12 32 40)"', s, 'M10 42 Q30 38 54 42'),
      asaVidro('ellipse', 'cx="88" cy="40" rx="28" ry="9" transform="rotate(12 88 40)"', s, 'M110 42 Q90 38 66 42'),
      asaVidro('ellipse', 'cx="34" cy="58" rx="26" ry="8" transform="rotate(14 34 58)"', s, 'M12 54 Q32 58 54 60'),
      asaVidro('ellipse', 'cx="86" cy="58" rx="26" ry="8" transform="rotate(-14 86 58)"', s, 'M108 54 Q88 58 66 60'),
      tubo('M60 60 V100', c.corpo, 7, s),
      s.silhueta ? '' : linha('M56 70 H64 M56 78 H64 M56 86 H64 M56 94 H64', s, 1.6),
      forma('ellipse', 'cx="60" cy="50" rx="10" ry="13"', c.corpo, id, n++, s, [-3, -3]),
      forma('circle', 'cx="60" cy="28" r="14"', c.corpo, id, n++, s, [-3, -3]),
      olho(51, 24, 8, s, [0, 0.4], c.detalhe), olho(69, 24, 8, s, [0, 0.4], c.detalhe),
      sorriso(60, 35, 4, s),
    ].join('');
  } },

  efemera: { tom: 50, desenho(c, id, s) {
    let n = 0;
    return [
      linha('M96 70 Q110 50 116 20 M94 72 Q112 60 118 36 M92 74 Q106 70 116 56', s, 1.8),
      asaVidro('path', 'd="M54 64 Q50 24 70 6 Q84 30 74 64Z"', s, 'M62 60 Q60 34 70 12 M68 62 Q70 36 76 22'),
      asaVidro('path', 'd="M70 66 Q80 46 92 46 Q92 62 80 68Z"', s),
      forma('path', 'd="M30 66 Q50 58 78 64 Q96 68 96 72 Q80 78 56 76 Q36 76 30 66Z"', c.corpo, id, n++, s, [-3, -3]),
      s.silhueta ? '' : linha('M60 64 V76 M70 66 V76 M80 67 V75', s, 1.5),
      linha('M40 74 L32 92 L26 104 M50 76 L50 92 L54 104 M60 76 L68 90 L74 104', s, 2.4),
      linha('M22 52 Q14 40 10 34 M26 50 Q24 38 26 30', s, 2),
      forma('circle', 'cx="26" cy="62" r="13"', c.corpo, id, n++, s, [-3, -3]),
      olho(20, 60, 5.6, s, [-1, 0]), olho(32, 60, 5.6, s, [-1, 0]),
      sorriso(26, 67, 3.4, s),
    ].join('');
  } },

  cigarra: { tom: 118, desenho(c, id, s) {
    let n = 0;
    return [
      asaVidro('path', 'd="M52 46 Q20 50 14 86 Q16 100 30 98 Q48 90 58 60Z"', s, 'M50 52 Q32 66 22 92 M46 58 Q38 80 36 94'),
      asaVidro('path', 'd="M68 46 Q100 50 106 86 Q104 100 90 98 Q72 90 62 60Z"', s, 'M70 52 Q88 66 98 92 M74 58 Q82 80 84 94'),
      forma('path', 'd="M40 56 Q40 42 60 42 Q80 42 80 56 Q82 84 60 96 Q38 84 40 56Z"', c.corpo, id, n++, s),
      s.silhueta ? '' : linha('M48 66 H72 M48 74 H72 M50 82 H70', s, 1.8),
      linha('M44 86 L36 100 M76 86 L84 100', s, 3),
      forma('path', 'd="M28 40 Q28 24 60 24 Q92 24 92 40 Q92 50 60 50 Q28 50 28 40Z"', c.corpo, id, n++, s, [-3, -3]),
      olho(30, 36, 8, s, [-0.6, 0]), olho(90, 36, 8, s, [0.6, 0]),
      s.silhueta ? '' : `<g fill="${c.detalhe}" stroke="#111" stroke-width="1.4"><circle cx="54" cy="31" r="2"/><circle cx="60" cy="29" r="2"/><circle cx="66" cy="31" r="2"/></g>`,
      sorriso(60, 40, 6, s),
      brilho(48, 50, 6, 2.6, s),
    ].join('');
  } },

  ra: { tom: 98, desenho(c, id, s) {
    let n = 0;
    const dedos = (x) => (s.silhueta ? '' : `<g fill="#ff9a3c" stroke="#111" stroke-width="1.8"><circle cx="${x - 6}" cy="103" r="3"/><circle cx="${x}" cy="104" r="3"/><circle cx="${x + 6}" cy="103" r="3"/></g>`);
    return [
      forma('path', 'd="M20 96 Q8 80 22 66 Q34 58 40 74 Q42 92 30 100Z"', c.corpo, id, n++, s),
      forma('path', 'd="M100 96 Q112 80 98 66 Q86 58 80 74 Q78 92 90 100Z"', c.corpo, id, n++, s),
      dedos(22), dedos(98),
      forma('path', 'd="M34 82 Q30 48 60 44 Q90 48 86 82 Q84 98 60 100 Q36 98 34 82Z"', c.corpo, id, n++, s),
      chapado('path', 'd="M44 84 Q44 66 60 66 Q76 66 76 84 Q74 96 60 97 Q46 96 44 84Z"', c.claro, s),
      s.silhueta ? '' : `<path d="M36 64 Q28 76 34 90 M84 64 Q92 76 86 90" fill="none" stroke="${c.detalhe}" stroke-width="3" stroke-linecap="round"/>`,
      chapado('path', 'd="M40 78 Q36 90 40 100 L48 100 Q46 90 50 82Z"', c.corpo, s),
      chapado('path', 'd="M80 78 Q84 90 80 100 L72 100 Q74 90 70 82Z"', c.corpo, s),
      dedos(44), dedos(76),
      forma('circle', 'cx="40" cy="40" r="14"', c.corpo, id, n++, s, [-3, -3]),
      forma('circle', 'cx="80" cy="40" r="14"', c.corpo, id, n++, s, [-3, -3]),
      olho(40, 38, 10, s, [0.3, 0], '#e8323a'), olho(80, 38, 10, s, [-0.3, 0], '#e8323a'),
      linha('M44 60 Q60 70 76 60', s, 2.8), bochecha(40, 58, s), bochecha(80, 58, s),
      brilho(48, 56, 6, 3, s),
    ].join('');
  } },

  salamandra: { tom: 52, desenho(c, id, s) {
    let n = 0;
    const preto = '#26222a';
    return [
      tubo('M30 84 Q10 84 8 70 Q8 58 20 60', preto, 11, s),
      linha('M40 88 L30 104 M50 90 L56 104 M80 88 L74 104 M90 86 L98 104', s, 5),
      forma('path', 'd="M24 84 Q30 66 60 66 Q84 66 96 74 Q100 90 70 92 Q40 94 24 84Z"', preto, id, n++, s, [-3, -3]),
      forma('ellipse', 'cx="96" cy="66" rx="18" ry="14"', preto, id, n++, s, [-3, -3]),
      s.silhueta ? '' : `<g fill="${c.corpo}" stroke="#111" stroke-width="1.6"><ellipse cx="40" cy="76" rx="6" ry="4"/><ellipse cx="58" cy="72" rx="5" ry="3.6"/><ellipse cx="74" cy="80" rx="6" ry="3.6"/><ellipse cx="14" cy="68" rx="3.4" ry="2.6"/><ellipse cx="98" cy="56" rx="5" ry="3"/></g>`,
      olho(92, 60, 6, s, [1, 0]), olho(106, 60, 6, s, [1, 0]),
      sorriso(102, 70, 5, s),
      brilho(88, 60, 5, 2.4, s),
    ].join('');
  } },

  tritao: { tom: 84, desenho(c, id, s) {
    let n = 0;
    return [
      forma('path', 'd="M30 78 Q12 74 6 56 Q4 48 10 50 Q18 66 32 70Z"', c.corpo, id, n++, s),
      linha('M40 84 L30 104 M50 86 L56 104 M80 84 L74 104 M88 82 L96 104', s, 4.6),
      chapado('path', 'd="M30 70 Q34 58 40 66 Q46 54 52 64 Q58 52 64 62 Q70 52 76 62 Q80 56 84 64 L84 70 H30Z"', c.detalhe, s),
      forma('path', 'd="M26 80 Q30 64 58 64 Q84 64 94 72 Q98 88 68 90 Q40 92 26 80Z"', c.corpo, id, n++, s, [-3, -3]),
      chapado('path', 'd="M36 86 Q60 92 90 82 Q88 90 66 92 Q46 92 36 86Z"', c.detalhe, s),
      forma('ellipse', 'cx="96" cy="66" rx="18" ry="13"', c.corpo, id, n++, s, [-3, -3]),
      s.silhueta ? '' : '<g fill="#1d1a1e"><circle cx="46" cy="72" r="2.4"/><circle cx="62" cy="70" r="2"/><circle cx="76" cy="74" r="2.4"/></g>',
      olho(92, 61, 6, s, [1, 0]), olho(106, 61, 6, s, [1, 0]),
      sorriso(102, 70, 4.6, s), bochecha(110, 70, s),
    ].join('');
  } },

  lagosta: { tom: 222, desenho(c, id, s) {
    let n = 0;
    return [
      linha('M50 34 Q30 14 4 10', s, 2), linha('M70 34 Q90 14 116 10', s, 2),
      linha('M40 60 L26 64 L22 76 M40 70 L24 78 L22 90 M80 60 L94 64 L98 76 M80 70 L96 78 L98 90', s, 3),
      chapado('path', 'd="M60 86 L38 104 Q48 108 54 102 L60 96 L66 102 Q72 108 82 104Z"', c.corpo, s),
      linha('M60 96 V104', s, 2),
      forma('path', 'd="M46 74 Q46 66 60 66 Q74 66 74 74 L72 90 Q60 96 48 90Z"', c.corpo, id, n++, s, [-3, -3]),
      s.silhueta ? '' : linha('M48 78 H72 M49 84 H71', s, 1.8),
      linha('M42 52 Q24 46 22 30', s, 6), linha('M78 52 Q96 46 98 30', s, 6),
      forma('path', 'd="M10 26 Q6 6 22 4 Q34 4 32 18 L24 20 L32 26 Q30 38 18 38 Q10 36 10 26Z"', c.corpo, id, n++, s, [-3, -3]),
      forma('path', 'd="M110 26 Q114 6 98 4 Q86 4 88 18 L96 20 L88 26 Q90 38 102 38 Q110 36 110 26Z"', c.corpo, id, n++, s, [-3, -3]),
      forma('path', 'd="M38 52 Q38 30 60 30 Q82 30 82 52 Q80 70 60 70 Q40 70 38 52Z"', c.corpo, id, n++, s),
      olho(51, 44, 7, s), olho(69, 44, 7, s),
      sorriso(60, 56, 6, s), bochecha(44, 58, s), bochecha(76, 58, s),
      brilho(46, 36, 6, 2.6, s),
    ].join('');
  } },

  estrela: { tom: 24, desenho(c, id, s) {
    let n = 0;
    const pontas = [];
    for (let i = 0; i < 5; i++) {
      const a = (-90 + i * 72) * Math.PI / 180, b = (-90 + i * 72 + 36) * Math.PI / 180;
      pontas.push([60 + 50 * Math.cos(a), 58 + 48 * Math.sin(a)], [60 + 22 * Math.cos(b), 58 + 21 * Math.sin(b)]);
    }
    let d = `M${pontas[0][0].toFixed(1)} ${pontas[0][1].toFixed(1)}`;
    for (let i = 1; i <= 10; i++) { const [x, y] = pontas[i % 10], [px, py] = pontas[i - 1]; d += ` Q${((px + x) / 2 + (i % 2 ? 0 : 0)).toFixed(1)} ${((py + y) / 2).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`; }
    const pontos = s.silhueta ? '' : pontas.filter((_, i) => i % 2 === 0).map(([x, y]) => `<circle cx="${(60 + (x - 60) * 0.62).toFixed(1)}" cy="${(58 + (y - 58) * 0.62).toFixed(1)}" r="3" fill="${c.claro}" stroke="#111" stroke-width="1.4"/>`).join('');
    return [
      forma('path', `d="${d}Z" stroke-linejoin="round"`, c.corpo, id, n++, s),
      pontos,
      olho(52, 56, 6.5, s), olho(68, 56, 6.5, s),
      sorriso(60, 65, 5, s), bochecha(46, 66, s), bochecha(74, 66, s),
      brilho(54, 22, 4, 2, s),
    ].join('');
  } },

  enguia: { tom: 152, desenho(c, id, s) {
    let n = 0;
    const corpo = 'M20 94 Q48 98 64 82 Q78 66 56 56 Q38 46 58 34';
    return [
      s.silhueta ? '' : `<path d="M30 96 Q40 86 46 92 Q54 82 60 88" fill="${c.detalhe}" stroke="#111" stroke-width="2.4" stroke-linejoin="round"/>`,
      tubo(corpo, c.corpo, 18, s),
      s.silhueta ? '' : `<path d="M24 92 Q48 94 60 82 Q72 68 54 58" fill="none" stroke="${c.claro}" stroke-width="5" stroke-linecap="round"/>`,
      forma('ellipse', 'cx="62" cy="30" rx="20" ry="16"', c.corpo, id, n++, s, [-3, -3]),
      chapado('path', 'd="M78 36 Q92 30 90 44 Q84 42 78 40Z"', c.detalhe, s),
      olho(55, 26, 6.5, s), olho(70, 26, 6.5, s),
      sorriso(62, 36, 5, s), bochecha(50, 37, s), bochecha(76, 36, s),
      brilho(54, 18, 6, 2.4, s),
    ].join('');
  } },
};

// Espécies ainda sem ilustração: um ovo com ponto de interrogação, para a prévia não quebrar.
const RESERVA = { tom: 200, desenho(c, id, s) {
  return forma('ellipse', 'cx="60" cy="66" rx="30" ry="38"', c.corpo, id, 0, { silhueta: s.silhueta }) +
    `<text x="60" y="80" text-anchor="middle" font-size="40" font-family="Bangers, Impact, sans-serif" fill="${s.silhueta ? '#fff' : '#111'}">?</text>`;
} };

export const temIlustracao = (especieId) => Object.hasOwn(ILUSTRACOES, especieId);

export function ilustrar(especieId, cores, id, { silhueta = false } = {}) {
  const il = ILUSTRACOES[especieId] || RESERVA;
  const s = { silhueta };
  return `<defs><pattern id="${id}ret" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="1.6" cy="1.6" r=".95" fill="#111" opacity=".55"/></pattern></defs>` +
    il.desenho(cores, id, s);
}

export const tomDaEspecie = (especieId) => (ILUSTRACOES[especieId] || RESERVA).tom;
