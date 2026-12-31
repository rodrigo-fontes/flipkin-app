// Páginas dos livros do Reader (#2274): grava os vínculos automáticos em lotes de até 100, sempre com a revisão e a lista da última
// resposta, e depois as escolhas da pessoa, uma a uma. Se a lista mudou (409), quem chama já recarregou: segue com a lista nova.
import { divergente } from './vinculos-wing.mjs?v=0ccb7a3';
import { situacaoReader } from './paginas-reader.mjs?v=0ccb7a3';

const LOTE = 100, TENTATIVAS = 3;
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** deps: inventario(), salvar(pedido), criarFicha(pedido), salvarPaginas(valor), atualizar(inventario), aposGravar(), mostrar(estado),
 *  passo(estado), aberta(), conta(), animar(), esperar(ms), dizer({ titulo, paginas, estimado }) */
export function criarFluxoPaginasReader({ inventario, salvar, criarFicha, salvarPaginas, atualizar, aposGravar, mostrar, passo = mostrar,
  aberta, conta = () => null, animar = () => false, esperar = dormir, dizer = () => '' }) {
  let estado = null;
  const novo = (tela) => ({ escopo: conta(), tela, aviso: '', erro: '', ocupada: false, digitados: estado?.escopo === conta() ? estado.digitados : new Set(), negados: new Set() });
  const daConta = (atual) => estado === atual && atual.escopo === conta();
  const ativo = (atual) => daConta(atual) && aberta();
  const gravou = (resposta, { livro, arquivo }) => resposta?.livros.some((l) => l.id === livro && l.vinculo?.id === arquivo && l.vinculo.confirmacao === 'confirmado');
  const recarregar = async () => { try { await aposGravar?.(); } catch { /* a gravação já foi confirmada */ } };
  const telaFinal = () => { const s = situacaoReader(inventario()); return !s.faltam && s.feitos.length ? 'fim' : 'resumo'; };

  async function resolver() {
    const inicio = inventario(), s = situacaoReader(inicio);
    const atual = estado = novo('andamento');
    if (!s.automaticos.length) { atual.tela = 'resumo'; return mostrar(atual); }
    const livro = (l) => ({ id: l.id, capa: l.id, titulo: l.titulo, paginas: null });
    atual.itens = [...s.automaticos.map((p) => livro(s.porId.get(p.livro))),
      ...s.revisar.map((c) => ({ id: c.arquivo.id, capa: c.fichas[0]?.id ?? c.arquivo.id, titulo: c.arquivo.titulo, paginas: null })), ...s.digitar.map(livro)];
    atual.n = 0;
    atual.ocupada = true;
    mostrar(atual);
    const revelar = async (quantos) => {
      const pausa = Math.min(330, 3000 / Math.max(1, quantos));
      for (let i = 0; i < quantos; i++) {
        atual.n++;
        if (!ativo(atual)) continue;
        if (animar()) { passo(atual); await esperar(pausa); } else if (i === quantos - 1) passo(atual);
      }
    };
    let falhas = 0, salvos = 0;
    for (;;) {
      const lista = inventario(), pares = (lista?.automaticos || []).slice(0, LOTE);
      if (!pares.length || !ativo(atual)) break;
      let resposta;
      try {
        resposta = await salvar({ revisao: lista.revisao, modo: 'automatico', vinculos: pares });
        if (!daConta(atual)) return;
        if (!pares.every((p) => gravou(resposta, p))) throw new Error('resposta não confirmou os vínculos solicitados');
      } catch (err) {
        if (!daConta(atual)) return;
        if (err.status === 409 && ++falhas < TENTATIVAS) continue;
        atual.erro = err.status === 409 ? 'mudou' : 'erro';
        break;
      }
      falhas = 0;
      salvos += pares.length;
      atualizar(resposta);
      // Os do lote entram na frente da fila, com o total que a resposta trouxe.
      const doLote = new Set(pares.map((p) => p.livro)), fila = atual.itens.slice(atual.n).filter((x) => !doLote.has(x.id));
      const porId = new Map(resposta.livros.map((l) => [l.id, l])), antes = atual.itens;
      const prontos = pares.map((p) => porId.get(p.livro)).map((l) => ({ ...livro(l), paginas: l.paginas, estimado: l.total_estimado }));
      atual.itens = [...atual.itens.slice(0, atual.n), ...prontos, ...fila];
      // A lista mudou de ordem ou de tamanho: as capas precisam acompanhar.
      if (ativo(atual) && (antes.length !== atual.itens.length || antes.some((x, i) => x.id !== atual.itens[i].id))) mostrar(atual);
      await revelar(prontos.length);
      if (!daConta(atual)) return;
    }
    if (salvos) await recarregar();
    if (!ativo(atual)) { if (daConta(atual)) estado = null; return; }
    if (!atual.erro) await revelar(atual.itens.length - atual.n);
    if (!ativo(atual)) return;
    atual.ocupada = false;
    atual.tela = atual.erro ? 'resumo' : telaFinal();
    mostrar(atual);
  }

  // Uma escolha da pessoa. O livro só conta como resolvido com a confirmação na resposta do servidor.
  // O foco fica no cartão tocado enquanto salva e se falhar; depois vai para o próximo.
  async function gravar(cartao, pedido, confere, depois = telaFinal) {
    const atual = estado;
    atual.cartao = cartao;
    atual.foco = 'cartao';
    atual.ocupada = true;
    atual.erro = atual.aviso = '';
    atual.erroCampo = null;
    mostrar(atual);
    try {
      const resposta = await pedido();
      if (!daConta(atual)) return;
      if (resposta?.erroCampo) {
        atual.erro = atual.aviso = '';
        atual.erroCampo = resposta.erroCampo;
        atual.foco = 'campo';
      } else {
        const livro = resposta && confere(resposta);
        if (!livro) throw new Error('resposta não confirmou o vínculo solicitado');
        atualizar(resposta);
        atual.aviso = dizer({ titulo: livro.titulo, paginas: livro.paginas, estimado: livro.total_estimado });
        await recarregar();
        if (!daConta(atual)) return;
        atual.tela = depois();
        atual.foco = 'proximo';
      }
    } catch (err) {
      if (!daConta(atual)) return;
      atual.erro = err.status === 409 ? 'mudou' : 'erro';
      atual.foco = 'cartao';
    }
    atual.ocupada = false;
    if (ativo(atual)) mostrar(atual);
    atual.foco = '';
  }
  const salvarPar = (livro, arquivo, modo, cartao = arquivo.id) => {
    const lista = inventario(), par = { livro: livro.id, arquivo: arquivo.id, anterior: livro.vinculo?.id ?? null };
    return gravar(cartao, () => salvar({ revisao: lista.revisao, modo, vinculos: [par] }), (r) => gravou(r, par) && r.livros.find((l) => l.id === livro.id),
      modo === 'trocar' ? () => 'resumo' : telaFinal);
  };

  async function navegar(arg) {
    const [acao, a, b] = String(arg || '').split('|'), lista = inventario();
    if (estado && estado.escopo !== conta()) estado = null;
    if (!lista) return;
    // Fechou e voltou com uma gravação em curso: mostra a mesma, sem começar outra.
    if (estado?.ocupada) { if (!aberta()) mostrar(estado); return; }
    if (acao === 'abrir' || acao === 'resumo') { estado = novo('resumo'); return mostrar(estado); }
    if (acao === 'resolver') return resolver();
    if (acao === 'fim') { estado = novo(telaFinal()); return mostrar(estado); }
    if (acao === 'trocar') {
      const volta = b === 'ficha' ? 'ficha' : estado?.tela === 'fim' && aberta() ? 'fim' : 'resumo';
      estado = { ...novo('trocar'), livro: a, volta };
      return mostrar(estado);
    }
    if (!estado || !aberta()) return;
    const s = situacaoReader(lista), cartao = s.revisar.find((c) => c.arquivo.id === a);
    if (acao === 'nenhuma' && cartao) {
      estado.negados.add(a);
      estado.erro = estado.aviso = '';
      estado.cartao = a;
      estado.foco = 'cartao';
      mostrar(estado);
      estado.foco = '';
    } else if (acao === 'escolher' && cartao) {
      const livro = cartao.fichas.find((l) => l.id === b);
      if (livro) return salvarPar(livro, cartao.arquivo, divergente(livro, cartao.arquivo) ? 'progresso' : 'individual');
    } else if (acao === 'adicionar' && cartao?.avulso) {
      return gravar(a, () => criarFicha({ revisao: lista.revisao, arquivo: a }), (r) => r.livros.find((l) => l.vinculo?.id === a && l.vinculo.confirmacao === 'confirmado'));
    } else if (acao === 'trocar_para') {
      const origem = s.porId.get(a), destino = s.porId.get(b);
      if (origem?.vinculo && destino) return salvarPar(destino, origem.vinculo, 'trocar', a);
    }
  }

  async function digitar(livro, valor) {
    const lista = inventario(), texto = String(valor ?? '').trim(), paginas = Number(texto);
    if (!estado || estado.ocupada || !aberta() || !lista?.livros.some((l) => l.id === livro)) return;
    if (!/^\d+$/.test(texto) || paginas < 1 || paginas > 20000) {
      estado.erro = estado.aviso = '';
      estado.erroCampo = { livro, valor: texto };
      estado.foco = 'campo';
      mostrar(estado);
      estado.foco = '';
      return;
    }
    return gravar(livro, async () => {
      const r = await salvarPaginas({ livro, paginas });
      if (r?.erro === 'paginas_menor_que_atual') return { erroCampo: { livro, valor: texto, pagina_atual: r.pagina_atual } };
      if (!r?.ok) throw new Error('páginas não gravadas');
      estado?.digitados.add(livro);
      const agora = inventario() || lista;
      return { ...agora, livros: agora.livros.map((l) => l.id === livro ? { ...l, paginas, total_estimado: false } : l) };
    }, (r) => r.livros.find((l) => l.id === livro));
  }

  // Chegaram páginas ou capas (#2928): refaz a lista aberta, sem mexer no foco nem interromper quem está digitando ou gravando.
  function redesenhar() {
    if (!estado || !ativo(estado) || estado.ocupada || estado.tela === 'andamento' || estado.erroCampo) return;
    if (globalThis.document?.activeElement?.closest?.('[data-paginas-reader] form')) return;
    mostrar(estado);
  }

  return { navegar, digitar, redesenhar };
}
