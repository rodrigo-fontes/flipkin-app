// FlipKin · citação por foto: a IA como leitor padrão (Issue #1438, R0). Funções puras; o fluxo em si fica em app.js (iaAbrir, iaEnviar).
// A IA só é oferecida a quem declarou ser maior de 18 anos E deu o aceite PRÓPRIO 'foto_ia_gratuita' (não vale o aceite 'ia', da camada paga).
// "Só no aparelho" fica lembrado neste aparelho; a IA falhar ou o limite de 5 por dia acabar cai no OCR local, com aviso.
export const RECURSO_FOTO_IA = 'foto_ia_gratuita';
const CHAVE_LOCAL = 'flipkin_foto_ia_local';

export function escolheuLocal(armazem = globalThis.localStorage) { try { return armazem.getItem(CHAVE_LOCAL) === '1'; } catch { return false; } }
export function lembrarLocal(sim, armazem = globalThis.localStorage) { try { if (sim) armazem.setItem(CHAVE_LOCAL, '1'); else armazem.removeItem(CHAVE_LOCAL); } catch { /* sem armazenamento: a escolha vale só desta vez */ } }

// r: a resposta de consentimentosDoBanco. Sem a declaração de maioridade (maior_declarado) não há IA, mesmo sem data de nascimento.
export const ofereceIA = (r) => !!r && r.menor !== true && r.maior_declarado === true;
export function motivoIaNaoOferecida(r) {
  if (r?.menor === true) return 'menor';
  if (r?.maior_declarado === false) return 'declaracao';
  return 'rede';
}
export const aceitouIA = (r) => !!(r && r.recursos && r.recursos[RECURSO_FOTO_IA] && r.recursos[RECURSO_FOTO_IA].ativo === true);

// A chave do aviso de "usando a leitura do aparelho" para o motivo da queda.
export function chaveFallback(codigo) {
  if (codigo === 'limite' || codigo === 'teto') return 'app.cfoto.ia_fallback_limite';
  if (codigo === 'declaracao') return 'app.cfoto.ia_fallback_declaracao';
  if (codigo === 'menor') return 'app.cfoto.ia_fallback_menor';
  return 'app.cfoto.ia_fallback_geral';
}
