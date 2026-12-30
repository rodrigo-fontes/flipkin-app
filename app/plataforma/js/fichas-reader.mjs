// Fichas vazias do Reader (#2928): em segundo plano, pede ao servidor que complete páginas e capa dos livros do inventário.
// Cada livro é tentado uma vez a cada 3 dias neste aparelho. A gravação de um vínculo espera o lote em curso.
export const LOTE_FICHAS = 4;
const TRES_DIAS = 3 * 24 * 3600 * 1000, CHAVE = 'flipkin.fichas.reader.tentadas';

// Mesmos livros, vínculos e arquivos: entre as duas listas só mudaram os dados das fichas.
const desenho = (inv) => JSON.stringify([inv?.livros.map((l) => [l.id, l.vinculo, l.opcoes.map((a) => [a.id, a.outro_livro])]).sort((a, b) => a[0] < b[0] ? -1 : 1),
  (inv?.semFicha || []).map((a) => a.id)]);

/** deps: inventario(), temCapa(id), completar({ livros, arquivos }), reler(), mostrar(), conta(), guarda { getItem, setItem }, agora() */
export function criarFichasReader({ inventario, temCapa, completar, reler, mostrar, conta, guarda, agora = Date.now }) {
  let dados = new Map(), dono = null, tentadasAqui = new Map(), emCurso = null, pausas = 0, parado = false;
  const ler = () => { try { const o = JSON.parse(guarda().getItem(CHAVE) || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
  const marcar = (ids, quando) => {
    const o = ler();
    for (const id of ids) { if (quando) tentadasAqui.set(id, quando); else tentadasAqui.delete(id); }
    for (const id of ids) { if (quando) o[id] = quando; else delete o[id]; }
    try { guarda().setItem(CHAVE, JSON.stringify(o)); } catch { /* sem armazenamento: vale tentadasAqui, até a próxima visita */ }
  };
  const conferirConta = () => { if (dono !== conta()) { dono = conta(); dados = new Map(); tentadasAqui = new Map(); parado = false; } };

  function pendentes() {
    const inv = inventario(), tentadas = ler();
    if (!inv?.automaticos) return [];
    const livros = inv.livros.filter((l) => !l.paginas || l.total_estimado || !temCapa(l.id)).map((l) => ({ id: l.id, tipo: 'livros' }));
    return [...livros, ...(inv.semFicha || []).map((a) => ({ id: a.id, tipo: 'arquivos' }))]
      .filter(({ id }) => !dados.has(id) && !(Math.max(tentadas[id] || 0, tentadasAqui.get(id) || 0) > agora() - TRES_DIAS));
  }
  async function lote(itens) {
    const escopo = conta(), ids = itens.map((x) => x.id), de = (tipo) => itens.filter((x) => x.tipo === tipo).map((x) => x.id);
    marcar(ids, agora());
    try {
      const r = await completar({ livros: de('livros'), arquivos: de('arquivos') });
      if (escopo !== conta()) return;
      const vieram = (r?.dados || []).filter((d) => ids.includes(d.id));
      for (const d of vieram) dados.set(d.id, { paginas: d.paginas || null, capa: d.capa || null });
      // O que o servidor não pôde gravar vale só nesta visita: na próxima, pede de novo.
      marcar(vieram.map((d) => d.id), 0);
      if (r?.gravadas > 0) await reler();
      if (vieram.length || r?.gravadas > 0) mostrar();
    } catch { if (escopo === conta()) { marcar(ids, 0); parado = true; } }
  }
  async function rodar() {
    conferirConta();
    if (emCurso || pausas || parado) return;
    const itens = pendentes().slice(0, LOTE_FICHAS);
    if (!itens.length) return;
    emCurso = lote(itens);
    try { await emCurso; } finally { emCurso = null; }
    return rodar();
  }
  // Se só as fichas mudaram enquanto a pessoa escolhia, a escolha continua valendo: segue com a revisão nova.
  async function gravando(pedido, salvar) {
    const antes = inventario();
    pausas++;
    try {
      await emCurso;
      const depois = inventario();
      const segue = depois && antes && pedido.revisao === antes.revisao && desenho(antes) === desenho(depois);
      return await salvar(segue ? { ...pedido, revisao: depois.revisao } : pedido);
    } finally { pausas--; }
  }
  // O inventário com os dados que ainda não estão em ficha nenhuma. Só para desenhar.
  function comDados(inv) {
    conferirConta();
    if (!inv || !dados.size) return inv;
    const com = (x) => !x.paginas && dados.get(x.id)?.paginas ? { ...x, paginas: dados.get(x.id).paginas } : x;
    return { ...inv, livros: inv.livros.map(com), ...(inv.semFicha ? { semFicha: inv.semFicha.map(com) } : {}) };
  }
  return { rodar, gravando, comDados, capa: (id) => dados.get(id)?.capa ?? null };
}
