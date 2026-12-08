// FlipKin · o recorte que vai à IA (Issue #812, etapa 2b). Pega a área do trecho no canvas da foto, faz um JPEG e devolve o base64 (sem prefixo).
// Tudo fica na memória: o canvas de trabalho é zerado ao fim e nada é guardado (nem storage, nem cache, nem URL de objeto). É o único lugar
// do app que transforma a foto em bytes, e só para o pedido da IA depois do aviso. Teste: citacao_fixa.test.mjs.
export const RECORTE_MAX_BYTES = 2_400_000;   // o servidor recusa acima de 2,5 MB (FOTO_IA_MAX_BYTES)
export async function recorteJpegBase64(fonte, r, criar = () => document.createElement('canvas')) {
  const c = criar(); c.width = Math.max(1, Math.round(r.w * r.k)); c.height = Math.max(1, Math.round(r.h * r.k));
  try {
    c.getContext('2d').drawImage(fonte, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.85));
    if (!blob || blob.size > RECORTE_MAX_BYTES) throw new Error('recorte');
    return await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(String(f.result).split(',')[1] || ''); f.onerror = () => no(new Error('recorte')); f.readAsDataURL(blob); });
  } finally { c.width = 0; c.height = 0; }
}
