// O início do trecho vem do ponto que a pessoa marcou, não do começo da linha (#1651).
// A IA lê o recorte com a linha inteira e devolve o texto desde o começo da linha; a leitura do aparelho sabe onde o trecho
// marcado começa. Aqui o texto da IA é cortado antes das primeiras palavras marcadas. Sem achar o ponto com segurança, não corta.
const norm = (s) => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// Quebra o texto em palavras com a posição de cada uma no texto original.
function palavras(texto) {
  const r = []; const re = /\S+/gu; let m;
  while ((m = re.exec(texto))) { const n = norm(m[0]); if (n) r.push({ n, pos: m.index }); }
  return r;
}

// textoIA: o que a IA devolveu; textoMarcado: o trecho marcado lido no aparelho (começa onde a pessoa tocou).
const CORTE = /^\[…\]\s*/u;
export function cortarNoInicio(textoIA, textoMarcado) {
  const ia = String(textoIA || '').trim();
  const comCorte = CORTE.test(String(textoMarcado || ''));   // o aparelho marca o começo cortado com "[…]"; o texto da IA segue igual
  const cortado = (t) => (comCorte && t && !CORTE.test(t) ? `[…] ${t}` : t);
  const alvo = palavras(String(textoMarcado || '').replace(CORTE, '')).slice(0, 3).map((p) => p.n);
  if (!ia || !alvo.length) return ia;
  const pia = palavras(ia);
  for (let k = alvo.length; k >= 1; k--) {   // tenta com 3, 2 e 1 palavras; uma só só vale se aparece uma vez
    const seq = alvo.slice(0, k), achados = [];
    for (let i = 0; i + k <= pia.length; i++) if (seq.every((w, j) => pia[i + j].n === w)) achados.push(i);
    if (k === 1 && achados.length !== 1) return ia;
    if (!achados.length) continue;
    const i = achados[0];
    return cortado(i === 0 ? ia : ia.slice(pia[i].pos).trim());
  }
  return ia;
}
