// O pet pequeno no LCD do Painel (Issue #846): em vez de um fillRect por pixel aceso, um retângulo por sequência
// de pixels acesos na mesma linha. Função pura (sem canvas), para testar; o desenho do app só repete os retângulos.
export function retangulosDoQuadro(buf, largura, escala = 2) {
  const out = [];
  const linhas = Math.ceil(buf.length / largura);
  for (let y = 0; y < linhas; y++) {
    let x = 0;
    while (x < largura) {
      if (!buf[y * largura + x]) { x++; continue; }
      let fim = x + 1;
      while (fim < largura && buf[y * largura + fim]) fim++;
      out.push([x * escala, y * escala, (fim - x) * escala, escala]);
      x = fim;
    }
  }
  return out;
}
