// Código curto de uma falha no aparelho (#904), de LISTA FECHADA: o ponto do código + o tipo do erro (error.name), nunca a mensagem.
// Só letras minúsculas, números e _, até 24 (é o que o cartão de erro da nota por voz aceita mostrar).
const TIPOS = { typeerror: 'type', rangeerror: 'range', syntaxerror: 'syntax', encodingerror: 'encod', notsupportederror: 'nosup', notallowederror: 'noall',
  invalidstateerror: 'estado', networkerror: 'net', aborterror: 'abort', timeouterror: 'tempo', securityerror: 'seguro', notreadableerror: 'noler',
  quotaexceedederror: 'cota', dataerror: 'dado', operationerror: 'oper', error: 'erro',
  referenceerror: 'referror', evalerror: 'eval', urierror: 'uri', notfounderror: 'nofound', constrainterror: 'restr', invalidaccesserror: 'acesso',
  invalidcharactererror: 'char', datacloneerror: 'clone', unknownerror: 'desc', inuseerror: 'emuso', overconstrainederror: 'sobre', versionerror: 'versao',
  nomodificationallowederror: 'nomod', indexsizeerror: 'indice', readonlyerror: 'soler', transactioninactiveerror: 'transa' };
export const tipoDoErro = (e) => { const n = e && typeof e === 'object' ? String(e.name || '').toLowerCase() : ''; return Object.hasOwn(TIPOS, n) ? TIPOS[n] : 'outro'; };
export const codigoDeFalha = (ponto, e) => (String(ponto) + '_' + tipoDoErro(e)).replace(/[^a-z0-9_]/g, '').slice(0, 24);
// Marca no erro o ponto do código em que ele nasceu (o primeiro ponto vence); erro que não é objeto vira Error.
export function marcar(ponto, e) {
  const x = e && typeof e === 'object' ? e : new Error('erro');
  try { if (!x.ponto) x.ponto = ponto; } catch (_) { /* objeto congelado */ }
  return x;
}
// Lugar da falha (#904): arquivo e linha do primeiro quadro da pilha dentro de /js/ (app.js:660), nunca a URL, a mensagem nem o nome da função.
// Vazio se a pilha não tem quadro assim (outro navegador, erro sem pilha). Forma fixa nome.js:linha, até 24 (LUGAR_OK).
export const lugarDoErro = (e) => {
  let pilha = ''; try { pilha = e && typeof e === 'object' ? String(e.stack || '') : ''; } catch (_) { return ''; }
  const m = pilha.match(/\/js\/([A-Za-z0-9_]{1,16}\.m?js):(\d{1,6})(?::\d+)?\)?\s*(?:\n|$)/);
  return m ? (m[1] + ':' + m[2]).toLowerCase() : '';
};
export const LUGAR_OK = /^[a-z0-9_]{1,16}\.m?js:\d{1,6}$/;
