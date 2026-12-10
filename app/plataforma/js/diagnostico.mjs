// Diagnóstico do app (Issue #1240): o mesmo texto do "Copiar diagnóstico" do console, lido de traca_diag no localStorage
// (o console grava até 150 eventos, inclusive os 'tempos' da voz). Sem endereço nem chave. Mantém o formato de textoDiag() do console.
import { VERSAO_PET } from './versoes.mjs?v=6ec369c';

export function eventosDiag(armazem) {
  try { const v = JSON.parse(armazem.getItem('traca_diag') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
const linha = (l) => l.t + ' ' + l.ev + ' ' + Object.keys(l).filter((k) => k !== 't' && k !== 'ev')
  .map((k) => k + '=' + (typeof l[k] === 'string' ? l[k].slice(0, 90) : JSON.stringify(l[k]))).join(' ');

export function textoDiagnostico(armazem, nav = globalThis.navigator || {}, quando = new Date()) {
  const ua = ((nav.userAgent || '').match(/\(([^)]+)\)/) || [])[1] || '';
  let inst = false; try { inst = !!globalThis.matchMedia('(display-mode: standalone)').matches; } catch (e) { /* fora do navegador */ }
  const cab = ['FlipKin · diagnóstico do app', 'pet ' + VERSAO_PET + ' · ' + quando.toLocaleString('pt-BR'), 'aparelho: ' + ua,
    'instalado: ' + inst, 'microfone: ' + (nav.mediaDevices ? 'sim' : 'não') + ' · gravador: ' + (globalThis.MediaRecorder ? 'sim' : 'não'), ''];
  return cab.concat(eventosDiag(armazem).slice(-90).map(linha)).join('\n');
}

// Copia no mesmo gesto do toque (regra do iOS: nada de await antes). Devolve a promessa do resultado: true copiou, false falhou.
export function copiarTexto(texto, nav = globalThis.navigator) {
  try { return Promise.resolve(nav.clipboard.writeText(texto)).then(() => true, () => false); } catch (e) { return Promise.resolve(false); }
}
