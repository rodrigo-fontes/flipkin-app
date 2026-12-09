// FlipKin · cadastro, passo "Sobre você" (#1155): regras puras, sem tela.
import { apelidoValido } from './apelido.mjs?v=2e09d23';

// Língua inicial: a primeira de navigator.languages que for pt, en ou es; se nenhuma for, pt. A pessoa pode trocar.
export function linguaDoNavegador(langs, unica, padrao = 'pt') {
  const lista = Array.isArray(langs) && langs.length ? langs : (unica ? [unica] : []);
  for (const l of lista) { const k = String(l || '').slice(0, 2).toLowerCase(); if (['pt', 'en', 'es'].includes(k)) return k; }
  return padrao;
}

// Sugestões de nome de exibição a partir do que a pessoa digitou (só candidatas: quem confere se estão livres é o banco).
export function sugestoesApelido(base, rand = Math.random, n = 6) {
  let b = String(base || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9_-]/g, '').replace(/^[^A-Za-z_]+/, '').slice(0, 14);
  if (b.length < 3) b = 'leitor';
  const dig = (k) => Array.from({ length: k }, () => Math.floor(rand() * 10)).join('');
  const fabricas = [() => b + dig(2), () => b + '_' + dig(2), () => b + dig(3), () => b + '_leitor', () => 'o_' + b, () => b + '-' + dig(2), () => b + dig(4)];
  const out = [], vistos = new Set([String(base || '').toLowerCase()]);
  for (let i = 0; out.length < n && i < 60; i++) {
    const s = fabricas[i % fabricas.length]().slice(0, 20), k = s.toLowerCase();
    if (!vistos.has(k) && apelidoValido(s)) { vistos.add(k); out.push(s); }
  }
  return out;
}

// O que falta no passo para o Continuar avançar. estado do apelido: 'livre' | 'em_uso' | 'rede' | undefined (ainda não conferido).
export function faltaSobreVoce(c, estadoApelido) {
  const falta = [];
  if (!(c.nome || '').trim()) falta.push('nome');
  if (c.idade !== 'adulto') falta.push('idade');
  const v = c.apelido || '';
  if (v && (!apelidoValido(v) || estadoApelido === 'em_uso')) falta.push('apelido');
  return falta;
}
