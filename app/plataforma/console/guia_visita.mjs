// #2590: passos do guia do console. O tutorial roda no app (js/console.js); aqui só se escolhem os alvos visíveis do aparelho.
const visivel = (el) => {
  if (!el || el.hidden) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
};

const PASSOS = [
  { sel: '.mesa', k: 'pilhas' },
  { sel: '#sLiga', k: 'liga' },
  { sel: '#lcd', k: 'lcd' },
  { sel: '.cruz', k: 'cruz' },
  { sel: '#bA', k: 'a' },
  { sel: '#bB', k: 'b' },
  { sel: '#sSom', k: 'som' },
  { sel: '#sFalar', k: 'mic' },
  { sel: '#sRes', k: 'reset' },
  { sel: '#fita, #fReabrir', k: 'audios' },
  { sel: '#ajudaConsoleAbrir', k: 'ajuda' },
];

export function bootOcupado(doc) {
  const boot = doc && doc.getElementById('boot');
  return !!(boot && !boot.hidden);
}

export function passosDoConsole(doc, t, lado = 'baixo') {
  const passos = [], usados = new Set();
  for (const { sel, k } of PASSOS) {
    let el = null;
    try { el = doc.querySelector(sel); } catch (e) { /* seletor */ }
    if (!visivel(el) || usados.has(el)) continue;
    usados.add(el);
    passos.push({ alvo: () => el, titulo: t(`app.console.guia.${k}.t`), texto: t(`app.console.guia.${k}.d`), lado });
  }
  return passos;
}
