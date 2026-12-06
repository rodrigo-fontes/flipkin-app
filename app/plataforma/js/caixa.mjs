// FlipKin · a caixa de cartucho que chega pelos Recebidos (Issue #443). Sons sintetizados no próprio aparelho (nenhum arquivo de áudio):
// rasgo da fita, duas batidas de papelão nas abas e um jingle curto de 8 bits que muda com o estado do cartucho.
let audio = null;
function contexto() {
  audio = audio || new (globalThis.AudioContext || globalThis.webkitAudioContext)();
  if (audio.state === 'suspended') audio.resume();
  return audio;
}
function ruido(a, ini, dur, f0, f1, vol) {
  const n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / n);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(), t0 = a.currentTime + ini;
  s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  v.gain.setValueAtTime(vol, t0); v.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); s.connect(f); f.connect(v); v.connect(a.destination); s.start(t0);
}
function tom(a, ini, dur, f0, f1, vol, tipo) {
  const o = a.createOscillator(), v = a.createGain(), t0 = a.currentTime + ini;
  o.type = tipo; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  v.gain.setValueAtTime(vol, t0); v.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(v); v.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
// Notas do jingle por estado: vazio (calmo), andamento e concluído (mais alegre).
export const JINGLE = { vazio: [392, 440, 392], andamento: [523, 659, 784, 1047], concluido: [523, 659, 784, 1047, 1319] };
export function somDaCaixa(estado) {
  try {
    const a = contexto();
    ruido(a, 0, 0.45, 1800, 5200, 0.35); ruido(a, 0.12, 0.3, 2600, 900, 0.2);
    tom(a, 0.55, 0.16, 150, 60, 0.5, 'triangle'); ruido(a, 0.55, 0.14, 500, 200, 0.3);
    tom(a, 0.7, 0.16, 130, 55, 0.5, 'triangle'); ruido(a, 0.7, 0.14, 450, 180, 0.3);
    (JINGLE[estado] || JINGLE.andamento).forEach((f, i) => tom(a, 1.05 + i * 0.11, 0.22, f, f, 0.16, 'square'));
    ruido(a, 1.05, 0.5, 6000, 9000, 0.06);
  } catch (e) { /* sem som */ }
}
// Passo a passo da abertura (em ms): a fita rasga, as abas abrem, o cartucho sai e as faíscas voam. Devolve uma função que cancela tudo.
export const TEMPOS = { rasgar: 30, abas: 520, cartucho: 1000, botoes: 1700 };
export function abrirCaixa(raiz, { estado, som, reduz, aoTerminar }) {
  const caixa = raiz.querySelector('.cx-caixa'), palco = raiz.querySelector('.cx-palco'), faiscas = raiz.querySelector('.cx-faiscas');
  const fim = () => { caixa.classList.add('rasgada', 'aberta'); palco.classList.add('saiu'); aoTerminar && aoTerminar(); };
  if (reduz) { fim(); return () => {}; }
  if (som) somDaCaixa(estado);
  const hs = [
    setTimeout(() => caixa.classList.add('rasgada'), TEMPOS.rasgar),
    setTimeout(() => caixa.classList.add('aberta'), TEMPOS.abas),
    setTimeout(() => {
      palco.classList.add('saiu');
      faiscas.innerHTML = Array.from({ length: 14 }, (_, i) => { const g = (i / 14) * Math.PI * 2, r = 70 + (i % 3) * 20;
        return `<i style="--x:${Math.round(Math.cos(g) * r)}px;--y:${Math.round(Math.sin(g) * r)}px;background:${['#ffd23f', '#e85a3c', '#3aa6e8', '#4fae32'][i % 4]}"></i>`; }).join('');
    }, TEMPOS.cartucho),
    setTimeout(() => aoTerminar && aoTerminar(), TEMPOS.botoes),
  ];
  return () => hs.forEach(clearTimeout);
}
