// O dia do registro (#2228): HOJE, ONTEM ou OUTRO DIA (com data). Puro, para rodar igual no navegador e nos testes.
// reg = { dia: 'hoje' | 'ontem' | 'outro', data: 'AAAA-MM-DD' }. `hoje` é o dia da pessoa (E.hoje, calculado no banco).
export const DATA_MINIMA = '1900-01-01';
export const diaAntes = (dia, n = 1) => new Date(Date.parse(dia + 'T12:00:00Z') - n * 864e5).toISOString().slice(0, 10);

// { quando, dia }: `quando` é o que vai ao banco (null = hoje) e `dia`, a data para mostrar; ou { erro: 'falta' | 'futura' }.
// O formato não basta (#2842): 30/02 e 31/04 passam na regex e explodiam no cast do servidor.
// O Date do JS normaliza a data inexistente para o mês seguinte: se os componentes mudam, ela não existe.
const existeNoCalendario = (data) => {
  const [a, m, d] = data.split('-').map(Number);
  const dt = new Date(Date.UTC(a, m - 1, d));
  return dt.getUTCFullYear() === a && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
};
export function quandoDoRegistro(reg, hoje) {
  if (reg.dia === 'ontem') return { quando: 'ontem', dia: diaAntes(hoje) };
  if (reg.dia !== 'outro') return { quando: null, dia: hoje };
  const data = String(reg.data || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || data < DATA_MINIMA || !existeNoCalendario(data)) return { erro: 'falta' };
  if (data > hoje) return { erro: 'futura' };
  return { quando: data, dia: data };
}
// Corrigir o último registro (página menor) só vale em HOJE: em outro dia, mudaria o registro errado.
export const podeCorrigir = (reg) => reg.dia !== 'ontem' && reg.dia !== 'outro';
