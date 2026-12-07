// FlipKin · ondas sonoras da gravação por voz (#891). Só mede o volume do microfone para mexer em barras na tela:
// nada do áudio é guardado nem enviado por aqui (regra #811; o áudio da nota segue só pelo MediaRecorder).
export const BARRAS = 5;
const PESOS = [0.55, 0.85, 1, 0.8, 0.5];
export const ALTURA_MIN = 0.15;

// Volume de 0 a 1 a partir das amostras do AnalyserNode (bytes de 0 a 255, silêncio em 128).
export function nivelDoVolume(dados) {
  if (!dados || !dados.length) return 0;
  let soma = 0;
  for (let i = 0; i < dados.length; i++) { const v = (dados[i] - 128) / 128; soma += v * v; }
  return Math.min(1, Math.sqrt(soma / dados.length) * 4);
}
// Altura (scaleY) de cada barra: o piso mantém as barras visíveis no silêncio; o 'tempo' dá um leve balanço entre elas.
export function alturas(nivel, tempo = 0) {
  const n = Math.max(0, Math.min(1, nivel || 0));
  return PESOS.map((p, i) => Math.min(1, ALTURA_MIN + n * p * (0.85 + 0.15 * Math.sin(tempo / 120 + i * 1.7))));
}
