// FlipKin · citação por foto: o rascunho (Issue #1765, prévia aprovada pelo Rodrigo) e o ajuste das alças da prévia.
// O rascunho (foto + marcação) fica SÓ neste aparelho, no IndexedDB: nunca vai ao servidor nem a log. A foto só some se a pessoa
// descartar (ou depois de guardar a citação). Lógica pura; o armazém é injetado para testar em node sem navegador.
import { intervalo, moverPonta, palavrasEmOrdem } from './leitura_foto.mjs?v=700d909';
import { pontasDoTrecho, resumo } from './citacao_foto.mjs?v=700d909';

const META = 'citacao_foto_meta', FOTO = 'citacao_foto_img';

// ---------- o que vale guardar ----------
// Há foto na memória ou marcação: então sair pede confirmação. Sem nenhum dos dois, sai direto.
export const temConteudo = (cf) => !!cf && !cf.lendo && (!!cf.temFoto || !!(cf.marcadas && cf.marcadas.size));
// O rascunho só existe com foto e palavras lidas (sem isso não há o que retomar).
export const guardavel = (cf) => !!cf && !!cf.temFoto && !!cf.linhas && cf.passo !== 'foto' && !cf.lendo && !cf.erro_leitor;

export function paraMeta(cf, livro, agora = new Date(), pessoa = null) {
  return { v: 1, pessoa: pessoa == null ? null : String(pessoa), livro: livro || null, pagina: String(cf.pagina || ''), largura: cf.largura, altura: cf.altura, linhas: cf.linhas, marcadas: [...cf.marcadas], criado: agora.toISOString() };
}
// A meta guardada vira o pedaço do estado que o passo Marcar precisa.
export function deMeta(meta) {
  return { linhas: meta.linhas, largura: meta.largura, altura: meta.altura, marcadas: new Set(meta.marcadas || []), pagina: meta.pagina || '', ancora: null, achado: false, modo: (meta.marcadas || []).length ? 'com' : 'sem', passo: 'marcar', erro: null, lista: false };
}

// ---------- o armazém ----------
// arm = { ler(chave), gravar(chave, valor), apagar(chave) }, todos assíncronos.
export async function guardarFoto(arm, blob) { await arm.gravar(FOTO, blob); }
export async function guardarMeta(arm, meta) { await arm.gravar(META, meta); }
// #1796: o rascunho é de UMA pessoa. De outra pessoa (ou sem dono, de versão antiga) é apagado sem mostrar.
export async function lerRascunho(arm, pessoa) {
  const meta = await arm.ler(META), foto = await arm.ler(FOTO);
  if ((meta || foto) && (!meta || !pessoa || meta.pessoa !== String(pessoa))) { await descartarRascunho(arm); return null; }
  if (!meta || !foto || !Array.isArray(meta.linhas) || !meta.linhas.length) return null;
  return { meta, foto };
}
export async function descartarRascunho(arm) { await arm.apagar(META); await arm.apagar(FOTO); }

// O armazém de verdade: IndexedDB do aparelho. Qualquer falha (navegação privada, cota) é tratada por quem chama.
export function armazemLocal(idb = globalThis.indexedDB) {
  const abrir = () => new Promise((ok, no) => { const r = idb.open('flipkin_rascunho', 1); r.onupgradeneeded = () => r.result.createObjectStore('itens'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const op = async (modo, f) => {
    const db = await abrir();
    try { return await new Promise((ok, no) => { const tx = db.transaction('itens', modo), rq = f(tx.objectStore('itens')); tx.oncomplete = () => ok(rq && rq.result); tx.onerror = tx.onabort = () => no(tx.error); }); } finally { db.close(); }
  };
  return { ler: (k) => op('readonly', (s) => s.get(k)), gravar: (k, v) => op('readwrite', (s) => s.put(v, k)), apagar: (k) => op('readwrite', (s) => s.delete(k)) };
}

// A foto como JPEG (para guardar) e de volta como canvas (para marcar de novo).
export const canvasParaBlob = (canvas) => new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('foto'))), 'image/jpeg', 0.88));
export async function blobParaCanvas(blob, doc = document) {
  const bmp = await createImageBitmap(blob), c = doc.createElement('canvas');
  c.width = bmp.width; c.height = bmp.height; c.getContext('2d').drawImage(bmp, 0, 0); bmp.close?.();
  return c;
}

// ---------- as alças da prévia ----------
// A janela de palavras mostrada na prévia: o trecho marcado com `ctx` palavras de contexto de cada lado.
export function janela(linhas, marcadas, ctx = 10) {
  const ordem = palavrasEmOrdem(linhas || []), idx = ordem.map((p, i) => (marcadas && marcadas.has(p.id) ? i : -1)).filter((i) => i >= 0);
  if (!idx.length) return [];
  const de = Math.max(0, idx[0] - ctx), ate = Math.min(ordem.length - 1, idx.at(-1) + ctx);
  return ordem.slice(de, ate + 1).map((p) => ({ id: p.id, texto: p.texto, marcada: marcadas.has(p.id) }));
}
// Arrastar uma alça até a palavra `alvo`: a outra ponta fica; se a alça passar da outra, as duas trocam de papel.
export function ajustarAlca(linhas, marcadas, lado, alvo) {
  const p = pontasDoTrecho(linhas, marcadas);
  if (!p || alvo == null) return marcadas;
  return intervalo(linhas, lado === 'inicio' ? p.fim : p.inicio, alvo);
}
// Um passo de teclado ou de botão: +1 aumenta o trecho naquela ponta, -1 diminui.
export const passoAlca = (linhas, marcadas, lado, sinal) => moverPonta(linhas, marcadas, lado, sinal);
// "Começa em: «um homem é sempre…»": as primeiras palavras do trecho, com reticências se houver mais.
export function comecaEm(texto, n = 5) {
  const ps = String(texto || '').trim().split(/\s+/).filter(Boolean);
  return ps.slice(0, n).join(' ') + (ps.length > n ? '…' : '');
}
// Salvar só com texto no trecho, sem erro de leitura e dentro do teto.
export const podeSalvarTrecho = (cf) => !!cf && !!cf.linhas && !!cf.marcadas && cf.marcadas.size > 0 && resumo(cf).podeConcluir && !cf.erro;
