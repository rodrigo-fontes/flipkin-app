// FlipKin · a Estante é da pessoa e não depende de roteiro (Issue #1434): "Adicionar livro" na própria Estante (busca, ISBN ou na mão, com autor e
// páginas) e "Remover da biblioteca" na ficha do livro, com a confirmação do que some. Só com conta (banco). O livro adicionado aqui é avulso.
import { t, num } from './textos.js?v=7dd3754';
import { esc } from './ui.js?v=7dd3754';
import { corDe } from './telas.js?v=7dd3754';
import * as D from './dados.js?v=7dd3754';

const PAG_MAX = 20000;
const campo = (c, rot, v, extra = '') => `<label class="campo"><span class="rot">${esc(t('app.novo.' + rot))}</span><input class="lcdin" data-campo="bib_${esc(c)}" ${extra} value="${esc(v || '')}"></label>`;

// Folha "Adicionar livro" da Estante. `b` = { busca, achar: { carregando, lista, manual, erro } }.
export function adicionarFolha(b) {
  const a = b.achar || {}, q = b.busca.trim(), m = a.manual;
  const faltas = m && m.avisarDadosFaltantes ? [!m.autor && 'add_sem_autor', !m.paginas && 'add_sem_pag'].filter(Boolean) : [];
  const manual = m ? `<section class="bib-modo wing-tom-lilas"><h3>${esc(t('app.biblioteca.add_manual_titulo'))}</h3>
    ${faltas.length ? `<p class="fraco" role="status">${esc(faltas.map((k) => t('app.novo.' + k)).join(' · '))}</p>` : ''}
    <div class="bib-manual">${campo('titulo', 'add_nome', m.titulo, 'maxlength="200"')}${campo('autor', 'add_autor', m.autor, 'maxlength="120"')}${campo('paginas', 'add_paginas', m.paginas, 'inputmode="numeric"')}</div>
    <div class="wing-acoes"><button class="btn discreto" data-acao="bib_manual_fechar">${esc(t('app.novo.add_cancelar'))}</button><button class="btn pri" data-acao="bib_manual_add">${esc(t('app.novo.add_adicionar'))}</button></div></section>` : '';
  const item = (c, i) => `<div class="item"><span class="lombada" style="background:${esc(corDe(c.isbn13 || c.titulo))}"></span><span style="flex:1;min-width:0"><b>${esc(c.titulo)}</b><br><span class="fraco">${esc([c.autor || t('app.novo.add_sem_autor'), c.paginas > 0 ? t('app.novo.add_pag', { n: num(c.paginas) }) : t('app.novo.add_sem_pag')].join(' · '))}</span></span><button class="btn sm sec" data-acao="bib_add" data-arg="${esc(i)}">${esc(t('app.novo.add_adicionar'))}</button></div>`;
  const lista = Array.isArray(a.lista) && !m ? (a.lista.length ? a.lista.map(item).join('') : `<p class="fraco">${esc(t('app.novo.add_nada'))}</p>`) : '';
  return `<section class="bib-adicionar"><h2>${esc(t('app.biblioteca.add_titulo'))}</h2><p class="wing-lead">${esc(t('app.biblioteca.add_texto'))}</p>
    <section class="bib-modo wing-tom-azul" ${m ? 'hidden' : ''} aria-busy="${!!a.carregando}"><h3>${esc(t('app.biblioteca.add_busca_titulo'))}</h3>
    <div class="bib-busca-acoes"><label class="busca"><input data-campo="bib_busca" aria-label="${esc(t('app.biblioteca.add_busca_campo'))}" placeholder="${esc(t('app.biblioteca.add_busca_campo'))}" value="${esc(b.busca)}" maxlength="200" autocomplete="off"></label>
    <button class="btn pri" data-acao="bib_buscar" ${q.length < 2 || a.carregando ? 'disabled' : ''}>${esc(t(a.carregando ? 'app.novo.add_buscando' : 'app.novo.add_buscar'))}</button></div>
    ${a.erro && !m ? `<p class="fraco" role="alert">${esc(t('app.novo.add_erro'))}</p>` : ''}${lista}
    </section>${manual}
    ${m ? '' : `<div class="wing-acoes"><button class="btn discreto" data-acao="fechar">${esc(t('app.novo.add_pronto'))}</button><button class="btn sec" data-acao="bib_manual">${esc(t('app.novo.add_manual'))}</button></div>`}</section>`;
}

// O que some junto com o livro: leituras (sessões registradas), notas e citações.
export function contagemDoLivro(E, id) {
  return { leituras: D.sessoes(E).filter((x) => x.livro_id === id).length, notas: E.notas.filter((x) => x.livro_id === id).length, citacoes: E.citacoes.filter((x) => x.livro_id === id).length };
}
// Confirmação de remover da biblioteca: diz com clareza o que acontece e que não dá para desfazer. `erro`: ultimo_livro | roteiro_concluido | falha.
export function removerFolha(E, id, erro) {
  const l = D.livro(E, id); if (!l) return '';
  const c = contagemDoLivro(E, id), perde = c.leituras + c.notas + c.citacoes > 0;
  return `<h2>${esc(t('app.biblioteca.rem_titulo'))}</h2><p class="forte">${esc(l.titulo)}</p>
    <p class="fraco" role="alert">${esc(t('app.biblioteca.rem_texto'))}</p>
    <p class="fraco">${esc(perde ? t('app.biblioteca.rem_perde', { leituras: num(c.leituras), notas: num(c.notas), citacoes: num(c.citacoes) }) : t('app.biblioteca.rem_nada'))}</p>
    ${l.rot ? `<p class="fraco">${esc(t('app.biblioteca.rem_roteiro'))}</p>` : ''}
    ${erro ? `<p class="fraco erro-campo" role="alert">${esc(t('app.biblioteca.rem_erro_' + erro))}</p>` : ''}
    <div class="linha" style="gap:10px"><button class="btn discreto sm" data-acao="fechar" data-foco style="flex:1">${esc(t('app.geral.cancelar'))}</button><button class="btn sm perigo" data-acao="bib_remover_ok" data-arg="${esc(id)}" style="flex:1">${esc(t('app.biblioteca.rem_botao'))}</button></div>`;
}

// As ações e o campo de texto, ligados ao app por `x` (o que só o app.js sabe). Estado próprio em x.V.bib.
export function criarBiblioteca(x) {
  let ocupado = false;
  const mostrar = (foco) => {
    const f = document.getElementById('folha'), st = f ? f.scrollTop : 0; x.abrirFolha(adicionarFolha(x.V.bib)); if (f) f.scrollTop = st;
    if (foco) { const c = document.querySelector(`#folha [data-campo="${foco.c}"]`); if (c) { c.focus(); c.setSelectionRange(foco.p, foco.p); } }
  };
  async function gravar(d) {
    const b = x.V.bib; if (!b || ocupado || !x.comBanco()) return;
    const paginas = /^\d+$/.test(String(d.paginas)) ? Number(d.paginas) : NaN;
    if (!String(d.titulo || '').trim()) return x.marcarErro('[data-campo="bib_titulo"]', t('app.novo.item_invalido'));
    if (!Number.isInteger(paginas) || paginas < 1 || paginas > PAG_MAX) return x.marcarErro('[data-campo="bib_paginas"]', t('app.novo.item_invalido'));
    ocupado = true;
    try {
      const r = await x.criarLivro(x.acesso(), { titulo: d.titulo.trim(), autor: String(d.autor || '').trim() || null, paginas, isbn13: d.isbn13 || null });
      if (r.erro && r.erro !== 'ja_existe') return x.aviso(t('app.novo.item_invalido'), 'erro');
      await x.reler(); x.V.bib = null; x.fecharFolha();
      x.aviso(t(r.erro === 'ja_existe' ? 'app.biblioteca.add_ja_existe' : 'app.biblioteca.add_feito'), r.erro === 'ja_existe' ? 'neutro' : 'ok');
    } catch (e) { x.falhou(e); } finally { ocupado = false; }
  }
  const acoes = {
    bib_abrir: () => { if (!x.comBanco()) return; x.V.bib = { busca: '', achar: null }; mostrar(); },
    bib_buscar: async () => {
      const b = x.V.bib, q = b && b.busca.trim(); if (!b || !x.comBanco() || q.length < 2 || (b.achar && b.achar.carregando)) return;
      const busca = b.achar = { carregando: true, lista: null, manual: null, erro: false };
      mostrar();
      const campo = document.querySelector('#folha.on [data-campo="bib_busca"]');
      let lista = null, erro = false;
      try { const r = await x.buscarLivros(x.acesso(), { titulo: q, lingua: x.linguaAtual() }); lista = r?.candidatos || []; }
      catch { erro = true; }
      // Uma resposta antiga não pode reabrir a folha nem substituir outro formulário.
      if (x.V.bib !== b || b.achar !== busca || !campo || campo !== document.querySelector('#folha.on [data-campo="bib_busca"]')) return;
      b.achar = { carregando: false, lista, manual: null, erro };
      mostrar();
    },
    bib_manual: () => { const b = x.V.bib; if (!b) return; b.achar = { ...(b.achar || {}), carregando: false, manual: { titulo: b.busca.trim(), autor: '', paginas: '', isbn13: '', avisarDadosFaltantes: b.achar?.lista?.length === 0 } }; mostrar({ c: 'bib_titulo', p: b.achar.manual.titulo.length }); },
    bib_manual_fechar: () => { const b = x.V.bib; if (b && b.achar) { b.achar.manual = null; mostrar({ c: 'bib_busca', p: b.busca.length }); } },
    bib_manual_add: () => {
      const manual = x.V.bib?.achar?.manual;
      if (!manual) return;
      // A validação usa o texto que a pessoa vê, antes de qualquer conversão.
      const campo = document.querySelector('#folha [data-campo="bib_paginas"]');
      return gravar({ ...manual, paginas: campo?.value ?? manual.paginas });
    },
    bib_add: (a) => {
      const b = x.V.bib, c = b && b.achar && b.achar.lista && b.achar.lista[+a]; if (!c) return;
      const autor = String(c.autor || '').trim(), paginas = c.paginas;
      if (autor && Number.isInteger(paginas) && paginas > 0 && paginas <= PAG_MAX) return gravar({ titulo: c.titulo, autor, paginas, isbn13: c.isbn13 });
      b.achar.manual = { titulo: c.titulo, autor, paginas: paginas > 0 && paginas <= PAG_MAX ? paginas : '', isbn13: '', avisarDadosFaltantes: true };   // dado à mão é da pessoa, sem gravar no catálogo do ISBN
      mostrar();
    },
    bib_remover_abrir: (id) => { if (x.comBanco() && D.livro(x.E(), id)) x.abrirFolha(removerFolha(x.E(), id)); },
    bib_remover_ok: async (id) => {
      if (ocupado || !x.comBanco()) return; ocupado = true;
      try {
        const r = await x.removerLivro(x.acesso(), { livro: id });
        if (r.erro && r.erro !== 'livro_nao_encontrado') { x.abrirFolha(removerFolha(x.E(), id, r.erro === 'ultimo_livro' || r.erro === 'roteiro_concluido' ? r.erro : 'falha')); return; }
        x.limparFichas(id); await x.reler(); x.fecharFolha(); x.aviso(t('app.biblioteca.rem_feito'), 'ok');
      } catch (e) { x.falhou(e); } finally { ocupado = false; }
    },
  };
  // Campo digitado (data-campo="bib_…"): devolve true se era dele.
  const campoDigitado = (c, v, pos) => {
    const b = x.V.bib; if (!c.startsWith('bib_') || !b) return false;
    if (c === 'bib_busca') {
      if (v === b.busca) return true;
      b.achar = null;
      b.busca = v;
      mostrar({ c, p: pos });
    } else if (b.achar?.manual) {
      b.achar.manual[c.slice(4)] = v;
    }
    return true;
  };
  return { acoes, campoDigitado };
}
