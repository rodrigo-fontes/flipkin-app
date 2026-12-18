// Notas, Conquistas e Retrospectiva no layout de fliperama (#1697, prévia aprovada em 14/12). Só desenha: telas.js passa
// os dados e os pedaços visuais (h) para não haver import circular.
import { t, num } from './textos.js?v=b1056f3';
import { esc } from './ui.js?v=b1056f3';

// Notas: botão "Nova nota" no topo; cada nota é uma ficha de caderno com fita da cor do livro, título, página em pixel e o trecho serifado.
// h: { livro(id), cor(id), nota(texto), comp(n), vazio(texto) }
export function corpoNotas(E, h) {
  const nova = `<button class="btn cheio nota-nova" data-acao="nova" data-arg="nota">${esc(t('app.notas.nova'))}</button>`;
  if (!E.notas.length) return nova + h.vazio(t('app.notas.vazio'));
  return nova + `<div class="notas-grade">${E.notas.map((n) => {
    const l = h.livro(n.livro_id) || { titulo: '' };
    return `<section class="cartao nota ficha"><i class="fita" style="background:${esc(h.cor(n.livro_id))}" aria-hidden="true"></i><div class="ficha-corpo">
      <p class="ficha-livro">${esc(l.titulo)}</p>${n.pagina ? `<p class="ficha-pag">${esc(t('app.notas.pagina', { n: num(n.pagina) }))}</p>` : ''}
      <div class="nota-ver">${h.nota(n.texto)}</div>${h.comp(n)}</div>
      <button class="nota-abrir" data-acao="nota_abrir" data-arg="${esc(n.id)}" aria-label="${esc(t('app.nova.abrir', { livro: l.titulo }))}"></button></section>`;
  }).join('')}</div>`;
}

// Conquistas: placar de hi-score com a contagem, barra de progresso e as medalhas (h.medalha desenha cada uma).
export function corpoConquistas(E, h) {
  if (!E.conquistas.length) return h.vazio(t('app.conquistas.vazio'));
  const g = E.conquistas.filter((c) => c.ganha).length, total = E.conquistas.length, pct = Math.round((g / total) * 100);
  return `<section class="cartao heroi placar"><p class="placar-rot">${esc(t('app.conquistas.hiscore'))}</p>
    <p class="placar-num"><b>${num(g)}</b><span aria-hidden="true">/</span><span class="placar-total">${num(total)}</span></p>
    <p class="forte placar-de">${esc(t('app.conquistas.de', { n: num(g), total: num(total) }))}</p>
    <div class="barra" role="img" aria-label="${esc(t('app.meta_ano.pct', { pct }))}"><i style="width:${pct}%"></i></div></section>
  <div class="conq">${E.conquistas.map(h.medalha).join('')}</div>`;
}

// Retrospectiva (web e celular, a mesma estrutura; no celular o CSS põe tudo em uma coluna).
// r: { ano, anos, vazio, cartoes:[{rot,valor,icone,cor}], divisao, fases:[{rot,texto,sub}], lidos:[html], informados:[html],
//      informadosNota, mural:{resumo, citacoes:[{texto,livro}]} } ; h: { vazio(texto), tile(...), lista(itens, rot, nota) }
export function corpoRetro(r, h) {
  const chips = `<div class="chips" role="group" aria-label="${esc(t('app.retro.ano'))}">${r.anos.map((a) => `<button class="chip" aria-pressed="${a === r.ano}" data-acao="ano" data-arg="${esc(a)}">${esc(a)}</button>`).join('')}</div>`;
  if (r.vazio) return chips + h.vazio(t('app.retro.vazio', { ano: r.ano }));
  const fases = r.fases.map((f, i) => `<section class="cartao fase"><p class="fase-num">${esc(t('app.retro.fase', { n: i + 1 }))}</p><p class="rot">${esc(f.rot)}</p><p class="forte">${esc(f.texto)}</p>${f.sub ? `<p class="fraco">${esc(f.sub)}</p>` : ''}</section>`).join('');
  return `${chips}
    <section class="cartao heroi hero-ano"><div class="placar-ano"><span class="rot">${esc(t('app.retro.placar'))}</span><span class="ano-grande">${esc(r.ano)}</span></div>
      <div class="grade4">${r.cartoes.map((c) => h.tile(c.rot, c.valor, c.icone, c.cor)).join('')}</div></section>
    <p class="fraco">${esc(r.divisao)}</p>
    ${fases ? `<div class="fases">${fases}</div>` : ''}
    ${r.informados ? h.lista(r.informados, t('app.retro.informados'), t('app.retro.informados_nota')) : ''}
    ${r.lidos ? h.lista(r.lidos, t('app.retro.lista')) : ''}
    <section class="cartao"><p class="rot">${esc(t('app.retro.mural'))}</p><p class="fraco">${esc(r.mural.resumo)}</p>
      ${r.mural.citacoes.map((c) => `<blockquote class="citacao"><p>${esc(c.texto)}</p><p class="fraco">${esc(c.livro)}</p></blockquote>`).join('')}</section>`;
}
