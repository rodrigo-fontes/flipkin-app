// FlipKin · gravação em WAV para a IA ouvir (#891). O Gemini aceita WAV e não lista webm/mp4, que é o que o MediaRecorder entrega:
// por isso o console sempre converteu antes de enviar, e a nota por voz passa a usar o mesmo caminho (esta função é dos dois).
// WAV PCM 16 bits, mono, 8 kHz (qualidade de telefone: basta para fala): 60 s ≈ 960 KB, base64 ≈ 1,3 MB, dentro do teto do servidor (3 MB).
// Nada é guardado: o áudio só existe nas variáveis desta chamada.
import { marcar } from './falha_codigo.mjs?v=043dc5c';
export const TAXA_WAV = 8000;
export function cortarSilencio(am, taxa) {
  const jan = Math.floor(taxa * .02), nj = Math.floor(am.length / jan); if (nj < 5) return am;
  const rms = new Float32Array(nj); let pico = 0;
  for (let j = 0; j < nj; j++) { let q = 0; for (let k = j * jan; k < (j + 1) * jan; k++) q += am[k] * am[k]; rms[j] = Math.sqrt(q / jan); pico = Math.max(pico, rms[j]); }
  const lim = Math.max(.01, pico * .1);
  let ini = 0; while (ini < nj && rms[ini] < lim) ini++;
  let fim = nj - 1; while (fim > ini && rms[fim] < lim) fim--;
  if (ini >= nj) return am;                                         // só silêncio: manda como está
  const folga = Math.floor(taxa * .15), a = Math.max(0, ini * jan - folga), b = Math.min(am.length, (fim + 1) * jan + folga);
  return (b - a) < taxa * .3 ? am : am.subarray(a, b);
}
// Tem fala de verdade? Pelo menos ~0,2 s com som acima do ruído de fundo (gravação muda ou só chiado não vai).
export function temVoz(am, taxa) {
  // Ignora o começo (resto do bip e o clique do botão) e o fim (clique de soltar): ruído de botão não conta como fala.
  am = am.subarray(Math.floor(taxa * .25), Math.max(Math.floor(taxa * .25), am.length - Math.floor(taxa * .15)));
  const jan = Math.floor(taxa * .02), nj = Math.floor(am.length / jan); if (nj < 10) { temVoz.ult = { janelas: nj }; return false; }
  const rms = []; for (let j = 0; j < nj; j++) { let q = 0; for (let k = j * jan; k < (j + 1) * jan; k++) q += am[k] * am[k]; rms.push(Math.sqrt(q / jan)); }
  const ord = rms.slice().sort((a, b) => a - b), fundo = ord[Math.floor(nj * .2)], pico = ord[nj - 1];   // "silêncio" e pico desta gravação
  // O microfone do iPhone pode entregar a fala bem baixinha (controle automático de ganho): o limite é relativo ao
  // fundo desta gravação, com um mínimo baixo. Fala = ~0,24 s acima de 3,5× o fundo e um pico bem destacado.
  const lim = Math.max(.004, fundo * 3.5), acima = rms.filter((r) => r > lim).length;
  temVoz.ult = { janelas: nj, acima: acima, fundo: +fundo.toFixed(4), pico: +pico.toFixed(3), lim: +lim.toFixed(4) };
  return acima >= 12 && pico > fundo * 5;
}

// Reduz o canal (média de cada janela: evita chiado) para a taxa pedida.
export function reduzir(src, taxaOrigem, duracao, taxa = TAXA_WAV) {
  const passo = taxaOrigem / taxa, total = Math.floor(duracao * taxa), am = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const a = Math.floor(i * passo), b = Math.max(a + 1, Math.floor((i + 1) * passo));
    let soma = 0; for (let k = a; k < b; k++) soma += src[k] || 0;
    am[i] = Math.max(-1, Math.min(1, soma / (b - a)));
  }
  return am;
}
// Amostras (-1 a 1) → bytes de um WAV PCM 16 bits mono. Fala baixinha sobe de volume (ganho até 10x): a IA ouve melhor.
export function wavDeAmostras(fala, taxa = TAXA_WAV) {
  const n = fala.length, out = new DataView(new ArrayBuffer(44 + n * 2));
  let maxA = 0; for (let i = 0; i < n; i++) maxA = Math.max(maxA, Math.abs(fala[i]));
  const ganho = maxA > 0 ? Math.min(10, .9 / maxA) : 1;
  const str = (o, t) => { for (let i = 0; i < t.length; i++) out.setUint8(o + i, t.charCodeAt(i)); };
  str(0, 'RIFF'); out.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
  out.setUint32(24, taxa, true); out.setUint32(28, taxa * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); str(36, 'data'); out.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) { const v = Math.max(-1, Math.min(1, fala[i] * ganho)); out.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true); }
  return { bytes: new Uint8Array(out.buffer), ganho };
}
export function base64DeBytes(u8) { let bin = ''; for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(bin); }
// Amostras já decodificadas → { b64, wav, segundos, ganho }. exigirVoz (console): sem fala, lança Error com .vazio.
export function amostrasParaWav(src, taxaOrigem, duracao, { diag = () => {}, exigirVoz = true } = {}) {
  let am; try { am = reduzir(src, taxaOrigem, duracao); } catch (e) { throw marcar('audio_reamostrar', e); }
  const semBip = am.subarray(Math.min(am.length, Math.floor(TAXA_WAV * .15)));   // o começo pode ter o finzinho do bip de início
  if (exigirVoz) {
    const ok = temVoz(semBip, TAXA_WAV); diag('áudio', Object.assign({ s: +(am.length / TAXA_WAV).toFixed(1), voz: ok }, temVoz.ult || {}));
    if (!ok) { const e = new Error('não ouvi nada'); e.vazio = true; throw e; }
  }
  let fala, bytes, ganho;
  try { fala = cortarSilencio(semBip, TAXA_WAV); ({ bytes, ganho } = wavDeAmostras(fala)); } catch (e) { throw marcar('audio_wav', e); }
  diag('envio', { s: +(fala.length / TAXA_WAV).toFixed(1), ganho: +ganho.toFixed(1) });
  let b64; try { b64 = base64DeBytes(bytes); } catch (e) { throw marcar('audio_base64', e); }
  return { b64, wav: new Blob([bytes], { type: 'audio/wav' }), segundos: fala.length / TAXA_WAV, ganho };
}
// Decodifica nas duas formas da API: o Safari antigo só aceita os callbacks (a forma de promessa devolve undefined), o novo aceita as duas.
const decodificar = (ac, dados) => new Promise((ok, no) => { const p = ac.decodeAudioData(dados, ok, no); if (p && typeof p.then === 'function') p.then(ok, no); });
const passo = async (ponto, f) => { try { return await f(); } catch (e) { throw marcar(ponto, e); } };   // cada falha sai com o ponto onde nasceu (e.ponto), para o código do cartão
// O que o MediaRecorder gravou (webm/mp4/ogg) → WAV. Cria o AudioContext só para decodificar e o fecha em seguida.
// Falhas (e.ponto): audio_vazio (sem bytes), audio_ler (blob), audio_semctx (sem AudioContext), audio_decodificar, audio_reamostrar, audio_wav, audio_base64.
export async function blobParaWav(blob, opcoes = {}) {
  if (!blob || !blob.size) throw marcar('audio_vazio', new Error('vazio'));
  const dados = await passo('audio_ler', () => blob.arrayBuffer());
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) throw marcar('audio_semctx', new Error('sem AudioContext'));
  const ac = await passo('audio_semctx', () => new AC());
  let buf;
  try { buf = await passo('audio_decodificar', () => decodificar(ac, dados)); }
  finally { try { const p = ac.close(); if (p && p.catch) p.catch(() => {}); } catch (_) { /* já fechado */ } }
  return amostrasParaWav(await passo('audio_reamostrar', () => buf.getChannelData(0)), buf.sampleRate, buf.duration, opcoes);
}
// #1172: gravação com pausas = um blob por trecho. Cada trecho é decodificado sozinho (cada um tem o seu cabeçalho), levado a 8 kHz e
// os trechos são emendados nas amostras; temVoz/cortarSilencio olham a gravação inteira (a pausa não grava nada, então não há silêncio a cortar entre eles).
export async function blobsParaWav(blobs, opcoes = {}) {
  if (!Array.isArray(blobs)) return blobParaWav(blobs, opcoes);
  const uteis = blobs.filter((b) => b && b.size);
  if (!uteis.length) throw marcar('audio_vazio', new Error('vazio'));
  if (uteis.length === 1) return blobParaWav(uteis[0], opcoes);
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) throw marcar('audio_semctx', new Error('sem AudioContext'));
  const ac = await passo('audio_semctx', () => new AC());
  const partes = [];
  try {
    for (const b of uteis) {
      const dados = await passo('audio_ler', () => b.arrayBuffer());
      const buf = await passo('audio_decodificar', () => decodificar(ac, dados));
      partes.push(await passo('audio_reamostrar', () => reduzir(buf.getChannelData(0), buf.sampleRate, buf.duration)));
    }
  } finally { try { const p = ac.close(); if (p && p.catch) p.catch(() => {}); } catch (_) { /* já fechado */ } }
  const total = partes.reduce((n, p) => n + p.length, 0), junto = new Float32Array(total); let o = 0;
  for (const p of partes) { junto.set(p, o); o += p.length; }
  return amostrasParaWav(junto, TAXA_WAV, total / TAXA_WAV, opcoes);
}
