// #2489: depois da recusa de acesso no Painel não sobra dado de pessoas na tela nem em memória (o CSV sai dela).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// O DOM falso só guarda `.hidden`: uma regra `.classe{display:...}` do admin.css vence o atributo e o elemento continua na tela.
const css = readFileSync(new URL('../css/admin.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const html = readFileSync(new URL('../admin.html', import.meta.url), 'utf8');
const some = (seletor) => {
  const tag = html.match(seletor[0] === '#' ? new RegExp(`<[^>]*\\sid="${seletor.slice(1)}"[^>]*>`) : new RegExp(`<[^>]*\\sclass="${seletor.slice(1)}"[^>]*>`))[0];
  for (const classe of (tag.match(/class="([^"]*)"/)?.[1] || '').split(' ').filter(Boolean)) {
    if (!new RegExp(`(^|[},])\\s*\\.${classe}\\{[^}]*display:`, 'm').test(css)) continue;
    assert.match(css, new RegExp(`\\.${classe}\\[hidden\\][^{}]*\\{display:none\\}`), `${seletor}: .${classe} vence [hidden]`);
  }
};

const nos = new Map(), ouvintes = {}, idas = [], chamadas = [];
const no = (chave) => ({ chave, innerHTML: '', textContent: '', hidden: false, value: '', dataset: {}, title: '',
  classList: { toggle() {} }, setAttribute() {}, removeAttribute() {}, querySelector: () => null, querySelectorAll: () => [],
  focus() {}, setSelectionRange() {}, click() {}, remove() { nos.delete(chave); } });
for (const s of ['#conteudo', '#atualizar', '#atualizado', '.abas-admin', '#marca-logo', '#banco', '#ajuda-btn', '#ajuda-box', '#cv-form', '#cv-email', '#cv-nome', '#cv-limpar', ...['hoje', 'revisao', 'denuncias', 'envio', 'pessoas', 'convites', 'marca'].map((i) => `#${i}-raiz`)]) nos.set(s, no(s));
const tela = () => [...nos.values()].map((e) => e.innerHTML).join('\n');

const guarda = { 'flipkin.sessao': JSON.stringify({ access_token: 'falso', refresh_token: 'falso-0123', expira_em: 4102444800 }), 'flipkin.banco': 'teste' };
globalThis.localStorage = { getItem: (k) => guarda[k] ?? null, setItem: (k, v) => { guarda[k] = v; }, removeItem: (k) => { delete guarda[k]; } };
globalThis.document = { title: '', hidden: false, activeElement: null, querySelector: (s) => nos.get(s) || null, getElementById: (i) => nos.get('#' + i) || null,
  querySelectorAll: () => [], addEventListener: (n, f) => { ouvintes[n] = f; } };
globalThis.window = { location: { hash: '' }, addEventListener() {} };
globalThis.location = { pathname: '/app/plataforma/admin.html', search: '', hash: '', replace: (u) => idas.push(u) };
globalThis.history = { replaceState: (a, b, u) => { location.search = new URL(u, 'https://x.invalid').search; } };
Object.defineProperty(globalThis, 'navigator', { value: { language: 'pt-BR' }, configurable: true });

const PESSOA = 'Fulana Sintetica';
let recusar = false, soltar = null, segurarPessoas = false;
const resposta = (status, corpo) => ({ ok: status < 400, status, headers: { get: () => null }, json: async () => corpo, text: async () => JSON.stringify(corpo) });
globalThis.fetch = async (url, op) => {
  if (!op?.body) return resposta(404, {});
  const { acao, valor = {} } = JSON.parse(op.body); chamadas.push(valor.secao || acao);
  if (acao !== 'admin' && acao !== 'convites') return resposta(200, { resultado: {} });
  const pessoas = () => resposta(200, { resultado: { dados: { total: 1, itens: [{ id: '1', nome: PESSOA }] } } });
  if (valor.secao === 'pessoas' && segurarPessoas) return new Promise((r) => { soltar = () => r(pessoas()); });
  if (recusar) return resposta(403, { erro: 'acao' });
  if (valor.secao === 'pessoas') return pessoas();
  return resposta(200, { resultado: { dados: null, itens: [], total: 0 } });
};
const assenta = () => new Promise((r) => setTimeout(r, 30));

test('recusa de acesso apaga os blocos, ignora resposta atrasada e recarrega sem chamar o servidor', async (ctx) => {
  ctx.mock.timers.enable({ apis: ['setInterval'] });
  await import('./admin.js');
  await assenta();
  assert.ok(chamadas.includes('pessoas'));

  segurarPessoas = true;
  const atrasada = nos.get('#atualizar').onclick();   // pessoas fica pendente; as outras respostas recusam
  recusar = true;
  await assenta();
  assert.deepEqual(idas.slice(0, 1), ['/app/plataforma/admin.html?restrito']);
  assert.equal(nos.has('#pessoas-raiz'), false);
  soltar(); await atrasada; await assenta();
  assert.ok(!tela().includes(PESSOA));
  assert.equal(nos.get('#atualizar').hidden, true);

  // a página recarregada: memória nova, nenhuma chamada, só o aviso
  location.search = '?restrito'; chamadas.length = 0; nos.get('#conteudo').innerHTML = ''; delete nos.get('#ajuda-btn').onclick;
  await import('./admin.js?recarregada');
  await assenta();
  assert.deepEqual(chamadas.filter((c) => ['ping', 'painel', 'pessoas', 'listar'].includes(c)), []);
  assert.match(nos.get('#conteudo').innerHTML, /class="cartao"/);
  assert.equal(location.search, '');
  for (const s of ['#atualizar', '#atualizado', '.abas-admin']) { assert.equal(nos.get(s).hidden, true, s); some(s); }
  assert.equal(typeof nos.get('#ajuda-btn').onclick, 'function');   // o [?] não fica morto
});
