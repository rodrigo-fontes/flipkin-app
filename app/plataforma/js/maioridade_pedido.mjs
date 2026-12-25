// FlipKin · maioridade nos recursos de IA (#2216). O banco decide (maioridade / maior_de_idade); aqui só se lê a resposta
// de consentimentosDoBanco: { recursos: { k: { ativo, pausado, ... } }, menor, maior_declarado, ia_liberada }.
// Voz, IA e memória seguem ia_liberada (nascimento de adulto ou declaração ativa); a foto com IA pede sempre a declaração.
export const RECURSOS_IA = ['ia', 'voz', 'memoria'];

// O recurso k está travado por falta da declaração? Menor não entra aqui: para ele o aviso é outro e não há o que declarar.
export function faltaMaioridade(aceites, k) {
  if (!aceites || !aceites.recursos || aceites.menor === true) return false;
  if ((aceites.recursos[k] || {}).ativo === true) return false;
  if (k === 'foto_ia_gratuita') return aceites.maior_declarado === false;
  return RECURSOS_IA.includes(k) && aceites.ia_liberada === false;
}

// Aceite guardado que a falta de maioridade suspende: o uso para, mas retirar continua possível.
export const pausado = (aceites, k) => !!(aceites && aceites.recursos && (aceites.recursos[k] || {}).pausado === true);

// O toque no recurso k oferece desligar? Ligado, pausado ou, para o menor, qualquer aceite já dado (#2369): o banco o invalida,
// mas o que ele guardou (falas, notas de voz, memória) só sai quando a pessoa retira.
export function retiravel(aceites, k) {
  const r = (aceites && aceites.recursos && aceites.recursos[k]) || {};
  return r.ativo === true || r.pausado === true || !!(aceites && aceites.menor === true && r.dado_em);
}

// Quem perdeu o acesso: recursos de IA já aceitos e agora pausados por falta da declaração. O app pede a declaração a essa pessoa.
export function perdeuAcesso(aceites) {
  if (!aceites || !aceites.recursos || aceites.menor === true) return [];
  return RECURSOS_IA.filter((k) => pausado(aceites, k) && faltaMaioridade(aceites, k));
}
