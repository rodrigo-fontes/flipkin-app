// FlipKin · liga a leitura em partes (leitura_melhor.mjs) ao canvas do navegador (Issue #1437). Só o que toca o canvas fica aqui.
// Qualquer falha no caminho novo (sem contexto 2d, falta de memória, erro numa das leituras) cai na leitura direta, como antes.
import { paraCinza, linhasDoResultado } from './leitura_foto.mjs?v=69f6191';
import { lerMelhor } from './leitura_melhor.mjs?v=69f6191';
import { nivelar } from './preparo_foto.mjs?v=69f6191';

export async function lerNoCanvas(canvas, reconhecerCanvas, doc = globalThis.document) {
  const auxiliares = [];
  try {
    const { width: w, height: h } = canvas, ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('sem contexto 2d');
    const rgba = ctx.getImageData(0, 0, w, h).data;
    const reconhecer = async (img) => {
      const c = doc.createElement('canvas'); auxiliares.push(c); c.width = img.largura; c.height = img.altura;
      const cx = c.getContext('2d'); if (!cx) throw new Error('sem contexto 2d');
      const dados = cx.createImageData(img.largura, img.altura);
      for (let i = 0, j = 0; i < img.dados.length; i++, j += 4) { dados.data[j] = dados.data[j + 1] = dados.data[j + 2] = img.dados[i]; dados.data[j + 3] = 255; }
      cx.putImageData(dados, 0, 0);
      try { return await reconhecerCanvas(c); } finally { c.width = 0; c.height = 0; }   // solta a memória do canvas auxiliar
    };
    return (await lerMelhor({ cinza: nivelar(paraCinza(rgba, w, h)), rgba, reconhecer })).linhas;
  } catch {
    return linhasDoResultado(await reconhecerCanvas(canvas));
  } finally {
    for (const c of auxiliares) { c.width = 0; c.height = 0; }
    auxiliares.length = 0;
  }
}
