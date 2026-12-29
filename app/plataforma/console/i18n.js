// Idiomas do console (Issues #1005, #1664): textos vêm de textos/*.json (chaves console.*).
// A língua vem, nesta ordem: do app (postMessage 'flipkin-lingua'), da pessoa guardada no aparelho, do Telegram e do navegador.
(function () {
  var scriptSrc = typeof document !== 'undefined' && document.currentScript && document.currentScript.src;
  var baseTextos = scriptSrc ? new URL('../../../textos/', scriptSrc).href : '../../../textos/';
  var embutido = typeof window !== 'undefined' && window.parent && window.parent !== window;
  var aguardandoApp = embutido, fallbackApp = null;

  var cat = { pt: null, en: null, es: null };
  var emCurso = {};
  var porPt = {};
  var REV = {};

  function reconstruirIndices() {
    porPt = {};
    REV = {};
    if (!cat.pt) return;
    Object.keys(cat.pt).forEach(function (k) {
      var pt = cat.pt[k];
      if (typeof pt === 'string' && !Object.prototype.hasOwnProperty.call(porPt, pt)) {
        porPt[pt] = k;
      }
    });
    ['en', 'es'].forEach(function (lg) {
      var d = cat[lg];
      if (!d) return;
      Object.keys(d).forEach(function (k) {
        var pt = cat.pt[k];
        var v = d[k];
        if (typeof pt === 'string' && typeof v === 'string' && v && v !== pt && !Object.prototype.hasOwnProperty.call(porPt, v)) {
          REV[v] = pt;
        }
      });
    });
  }

  function usarCatalogos(dados) {
    if (!dados || typeof dados !== 'object') return;
    ['pt', 'en', 'es'].forEach(function (lg) {
      if (dados[lg]) cat[lg] = dados[lg].console || dados[lg];
    });
    reconstruirIndices();
  }

  function buscarCatalogo(lg) {
    if (cat[lg]) return Promise.resolve(cat[lg]);
    if (emCurso[lg]) return emCurso[lg];
    if (typeof fetch !== 'function') return Promise.resolve(null);
    emCurso[lg] = fetch(baseTextos + lg + '.json', { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('Catálogo indisponível');
        return r.json();
      })
      .then(function (json) {
        cat[lg] = (json && json.console) || {};
        reconstruirIndices();
        delete emCurso[lg];
        return cat[lg];
      })
      .catch(function () {
        delete emCurso[lg];
        return null;
      });
    return emCurso[lg];
  }

  function carregar(lg) {
    var pedidos = [];
    if (!cat.pt) pedidos.push(buscarCatalogo('pt'));
    if (lg && lg !== 'pt' && !cat[lg]) pedidos.push(buscarCatalogo(lg));
    if (!pedidos.length) return Promise.resolve();
    return Promise.all(pedidos).then(function () {
      if (lg === lingua) aplicar();
    });
  }

  function norm(v) {
    v = String(v || '').toLowerCase();
    return v.indexOf('en') === 0 ? 'en' : v.indexOf('es') === 0 ? 'es' : v.indexOf('pt') === 0 ? 'pt' : '';
  }

  function detectar() {
    try {
      var e = JSON.parse(localStorage.getItem('flipkin.estado') || '{}');
      var l = norm(e && e.pessoa && e.pessoa.lingua);
      if (l) return l;
    } catch (x) { /* sem estado guardado */ }
    try {
      var tg = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe;
      var l2 = norm(tg && tg.user && tg.user.language_code);
      if (l2) return l2;
    } catch (x) { /* fora do Telegram */ }
    return norm(navigator.language) || 'pt';
  }

  var lingua = detectar();
  var orig = new WeakMap();
  var origAtr = new WeakMap();

  function resolverChave(obj, chave) {
    if (!obj) return undefined;
    var partes = chave.indexOf('console.') === 0 ? chave.slice(8).split('.') : chave.split('.');
    var cur = obj;
    for (var i = 0; i < partes.length; i++) {
      if (cur == null || typeof cur !== 'object') return undefined;
      cur = cur[partes[i]];
    }
    return typeof cur === 'string' ? cur : undefined;
  }

  function t(chave, vars) {
    var s = resolverChave(cat[lingua], chave);
    if (s === undefined) s = resolverChave(cat.pt, chave);
    if (typeof s !== 'string') return chave;
    if (!vars) return s;
    return s.replace(/\{([a-z0-9_]+)\}/g, function (_, v) {
      return Object.prototype.hasOwnProperty.call(vars, v) ? vars[v] : '{' + v + '}';
    });
  }

  function tr(s) {
    if (typeof s === 'string' && s.indexOf('console.') === 0) return t(s);
    if (lingua === 'pt') return s;
    var k = Object.prototype.hasOwnProperty.call(porPt, s) ? porPt[s] : null;
    if (k && cat[lingua] && Object.prototype.hasOwnProperty.call(cat[lingua], k)) {
      return cat[lingua][k];
    }
    return s;
  }

  function baseDe(txt) {
    return Object.prototype.hasOwnProperty.call(REV, txt) ? REV[txt] : txt;
  }

  function renderizarTexto(el, txt) {
    if (txt.indexOf('<b>') !== -1 && typeof document.createElement === 'function' && typeof el.replaceChildren === 'function') {
      var partes = txt.split(/(<b>[\s\S]*?<\/b>)/g);
      var nos = [];
      for (var i = 0; i < partes.length; i++) {
        var p = partes[i];
        if (!p) continue;
        if (p.indexOf('<b>') === 0 && p.lastIndexOf('</b>') === p.length - 4) {
          var b = document.createElement('b');
          b.textContent = p.slice(3, -4);
          nos.push(b);
        } else {
          nos.push(document.createTextNode(p));
        }
      }
      el.replaceChildren.apply(el, nos);
    } else {
      el.textContent = txt;
    }
  }

  function dentroDeDataI18n(n, comI18n) {
    var p = n.parentNode;
    while (p) {
      if (comI18n.has(p)) return true;
      p = p.parentNode;
    }
    return false;
  }

  function traduzir(raiz) {
    if (!raiz || typeof document === 'undefined') return;
    var comI18n = typeof WeakSet === 'function' ? new WeakSet() : new Set();
    if (typeof raiz.querySelectorAll === 'function') {
      raiz.querySelectorAll('[data-i18n]').forEach(function (el) {
        comI18n.add(el);
        var chave = el.getAttribute('data-i18n');
        if (!chave) return;
        var val = t(chave);
        if (val !== chave) renderizarTexto(el, val);
      });
    }
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (dentroDeDataI18n(n, comI18n)) continue;
      var base = orig.has(n) ? orig.get(n) : null;
      if (base === null) {
        var m0 = n.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/);
        if (!m0 || !m0[2]) continue;
        base = m0[1] + baseDe(m0[2]) + m0[3];
      }
      var m = base.match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !m[2]) continue;
      var novo = lingua === 'pt' ? m[2] : tr(m[2]);
      if (novo !== m[2] || orig.has(n)) {
        if (!orig.has(n)) orig.set(n, base);
        n.nodeValue = m[1] + novo + m[3];
      }
    }
    raiz.querySelectorAll('[aria-label],[title]').forEach(function (el) {
      var mapa = origAtr.get(el);
      if (!mapa) { mapa = {}; origAtr.set(el, mapa); }
      ['aria-label', 'title'].forEach(function (a) {
        if (!el.hasAttribute(a)) return;
        if (!Object.prototype.hasOwnProperty.call(mapa, a)) mapa[a] = baseDe(el.getAttribute(a));
        el.setAttribute(a, lingua === 'pt' ? mapa[a] : tr(mapa[a]));
      });
    });
  }

  function aplicar() {
    document.documentElement.lang = lingua === 'en' ? 'en-US' : lingua === 'es' ? 'es-ES' : 'pt-BR';
    traduzir(document.body || document.documentElement);
    if (typeof window.aoMudarLinguaConsole === 'function') window.aoMudarLinguaConsole();
  }

  window.t = t;
  window.tr = tr;
  window.linguaConsole = function () { return lingua; };
  window.localeConsole = function () { return lingua === 'en' ? 'en-US' : lingua === 'es' ? 'es-ES' : 'pt-BR'; };
  window.mudarLinguaConsole = function (l) {
    l = norm(l);
    if (!l) return;
    if (l === lingua && !faltamCatalogos()) return;
    lingua = l;
    if (faltamCatalogos()) {
      if (embutido && aguardandoApp) return;   // #2795: espera o catálogo do app em vez de baixar sozinho
      carregar(l);
    } else {
      aplicar();
    }
  };
  window.__i18nConsole = { cat: cat, REV: REV, aplicar: aplicar, carregar: carregar, usarCatalogos: usarCatalogos };
  function faltamCatalogos() {
    return lingua === 'pt' ? !cat.pt : (!cat.pt || !cat[lingua]);
  }
  function limparFallback() { if (fallbackApp) { clearTimeout(fallbackApp); fallbackApp = null; } }
  function agendarFallback(ms) {
    limparFallback();
    if (!embutido) return;
    fallbackApp = setTimeout(function () {
      fallbackApp = null;
      if (!aguardandoApp) return;
      aguardandoApp = false;
      carregar(lingua);   // pai silencioso: baixa o catálogo sozinho em vez de ficar sem textos
    }, ms);
  }
  function aplicarDoApp(dados) {
    usarCatalogos(dados);
    if (faltamCatalogos()) carregar(lingua);
    else aplicar();
  }
  if (embutido) {
    // #2787/#2795: no app, o pai entrega o catálogo já baixado (ou quando a carga dele terminar).
    try { window.parent.postMessage({ tipo: 'flipkin-pedir-textos', lingua: lingua }, location.origin); } catch (x) { /* sem pai */ }
    agendarFallback(400);
  } else if (lingua !== 'pt') carregar(lingua);
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data) return;
    if (e.data.tipo === 'flipkin-textos-espera') {
      if (aguardandoApp) agendarFallback(10000);   // pai vivo, só esperando a carga dele terminar
      return;
    }
    if (e.data.tipo === 'flipkin-textos') {
      var dados = e.data.catalogos || {};
      if (!Object.keys(dados).length) return;
      limparFallback();
      aguardandoApp = false;
      aplicarDoApp(dados);
      return;
    }
    if (e.data.tipo !== 'flipkin-lingua') return;
    var temCatalogos = !!(e.data.catalogos && Object.keys(e.data.catalogos).length);
    if (temCatalogos) {
      limparFallback();
      aguardandoApp = false;
      usarCatalogos(e.data.catalogos);
    }
    var l = norm(e.data.lingua);
    if (l) {
      var mudou = l !== lingua;
      var faltava = l === 'pt' ? !cat.pt : (!cat.pt || !cat[l]);
      window.mudarLinguaConsole(l);
      if (temCatalogos && !mudou && !faltava) aplicar();
    } else if (temCatalogos) {
      if (faltamCatalogos()) carregar(lingua);
      else aplicar();
    }
  });
  document.addEventListener('DOMContentLoaded', aplicar);
})();
