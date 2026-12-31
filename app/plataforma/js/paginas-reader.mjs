// Páginas dos livros do Reader (#2274): a chamada na Biblioteca, o andamento, o resumo e o final. Só monta HTML e separa os livros;
// quem grava é paginas-reader-fluxo.mjs. As regras do vínculo automático são do servidor (automaticos): aqui nada é adivinhado.
import { t, num } from './textos.js?v=c60c16e';
import { esc } from './ui.js?v=c60c16e';
import { textoAjudaTela } from './ajuda.mjs?v=c60c16e';
import { ICONE_BUSCA, atalhoVinculosWing, destinosDaTrocaWing, divergente, edicaoAConfirmarWing, mesmaObraWing } from './vinculos-wing.mjs?v=c60c16e';

const texto = (chave, vars, n) => esc(t('app.paginas_reader.' + chave, vars, n));
const confirmado = (l) => l.vinculo?.confirmacao === 'confirmado';
// O servidor só aceita outro ISBN quando título e autor são os mesmos.
const parPossivel = (l, a) => !divergente(l, a) || mesmaObraWing(l, a);

// Separa os livros do Reader. A ficha que o Reader criou sozinho (ficha_do_reader) fica fora de "Resolver" e aparece só em
// "Entraram pelo Reader", a menos que a pessoa tenha outra ficha livre do mesmo livro: aí ela escolhe.
export function situacaoReader(inventario) {
  const livros = inventario?.livros || [], porId = new Map(livros.map((l) => [l.id, l]));
  const automaticos = (inventario?.automaticos || []).filter((p) => porId.has(p.livro));
  const noAutomatico = new Set(automaticos.flatMap((p) => [p.livro, p.arquivo]));
  const avulsos = new Map((inventario?.semFicha || []).map((a) => [a.id, a]));
  const porArquivo = new Map();
  for (const l of livros) {
    if (noAutomatico.has(l.id) || (l.vinculo && !edicaoAConfirmarWing(l))) continue;
    for (const a of l.opcoes) {
      if (a.outro_livro || noAutomatico.has(a.id) || (l.vinculo && l.vinculo.id !== a.id) || !parPossivel(l, a)) continue;
      if (!porArquivo.has(a.id)) porArquivo.set(a.id, { arquivo: a, fichas: [] });
      porArquivo.get(a.id).fichas.push(l);
    }
  }
  const usos = new Map();
  for (const { fichas } of porArquivo.values()) for (const l of fichas) usos.set(l.id, (usos.get(l.id) || 0) + 1);
  const revisar = [...porArquivo.values()].filter(({ fichas }) => fichas.some((l) => !l.ficha_do_reader))
    .map((c) => ({ ...c, avulso: avulsos.has(c.arquivo.id), copias: c.fichas.some((l) => usos.get(l.id) > 1) }));
  for (const [id, arquivo] of avulsos) {
    if (!porArquivo.has(id) && !noAutomatico.has(id)) revisar.push({ arquivo, fichas: [], avulso: true, copias: false });
  }
  const emRevisao = new Set(revisar.flatMap((c) => c.fichas.map((l) => l.id)));
  const vinculados = livros.filter((l) => confirmado(l) && !l.ficha_do_reader);
  const digitar = vinculados.filter((l) => !l.paginas), feitos = vinculados.filter((l) => l.paginas);
  return { automaticos, revisar, digitar, feitos,
    entraram: livros.filter((l) => l.ficha_do_reader && !emRevisao.has(l.id)),
    faltam: automaticos.length + revisar.length + digitar.length, porId };
}

const semVisual = () => ({ url: null, cor: '#2e2b6e', editadas: false });
const capa = (id, titulo, visual) => {
  const v = visual(id);
  return `<span class="pr-capa" style="background:${esc(v.cor)}" aria-hidden="true"><b>${esc(titulo)}</b>${v.url ? `<img src="${esc(v.url)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}</span>`;
};
// Livro aberto, neutro: igual com ou sem pet.
const linhas = (x) => [7, 10, 13, 16].map((y, i) => `<path d="M${Number(x)} ${Number(y)}h${i === 3 ? 7 : 11}v1H${Number(x)}z"/>`).join('');
const livroAberto = () => `<svg viewBox="0 0 40 25" aria-hidden="true"><path fill="#22241c" d="M1 3h18v19H1zM21 3h18v19H21zM19 5h2v19h-2z"/><path fill="#fdfaf0" d="M3 4h16v16H3zM21 4h16v16H21z"/><g fill="#8b8870">${linhas(5)}${linhas(24)}</g><g class="pr-vira"><path fill="#22241c" d="M20 1h17v20H20z"/><path fill="#fdfaf0" d="M20 2h16v18H20z"/><g fill="#8b8870">${linhas(23)}</g></g></svg>`;

// A palavra sozinha, ao lado do número grande.
const palavraPaginas = (n) => t('app.paginas_reader.' + (n === 1 ? 'paginas_uma' : 'paginas'));
const CERCA = '<em>≈ </em>';
const paginasCurtas = (l) => l.paginas ? (l.total_estimado ? CERCA : '') + texto('pag', { n: num(l.paginas) }) : texto('sem_paginas');
const SETA = '<svg class="pr-seta" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m4 1 5 5-5 5"/></svg>';
const acao = (arg, rotulo, classe, ocupada, icone = '') => `<button type="button" class="btn ${esc(classe)}" data-acao="paginas_reader" data-arg="${esc(arg)}"${ocupada ? ' disabled' : ''}>${icone}${esc(rotulo)}</button>`;

export function atalhoPaginasReader(inventario, visual = semVisual) {
  // Servidor sem a lista de automáticos: vale o caminho anterior.
  if (!inventario?.automaticos) return atalhoVinculosWing(inventario);
  const s = situacaoReader(inventario);
  if (!s.faltam) {
    const n = s.feitos.length + s.entraram.length;
    return `<section class="wing-atalho" aria-labelledby="pr-biblioteca"><div class="wing-atalho-info"><div>
      <h2 id="pr-biblioteca">${esc(t('app.vinculos_wing.livros_reader'))}</h2>
      <p>${n ? texto('tudo_pronto') : esc(t('app.vinculos_wing.biblioteca_sem_inventario'))}</p>
      ${s.entraram.length ? `<span class="wing-etiqueta wing-tom-lilas">${texto('entraram_n', { n: num(s.entraram.length) }, s.entraram.length)}</span>` : ''}
      </div></div>${n ? `<div class="wing-atalho-acoes">${acao('abrir', t('app.paginas_reader.ver'), 'sec', false)}</div>` : ''}</section>`;
  }
  const pilha = [...s.automaticos.map((p) => s.porId.get(p.livro)), ...s.revisar.map((c) => c.fichas[0] || c.arquivo), ...s.digitar].slice(0, 5), so = !s.automaticos.length;
  return `<div class="pr-caixa"><section class="pr-chamada" aria-labelledby="pr-biblioteca">
    <div class="pr-pilha">${pilha.map((l) => capa(l.id, l.titulo, visual)).join('')}</div>
    <div class="pr-txt"><h2 id="pr-biblioteca">${texto(so ? 'chamada_revisar' : 'chamada', { n: num(s.faltam) }, s.faltam)}</h2><p class="pr-nota">${texto(so ? 'chamada_revisar_info' : 'chamada_info')}</p>
    ${acao(so ? 'abrir' : 'resolver', t('app.paginas_reader.' + (so ? 'revisar_n' : 'resolver'), { n: num(s.faltam) }, s.faltam), 'pri', false)}</div></section></div>`;
}

const origemDe = (l, visual, digitados) => l.total_estimado ? 'epub' : digitados.has(l.id) || visual(l.id).editadas ? 'voce' : 'ficha';

const SEGMENTOS = 24, POR_VEZ = 24;
const janelaDo = ({ n, itens }) => { const i = Math.floor(Math.min(n, itens.length - 1) / POR_VEZ) * POR_VEZ; return { inicio: i, itens: itens.slice(i, i + POR_VEZ) }; };
const somaDe = ({ n, itens }) => {
  const vistos = itens.slice(0, n), soma = vistos.reduce((s, x) => s + (x.paginas || 0), 0);
  return { cerca: vistos.some((x) => x.paginas && x.estimado), valor: num(soma) + ' ' + palavraPaginas(soma) };
};
const classeDoItem = (i, n, x) => i > n ? 'pr-espera' : i === n ? 'pr-agora' : x.paginas ? '' : 'pr-duv';
const rotuloDoItem = (i, n, x) => i >= n ? { valor: '' } : x.paginas ? { cerca: x.estimado, valor: num(x.paginas) } : { valor: t('app.paginas_reader.revisar') };
const numeroHtml = ({ cerca, valor }) => (cerca ? CERCA : '') + esc(valor);
function porNumero(el, { cerca, valor }) {
  const em = cerca ? el.ownerDocument.createElement('em') : null;
  if (em) em.textContent = '≈ ';
  el.replaceChildren(...(em ? [em] : []), valor);
}

function andamento({ n, itens }, visual) {
  const total = itens.length, j = janelaDo({ n, itens }), segs = Math.min(total, SEGMENTOS);
  return `<h2 class="pr-t1">${texto('contando')}</h2>
    <div class="pr-visor"><div class="pr-conta"><div><p class="pr-num"><span data-pr="n">${esc(num(n))}</span> <small data-pr="total">${texto('de_livros', { n: num(total) }, total)}</small></p><p data-pr="paginas">${numeroHtml(somaDe({ n, itens }))}</p></div>
      <span class="pr-lv pr-folheia">${livroAberto()}</span></div>
      <div class="pr-pista" role="progressbar" aria-label="${texto('conferidos')}" aria-valuemin="0" aria-valuemax="${esc(total)}" aria-valuenow="${esc(n)}">${Array.from({ length: segs }, (_, i) => `<i${i < Math.floor(segs * n / total) ? ' class="foi"' : ''}></i>`).join('')}</div></div>
    <ul class="pr-prat" data-pr-inicio="${esc(j.inicio)}" data-pr-total="${esc(total)}">${j.itens.map((x, k) => `<li class="${esc(classeDoItem(j.inicio + k, n, x))}">${capa(x.capa, x.titulo, visual)}<span class="so-leitor">${esc(x.titulo)}</span><b>${numeroHtml(rotuloDoItem(j.inicio + k, n, x))}</b></li>`).join('')}</ul>
    <p class="pr-nota">${texto('manter_aberta')}</p>`;
}

// Atualiza o andamento sem refazer a folha: o livro continua folheando. Devolve false quando a prateleira mudou e é preciso redesenhar.
export function atualizarAndamento(raiz, { n, itens }) {
  const prat = raiz?.querySelector('.pr-prat'), j = janelaDo({ n, itens });
  if (!prat || Number(prat.dataset.prInicio) !== j.inicio || Number(prat.dataset.prTotal) !== itens.length) return false;
  raiz.querySelector('[data-pr="n"]').textContent = num(n);
  porNumero(raiz.querySelector('[data-pr="paginas"]'), somaDe({ n, itens }));
  const pista = raiz.querySelector('.pr-pista');
  pista.setAttribute('aria-valuenow', n);
  [...pista.children].forEach((x, i) => x.classList.toggle('foi', i < Math.floor(pista.children.length * n / itens.length)));
  [...prat.children].forEach((li, k) => {
    li.className = classeDoItem(j.inicio + k, n, j.itens[k]);
    porNumero(li.querySelector(':scope > b'), rotuloDoItem(j.inicio + k, n, j.itens[k]));
  });
  return true;
}

function origens(feitos, visual, digitados) {
  const contagem = ['ficha', 'epub', 'voce'].map((k) => [k, feitos.filter((l) => origemDe(l, visual, digitados) === k).length]).filter(([, q]) => q);
  if (!contagem.length) return '';
  return `<div><div class="pr-faixa" aria-hidden="true">${contagem.map(([k, q]) => `<i class="pr-f-${esc(k)}" style="flex:${Number(q)}"></i>`).join('')}</div>
    <dl class="pr-leg">${contagem.map(([k, q]) => `<div><i class="pr-f-${esc(k)}"></i><dt>${texto('origem_' + k)}</dt><dd>${esc(num(q))}</dd></div>`).join('')}</dl></div>`;
}

// O [?] da revisão (#2928): abre no lugar, sem sair da folha.
const ajuda = () => `<details class="pr-ajuda"><summary aria-label="${esc(t('app.ajuda.titulo_ajuda', { tela: t('app.vinculos_wing.livros_reader') }))}"><span aria-hidden="true">?</span></summary><p class="pr-nota">${esc(textoAjudaTela('e_wing_revisao', t))}</p></details>`;

// Um livro da lista: o toque abre a ficha, e a seta ao lado do título avisa disso.
const livroQueAbre = (l, visual, origem = '') => `<button type="button" class="pr-gr pr-toque" data-acao="livro" data-arg="${esc(l.id)}">${capa(l.id, l.titulo, visual)}<span>${l.paginas
  ? `<span class="pr-n">${l.total_estimado ? CERCA : ''}${esc(num(l.paginas))}</span> <span class="pr-pp">${esc(palavraPaginas(l.paginas))}</span>`
  : `<span class="pr-pp pr-falta">${texto('sem_paginas_abra')}</span>`}${origem}</span><span class="pr-tt">${esc(l.titulo)}${SETA}</span></button>`;

function livroPronto(l, inventario, visual, digitados, ocupada) {
  const o = origemDe(l, visual, digitados);
  return `<li>${livroQueAbre(l, visual, `<span class="pr-or"><i class="pr-f-${esc(o)}"></i>${texto('origem_' + o + '_curta')}</span>`)}
    ${destinosDaTrocaWing(inventario, l).length ? `<button type="button" class="btn sec" data-acao="paginas_reader" data-arg="trocar|${esc(l.id)}" aria-label="${texto('trocar_de', { titulo: l.titulo })}"${ocupada ? ' disabled' : ''}>${ICONE_BUSCA}${texto('trocar')}</button>` : ''}</li>`;
}

function blocoEntraram(entraram, visual) {
  if (!entraram.length) return '';
  return `<h3 class="pr-t2">${texto('entraram')}</h3><p class="pr-nota">${texto('entraram_info')}</p>
    <ul class="pr-prontos">${[...entraram].sort((a, b) => !!a.paginas - !!b.paginas).map((l) => `<li>${livroQueAbre(l, visual)}</li>`).join('')}</ul>`;
}

// O rótulo de cada ficha diz o que a separa das outras; se empatar, entra o ISBN.
function rotulosDasFichas(fichas, arquivo) {
  // O autor já está no alto do cartão: a opção só o repete quando ele difere.
  const base = fichas.map((l) => [l.titulo !== arquivo.titulo ? l.titulo : '', l.edicao || (l.autor !== arquivo.autor ? l.autor : '')].filter(Boolean).join(' · ') || t('app.paginas_reader.origem_ficha'));
  return base.map((r, i) => base.indexOf(r) !== base.lastIndexOf(r) && fichas[i].isbn ? r + ' · ISBN ' + fichas[i].isbn : r);
}
const opcaoFicha = (arg, rotulo, l, ocupada) => `<button type="button" class="pr-op" data-acao="paginas_reader" data-arg="${esc(arg)}"${ocupada ? ' disabled' : ''}><span>${esc(rotulo)}</span><b${l.paginas ? '' : ' class="pr-sem"'}>${paginasCurtas(l)}</b></button>`;

function motivoDe(c, negado) {
  if (negado) return c.avulso ? 'motivo_novo' : 'motivo_procurar';
  if (!c.fichas.length) return 'motivo_fora';
  if (c.fichas.length > 1) return 'motivo_fichas';
  return c.copias ? 'motivo_copias' : c.arquivo.autor ? 'motivo_conferir' : 'motivo_sem_autor';
}
// #2928: a ficha completa da Biblioteca vem antes da cópia sem páginas ou sem capa; empate mantém a ordem do servidor.
const completude = (l, visual) => (l.paginas ? l.total_estimado ? 1 : 3 : 0) + (visual(l.id).url ? 1 : 0);
function cartaoRevisar(original, visual, negados, ocupada) {
  const c = { ...original, fichas: [...original.fichas].sort((x, y) => completude(y, visual) - completude(x, visual)) };
  const capaDe = [...c.fichas, c.arquivo].find((x) => visual(x.id).url) ?? c.fichas[0] ?? c.arquivo;
  const a = c.arquivo, negado = negados.has(a.id), motivo = motivoDe(c, negado), rotulos = rotulosDasFichas(c.fichas, a);
  const adicionar = (chave) => opcaoFicha('adicionar|' + a.id, t('app.paginas_reader.' + chave), a, ocupada);
  const faz = negado
    ? (c.avulso ? adicionar('adicionar_edicao') : `<button type="button" class="btn sec" data-acao="bib_abrir"${ocupada ? ' disabled' : ''}>${esc(t('app.vinculos_wing.outra_ficha'))}</button>`)
    : c.fichas.length
      ? c.fichas.map((l, i) => opcaoFicha(`escolher|${a.id}|${l.id}`, rotulos[i], l, ocupada)).join('') + acao('nenhuma|' + a.id, t('app.paginas_reader.' + (c.fichas.length === 1 ? 'nenhuma_uma' : 'nenhuma')), 'sec', ocupada, ICONE_BUSCA)
      : adicionar('adicionar');
  return `<li class="pr-rv" data-cartao="${esc(a.id)}">${capa(capaDe.id, a.titulo, visual)}<div><h4>${esc(a.titulo)}</h4><small>${a.autor ? esc(a.autor) : texto('sem_autor')}</small></div>
    <p class="pr-porque">${texto(motivo, { n: num(c.fichas.length) })}</p><div class="pr-faz">${faz}</div></li>`;
}
function cartaoDigitar(l, visual, { erroCampo, ocupada }) {
  const erro = erroCampo?.livro === l.id ? erroCampo : null;
  return `<li class="pr-rv" data-cartao="${esc(l.id)}">${capa(l.id, l.titulo, visual)}<div><h4>${esc(l.titulo)}</h4><small>${esc(l.autor)}</small></div><p class="pr-porque">${texto('motivo_digitar')}</p>
    <div class="pr-faz"><form class="pr-dig" data-acao-form="paginas_reader" data-livro="${esc(l.id)}" novalidate><label>${texto('total')}<input name="paginas" inputmode="numeric" autocomplete="off" maxlength="5" value="${esc(erro?.valor || '')}"${erro ? ` aria-invalid="true" aria-describedby="pr-erro-${esc(l.id)}"` : ''}${ocupada ? ' disabled' : ''}></label>
    <button type="submit" class="btn sec"${ocupada ? ' disabled' : ''}>${texto('salvar')}</button>${erro ? `<p class="pr-erro" id="pr-erro-${esc(l.id)}" role="alert">${erro.pagina_atual ? texto('erro_menor_que_atual', { pagina: num(erro.pagina_atual) }) : texto('erro_paginas', { max: num(20000) })}</p>` : ''}</form></div></li>`;
}

const recado = ({ erro, ocupada, aviso }) => `<p class="pr-vivo${erro ? ' pr-falhou' : ''}" role="status">${erro ? texto(erro) : ocupada ? texto('salvando') : esc(aviso || '')}</p>`;

function resumo(s, estado, inventario, visual) {
  const { ocupada, digitados, negados } = estado, n = s.revisar.length + s.digitar.length, total = s.feitos.length + s.faltam;
  const tentar = s.automaticos.length ? acao('resolver', estado.erro ? t('app.paginas_reader.tentar') : t('app.paginas_reader.resolver', { n: num(s.automaticos.length) }, s.automaticos.length), 'pri', ocupada) : '';
  const placar = total
    ? `<div class="pr-topo2"><div class="pr-visor pr-placar"><div><h2><span class="pr-num">${esc(num(s.feitos.length))} <small>${texto('de', { total: num(total) })}</small></span> <span class="pr-legenda">${texto('com_paginas')}</span></h2></div><span class="pr-lv">${livroAberto()}</span></div>${origens(s.feitos, visual, digitados)}</div>`
    : `<h2 class="pr-t1">${esc(t('app.vinculos_wing.livros_reader'))}</h2>`;
  const revisar = n ? `<section class="pr-bloco"><h3 class="pr-t2">${texto('faltam', { n: num(n) }, n)}</h3><ul class="pr-revisar">${s.revisar.map((c) => cartaoRevisar(c, visual, negados, ocupada)).join('')}${s.digitar.map((l) => cartaoDigitar(l, visual, estado)).join('')}</ul></section>` : '';
  const prontos = s.feitos.length ? `<h3 class="pr-t2">${texto('resolvidos')}</h3><ul class="pr-prontos">${s.feitos.map((l) => livroPronto(l, inventario, visual, digitados, ocupada)).join('')}</ul><p class="pr-nota">${texto('mudar_numero')}</p>` : '';
  const lado = prontos || s.entraram.length ? `<section class="pr-bloco">${prontos}${blocoEntraram(s.entraram, visual)}</section>` : '';
  return `${ajuda()}${placar}${recado(estado)}${tentar}<div class="${n && lado ? 'pr-duas' : 'pr-bloco'}">${revisar}${lado}</div>`;
}

const CORES_FESTA = ['#e85a3c', '#5b3fc4', '#3aa6e8', '#4fae32'];
function fim(s, estado, inventario, visual) {
  const soma = s.feitos.reduce((n, l) => n + l.paginas, 0), n = s.feitos.length, semPaginas = s.entraram.filter((l) => !l.paginas).length;
  return `<div class="pr-visor pr-festa"><div class="pr-conf" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--i:${Number(i % 7)};left:${Number(4 + i * 5.3)}%;background:${esc(CORES_FESTA[i % 4])}"></i>`).join('')}</div>
    <span class="pr-lv">${livroAberto()}</span><h2 class="pr-num">${s.feitos.some((l) => l.total_estimado) ? CERCA : ''}${esc(num(soma))} ${esc(palavraPaginas(soma))}</h2><p><b>${semPaginas ? texto('prontos_parte', { n: num(n) }, n) + ' ' + texto('sem_paginas_n', { n: num(semPaginas) }, semPaginas) : texto('prontos', { n: num(n) }, n)}</b></p></div>
    <div class="pr-topo2"><div class="pr-bloco"><p class="pr-nota">${texto(semPaginas ? 'sincronizar_parte' : 'sincronizar')}</p><button type="button" class="btn" data-acao="fechar">${texto('voltar')}</button></div>${origens(s.feitos, visual, estado.digitados)}</div>
    <section class="pr-bloco"><h3 class="pr-t2">${texto('seus_livros')}</h3><ul class="pr-prontos pr-quatro">${s.feitos.map((l) => livroPronto(l, inventario, visual, estado.digitados, estado.ocupada)).join('')}</ul>${blocoEntraram(s.entraram, visual)}</section>`;
}

function trocar(estado, inventario, visual) {
  const l = inventario.livros.find((x) => x.id === estado.livro), destinos = l ? destinosDaTrocaWing(inventario, l) : [];
  if (!destinos.length) return `<h2 class="pr-t1">${texto('trocar')}</h2>${recado(estado)}<p class="pr-nota">${texto('trocar_sem')}</p>`;
  const rotulos = rotulosDasFichas(destinos, l);
  return `<h2 class="pr-t1">${texto('trocar')}</h2>${recado(estado)}<ul class="pr-revisar"><li class="pr-rv" data-cartao="${esc(l.id)}">${capa(l.id, l.titulo, visual)}<div><h4>${esc(l.titulo)}</h4><small>${l.autor ? esc(l.autor) : ''}</small></div>
    <p class="pr-porque"><b>${texto('ficha_atual', { ficha: l.edicao || l.titulo })}</b> · ${paginasCurtas(l)}</p><p class="pr-porque">${texto('trocar_info')}</p><div class="pr-faz"><h5>${texto('trocar_por')}</h5>${destinos.map((d, i) => opcaoFicha(`trocar_para|${l.id}|${d.id}`, rotulos[i], d, estado.ocupada)).join('')}</div></li></ul>`;
}

export function folhaPaginasReader(estado, inventario, visual = semVisual) {
  const s = situacaoReader(inventario), tela = estado.tela;
  const corpo = tela === 'andamento' ? andamento(estado, visual) : tela === 'fim' ? fim(s, estado, inventario, visual)
    : tela === 'trocar' ? trocar(estado, inventario, visual) : resumo(s, estado, inventario, visual);
  // Uma saída só: a troca volta para onde a pessoa estava; o final já traz o botão no alto.
  const saida = tela === 'resumo' ? `<button type="button" class="btn sec" data-acao="fechar">${texto('voltar')}</button>`
    : tela !== 'trocar' ? '' : estado.volta === 'ficha' ? `<button type="button" class="btn sec" data-acao="livro" data-arg="${esc(estado.livro)}"${estado.ocupada ? ' disabled' : ''}>${texto('voltar_ficha')}</button>`
      : acao(estado.volta || 'resumo', t('app.paginas_reader.voltar_lista'), 'sec', estado.ocupada);
  const pe = saida ? `<div class="pr-pe">${saida}</div>` : '';
  return `<section class="pr-folha" data-paginas-reader="${esc(tela)}" aria-busy="${estado.ocupada || tela === 'andamento' ? 'true' : 'false'}">${corpo}${pe}</section>`;
}

// Na ficha de um livro do Reader: o total de páginas, que a pessoa pode digitar ou mudar.
export function paginasNaFicha(id, inventario) {
  const l = inventario?.automaticos && inventario.livros.find((x) => x.id === id && x.vinculo);
  if (!l) return '';
  return `<details class="cartao ficha-paginas"${l.paginas ? '' : ' open'}><summary>${texto(l.paginas ? 'mudar_total' : 'por_total')}</summary>
    <form class="pr-dig" data-acao-form="paginas_reader" data-livro="${esc(id)}" data-na-ficha novalidate><label>${texto('total')}<input name="paginas" inputmode="numeric" autocomplete="off" maxlength="5" value="${esc(l.paginas && !l.total_estimado ? l.paginas : '')}" aria-describedby="pr-ficha-aviso"></label>
    <button type="submit" class="btn sec">${texto('salvar')}</button><p class="pr-erro" id="pr-ficha-aviso" role="status"></p></form></details>`;
}
export async function salvarPaginasDaFicha(form, salvar) {
  const valor = form.elements.paginas.value.trim(), paginas = Number(valor), aviso = form.querySelector('[role="status"]'), botao = form.querySelector('button');
  if (botao.disabled) return false;
  if (!/^\d+$/.test(valor) || paginas < 1 || paginas > 20000) {
    aviso.textContent = t('app.paginas_reader.erro_paginas', { max: num(20000) });
    form.elements.paginas.setAttribute('aria-invalid', 'true');
    form.elements.paginas.focus();
    return false;
  }
  form.elements.paginas.removeAttribute('aria-invalid');
  botao.disabled = true;
  botao.setAttribute('aria-busy', 'true');
  aviso.textContent = t('app.paginas_reader.salvando');
  try {
    const r = await salvar({ livro: form.dataset.livro, paginas });
    if (r?.erro === 'paginas_menor_que_atual') {
      aviso.textContent = t('app.paginas_reader.erro_menor_que_atual', { pagina: num(r.pagina_atual) });
      form.elements.paginas.setAttribute('aria-invalid', 'true');
      form.elements.paginas.focus();
      botao.disabled = false;
      botao.removeAttribute('aria-busy');
      return false;
    }
    if (!r?.ok) throw new Error('páginas não gravadas');
    return true;
  } catch {
    aviso.textContent = t('app.paginas_reader.erro_ficha');
    botao.disabled = false;
    botao.removeAttribute('aria-busy');
    return false;
  }
}
