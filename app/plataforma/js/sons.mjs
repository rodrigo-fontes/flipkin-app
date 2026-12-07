// Sons do app (Issue #802): interruptor por aparelho em Ajustes. Sem escolha feita, os sons ficam ligados (como sempre foi).
// Vale para os sons do app (capinha, lixeira, etc.); o som do console tem o seu próprio botão e não muda.
export const CHAVE_SONS = 'flipkin.sons';

/** @param {{ getItem(k: string): string | null } | null | undefined} armazem */
export function sonsLigados(armazem) {
  let v = null;
  try { v = armazem ? armazem.getItem(CHAVE_SONS) : null; } catch (e) { /* sem armazenamento: ligados */ }
  return v !== '0';
}

/** @param {boolean} ligados @param {{ setItem(k: string, v: string): void } | null | undefined} armazem */
export function guardarSons(ligados, armazem) {
  try { if (armazem) armazem.setItem(CHAVE_SONS, ligados ? '1' : '0'); } catch (e) { /* sem armazenamento: vale só nesta sessão */ }
}

// ---------- sons da gravação por voz (Issue #912) ----------
// Dois tons curtos sintetizados (sem arquivo de áudio): subindo ao começar, descendo ao parar. Só retorno para a pessoa.
// Regras: o de início toca e TERMINA antes de o microfone abrir (nunca entra na nota nem na transcrição); o de parar toca
// depois de o microfone ser solto; volume baixo, menos de 200 ms; falha de som é engolida e nunca atrapalha a gravação.
export const VOLUME_VOZ = 0.08;      // ganho de pico (baixo)
export const MAX_SOM_MS = 200;       // teto de duração de cada som
const MARGEM_MS = 40;                // folga depois do último tom, para o som acabar antes de abrir o microfone
const ATAQUE_S = 0.008;              // rampa de entrada/saída: sem estalo no começo e no fim
const TONS = { inicio: [[660, 0, 0.07], [990, 0.08, 0.08]], fim: [[990, 0, 0.07], [660, 0.08, 0.08]] };   // [Hz, início s, duração s]

/** Tons de um som, em ordem: [{ freq, ini, dur }] (segundos). `inicio` sobe, `fim` desce. Desconhecido: lista vazia. */
export function tonsDe(tipo) {
  return (TONS[tipo] || []).map(([freq, ini, dur]) => ({ freq, ini, dur }));
}
/** Duração do som em milissegundos (fim do último tom). */
export function duracaoMs(tipo) {
  return Math.round(Math.max(0, ...tonsDe(tipo).map((t) => t.ini + t.dur)) * 1000);
}

/**
 * @param {{ criarContexto: () => any, ligado?: () => boolean, esperar?: (ms: number) => Promise<void> }} o
 *   criarContexto: devolve um AudioContext (ou lança); ligado: o interruptor Sons de Ajustes; esperar: espera em ms (injetável nos testes).
 */
export function criarSom({ criarContexto, ligado = () => true, esperar = (ms) => new Promise((ok) => setTimeout(ok, ms)) }) {
  let ctx = null;
  const obter = () => {
    if (ctx && ctx.state === 'closed') ctx = null;
    if (!ctx) ctx = criarContexto();
    return ctx;
  };
  return {
    /** Chamar direto do clique (iOS só deixa o contexto tocar se nasceu ou foi retomado no gesto). Nunca lança. */
    preparar() {
      try { if (!ligado()) return; const c = obter(); if (c && c.state !== 'running' && c.resume) c.resume().catch(() => {}); } catch (e) { /* sem som */ }
    },
    /** Toca e devolve uma promessa que só se cumpre quando o som já acabou. Nunca rejeita: em qualquer falha cumpre na hora. */
    async tocar(tipo) {
      try {
        if (!ligado()) return;
        const tons = tonsDe(tipo); if (!tons.length) return;
        const c = obter(); if (!c) return;
        if (c.state !== 'running' && c.resume) { try { await Promise.race([c.resume(), esperar(250)]); } catch (e) { /* tenta tocar assim mesmo */ } }
        const t0 = c.currentTime + 0.01;
        for (const { freq, ini, dur } of tons) {
          const o = c.createOscillator(), g = c.createGain();
          o.type = 'sine'; o.frequency.setValueAtTime(freq, t0 + ini);
          g.gain.setValueAtTime(0.0001, t0 + ini);
          g.gain.linearRampToValueAtTime(VOLUME_VOZ, t0 + ini + ATAQUE_S);
          g.gain.linearRampToValueAtTime(0.0001, t0 + ini + dur);
          o.connect(g); g.connect(c.destination); o.start(t0 + ini); o.stop(t0 + ini + dur + 0.01);
        }
        await esperar(duracaoMs(tipo) + MARGEM_MS + 10);
      } catch (e) { /* sem som: a gravação segue */ }
    },
  };
}

/** A ordem que importa: o som de início acaba, e só então o microfone abre. Falha do som não impede o microfone. */
export async function somAntesDoMicrofone(som, abrirMicrofone) {
  try { await som.tocar('inicio'); } catch (e) { /* sem som */ }
  return abrirMicrofone();
}
