// FlipKin · guia da primeira visita da citação por foto (#1443): três cartões (Foto, Marque o trecho, Confira), mostrados só na
// primeira vez e reabertos pelo [?]. O "visto" fica no aparelho, por aparelho (localStorage); sem armazenamento, o guia só aparece de novo.
// Uma chave só por aparelho (o publicador exige chave literal).
const CHAVE_GUIA_FOTO = 'flipkin.guia_foto';
export function jaViuGuiaFoto(armazem, quem) {
  try { return !!armazem && armazem.getItem(CHAVE_GUIA_FOTO) === '1'; } catch (e) { return false; }
}
export function gravarGuiaFoto(armazem, quem) {
  try { if (armazem) armazem.setItem(CHAVE_GUIA_FOTO, '1'); } catch (e) { /* sem armazenamento: o guia volta na próxima vez */ }
}
// O primeiro cartão da citação nova: 0 na primeira visita, null se a pessoa já viu.
export const guiaInicial = (armazem, quem) => (jaViuGuiaFoto(armazem, quem) ? null : 0);
// Atalhos que usam o armazenamento do aparelho (app.js não toca nele direto).
export const guiaDoAparelho = (quem) => guiaInicial(globalThis.localStorage, quem);
export const gravarGuiaDoAparelho = (quem) => gravarGuiaFoto(globalThis.localStorage, quem);
