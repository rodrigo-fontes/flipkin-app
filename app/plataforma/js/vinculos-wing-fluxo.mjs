import { divergente, pendentesWing, sugeridosWing } from './vinculos-wing.mjs?v=dcf97aa';

export function criarFluxoVinculosWing({ inventario, salvar, atualizar, mostrar, verLivro, aberta }) {
  let estado;
  const fechar = () => { estado = null; };

  function escolher(id) {
    estado.livro = estado.inventario.livros.find((l) => l.id === id);
    estado.arquivo = null;
    estado.tela = estado.livro ? 'escolher' : 'pendentes';
  }

  function avancar() {
    estado.fila.shift();
    if (estado.fila.length) escolher(estado.fila[0]);
    else estado.tela = estado.salvos ? 'salvo' : 'pendentes';
  }

  async function gravar(pedidos, modo) {
    if (!pedidos.length) return;
    const atual = estado;
    atual.ocupada = true;
    mostrar(atual);
    try {
      const resposta = await salvar({
        revisao: atual.inventario.revisao, modo,
        vinculos: pedidos.map(({ livro, arquivo }) => ({ livro: livro.id, arquivo: arquivo.id, anterior: livro.vinculo?.id ?? null })),
      });
      if (atual !== estado || !aberta()) return;
      if (!resposta) throw new Error('inventário de vínculos ausente');
      const porLivro = new Map(resposta.livros.map((l) => [l.id, l.vinculo?.id]));
      const confirmados = pedidos.filter(({ livro, arquivo }) => porLivro.get(livro.id) === arquivo.id);
      if (confirmados.length !== pedidos.length) throw new Error('resposta não confirmou o lote completo');
      atualizar(resposta);
      atual.inventario = resposta;
      atual.salvos += confirmados.length;
      if (atual.fila.length) avancar();
      else atual.tela = 'salvo';
    } catch (err) {
      atual.erro = err.status === 409 ? 'mudou' : 'erro';
    } finally {
      atual.ocupada = false;
      if (estado === atual && aberta()) mostrar(atual);
    }
  }

  async function navegar(arg) {
    const [acao, id] = String(arg || '').split(':');
    const entrada = inventario();
    if (!entrada || estado?.ocupada) return;
    if (!aberta() || acao === 'abrir') {
      if (!['abrir', 'livro', 'trocar'].includes(acao)) return;
      estado = { inventario: entrada, tela: 'pendentes', fila: [], salvos: 0, voltar: acao === 'abrir' ? 'pendentes' : 'detalhe' };
    }
    if (!estado) return;
    estado.erro = '';
    switch (acao) {
      case 'abrir':
      case 'pendentes':
        estado.inventario = entrada;
        estado.fila = [];
        estado.voltar = 'pendentes';
        estado.tela = 'pendentes';
        break;
      case 'livro':
      case 'trocar':
        escolher(id);
        break;
      case 'detalhe': {
        const livro = estado.livro?.id;
        fechar();
        return verLivro(livro);
      }
      case 'fila':
        estado.salvos = 0;
        estado.fila = pendentesWing(estado.inventario).map((l) => l.id);
        escolher(estado.fila[0]);
        break;
      case 'pular':
        avancar();
        break;
      case 'lote':
        estado.salvos = 0;
        estado.tela = acao;
        break;
      case 'opcao': {
        const arquivo = estado.livro?.opcoes[Number(id)];
        if (!arquivo || arquivo.outro_livro || arquivo.id === estado.livro.vinculo?.id) return;
        estado.arquivo = arquivo;
        estado.tela = divergente(estado.livro, arquivo) ? 'edicao' : 'revise';
        break;
      }
      case 'escolher':
        if (!estado.livro) return;
        estado.tela = acao;
        break;
      case 'revise':
      case 'substituir':
        if (!estado.arquivo || divergente(estado.livro, estado.arquivo)) return;
        estado.tela = acao;
        break;
      case 'salvar': {
        const { livro, arquivo, tela } = estado;
        if (!livro || !arquivo || divergente(livro, arquivo) || tela !== (livro.vinculo ? 'substituir' : 'revise')) return;
        return gravar([{ livro, arquivo }], 'individual');
      }
      case 'salvar_lote':
        if (estado.tela !== 'lote') return;
        return gravar(sugeridosWing(estado.inventario), 'isbn');
      default:
        return;
    }
    mostrar(estado);
  }

  return { navegar };
}
