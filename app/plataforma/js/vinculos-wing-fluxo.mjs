import { divergente, edicaoAConfirmarWing, estadoVinculoWing, fichaParaProgressoWing, filaDeRevisaoWing, gruposDaRevisaoWing, isbnIgual, ordenarOpcoesWing, pendentesWing, revisaoWing, sugestaoWing } from './vinculos-wing.mjs?v=9d7028e';

export function criarFluxoVinculosWing({ inventario, lerCapa, buscarEdicao, criarFicha, salvar, atualizar, aposGravar, mostrar: renderizar, verLivro, aberta, conta = () => null, pausaLocal }) {
  let estado, pausa;

  const sugestoes = (atual) => atual.analise
    ? gruposDaRevisaoWing(atual.inventario, atual.analise, atual.excluidos).prontas
    : revisaoWing(atual.inventario, atual.excluidos);

  async function abrirPainel(atual) {
    const pendentes = pendentesWing(atual.inventario);
    const vinculados = atual.inventario.livros.filter((livro) => livro.vinculo);
    const consultar = buscarEdicao ? pendentes.flatMap((l) => {
      if (l.vinculo) return [];
      return l.semFicha ? l.opcoes : l.opcoes.filter((arquivo) => !isbnIgual(l, arquivo));
    }) : [];
    const consultas = [...new Map(consultar.map((arquivo) => [arquivo.id, arquivo])).values()];
    const locais = new Set(vinculados.filter((livro) => livro.vinculo.estado !== 'sem_arquivo').map((livro) => livro.vinculo.id));
    for (const livro of pendentes) for (const arquivo of livro.opcoes) locais.add(arquivo.id);
    const total = locais.size;
    const analise = atual.analise = { total, conferidos: total - consultas.length, propostas: new Map() };
    atual.tela = 'painel';
    renderizar(atual);
    const ativa = () => estado === atual && atual.escopo === conta() && aberta();
    let posicao = 0;
    await Promise.all(Array.from({ length: Math.min(3, consultas.length) }, async () => {
      while (ativa() && posicao < consultas.length) {
        const arquivo = consultas[posicao++];
        let proposta;
        try {
          proposta = await buscarEdicao(arquivo, '');
        } catch { proposta = { erro: true }; }
        if (!ativa()) return;
        analise.propostas.set(arquivo.id, proposta);
        analise.conferidos++;
        if (atual.tela === 'painel') renderizar(atual);
      }
    }));
  }

  function mostrar(atual) {
    if (atual.ocupada || atual.tela !== 'preparar' || !buscarEdicao || atual.buscando || atual.buscaFeita || atual.lendoCapa) {
      renderizar(atual);
      return;
    }
    const livro = atual.livro, arquivo = livro.arquivo, escopo = conta(), ocr = atual.foto;
    const consulta = atual.consulta = {};
    const continua = () => estado === atual && atual.consulta === consulta && atual.tela === 'preparar' && escopo === conta() && aberta();
    atual.buscando = true;
    renderizar(atual);
    Promise.resolve().then(() => buscarEdicao(arquivo, ocr)).then((proposta) => {
      if (continua()) {
        atual.proposta = proposta;
        if (atual.analise) atual.analise.propostas.set(arquivo.id, proposta);
        atual.mensagem = proposta?.candidato ? '' : 'catalogo_sem_edicao';
      }
    }).catch(() => {
      if (continua()) atual.mensagem = 'catalogo_indisponivel';
    }).finally(() => {
      if (!continua()) return;
      atual.buscaFeita = true;
      atual.buscando = false;
      renderizar(atual);
    });
  }

  function guardarPausa() {
    const escopo = conta();
    pausa = escopo && estado.fila.length ? { escopo, fila: estado.fila, salvos: estado.salvos, revisados: estado.revisados, total: estado.total, adiados: [...estado.adiados] } : null;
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
    const adiados = new Set(Array.isArray(salva.adiados) ? salva.adiados.filter((id) => pendentes.has(id)) : []);
    const revisados = Number.isSafeInteger(salva.revisados) && salva.revisados >= 0 ? salva.revisados : 0;
    return { fila, salvos, revisados, total, adiados };
  }

  function selecionar(arquivo) {
    if (!arquivo || arquivo.outro_livro || arquivo.id === estado.livro.vinculo?.id && !edicaoAConfirmarWing(estado.livro)) return;
    estado.arquivo = arquivo;
    estado.tela = divergente(estado.livro, arquivo) ? 'edicao' : 'revise';
  }

  function escolher(id) {
    estado.mensagem = '';
    estado.livro = pendentesWing(estado.inventario).find((l) => l.id === id) ?? estado.inventario.livros.find((l) => l.id === id);
    estado.arquivo = null;
    estado.paginas.opcoes = 0;
    estado.foto = '';
    estado.lendoCapa = false;
    estado.buscando = estado.buscaFeita = false;
    estado.proposta = null;
    estado.consulta = null;
    estado.tela = estado.livro ? 'escolher' : 'pendentes';
    if (!estado.livro) return;
    if (estado.livro.vinculo) return selecionar(edicaoAConfirmarWing(estado.livro));
    if (estado.livro.semFicha) {
      estado.arquivo = estado.livro.arquivo;
      const proposta = estado.analise?.propostas.get(estado.arquivo.id);
      if (proposta && !proposta.erro) {
        estado.proposta = proposta;
        estado.buscaFeita = true;
      }
      estado.tela = 'preparar';
      return;
    }
    const possiveis = estado.livro.opcoes.filter((arquivo) => !arquivo.outro_livro);
    selecionar(sugestaoWing(estado.livro) ?? (possiveis.length === 1 ? possiveis[0] : null));
  }

  function iniciarFila({ incluirProntas = false } = {}) {
    estado.emLote = true;
    estado.pausada = false;
    const prontas = new Set(sugestoes(estado).map(({ livro }) => livro.id));
    estado.fila = filaDeRevisaoWing(estado.inventario).filter((id) => !estado.adiados.has(id) &&
      (!estado.analise || incluirProntas || !prontas.has(id)));
    estado.total = estado.fila.length + estado.salvos;
    estado.revisados = 0;
    if (estado.fila.length) escolher(estado.fila[0]);
    else estado.tela = 'salvo';
  }

  function avancar() {
    const pendentes = new Set(pendentesWing(estado.inventario).map((livro) => livro.id));
    estado.revisados = (estado.revisados || 0) + 1;
    estado.fila = estado.fila.slice(1).filter((id) => pendentes.has(id));
    if (estado.fila.length) escolher(estado.fila[0]);
    else estado.tela = 'salvo';
    guardarPausa();
  }

  async function gravar(pedidos, modo) {
    if (!pedidos.length) return;
    const atual = estado;
    const escopo = conta(), salvosAntes = atual.salvos;
    const veioDoPainel = atual.tela === 'confirmar_lote' || atual.tela === 'painel' || atual.tela === 'lote' && !!atual.analise;
    atual.sucesso = null;
    atual.ocupada = true;
    atual.gravacao = { total: pedidos.length, feitos: 0 };
    mostrar(atual);
    try {
      const isbn = modo === 'revisado' ? pedidos.filter(({ livro, arquivo }) => !livro.semFicha && isbnIgual(livro, arquivo)) : [];
      const sequenciais = modo === 'revisado' ? pedidos.filter((pedido) => !isbn.includes(pedido)) : [];
      const grupos = modo === 'revisado' ? [
        ...(isbn.length ? [{ pedidos: isbn, modo: 'isbn' }] : []),
        ...sequenciais.map((pedido) => ({ pedidos: [pedido], modo: 'individual' })),
      ] : [{ pedidos, modo }];
      let ultimoErro;
      const confirmados = [];
      for (const { pedidos: grupo, modo: modoGrupo } of grupos) {
        try {
          const ficha = grupo[0].livro.semFicha === true;
          const resposta = ficha
            ? await criarFicha({ revisao: atual.inventario.revisao, arquivo: grupo[0].arquivo.id })
            : await salvar({
            revisao: atual.inventario.revisao, modo: modoGrupo,
            vinculos: grupo.map(({ livro, arquivo }) => ({ livro: livro.id, arquivo: arquivo.id, anterior: livro.vinculo?.id ?? null })),
          });
          if (atual !== estado || escopo !== conta()) return;
          if (!resposta) throw new Error('inventário de vínculos ausente');
          const porLivro = new Map(resposta.livros.map((l) => [l.id, l]));
          if (!(ficha
            ? resposta.livros.some((l) => l.vinculo?.id === grupo[0].arquivo.id)
            : grupo.every(({ livro, arquivo }) => {
              const recebido = porLivro.get(livro.id);
              // Já havia associação. Repetir a mesma chave na resposta não prova a confirmação.
              return recebido?.vinculo?.id === arquivo.id &&
                (livro.vinculo?.id !== arquivo.id || estadoVinculoWing(recebido) === 'sincronizado');
            }))) {
            throw new Error('resposta não confirmou os vínculos solicitados');
          }
          atualizar(resposta);
          atual.inventario = resposta;
          atual.salvos += grupo.length;
          atual.ultimoVinculado = grupo.at(-1).livro.titulo;
          confirmados.push(...grupo);
          for (const { livro } of grupo) {
            atual.selecionados.delete(livro.id);
            atual.adiados.delete(livro.id);
          }
        } catch (err) {
          if (grupos.length === 1 || err.status === 409) throw err;
          ultimoErro = err;
        } finally {
          atual.gravacao.feitos += grupo.length;
          if (estado === atual && escopo === conta() && aberta()) mostrar(atual);
        }
      }
      if (confirmados.some(({ livro }) => livro.semFicha)) {
        try { await aposGravar?.(); } catch { /* os vínculos já foram confirmados */ }
      }
      if (estado !== atual || escopo !== conta()) return;
      if (ultimoErro && !atual.analise) throw ultimoErro;
      if (ultimoErro) atual.erro = 'erro_parcial_lote';
      atual.mensagem = atual.analise ? '' : 'salvo';
      if (veioDoPainel) {
        atual.fila = [];
        atual.tela = 'painel';
        atual.pausada = false;
        guardarPausa();
      } else if (modo !== 'individual' && modo !== 'ficha' && modo !== 'progresso') {
        iniciarFila();
        guardarPausa();
      }
      else if (atual.fila.length) avancar();
      else atual.tela = 'salvo';
    } catch (err) {
      if (atual !== estado || escopo !== conta()) return;
      atual.erro = err.status === 409 ? 'mudou' : 'erro';
      if (err.status === 409) {
        const novaLista = inventario();
        if (novaLista && novaLista.revisao !== atual.inventario.revisao) {
          atual.inventario = novaLista;
          if (modo !== 'individual' && modo !== 'ficha' && modo !== 'progresso') {
            atual.paginas.lote = 0;
            atual.selecionados.clear();
            atual.tela = veioDoPainel ? 'painel' : sugestoes(atual).length ? 'lote' : 'pendentes';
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
      atual.gravacao = null;
      if (veioDoPainel && atual.tela === 'confirmar_lote') atual.tela = atual.analise ? 'painel' : 'lote';
      const n = atual.salvos - salvosAntes;
      if (n > 0) atual.sucesso = { n, livro: n === 1 ? atual.ultimoVinculado : '' };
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
        emLote: acao.startsWith('abrir'), grupo: 'pendentes', listar: false, paginas: {}, excluidos: new Set(), selecionados: new Map(), adiados: new Set(),
        voltar: acao.startsWith('abrir') ? 'pendentes' : 'detalhe' };
    }
    if (!estado) return;
    estado.erro = '';
    estado.mensagem = '';
    estado.sucesso = null;
    switch (acao) {
      case 'abrir':
      case 'abrir_lista':
        if (Array.isArray(entrada.semFicha)) {
          const pausaAtual = lerPausa(entrada);
          estado.pausada = !!pausaAtual;
          if (pausaAtual) {
            estado.adiados = pausaAtual.adiados;
            estado.pausaLivro = pendentesWing(entrada).find((livro) => livro.id === pausaAtual.fila[0]);
          }
          return abrirPainel(estado);
        }
        // Clientes antigos ainda recebem a revisão individual sem o painel de análise.
      case 'pendentes':
      case 'ver_vinculados':
        estado.grupo = acao === 'ver_vinculados' ? 'vinculados' : 'pendentes';
        estado.inventario = entrada;
        estado.fila = [];
        estado.salvos = 0;
        estado.emLote = true;
        estado.voltar = 'pendentes';
        estado.tela = 'pendentes';
        const pausaAtual = lerPausa(entrada);
        estado.pausada = !!pausaAtual;
        estado.pausaLivro = pendentesWing(entrada).find((livro) => livro.id === pausaAtual?.fila[0]);
        if (pausaAtual) ({ total: estado.total, salvos: estado.salvos, adiados: estado.adiados } = pausaAtual);
        estado.listar = acao === 'abrir_lista' || acao === 'ver_vinculados';
        if (acao === 'abrir' && !estado.pausada && pendentesWing(entrada).length) iniciarFila();
        break;
      case 'painel':
        if (!estado.analise) return;
        estado.fila = [];
        estado.tela = 'painel';
        break;
      case 'ver_confirmacao_lote':
        if (!estado.analise || estado.analise.conferidos < estado.analise.total || !sugestoes(estado).length) return;
        estado.voltaLote = estado.tela;
        estado.tela = 'confirmar_lote';
        break;
      case 'cancelar_lote':
        if (estado.tela !== 'confirmar_lote') return;
        estado.tela = estado.voltaLote;
        break;
      case 'confirmar_prontas': {
        if (estado.tela !== 'confirmar_lote') return;
        const pares = sugestoes(estado);
        return gravar(pares, pares.every(({ livro, arquivo }) => !livro.semFicha && isbnIgual(livro, arquivo)) ? 'isbn' : 'revisado');
      }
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
      case 'revisar_vinculado': {
        const livro = estado.inventario.livros.find((l) => l.id === id && l.vinculo);
        if (!livro) return;
        estado = null;
        return verLivro(livro.id);
      }
      case 'detalhe': {
        const livro = estado.livro?.id;
        estado = null;
        return verLivro(livro);
      }
      case 'fila':
        if (estado.pausada) return navegar('retomar');
        if (estado.tela === 'pendentes') estado.salvos = 0;
        if (['salvo', 'painel'].includes(estado.tela) || estado.tela === 'pendentes' && !estado.pausada) estado.adiados.clear();
        iniciarFila({ incluirProntas: estado.tela === 'salvo' });
        break;
      case 'fila_livro': {
        if (!estado.fila.includes(id)) return;
        estado.fila = [id, ...estado.fila.filter((item) => item !== id)];
        escolher(id);
        guardarPausa();
        break;
      }
      case 'pausar':
        if (!estado.fila.length) return;
        guardarPausa();
        estado.pausada = true;
        estado.pausaLivro = estado.livro;
        estado.tela = estado.analise ? 'painel' : 'pendentes';
        estado.mensagem = 'revisao_pausada';
        break;
      case 'retomar': {
        const salva = lerPausa(entrada);
        if (!salva) {
          estado.pausaLivro = null;
          estado.adiados.clear();
          iniciarFila({ incluirProntas: estado.tela === 'salvo' });
          break;
        }
        Object.assign(estado, salva, { inventario: entrada, pausada: false, pausaLivro: null, emLote: true });
        escolher(estado.fila[0]);
        break;
      }
      case 'pular':
        if (!estado.fila.length) return;
        estado.adiados.add(estado.fila[0]);
        avancar();
        estado.mensagem = 'pulou_livro';
        break;
      case 'lote':
        estado.emLote = true;
        estado.paginas.lote = 0;
        estado.selecionados.clear();
        estado.tela = acao;
        break;
      case 'voltar_lote': {
        if (estado.tela !== 'lote') return;
        const pendentes = new Set(pendentesWing(estado.inventario).map((livro) => livro.id));
        estado.fila = estado.fila.filter((livro) => pendentes.has(livro));
        if (estado.fila.length) escolher(estado.fila[0]);
        else estado.tela = estado.analise ? 'painel' : 'pendentes';
        break;
      }
      case 'revisar_depois':
        if (estado.tela !== 'lote' || !sugestoes(estado).some(({ livro }) => livro.id === id)) return;
        estado.excluidos.add(id);
        estado.selecionados.delete(id);
        if (!sugestoes(estado).length) iniciarFila();
        break;
      case 'opcao':
        if (estado.tela !== 'escolher') return;
        selecionar(estado.livro && ordenarOpcoesWing(estado.livro, estado.foto)[Number(id)]);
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
      case 'revisar_progresso': {
        if (!['edicao', 'preparar'].includes(estado.tela) || estado.buscando || estado.lendoCapa) return;
        const ficha = fichaParaProgressoWing(estado.inventario, estado.arquivo);
        if (!ficha || estado.proposta?.fonte === 'isbn') return;
        estado.voltaProgresso = estado.tela;
        estado.fichaProgresso = ficha;
        estado.tela = 'progresso';
        break;
      }
      case 'voltar_progresso':
        if (estado.tela !== 'progresso') return;
        estado.tela = estado.voltaProgresso;
        break;
      case 'salvar_progresso': {
        if (estado.tela !== 'progresso') return;
        const arquivo = estado.arquivo, livro = fichaParaProgressoWing(estado.inventario, arquivo);
        if (!livro || livro.id !== estado.fichaProgresso.id) return;
        return gravar([{ livro, arquivo }], 'progresso');
      }
      case 'criar_ficha':
        if (!criarFicha || estado.tela !== 'preparar' || estado.buscando || estado.lendoCapa) return;
        return gravar([{ livro: estado.livro, arquivo: estado.arquivo }], 'ficha');
      case 'salvar': {
        const { livro, arquivo, tela } = estado;
        if (!livro || !arquivo || divergente(livro, arquivo)) return;
        const troca = livro.vinculo && livro.vinculo.id !== arquivo.id;
        if (tela !== (troca ? 'substituir' : 'revise') || livro.vinculo && !troca && !edicaoAConfirmarWing(livro)) return;
        return gravar([{ livro, arquivo }], 'individual');
      }
      case 'selecionar_isbn':
        if (estado.tela !== 'lote') return;
        for (const { livro, arquivo } of sugestoes(estado)) {
          if (!livro.semFicha && isbnIgual(livro, arquivo)) estado.selecionados.set(livro.id, arquivo.id);
        }
        break;
      case 'selecionar_fichas':
        if (estado.tela !== 'lote') return;
        for (const { livro, arquivo } of sugestoes(estado)) {
          if (livro.semFicha) estado.selecionados.set(livro.id, arquivo.id);
        }
        break;
      case 'selecionar_lote': {
        if (estado.tela !== 'lote') return;
        const item = sugestoes(estado).find(({ livro }) => livro.id === id);
        if (!item) return;
        if (estado.selecionados.has(id)) estado.selecionados.delete(id);
        else estado.selecionados.set(id, item.arquivo.id);
        break;
      }
      case 'salvar_lote': {
        if (estado.tela !== 'lote') return;
        const pedidos = sugestoes(estado)
          .filter(({ livro, arquivo }) => estado.selecionados.get(livro.id) === arquivo.id);
        if (!pedidos.length) return;
        const modo = pedidos.every(({ livro, arquivo }) => !livro.semFicha && isbnIgual(livro, arquivo)) ? 'isbn' : 'revisado';
        return gravar(pedidos, modo);
      }
      default:
        return;
    }
    mostrar(estado);
  }

  async function analisarCapa(arquivo) {
    if (!arquivo || !lerCapa || !aberta() || !['escolher', 'preparar'].includes(estado?.tela) || estado.lendoCapa || estado.buscando) return;
    const atual = estado, livro = estado.livro, escopo = conta(), tela = estado.tela;
    const ativa = () => estado === atual && atual.livro === livro && atual.tela === tela && escopo === conta();
    atual.lendoCapa = true;
    atual.erro = atual.mensagem = '';
    mostrar(atual);
    try {
      const foto = await lerCapa(arquivo);
      if (ativa()) {
        atual.foto = String(foto || '').slice(0, 5000);
        atual.paginas.opcoes = 0;
        if (tela === 'preparar' && atual.foto) atual.buscaFeita = false;
        atual.mensagem = atual.foto ? 'capa_lida' : 'capa_sem_texto';
      }
    } catch {
      if (ativa()) atual.erro = 'capa_sem_texto';
    } finally {
      if (estado === atual && atual.livro === livro) atual.lendoCapa = false;
      if (ativa() && aberta()) mostrar(atual);
    }
  }

  return { navegar, analisarCapa };
}
