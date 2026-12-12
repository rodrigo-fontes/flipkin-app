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
};
// Que janela é esta folha, pelo que ela mostra.
const MARCAS = { registro: '.reg-campos, .reg-livros', citacao_opcoes: '.cit-opc', nova_nota: '.ed-caixa', cartucho_enviar: '[data-acao="cart_enviar"]', importar: '#arquivoImportar' };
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

// ctx: { t, passosDaTela, iniciarTutorial, ocupado(): bool (passeio geral, outro guia, assistente, cadastro), telaAtual(): id da tela, rotuloFim }.
// Devolve { tela(), folha() }; cada um espera a tela assentar e só abre se ainda é a mesma e nada está no caminho.
export function criarPrimeiraVisita(ctx, { atraso = 450, arm = localStorage, doc = document } = {}) {
  let timer = null;
  const abrir = (id, passos) => { if (!passos.length) return false; marcarVista(id, arm); ctx.iniciarTutorial(passos, null, { marcar: false, rotuloFim: ctx.rotuloFim() }); return true; };
  const agendar = (id, montar, aindaAqui) => {
    clearTimeout(timer); if (jaVista(id, arm)) return;
    timer = setTimeout(() => { if (ctx.ocupado() || jaVista(id, arm) || !aindaAqui()) return; abrir(id, montar()); }, atraso);
  };
  return {
    tela() { const id = ctx.telaAtual(); if (!id || ctx.folhaAberta()) return; agendar('tela:' + id, () => ctx.passosDaTela(id, ctx.t, doc), () => ctx.telaAtual() === id && !ctx.folhaAberta()); },
    folha() { const id = janelaDaFolha(doc); if (!id) return; agendar('janela:' + id, () => passosDaJanela(id, ctx.t, doc), () => janelaDaFolha(doc) === id && ctx.folhaAberta()); },
  };
}
