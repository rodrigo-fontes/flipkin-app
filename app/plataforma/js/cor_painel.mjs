// Painel "Outra cor" (#1470): seletor de cor próprio, no lugar do input type=color (que não abre no iPhone).
// Hex editável, grade de 24 cores, quadrado de saturação/brilho e barra de matiz (role=slider), tudo em português claro.
// Enquanto aberto, a prévia é LOCAL (só a fita e a amostra); nada é gravado até "Usar esta cor".
import { t } from './textos.js?v=043dc5c';
import { esc } from './ui.js?v=043dc5c';
import { normalizarCor } from './cor_citacao.mjs?v=043dc5c';
import { GRADE, hsvParaHex, hexParaHsv, teclaQuadrado, teclaMatiz, pontoQuadrado, pontoMatiz } from './cor_hsv.mjs?v=043dc5c';

const K = 'app.mural.cor_painel.';
const HEX = /^#[0-9a-f]{6}$/i;
export const nomeTom = (c) => t(K + 'tom', { matiz: t(K + 'matiz.' + c.matiz), tom: t(K + 'tom_' + c.tom) });

export function painelHtml() {
  const grade = GRADE.map((c) => `<button class="cp-pr" style="background:${c.hex}" data-acao="cor_pronta" data-arg="${c.hex}" aria-label="${esc(nomeTom(c))}" aria-pressed="false"></button>`).join('');
  return `<div class="cp" role="region" aria-labelledby="cpTit" data-cor-painel hidden>
    <div class="cp-topo"><button class="cp-voltar" data-acao="cor_voltar">‹ ${esc(t(K + 'voltar'))}</button><h4 id="cpTit">${esc(t(K + 'titulo'))}</h4></div>
    <div class="cp-cols"><div>
      <div class="cp-linha"><div class="cp-amo" data-cp="amo" role="img" aria-label="${esc(t(K + 'previa'))}"></div>
        <div class="cp-campo"><label for="cpHex">${esc(t(K + 'hex_rotulo'))}</label><input id="cpHex" class="cp-hex" data-cp="hex" maxlength="7" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="cpMsg"></div></div>
      <p class="cp-msg" id="cpMsg" data-cp="msg" role="alert"></p>
      <p class="cp-ajtxt" data-cp="ajtxt" role="status" aria-live="polite"></p>
      <div class="cp-par" data-cp="par" hidden aria-hidden="true"><span><b data-cp="b1"></b>${esc(t(K + 'escolhida'))} <code data-cp="h1"></code></span><span><b data-cp="b2"></b>${esc(t(K + 'ajustada'))} <code data-cp="h2"></code></span></div>
      <p class="rot">${esc(t(K + 'prontas'))}</p>
      <div class="cp-grade" role="group" aria-label="${esc(t(K + 'prontas'))}">${grade}</div></div>
    <div>
      <div class="cp-sv" data-cp="sv" role="slider" tabindex="0" aria-label="${esc(t(K + 'quadrado'))}" aria-valuemin="0" aria-valuemax="100"><i class="cp-alca" data-cp="asv"></i></div>
      <div class="cp-hu" data-cp="hu" role="slider" tabindex="0" aria-label="${esc(t(K + 'matiz_rotulo'))}" aria-valuemin="0" aria-valuemax="360"><i class="cp-alca" data-cp="ahu"></i></div>
      <div class="cp-acoes"><button class="btn sm cp-usar" data-acao="cor_usar">${esc(t(K + 'usar'))}</button><button class="btn sm discreto" data-acao="cor_cancelar">${esc(t(K + 'cancelar'))}</button></div>
    </div></div></div>`;
}

let P = null;   // painel aberto: { raiz, acao, hsv, txt, forcar, ajustada, abriu, prs }
export const painelAberto = () => !!P;
const q = (s) => P.raiz.querySelector(`[data-cp="${s}"]`);
const corAtualDe = (raiz) => { const s = raiz.querySelector('[data-cor-seletor]'); return s ? s.dataset.corAtual : 'amarelo'; };
export function pintarFitas(raiz, hex) { for (const f of raiz.querySelectorAll('.cit-previa .fita, .cf-mural .fita')) f.style.background = hex; }

function pintar() {
  const [h, s, v] = P.hsv, ok = HEX.test(P.txt), esco = ok ? P.txt.toLowerCase() : hsvParaHex(h, s, v), n = normalizarCor(esco);
  const hexIn = q('hex'); if (!P.digitando) hexIn.value = P.txt;
  hexIn.setAttribute('aria-invalid', String(!ok));
  q('msg').textContent = !ok && (P.forcar || P.txt.length >= 7) ? t(K + 'hex_invalido') : '';
  q('amo').style.background = esco;
  const sv = q('sv'), hu = q('hu');
  sv.style.setProperty('--h', String(h)); sv.setAttribute('aria-valuenow', String(s)); sv.setAttribute('aria-valuetext', t(K + 'quadrado_texto', { s, v }));
  hu.setAttribute('aria-valuenow', String(h)); hu.setAttribute('aria-valuetext', t(K + 'matiz_texto', { h }));
  const a = q('asv'); a.style.left = s + '%'; a.style.top = (100 - v) + '%'; a.style.background = esco;
  const b = q('ahu'); b.style.left = (h / 360) * 100 + '%'; b.style.background = `hsl(${h} 100% 50%)`;
  const pend = esco.toLowerCase();
  for (const x of P.prs) { const on = x.dataset.arg === pend; if (x.getAttribute('aria-pressed') !== String(on)) { x.setAttribute('aria-pressed', String(on)); x.textContent = on ? '✓' : ''; } }
  if (n.ajustada !== P.ajustada) { P.ajustada = n.ajustada; q('ajtxt').textContent = n.ajustada ? t(K + 'ajustada_aviso') : ''; q('par').hidden = !n.ajustada; }   // anuncia só quando o estado muda
  if (n.ajustada) { q('b1').style.background = esco; q('h1').textContent = esco; q('b2').style.background = n.hex; q('h2').textContent = n.hex; }
  pintarFitas(P.raiz, n.hex);   // prévia ao vivo: a fita mostra a cor já ajustada
}
function mudar(hsv, txt) { P.hsv = hsv; P.txt = txt || hsvParaHex(...hsv); P.digitando = false; pintar(); }

export function abrirPainel(raiz, acao, abriu) {
  const fileira = raiz.querySelector('[data-cor-fileira]'), painel = raiz.querySelector('[data-cor-painel]'); if (!fileira || !painel) return;
  const cor = normalizarCor(corAtualDe(raiz)).hex;
  P = { raiz, acao, hsv: hexParaHsv(cor), txt: cor, forcar: false, ajustada: null, abriu, digitando: false, prs: [...raiz.querySelectorAll('.cp-pr')] };
  fileira.hidden = true; painel.hidden = false; pintar();
  const v = raiz.querySelector('.cp-voltar'); if (v && v.focus) v.focus();
}
export function fecharPainel() {
  if (!P) return; const { raiz, abriu } = P; P = null;
  const fileira = raiz.querySelector('[data-cor-fileira]'), painel = raiz.querySelector('[data-cor-painel]');
  if (fileira) fileira.hidden = false; if (painel) painel.hidden = true;
  pintarFitas(raiz, normalizarCor(corAtualDe(raiz)).hex);   // a prévia local some: volta a fita da cor guardada
  if (abriu && abriu.focus) abriu.focus();
}
// "Usar esta cor": devolve { acao, cor } (cor = #rrggbb escolhido, sem ajuste) ou null se o código está inválido.
export function usarPainel() {
  if (!P) return null;
  if (!HEX.test(P.txt)) { P.forcar = true; pintar(); const i = q('hex'); if (i.focus) i.focus(); return null; }
  return { acao: P.acao, cor: P.txt.toLowerCase() };
}
export function escolherPronta(hex) { if (P && HEX.test(hex)) mudar(hexParaHsv(hex), hex.toLowerCase()); }

// ---- eventos (recebem o evento; ligados uma vez por ligarPainel) ----
export function aoDigitar(ev) {
  if (!P || !ev.target.dataset || ev.target.dataset.cp !== 'hex') return false;
  let v = String(ev.target.value).trim(); if (v && v[0] !== '#') v = '#' + v;
  P.txt = v; P.digitando = true;
  if (HEX.test(v)) P.hsv = hexParaHsv(v.toLowerCase());
  pintar(); return true;
}
const controle = (ev) => (P && ev.target && ev.target.closest ? ev.target.closest('[data-cp="sv"],[data-cp="hu"]') : null);
function pontoDe(el, ev) {
  const r = el.getBoundingClientRect();
  return el.dataset.cp === 'sv' ? pontoQuadrado(r, ev.clientX, ev.clientY, P.hsv[0]) : pontoMatiz(r, ev.clientX, P.hsv);
}
export function aoPonteiro(ev, fase) {
  const el = controle(ev); if (!el) return false;
  if (fase === 'down') { try { el.setPointerCapture(ev.pointerId); } catch (e) { /* sem captura: o move ainda funciona dentro do controle */ } if (el.focus) el.focus(); }
  else if (fase === 'move' && !(el.hasPointerCapture && el.hasPointerCapture(ev.pointerId))) return false;
  else if (fase !== 'move') return false;
  if (ev.preventDefault) ev.preventDefault(); mudar(pontoDe(el, ev)); return true;   // só pinta: nada é gravado enquanto se arrasta
}
export function aoTeclar(ev) {
  if (!P) return false;
  if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fecharPainel(); return true; }
  const el = controle(ev); if (!el) return false;
  const novo = (el.dataset.cp === 'sv' ? teclaQuadrado : teclaMatiz)(P.hsv, ev.key, ev.shiftKey);
  if (!novo) return false; ev.preventDefault(); mudar(novo); return true;
}
export function ligarPainel(doc = document) {
  doc.addEventListener('keydown', aoTeclar, true);   // captura: Esc fecha só o painel, não a folha
  doc.addEventListener('input', aoDigitar);
  for (const [tipo, fase] of [['pointerdown', 'down'], ['pointermove', 'move']]) doc.addEventListener(tipo, (ev) => aoPonteiro(ev, fase));
}
