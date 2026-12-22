// Diagnóstico do app (Issue #1240): o mesmo texto do "Copiar diagnóstico" do console, lido de traca_diag no localStorage
// (o console grava até 150 eventos, inclusive os 'tempos' da voz). Sem endereço nem chave. Mantém o formato de textoDiag() do console.
import { VERSAO_PET } from './versoes.mjs?v=380d439';

export function eventosDiag(armazem) {
  try { const v = JSON.parse(armazem.getItem('traca_diag') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
// Acrescenta um acontecimento a traca_diag (mesmo formato do diag() do console, teto de 150). Nunca atrapalha: sem armazenamento, não grava.
export function registrarDiag(armazem, ev, dados = {}, quando = new Date()) {
  try {
    const v = eventosDiag(armazem);
    v.push({ t: quando.toISOString().slice(5, 23).replace('T', ' '), ev, ctx: '-', ...dados });
    if (v.length > 150) v.splice(0, v.length - 150);
    armazem.setItem('traca_diag', JSON.stringify(v));
    return true;
  } catch (e) { return false; }
}

// Falha que se repete fica visível (#1895): depois de N falhas seguidas grava um evento (e de novo a cada N seguintes); um sucesso zera.
export function contadorDeFalhas(armazem, ev, limite = 3) {
  let seguidas = 0;
  return {
    falhou(codigo, quando = new Date()) { seguidas++; if (seguidas % limite === 0) registrarDiag(armazem, ev, { seguidas, codigo }, quando); return seguidas; },
    ok() { seguidas = 0; },
    seguidas: () => seguidas,
  };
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
