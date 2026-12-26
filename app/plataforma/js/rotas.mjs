// FlipKin · rotas no endereço (Issue #878, fase 1): a tela atual vai no fragmento (#/estante, #/mais/ajustes), para recarregar
// voltar à mesma tela e o botão Voltar do navegador andar entre telas. Funções puras, sem DOM.
// Os nomes são fixos (iguais nas três línguas) para o link não mudar. Nunca entra no endereço chave, token, e-mail, apelido ou id.
// Só é rota o que começa com "#/": "#cadastro" e a volta do login (#access_token=…) ficam de fora.
const ABAS = { painel: 'inicio', estante: 'estante', roteiro: 'roteiro', mapa: 'mapa', estatisticas: 'estatisticas', mais: 'mais' };
const SUBS_MAIS = ['mural', 'notas', 'conquistas', 'retrospectiva', 'ajustes', 'perfil', 'estatisticas', 'aparelhos', 'bloqueios'];
const PELO_NOME = Object.fromEntries(Object.entries(ABAS).map(([k, v]) => [v, k]));

// Aba e sub-aba -> fragmento, ou null quando a tela não tem rota (console, cadastro). 'novo' e 'cartucho' valem como #/roteiro (fase 2).
export function rotaDe(aba, sub = null) {
  if (!Object.hasOwn(ABAS, aba)) return null;
  if (aba === 'mais' && SUBS_MAIS.includes(sub)) return `#/mais/${sub}`;
  return `#/${ABAS[aba]}`;
}

// Fragmento -> { aba, sub }. Retorna null se não é rota (não começa com "#/"); rota desconhecida cai no início.
export function lerRota(hash) {
  const h = String(hash || '');
  if (!h.startsWith('#/')) return null;
  const [nome, sub] = h.slice(2).split(/[?#]/)[0].split('/');
  if (!Object.hasOwn(PELO_NOME, nome)) return { aba: 'painel', sub: null };
  const aba = PELO_NOME[nome];
  if (aba === 'mais') return { aba, sub: SUBS_MAIS.includes(sub) ? sub : null };
  return { aba, sub: null };
}
