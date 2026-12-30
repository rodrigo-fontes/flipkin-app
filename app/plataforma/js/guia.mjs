// FlipKin · o guia visual de cada tela (Issue #609): o [?] acende, um a um, os elementos que a ajuda da tela explica, com a mesma
// dica retrô do passeio da tela inicial. Os passos saem dos itens de ajuda.mjs: o alvo de um item é o primeiro destes seletores que
// esteja na tela (ALVOS) ou, sem seletor, o primeiro botão com uma das ações do item. Item sem alvo visível fica só no texto da ajuda.
// REGRA (docs/PRINCIPIOS.md): mudou um elemento de tela? Revise o item de ajuda e, se o lugar mudou, o seletor aqui.
import { itensDaTela, ITENS } from './ajuda.mjs?v=b6eb517';

export const ALVOS = {
  j_maioridade: ['#tela #declaracaoMaioridade'],
  // painel
  p_roteiro: ['#tela .heroi'], p_ritmo: ['#tela .grade2'], p_pet: ['#tela .convite'],
  // estante
  e_busca: ['#tela label.busca'], e_filtros: ['#tela .filtros', '#tela .chips'], e_ficha: ['#tela .capas .capa', '#tela table tbody tr'],
  e_wing: ['#tela .wing-atalho', '#tela .pr-chamada'],
  // roteiro
  r_resumo: ['#tela .miolo .linha:has(.caixinha)'], r_livros: ['#tela .secoes'], c_capinha: ['#tela .capinha'], c_acoes: ['#tela .cp-col'], c_livros: ['#tela .secoes'], r_lixeira: ['#tela .btn.perigo', '#tela .lixeira-btn'],
  // novo roteiro
  n_nome: ['#tela .novo-wizard .campo'],
  // mapa
  m_pontos: ['#tela .mundo-cartao'], m_legenda: ['#tela .mundo-leg'], m_passaporte: ['#tela .paises'],
  // números
  s_cartoes: ['#tela .grade4'], s_mes: ['#tela .colunas'], s_paises: ['#tela .par > .cartao:first-child'], s_autores: ['#tela .par > .cartao:last-child'],
  // retrospectiva
  t_destaques: ['#tela .hero-ano', '#tela .grade4'], t_lista: ['#tela .lista-2', '#tela .miolo > .cartao:last-child'],
  // mais, mural, notas, conquistas
  x_menu: ['#tela .mais-grade'], x_aparelhos: ['#tela .mais-cartao:has([data-arg="aparelhos"])'], u_filtros: ['#tela .chips'], u_fav: ['#tela .papel .estrela'], u_opcoes: ['#tela .papel .papel-mais'], u_fixa: ['#tela .papel blockquote'], u_nova: ['#tela .convite'], o_lista: ['#tela .notas-grade'], q_medalhas: ['#tela .conq'],
  // perfil
  f_dados: ['#tela .perfil-heroi'], f_nivel: ['#tela .cartao.nivel', '#tela .barra-nivel'], f_jornada: ['#tela .pf-nums'], f_editar: ['#tela [data-acao="perfil_abrir"]'],
  // ajustes
  j_wing: ['#tela .wing-form', '#tela .disp-lista', '#tela .wing-etapa', '#tela [data-acao="wing_abrir"]'], j_conta: ['#tela .aj-heroi'], j_instalar: ['#tela .aj-instalar'],
};

const visivel = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
const primeiro = (doc, seletores) => { for (const s of seletores) { let el = null; try { el = doc.querySelector(s); } catch (e) { /* seletor que o navegador não entende */ } if (visivel(el)) return el; } return null; };

// O elemento que o item explica, ou null se não está na tela agora. Sem seletor, vale o botão da primeira ação que esteja na tela;
// se ele tem irmãos com a mesma ação (as três línguas, as metas), acende o grupo todo.
export function alvoDoItem(item, doc = document) {
  if (ALVOS[item]) return primeiro(doc, ALVOS[item]);
  for (const a of ITENS[item] || []) {
    const el = primeiro(doc, [`#tela [data-acao="${a}"]`]); if (!el) continue;
    const pai = el.parentElement, irmaos = pai ? [...pai.children].filter((c) => c.getAttribute('data-acao') === a) : [];
    return irmaos.length > 1 && visivel(pai) ? pai : el;
  }
  return null;
}

// Lado da dica pelo lugar do alvo: em cima da tela a dica vai abaixo dele; no resto, acima.
const ladoDe = (el, doc) => (el.getBoundingClientRect().top < (doc.defaultView ? doc.defaultView.innerHeight : 800) / 2 ? 'baixo' : 'cima');

// Passos do guia da tela (formato do tutorial.js): a apresentação da tela e cada item com alvo visível, sem repetir o mesmo elemento.
export function passosDaTela(tela, t, doc = document) {
  const passos = [], usados = new Set();
  const cabeca = doc.querySelector('#tela header.topo h1') || doc.querySelector('#tela header.topo');
  if (visivel(cabeca)) { usados.add(cabeca); passos.push({ alvo: () => cabeca, titulo: t(`app.ajuda.tela.${tela}.t`), texto: t(`app.ajuda.tela.${tela}.intro`), lado: 'baixo' }); }
  for (const item of itensDaTela(tela)) {
    const el = alvoDoItem(item, doc); if (!el || usados.has(el)) continue;
    usados.add(el);
    passos.push({ alvo: () => el, titulo: t(`app.ajuda.item.${item}.t`), texto: t(`app.ajuda.item.${item}.d`), get lado() { return ladoDe(el, doc); } });
  }
  return passos;
}
