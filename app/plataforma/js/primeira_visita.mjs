// FlipKin · guia na primeira visita (Issue #1392): ao abrir pela primeira vez uma tela (guia.mjs) ou uma janela (folha) com passos ou
// opções, o mesmo guia do [?] abre sozinho, uma vez por id. O [?] revê (marcar:false). Sem motor novo: só chama iniciarTutorial.
// O visto fica no aparelho (flipkin.guias): o guia é só dica de uso, não dado da conta.
const CHAVE = 'flipkin.guias';

// Janelas sem ALVOS na tela: id -> passos { sel (seletor dentro de #folha), k (chave app.ajuda.janela.<id>.<k>.t/.d) }.
export const JANELAS = {
  registro: [{ sel: '#folha .reg-livros', k: 'livro' }, { sel: '#folha .reg-campos', k: 'pagina' }, { sel: '#folha .reg-atalhos', k: 'atalhos' }, { sel: '#folha .reg-dia', k: 'dia' }, { sel: '#folha .reg-acoes', k: 'acoes' }],
  citacao_opcoes: [{ sel: '#folha .cit-previa', k: 'texto' }, { sel: '#folha [data-acao="cit_cor"]', k: 'cor' }, { sel: '#folha .cit-pe', k: 'apagar' }],
  nova_nota: [{ sel: '#folha [data-campo="nova_livro"]', k: 'livro' }, { sel: '#folha .ed-caixa', k: 'texto' }, { sel: '#folha .ed-salvar', k: 'salvar' }],
  cartucho_enviar: [{ sel: '#folha [data-campo="cart_codigo"]', k: 'codigo' }, { sel: '#folha .seg', k: 'modo' }, { sel: '#folha [data-acao="cart_enviar"]', k: 'enviar' }],
  importar: [{ sel: '#folha .arquivo-escolha', k: 'arquivo' }, { sel: '#folha .cartao', k: 'previa' }, { sel: '#folha [data-acao="importar_aplicar"]', k: 'aplicar' }],
  // As que faltavam (#1531). A janela da foto fica de fora: ela já traz o guia inline (guia_foto).
  ficha_livro: [{ sel: '#folha [data-acao="status"]', k: 'status' }, { sel: '#folha [data-acao="registrar"]', k: 'registrar' }, { sel: '#folha [data-acao="ciclos_abrir"]', k: 'ciclos' }, { sel: '#folha [data-acao="bib_remover_abrir"]', k: 'remover' }],
  lixeira: [{ sel: '#folha .cartao, #folha h2 + p', k: 'lista' }, { sel: '#folha [data-acao="lixeira_restaurar"]', k: 'restaurar' }, { sel: '#folha [data-acao="lixeira_apagar_abrir"]', k: 'apagar' }],
  lixeira_apagar: [{ sel: '#folha [data-campo="lx_palavra"]', k: 'palavra' }, { sel: '#folha [data-acao="lixeira_apagar_ok"]', k: 'apagar' }, { sel: '#folha [data-acao="lixeira_ver"]', k: 'cancelar' }],
  biblioteca_adicionar: [{ sel: '#folha [data-campo="bib_busca"]', k: 'busca' }, { sel: '#folha [data-acao="bib_manual"]', k: 'manual' }, { sel: '#folha [data-acao="bib_add"], #folha [data-acao="bib_manual_add"]', k: 'adicionar' }],
  wing_vinculos: [{ sel: '#folha [data-wing-tour="inicio"]', k: 'inicio' }, { sel: '#folha [data-wing-tour="modos"]', k: 'modos' }, { sel: '#folha [data-wing-tour="livros"]', k: 'livros' }],
  biblioteca_remover: [{ sel: '#folha [role="alert"]', k: 'aviso' }, { sel: '#folha [data-acao="bib_remover_ok"]', k: 'remover' }, { sel: '#folha [data-acao="fechar"]', k: 'cancelar' }],
  meta_ano: [{ sel: '#folha .seg.periodos', k: 'abas' }, { sel: '#folha [data-campo="ma_valor"]', k: 'valor' }, { sel: '#folha [data-acao="ma_salvar"]', k: 'salvar' }],
  tirar: [{ sel: '#folha h2 + p', k: 'aviso' }, { sel: '#folha [data-acao="tirar_sim"]', k: 'tirar' }, { sel: '#folha [data-acao="fechar"]', k: 'manter' }],
  licencas: [{ sel: '#folha section.cartao:nth-of-type(1)', k: 'fontes' }, { sel: '#folha section.cartao:nth-of-type(2)', k: 'bibliotecas' }, { sel: '#folha section.cartao:nth-of-type(3)', k: 'leitura' }],
  privacidade: [{ sel: '#folha section.cartao:nth-of-type(1)', k: 'onde' }, { sel: '#folha section.cartao:nth-of-type(3)', k: 'prazo' }, { sel: '#folha section.cartao:nth-of-type(4)', k: 'pedir' }],
  aceite: [{ sel: '#folha h2 + *', k: 'texto' }, { sel: '#folha [data-acao="aceite_confirmar"]', k: 'confirmar' }, { sel: '#folha [data-acao="fechar"]', k: 'agora_nao' }],
  instalar: [{ sel: '#folha h2 ~ p.fraco', k: 'aviso' }, { sel: '#folha .campo.marca', k: 'nao_avisar' }, { sel: '#folha [data-acao="instalar_ok"]', k: 'confirmar' }],
};
// Que janela é esta folha, pelo que ela mostra.
const MARCAS = { registro: '.reg-campos, .reg-livros', citacao_opcoes: '.cit-opc', nova_nota: '.ed-caixa', cartucho_enviar: '[data-acao="cart_enviar"]', importar: '#arquivoImportar',
  ficha_livro: '[data-ficha]', lixeira: '[data-janela="lixeira"]', lixeira_apagar: '[data-campo="lx_palavra"]', biblioteca_adicionar: '[data-campo="bib_busca"]', biblioteca_remover: '[data-acao="bib_remover_ok"]', meta_ano: '[data-campo="ma_valor"]',
  wing_vinculos: '[data-wing-tela="pendentes"]', tirar: '[data-acao="tirar_sim"]', licencas: '[data-janela="licencas"]', privacidade: '[data-janela="privacidade"]', aceite: '[data-acao="aceite_confirmar"]', instalar: '[data-acao="instalar_ok"]' };
export const janelaDaFolha = (doc = document) => { const f = doc.querySelector('#folha'); if (!f) return null; for (const [id, s] of Object.entries(MARCAS)) if (f.querySelector(s)) return id; return null; };

const lerTudo = (arm) => { try { return JSON.parse(arm.getItem(CHAVE)) || {}; } catch (e) { return {}; } };
export const jaVista = (id, arm = localStorage) => { const v = lerTudo(arm); return !!(v[id] || v['*']); };   // "*": tudo visto (a fumaça dos testes)
export const marcarVista = (id, arm = localStorage) => { try { const v = lerTudo(arm); v[id] = 1; arm.setItem(CHAVE, JSON.stringify(v)); } catch (e) { /* sem armazenamento: o guia reabre, sem dano */ } };

const visivel = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
export function passosDaJanela(id, t, doc = document) {
  const passos = [], usados = new Set();
  for (const { sel, k } of JANELAS[id] || []) {
    let el = null; try { el = doc.querySelector(sel); } catch (e) { /* seletor */ }
    if (!visivel(el) || usados.has(el)) continue; usados.add(el);
    passos.push({ alvo: () => el, titulo: t(`app.ajuda.janela.${id}.${k}.t`), texto: t(`app.ajuda.janela.${id}.${k}.d`), lado: el.getBoundingClientRect().top < 300 ? 'baixo' : 'cima' });
  }
  return passos;
}

// ctx: { t, passosDaTela, iniciarTutorial, ocupado(): bool (passeio geral, outro guia, assistente, cadastro), telaAtual(): id da tela, rotuloFim,
//   e, para o assistente e o cadastro: passosDoPasso(n, t, doc), passoAtual(): n do passo na tela, ocupadoPasso(): bool (só passeio e outro guia) }.
// Devolve { tela(), folha(), passo(n) }; cada um espera a tela assentar e só abre se ainda é a mesma e nada está no caminho.
export function criarPrimeiraVisita(ctx, { atraso = 450, arm = localStorage, doc = document } = {}) {
  let timer = null;
  const abrir = (id, passos) => { if (!passos.length) return false; marcarVista(id, arm); ctx.iniciarTutorial(passos, null, { marcar: false, rotuloFim: ctx.rotuloFim() }); return true; };
  const agendar = (id, montar, aindaAqui, ocupado = ctx.ocupado) => {
    clearTimeout(timer); if (jaVista(id, arm)) return;
    timer = setTimeout(() => { if (ocupado() || jaVista(id, arm) || !aindaAqui()) return; abrir(id, montar()); }, atraso);
  };
  return {
    tela() { const id = ctx.telaAtual(); if (!id || ctx.folhaAberta()) return; agendar('tela:' + id, () => ctx.passosDaTela(id, ctx.t, doc), () => ctx.telaAtual() === id && !ctx.folhaAberta()); },
    // Assistente (passos 5 a 8) e cadastro (1 a 4): o guia do passo abre sozinho uma vez; o bloqueio de assistente/cadastro não vale aqui.
    passo(n) { if (!n) return; agendar('passo:' + n, () => ctx.passosDoPasso(n, ctx.t, doc), () => ctx.passoAtual() === n && !ctx.folhaAberta(), ctx.ocupadoPasso); },
    folha() { const id = janelaDaFolha(doc); if (!id) return; agendar('janela:' + id, () => passosDaJanela(id, ctx.t, doc), () => janelaDaFolha(doc) === id && ctx.folhaAberta()); },
  };
}
