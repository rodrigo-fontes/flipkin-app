// Citação por foto: a IA gratuita só para maior declarado e com aceite próprio (#1438, #1590, #2806).
// Matriz completa de maioridade × recursos (foto_ia_gratuita e ia) e as chaves de fallback.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RECURSO_FOTO_IA, ofereceIA, motivoIaNaoOferecida, aceitouIA, chaveFallback } from './foto_ia_padrao.mjs?v=26d4f06';

const DECLARACOES = [true, false, undefined, 'sim', 1];
const MENORES = [true, false, undefined, null, 0];
const RECURSO = (estado) => {
  if (estado === 'ativo') return { ativo: true };
  if (estado === 'inativo') return { ativo: false };
  return undefined; // ausente
};
const RECURSOS = [];
for (const foto of ['ativo', 'inativo', 'ausente']) {
  for (const ia of ['ativo', 'inativo', 'ausente']) {
    const recursos = {};
    if (foto !== 'ausente') recursos.foto_ia_gratuita = RECURSO(foto);
    if (ia !== 'ausente') recursos.ia = RECURSO(ia);
    RECURSOS.push({ rotulo: `foto=${foto},ia=${ia}`, recursos, foto, ia });
  }
}

test('RECURSO_FOTO_IA é o recurso próprio da foto gratuita, não o "ia" pago', () => {
  assert.equal(RECURSO_FOTO_IA, 'foto_ia_gratuita');
  assert.notEqual(RECURSO_FOTO_IA, 'ia');
});

test('ofereceIA: matriz de menoridade × declaração; só maior declarado recebe', () => {
  for (const menor of MENORES) {
    for (const maior_declarado of DECLARACOES) {
      const r = {};
      if (menor !== undefined) r.menor = menor;
      if (maior_declarado !== undefined) r.maior_declarado = maior_declarado;
      const esperado = menor !== true && maior_declarado === true;
      assert.equal(ofereceIA(r), esperado, JSON.stringify(r));
    }
  }
  for (const r of [null, undefined]) {
    assert.equal(ofereceIA(r), false, String(r));
  }
});

test('motivoIaNaoOferecida: matriz de menoridade × declaração', () => {
  for (const menor of MENORES) {
    for (const maior_declarado of DECLARACOES) {
      const r = {};
      if (menor !== undefined) r.menor = menor;
      if (maior_declarado !== undefined) r.maior_declarado = maior_declarado;
      const esperado = menor === true ? 'menor' : maior_declarado === false ? 'declaracao' : 'rede';
      assert.equal(motivoIaNaoOferecida(r), esperado, JSON.stringify(r));
    }
  }
  for (const r of [null, undefined, 'x']) {
    assert.equal(motivoIaNaoOferecida(r), 'rede', String(r));
  }
});

test('aceitouIA: matriz de recursos foto_ia_gratuita × ia (ativo, inativo, ausente)', () => {
  for (const { rotulo, recursos, foto, ia } of RECURSOS) {
    const r = { recursos };
    assert.equal(aceitouIA(r), foto === 'ativo', rotulo);
    // o aceite "ia" da camada paga nunca libera a foto gratuita sozinho
    if (foto !== 'ativo') assert.equal(aceitouIA(r), false, `${rotulo}: só ia não libera`);
  }
  for (const r of [null, undefined, {}, { recursos: null }, { recursos: undefined }, { recursos: [] }]) {
    assert.equal(aceitouIA(r), false, JSON.stringify(r));
  }
  // só booleano true conta
  for (const valor of [true, false, 'true', 1, {}, [], null, undefined]) {
    assert.equal(
      aceitouIA({ recursos: { foto_ia_gratuita: { ativo: valor } } }),
      valor === true,
      `ativo=${JSON.stringify(valor)}`,
    );
    assert.equal(
      aceitouIA({ recursos: { ia: { ativo: valor } } }),
      false,
      `ia ativo=${JSON.stringify(valor)}`,
    );
  }
});

test('IA só é oferecida com maioridade declarada E aceite próprio ativo (matriz cruzada)', () => {
  for (const menor of MENORES) {
    for (const maior_declarado of DECLARACOES) {
      for (const { rotulo, recursos, foto } of RECURSOS) {
        const r = { menor, maior_declarado, recursos };
        const esperaOferta = menor !== true && maior_declarado === true;
        const esperaAceite = foto === 'ativo';
        // separados: ofereceIA depende só de maioridade/declaração; aceitouIA, só do recurso próprio ativo
        assert.equal(ofereceIA(r), esperaOferta, `ofereceIA em ${JSON.stringify({ menor, maior_declarado })}, ${rotulo}`);
        assert.equal(aceitouIA(r), esperaAceite, `aceitouIA em ${JSON.stringify({ menor, maior_declarado })}, ${rotulo}`);
        const libera = ofereceIA(r) && aceitouIA(r);
        assert.equal(libera, esperaOferta && esperaAceite, `${JSON.stringify({ menor, maior_declarado })}, ${rotulo}`);
        const motivoEsperado = menor === true ? 'menor' : maior_declarado === false ? 'declaracao' : 'rede';
        assert.equal(motivoIaNaoOferecida(r), motivoEsperado, `motivo em ${JSON.stringify({ menor, maior_declarado })}, ${rotulo}`);
      }
    }
  }
});

test('motivo por motivo: menor, declaração e rede, cada um com o seu valor exato', () => {
  // menor vence qualquer declaração (inclusive true) e qualquer recurso
  for (const maior_declarado of DECLARACOES) {
    for (const { recursos } of RECURSOS) {
      assert.equal(motivoIaNaoOferecida({ menor: true, maior_declarado, recursos }), 'menor', `menor com ${JSON.stringify(maior_declarado)}`);
    }
  }
  // sem marca de menor, a declaração negada é 'declaracao'
  for (const menor of MENORES.filter((m) => m !== true)) {
    for (const { recursos } of RECURSOS) {
      assert.equal(motivoIaNaoOferecida({ menor, maior_declarado: false, recursos }), 'declaracao', `declaracao com menor=${JSON.stringify(menor)}`);
    }
  }
  // demais (declaração true/ausente/inválida) caem em 'rede', nunca em 'menor' ou 'declaracao'
  for (const menor of MENORES.filter((m) => m !== true)) {
    for (const maior_declarado of DECLARACOES.filter((d) => d !== false)) {
      assert.equal(motivoIaNaoOferecida({ menor, maior_declarado }), 'rede', JSON.stringify({ menor, maior_declarado }));
    }
  }
});

test('chaveFallback: limite/teto, declaração, menor e geral', () => {
  for (const c of ['limite', 'teto']) {
    assert.equal(chaveFallback(c), 'app.cfoto.ia_fallback_limite', c);
  }
  assert.equal(chaveFallback('declaracao'), 'app.cfoto.ia_fallback_declaracao');
  assert.equal(chaveFallback('menor'), 'app.cfoto.ia_fallback_menor');
  for (const c of ['rede', 'falha', 'desligada', 'quit', '', 'LIMITE', null, undefined, 0, false]) {
    assert.equal(chaveFallback(c), 'app.cfoto.ia_fallback_geral', String(c));
  }
});
