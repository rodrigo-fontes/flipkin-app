// Status do livro pela ficha, no banco (Issue #1607). Decide o que tocar faz, sem tocar na tela:
// - lido, pausado, abandonado e lendo mandam ação ao banco (terminar, pausar, abandonar, comecar);
// - a ler, quando o livro já começou, não volta por aqui: o motivo é dizido e aponta o Histórico de leitura;
// - a ler, quando o livro já está assim, não é erro: é só a confirmação.
export const ACAO_STATUS = { lido: 'terminar', pausado: 'pausar', abandonado: 'abandonar', lendo: 'comecar' };
// Ações válidas na barra em lote ("MARCAR COMO"): só os status aceitos por ACAO_STATUS (#2759).
export const STATUS_LOTE = ['lendo', 'pausado', 'lido', 'abandonado'];

// Devolve { acao } (manda ao banco), { ja: true } (já é esse status) ou { erro } com a chave do texto do aviso.
export function acaoDoStatus(status, atual) {
  if (status === 'a_ler') return atual === 'a_ler' ? { ja: true } : { erro: 'volta_a_ler' };
  if (ACAO_STATUS[status]) return { acao: ACAO_STATUS[status] };
  return { erro: 'status_nao' };
}
