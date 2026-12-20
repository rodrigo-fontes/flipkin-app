import { divergente, pendentesWing, loteWing } from './vinculos-wing.mjs?v=7f7ff21';

export function criarFluxoVinculosWing({ inventario, salvar, atualizar, mostrar, verLivro, aberta, conta = () => null, pausaLocal }) {
  let estado, pausa;

  function guardarPausa() {
    const escopo = conta();
    pausa = escopo && estado.fila.length ? { escopo, fila: estado.fila, salvos: estado.salvos, total: estado.total } : null;
    try {
      if (pausa && typeof escopo === 'string') pausaLocal?.salvar(JSON.stringify(pausa));
      else pausaLocal?.apagar();
    } catch { /* revisão disponível nesta visita */ }
  }

  function lerPausa(lista) {
    let salva = pausa;
    try { salva ??= JSON.parse(pausaLocal?.ler() || 'null'); } catch { /* armazenamento indisponível */ }
    if (!salva || salva.escopo !== conta() || !Array.isArray(salva.fila)) return null;
    const pendentes = new Set(pendentesWing(lista).map((livro) => livro.id));
    const fila = [...new Set(salva.fila.filter((id) => pendentes.has(id)))];
    if (!fila.length) return null;
    const salvos = Number.isSafeInteger(salva.salvos) && salva.salvos >= 0 ? salva.salvos : 0;
    const total = Number.isSafeInteger(salva.total) && salva.total >= fila.length ? salva.total : fila.length;
    return { fila, salvos, total };
  }

  function selecionar(arquivo) {
    if (!arquivo || arquivo.outro_livro || arquivo.id === estado.livro.vinculo?.id) return;
    estado.arquivo = arquivo;
    estado.tela = divergente(estado.livro, arquivo) ? 'edicao' : 'revise';
  }

  function escolher(id) {
    estado.livro = estado.inventario.livros.find((l) => l.id === id);
    estado.arquivo = null;
    estado.paginas.opcoes = 0;
    estado.tela = estado.livro ? 'escolher' : 'pendentes';
    if (!estado.livro || estado.livro.vinculo) return;
    const possiveis = estado.livro.opcoes.filter((arquivo) => !arquivo.outro_livro);
    if (possiveis.length === 1) selecionar(possiveis[0]);
  }

  function iniciarFila() {
    estado.emLote = true;
    estado.pausada = false;
    estado.fila = pendentesWing(estado.inventario).map((livro) => livro.id);
    estado.total = estado.fila.length;
    if (estado.fila.length) escolher(estado.fila[0]);
    else estado.tela = 'salvo';
    guardarPausa();
  }

  function avancar() {
    const pendentes = new Set(pendentesWing(estado.inventario).map((livro) => livro.id));
    estado.fila = estado.fila.slice(1).filter((id) => pendentes.has(id));
    if (estado.fila.length) escolher(estado.fila[0]);
    else estado.tela = 'salvo';
    guardarPausa();
  }

  async function gravar(pedidos, modo) {
    if (!pedidos.length) return;
    const atual = estado;
    const escopo = conta();
    atual.ocupada = true;
    mostrar(atual);
    try {
      const resposta = await salvar({
        revisao: atual.inventario.revisao, modo,
        vinculos: pedidos.map(({ livro, arquivo }) => ({ livro: livro.id, arquivo: arquivo.id, anterior: livro.vinculo?.id ?? null })),
      });
      if (atual !== estado || escopo !== conta()) return;
      if (!resposta) throw new Error('inventário de vínculos ausente');
      const porLivro = new Map(resposta.livros.map((l) => [l.id, l.vinculo?.id]));
      if (!pedidos.every(({ livro, arquivo }) => porLivro.get(livro.id) === arquivo.id)) {
        throw new Error('resposta não confirmou o lote completo');
      }
      atualizar(resposta);
      atual.inventario = resposta;
      atual.salvos += pedidos.length;
      atual.mensagem = 'salvo';
      if (modo === 'isbn') iniciarFila();
      else if (atual.fila.length) avancar();
      else atual.tela = 'salvo';
    } catch (err) {
      if (atual !== estado || escopo !== conta()) return;
      atual.erro = err.status === 409 ? 'mudou' : 'erro';
      if (err.status === 409) {
        const novaLista = inventario();
        if (novaLista && novaLista.revisao !== atual.inventario.revisao) {
          atual.inventario = novaLista;
          if (modo === 'isbn') {
            atual.paginas.lote = 0;
            atual.tela = loteWing(novaLista, atual.excluidos).length ? 'lote' : 'pendentes';
          } else {
            const id = atual.livro?.id;
            if (atual.fila.length && !pendentesWing(novaLista).some((livro) => livro.id === id)) avancar();
            else escolher(id);
          }
          atual.erro = 'lote_atualizado';
        }
      }
    } finally {
      atual.ocupada = false;
      if (estado === atual && escopo === conta() && aberta()) mostrar(atual);
    }
  }

  async function navegar(arg) {
    const [acao, id, valor] = String(arg || '').split(':');
    const entrada = inventario();
    const escopo = conta();
    if (estado?.escopo !== escopo) estado = null;
    if (!entrada || estado?.ocupada) return;
    if (!aberta() || ['abrir', 'abrir_lista'].includes(acao)) {
      if (!['abrir', 'abrir_lista', 'livro', 'trocar'].includes(acao)) return;
      estado = { escopo, inventario: entrada, tela: 'pendentes', fila: [], salvos: 0, total: 0,
        emLote: acao.startsWith('abrir'), grupo: 'pendentes', listar: false, paginas: {}, excluidos: new Set(),
        voltar: acao.startsWith('abrir') ? 'pendentes' : 'detalhe' };
    }
    if (!estado) return;
    estado.erro = '';
    estado.mensagem = '';
    switch (acao) {
      case 'abrir':
      case 'abrir_lista':
      case 'pendentes':
      case 'ver_vinculados':
        estado.grupo = acao === 'ver_vinculados' ? 'vinculados' : 'pendentes';
        estado.inventario = entrada;
        estado.fila = [];
        estado.salvos = 0;
        estado.emLote = true;
        estado.voltar = 'pendentes';
        estado.tela = 'pendentes';
        estado.pausada = !!lerPausa(entrada);
        estado.listar = acao === 'ver_vinculados';
        if (acao === 'abrir' && !estado.pausada && pendentesWing(entrada).length === 1) {
          estado.emLote = false;
          escolher(pendentesWing(entrada)[0].id);
        }
        break;
      case 'lista':
        if (estado.tela !== 'pendentes') return;
        estado.listar = !estado.listar;
        break;
      case 'grupo':
        if (estado.tela !== 'pendentes' || !['pendentes', 'vinculados'].includes(id)) return;
        estado.grupo = id;
        break;
      case 'pagina': {
        const pagina = Number(valor);
        const grupo = { lote: 'lote', pendentes: estado.grupo, escolher: 'opcoes' }[estado.tela];
        if (!grupo || id !== grupo || !Number.isSafeInteger(pagina) || pagina < 0) return;
        estado.paginas[grupo] = pagina;
        break;
      }
      case 'livro':
      case 'trocar':
        estado.emLote = false;
        escolher(id);
        break;
      case 'detalhe': {
        const livro = estado.livro?.id;
        estado = null;
        return verLivro(livro);
      }
      case 'fila':
        if (estado.tela === 'pendentes') estado.salvos = 0;
        iniciarFila();
        break;
      case 'pausar':
        if (!estado.fila.length) return;
        guardarPausa();
        estado.pausada = true;
        estado.tela = 'pendentes';
        estado.mensagem = 'revisao_pausada';
        break;
      case 'retomar': {
        const salva = lerPausa(entrada);
        if (!salva) return;
        Object.assign(estado, salva, { inventario: entrada, pausada: false, emLote: true });
        escolher(estado.fila[0]);
        break;
      }
      case 'pular':
        if (!estado.fila.length) return;
        avancar();
        estado.mensagem = 'pulou_livro';
        break;
      case 'lote':
        estado.salvos = 0;
        estado.emLote = true;
        estado.paginas.lote = 0;
        estado.tela = acao;
        break;
      case 'revisar_depois':
        if (estado.tela !== 'lote' || !loteWing(estado.inventario, estado.excluidos).some(({ livro }) => livro.id === id)) return;
        estado.excluidos.add(id);
        if (!loteWing(estado.inventario, estado.excluidos).length) iniciarFila();
        break;
      case 'opcao':
        if (estado.tela !== 'escolher') return;
        selecionar(estado.livro?.opcoes[Number(id)]);
        break;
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
        return gravar(loteWing(estado.inventario, estado.excluidos), 'isbn');
      default:
        return;
    }
    mostrar(estado);
  }

  return { navegar };
}
