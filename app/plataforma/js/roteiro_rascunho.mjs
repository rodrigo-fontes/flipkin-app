// FlipKin · o rascunho do roteiro novo (Issue #938). Funções puras, sem DOM: o modelo do passo "Livros" (seções e livros), as
// regras de mover, renomear e mover para outra seção, e o guardar/ler do rascunho (localStorage) que sobrevive ao recarregar.
// Nada aqui chama o servidor: o roteiro só nasce no último passo.
//
// O modelo vive em `novo`: novo.secoes = [{ id, nome }] (na ordem) e novo.livros = [{ id, titulo, autor, paginas, pais, sec }].
// novo.livros fica SEMPRE ordenado por seção (a ordem da lista é a ordem de leitura), e `nome` vazio é a seção sem nome ("Livros").

export const CHAVE_RASCUNHO = 'flipkin.rascunho.roteiro.v1';
export const TETO_NOME_SECAO = 60;
export const VALIDADE_DIAS = 60;

export function secoesIniciais() { return [{ id: 's1', nome: '' }]; }

const indice = (n, id) => n.secoes.findIndex((s) => s.id === id);
// Ordena novo.livros pela ordem das seções (estável: dentro da seção vale a ordem em que estavam).
export function organizar(n) {
  if (!Array.isArray(n.secoes) || !n.secoes.length) n.secoes = secoesIniciais();
  const ids = n.secoes.map((s) => s.id);
  n.livros.forEach((l) => { if (!ids.includes(l.sec)) l.sec = ids[ids.length - 1]; });
  const pos = new Map(n.livros.map((l, i) => [l, i]));
  n.livros.sort((a, b) => ids.indexOf(a.sec) - ids.indexOf(b.sec) || pos.get(a) - pos.get(b));
  return n;
}
export function grupos(n) { organizar(n); return n.secoes.map((s) => ({ ...s, livros: n.livros.filter((l) => l.sec === s.id) })); }

const proximoId = (n) => 's' + (1 + Math.max(0, ...n.secoes.map((s) => +String(s.id).slice(1) || 0)));
const mesmoNome = (a, b) => a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();

// Nome de seção válido: de 1 a 60 caracteres e diferente do das outras seções com nome ('vazio' | 'longo' | 'repetido').
export function validarNomeSecao(n, nome, exceto = null) {
  const v = String(nome == null ? '' : nome).trim();
  if (!v) return 'vazio';
  if (v.length > TETO_NOME_SECAO) return 'longo';
  if (n.secoes.some((s) => s.id !== exceto && s.nome && mesmoNome(s.nome, v))) return 'repetido';
  return null;
}
export function novaSecao(n, nome) {
  const erro = validarNomeSecao(n, nome); if (erro) return { erro };
  const s = { id: proximoId(n), nome: String(nome).trim() }; n.secoes.push(s); return { ok: true, id: s.id };
}
export function renomearSecao(n, id, nome) {
  const s = n.secoes.find((x) => x.id === id); if (!s) return { erro: 'secao' };
  const erro = validarNomeSecao(n, nome, id); if (erro) return { erro };
  s.nome = String(nome).trim(); return { ok: true };
}
// Só seção vazia pode ser removida, e sempre sobra pelo menos uma.
export function removerSecaoVazia(n, id) {
  if (n.secoes.length < 2 || n.livros.some((l) => l.sec === id)) return { erro: 'nao_pode' };
  n.secoes = n.secoes.filter((s) => s.id !== id); return { ok: true };
}
// Adiciona ao fim da seção (a última, se não disser). Devolve false se o livro já estava.
export function adicionarLivro(n, livro, secId = null) {
  organizar(n); if (n.livros.some((l) => l.id === livro.id)) return false;
  const sec = n.secoes.some((s) => s.id === secId) ? secId : n.secoes[n.secoes.length - 1].id;
  n.livros.push({ id: livro.id, titulo: livro.titulo, autor: livro.autor || '', paginas: livro.paginas, pais: livro.pais, sec }); organizar(n); return true;
}
export function removerLivro(n, id) { const i = n.livros.findIndex((l) => l.id === id); if (i < 0) return false; n.livros.splice(i, 1); return true; }

// ▲ (delta -1) e ▼ (+1). No começo de uma seção, ▲ leva o livro para o fim da seção de cima; no fim, ▼ para o começo da de baixo.
export function podeMover(n, id, delta) {
  organizar(n); const l = n.livros.find((x) => x.id === id); if (!l) return false;
  const doGrupo = n.livros.filter((x) => x.sec === l.sec), k = doGrupo.indexOf(l), s = indice(n, l.sec);
  if (delta < 0) return k > 0 || s > 0;
  return k < doGrupo.length - 1 || s < n.secoes.length - 1;
}
export function moverLivro(n, id, delta) {
  if (!podeMover(n, id, delta)) return false;
  const l = n.livros.find((x) => x.id === id), doGrupo = n.livros.filter((x) => x.sec === l.sec), k = doGrupo.indexOf(l);
  const d = delta < 0 ? -1 : 1, vizinho = doGrupo[k + d];
  if (vizinho) { const a = n.livros.indexOf(l), b = n.livros.indexOf(vizinho); [n.livros[a], n.livros[b]] = [n.livros[b], n.livros[a]]; }
  else l.sec = n.secoes[indice(n, l.sec) + d].id;   // atravessa a divisa; organizar() o põe no fim da de cima ou no começo da de baixo
  organizar(n); return true;
}
// "Mover para…": vai para o fim da seção escolhida.
export function moverPara(n, id, secId) {
  const l = n.livros.find((x) => x.id === id); if (!l || indice(n, secId) < 0 || l.sec === secId) return false;
  n.livros.splice(n.livros.indexOf(l), 1); l.sec = secId; n.livros.push(l); organizar(n); return true;
}
// O que vai ao servidor depois de criar: só os livros de seções COM nome (a seção sem nome é o "Livros" comum).
export function secoesParaGravar(n) {
  organizar(n); const nome = new Map(n.secoes.map((s) => [s.id, s.nome]));
  return n.livros.filter((l) => nome.get(l.sec)).map((l) => ({ livro: l.id, unidade: nome.get(l.sec) }));
}
export const comConteudo = (n) => !!(n && ((n.nome || '').trim() || n.prazo || (n.livros && n.livros.length) || (n.secoes && (n.secoes.length > 1 || n.secoes[0].nome)) || (n.materia || '').trim()));

// ---------- guardar e ler ----------
export function paraRascunho(n, agora = Date.now()) {
  return { v: 1, em: agora, passo: Math.min(3, Math.max(1, +n.passo || 1)), nome: String(n.nome || ''), prazo: String(n.prazo || ''), tipo: n.tipo === 'estudo' ? 'estudo' : 'leitura',
    materia: String(n.materia || ''), curso: String(n.curso || ''), semestre: String(n.semestre || ''),
    secoes: n.secoes.map((s) => ({ id: s.id, nome: s.nome })), livros: n.livros.map((l) => ({ id: l.id, sec: l.sec })) };
}
// Volta ao modelo. `achar(id)` devolve o livro de hoje ({ titulo, autor, paginas, pais }) ou null: livro que sumiu (outra conta, apagado) fica de fora.
export function deRascunho(r, achar, agora = Date.now()) {
  if (!r || r.v !== 1 || !Array.isArray(r.livros) || !Array.isArray(r.secoes) || !r.secoes.length) return null;
  if (typeof r.em !== 'number' || agora - r.em > VALIDADE_DIAS * 864e5) return null;
  const secoes = r.secoes.filter((s) => s && typeof s.id === 'string' && typeof s.nome === 'string').map((s) => ({ id: s.id, nome: s.nome.slice(0, TETO_NOME_SECAO) }));
  if (!secoes.length) return null;
  const n = { passo: Math.min(3, Math.max(1, +r.passo || 1)), nome: String(r.nome || '').slice(0, 60), prazo: /^\d{4}-\d{2}-\d{2}$/.test(r.prazo) ? r.prazo : '', busca: '', tipo: r.tipo === 'estudo' ? 'estudo' : 'leitura',
    materia: String(r.materia || '').slice(0, 60), curso: String(r.curso || '').slice(0, 60), semestre: String(r.semestre || '').slice(0, 20), item: null, secoes, livros: [] };
  if (n.tipo === 'estudo') n.item = { forma: 'apostila', titulo: '', autor: '', paginas: '' };
  let perdidos = 0;
  for (const x of r.livros) {
    const b = x && typeof x.id === 'string' ? achar(x.id) : null;
    if (!b || n.livros.some((l) => l.id === x.id)) { perdidos++; continue; }
    n.livros.push({ id: x.id, titulo: b.titulo, autor: b.autor || '', paginas: b.paginas, pais: b.pais, sec: x.sec });
  }
  if (!n.livros.length && n.passo > 2) n.passo = 2;
  organizar(n); return { novo: n, perdidos, em: r.em };
}
export function guardar(storage, n, agora = Date.now(), dono = 'exemplo') {
  if (!dono) return false;
  try {
    if (!comConteudo(n)) descartar(storage);
    else storage.setItem(CHAVE_RASCUNHO, JSON.stringify({ ...paraRascunho(n, agora), dono }));
    return true;
  } catch { return false; }
}
export function doDono(storage, dono, adotar = false) {
  try {
    const bruto = storage.getItem(CHAVE_RASCUNHO);
    if (!bruto) return null;
    const salvo = JSON.parse(bruto);
    if (dono && salvo?.dono === dono) return salvo;
    if (adotar && dono && salvo && typeof salvo === 'object' && salvo.dono === undefined) {
      salvo.dono = dono;
      try { storage.setItem(CHAVE_RASCUNHO, JSON.stringify(salvo)); } catch { return null; }
      return salvo;
    }
  } catch { /* ilegível ou sem dono */ }
  descartar(storage);
  return null;
}
export function ler(storage, achar, agora = Date.now(), dono = 'exemplo') {
  const salvo = doDono(storage, dono);
  if (!salvo) return null;
  try {
    const r = deRascunho(salvo, achar, agora);
    if (r && comConteudo(r.novo)) return r;
  } catch { /* rascunho inválido */ }
  descartar(storage);
  return null;
}
export function descartar(storage) { try { storage.removeItem(CHAVE_RASCUNHO); } catch { /* sem armazenamento */ } }
