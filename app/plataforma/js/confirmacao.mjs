// Confirmação antes de apagar ou desligar (#1184) e folhas de espera e de erro (#1202). Só HTML e estado do botão; quem executa é o app.js.
// Chave de cada ação: app.confirmar.<ação>.{t,d,sim}. O botão que confirma usa a própria ação; o da tela usa <ação>_abrir.
export const CONFIRMAR = ['ed_tirar', 'cart_link_cancelar', 'desejo_tirar', 'n_sair_descartar', 'assistente_concluir', 'as_cancelar'];

export function confirmacaoFolha(t, esc, acao, arg = '', manter = 'fechar') {
  const k = 'app.confirmar.' + acao;
  return `<h2 id="cfmT">${esc(t(k + '.t'))}</h2><p class="fraco" id="cfmD">${esc(t(k + '.d'))}</p>
    <div class="linha" style="gap:10px"><button class="btn sm" data-acao="${esc(manter)}" data-foco style="flex:1;min-height:44px">${esc(t('app.confirmar.manter'))}</button><button class="btn perigo sm" data-acao="${esc(acao)}" data-arg="${esc(arg)}" style="flex:1;min-height:44px">${esc(t(k + '.sim'))}</button></div>`;
}

// O #folha é role=dialog; a confirmação vira alertdialog só enquanto está à vista.
export function marcarAlerta(f) {
  f.dataset.alerta = '1'; f.setAttribute('role', 'alertdialog');
  f.setAttribute('aria-labelledby', 'cfmT'); f.setAttribute('aria-describedby', 'cfmD');
}
export function desmarcarAlerta(f) {
  if (!f || !f.dataset.alerta) return;
  delete f.dataset.alerta; f.setAttribute('role', 'dialog');
  f.removeAttribute('aria-labelledby'); f.removeAttribute('aria-describedby');
}

const guardados = new WeakMap();
const ehTexto = (n) => Boolean(n && (n.nodeType === 3 || (!n.tagName && n.nodeType !== 1)));
const lerNo = (n) => (ehTexto(n) && typeof n.data === 'string' ? n.data : n.textContent || '');
const escreverNo = (n, v) => { if (ehTexto(n) && 'data' in n) n.data = v; else n.textContent = v; };
const oculto = (n) => !n || (typeof n.getAttribute === 'function' && n.getAttribute('aria-hidden') === 'true') || String(n.tagName || '').toUpperCase() === 'SVG';
const comEspacos = (orig, novo) => ((orig.match(/^\s*/) || [''])[0]) + novo + (orig.trim() ? ((orig.match(/\s*$/) || [''])[0]) : '');

function buscarElemento(lista, pred) {
  for (const n of lista) {
    if (!n || ehTexto(n) || oculto(n)) continue;
    if (pred(n)) return n;
    const filhos = n.childNodes ? Array.from(n.childNodes) : (n.children ? Array.from(n.children) : []);
    const achado = buscarElemento(filhos, pred);
    if (achado) return achado;
  }
  return null;
}

function acharRotulo(nos) {
  for (const n of nos) if (ehTexto(n) && lerNo(n).trim()) return n;
  const destaque = buscarElemento(nos, (el) => /^(B|STRONG)$/i.test(el.tagName || '') && (el.textContent || '').trim());
  if (destaque) return destaque;
  return buscarElemento(nos, (el) => {
    const filhosEl = el.children ? Array.from(el.children) : (el.childNodes ? Array.from(el.childNodes).filter((c) => !ehTexto(c)) : []);
    return filhosEl.length === 0 && (el.textContent || '').trim();
  });
}

// Botão ocupado: trava o segundo toque e devolve uma função que o solta (com true, vira "Tentar de novo", preservando ícone e estrutura).
export function ocupar(botao, texto, tentar) {
  if (!botao) return () => {};
  const temNos = botao.childNodes != null && typeof botao.replaceChildren === 'function';
  let g = guardados.get(botao);
  const atuais = temNos ? Array.from(botao.childNodes) : null;
  const emTentar = g && (temNos
    ? (g.alvo
      ? g.nos.length === atuais.length && g.nos.every((n, i) => atuais[i] === n) && lerNo(g.alvo) === g.esperadoTentar
      : atuais.length === g.nos.length + 1 && g.nos.every((n, i) => atuais[i] === n))
    : botao.textContent === g.esperadoTentar);
  if (!emTentar) {
    if (temNos) {
      const nos = atuais;
      const alvo = acharRotulo(nos);
      const textoOrig = alvo ? lerNo(alvo) : '';
      g = { nos, alvo, textoOrig, esperadoTentar: alvo ? comEspacos(textoOrig, tentar) : tentar };
    } else {
      g = { texto: botao.textContent, esperadoTentar: tentar };
    }
    guardados.set(botao, g);
  } else {
    g.esperadoTentar = temNos && g.alvo ? comEspacos(g.textoOrig, tentar) : tentar;
  }
  botao.disabled = true; botao.setAttribute('aria-busy', 'true');
  if (temNos) {
    if (g.alvo) { escreverNo(g.alvo, comEspacos(g.textoOrig, texto)); botao.replaceChildren(...g.nos); }
    else if (g.nos.length) botao.replaceChildren(...g.nos, ' ' + texto);
    else botao.textContent = texto;
  } else {
    botao.textContent = texto;
  }
  let solto = false;
  return (falhou) => {
    if (solto) return;
    solto = true;
    botao.disabled = false; botao.removeAttribute('aria-busy');
    if (falhou) {
      if (temNos) {
        if (g.alvo) { escreverNo(g.alvo, g.esperadoTentar); botao.replaceChildren(...g.nos); }
        else if (g.nos.length) botao.replaceChildren(...g.nos, ' ' + tentar);
        else botao.textContent = tentar;
      } else {
        botao.textContent = tentar;
      }
      return;
    }
    guardados.delete(botao);
    if (temNos) {
      if (g.alvo) escreverNo(g.alvo, g.textoOrig);
      botao.replaceChildren(...g.nos);
    } else {
      botao.textContent = g.texto;
    }
  };
}

export const erroFolha = (t, esc, acao, arg, chave) => `<p class="forte" role="alert">${esc(t(chave))}</p>
  <button class="btn cheio" data-acao="${esc(acao)}" data-arg="${esc(arg || '')}">${esc(t('app.espera.tentar'))}</button>
  <button class="btn discreto cheio" data-acao="fechar">${esc(t('app.geral.voltar'))}</button>`;
// O assistente tem diálogo próprio: a confirmação ocupa o lugar do destaque.
export const destaqueConfirmacao = (t, esc) => `<div id="asDestaque" class="as-destaque"><div class="as-dlg" role="alertdialog" aria-modal="true" aria-labelledby="cfmT" aria-describedby="cfmD">${confirmacaoFolha(t, esc, 'as_cancelar', '', 'as_manter')}</div></div>`;
