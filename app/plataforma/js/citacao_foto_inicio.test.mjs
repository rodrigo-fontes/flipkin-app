import test from 'node:test';
import assert from 'node:assert/strict';
import { cortarNoInicio } from './citacao_foto_inicio.mjs?v=7d8d2e0';
import { comLeitura, resumo, tocar, palavraNoPonto } from './citacao_foto.mjs?v=7d8d2e0';

const LINHA = 'Existe um fato evidente: um homem é sempre vítima de suas escolhas.';
const IA = 'Existe um fato evidente: um homem é sempre vítima de suas escolhas. Ninguém foge disso.';

test('#1651 o início do trecho é o ponto tocado, não o começo da linha', () => {
  const ps = LINHA.split(' ').map((w, i) => ({ id: i, texto: w, conf: 95, caixa: { x: i * 60, y: 10, w: 55, h: 20 } }));
  const linhas = [{ palavras: ps }];
  const e = comLeitura({ passo: 'marcar', livro: 1 }, { linhas, largura: 800, altura: 100, achadas: [] });
  const ini = palavraNoPonto(linhas, 4 * 60 + 5, 20), fim = ps[ps.length - 1].id;   // toca em "um", no meio da linha
  const t1 = tocar(linhas, e.marcadas, null, ini), t2 = tocar(linhas, t1.marcadas, t1.ancora, fim);
  const marcado = resumo({ ...e, marcadas: t2.marcadas }).texto;
  assert.ok(marcado.startsWith('[…] um homem'));
  assert.equal(cortarNoInicio(IA, marcado), '[…] um homem é sempre vítima de suas escolhas. Ninguém foge disso.');
});

test('#1651 cortarNoInicio: sem achar o ponto, não corta; já no início, não muda', () => {
  assert.equal(cortarNoInicio(IA, 'banana laranja'), IA);
  assert.equal(cortarNoInicio(IA, 'Existe um fato'), IA);
  assert.equal(cortarNoInicio(IA, ''), IA);
  assert.equal(cortarNoInicio('A casa e a casa', 'casa'), 'A casa e a casa');   // palavra repetida: ambígua
  assert.equal(cortarNoInicio('Vítima de tudo', 'VITIMA de'), 'Vítima de tudo');
});
