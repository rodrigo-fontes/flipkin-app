// FlipKin · console: se algo quebrar na abertura, mostra o erro na tela (em vez de uma tela vazia). Tirado do index.html (#254).
(function () {
  var norm = function (v) { v = String(v || '').toLowerCase(); return v.indexOf('en') === 0 ? 'en' : v.indexOf('es') === 0 ? 'es' : v.indexOf('pt') === 0 ? 'pt' : ''; };
  var lingua = function () {
    try { if (typeof window.linguaConsole === 'function') return window.linguaConsole(); } catch (x) { /* antes do i18n */ }
    try { var e = JSON.parse(localStorage.getItem('flipkin.estado') || '{}'); var l = norm(e && e.pessoa && e.pessoa.lingua); if (l) return l; } catch (x) { /* sem estado */ }
    try { var tg = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe; var l2 = norm(tg && tg.user && tg.user.language_code); if (l2) return l2; } catch (x) { /* fora do Telegram */ }
    return norm(typeof navigator !== 'undefined' && navigator.language) || 'pt';
  };
  var MSG = {
    pt: ['O FlipKin tropeçou ao abrir: ', 'erro', ' (linha ', '. Feche e abra o app de novo.'],
    en: ['FlipKin stumbled while opening: ', 'error', ' (line ', '. Close and reopen the app.'],
    es: ['FlipKin tropezó al abrir: ', 'error', ' (línea ', '. Cierra y abre la app de nuevo.'],
  };
  addEventListener('error', function (e) {
    try {
      var l = lingua(), m = MSG[l] || MSG.pt;
      var b = document.getElementById('erroApp');
      if (!b) { b = document.createElement('div'); b.id = 'erroApp'; b.style.cssText = 'position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:99;background:#fff8e6;color:#2a1d12;border:2px solid #2a1d12;border-radius:12px;padding:10px 12px;font:600 13px/1.35 system-ui,sans-serif'; (document.body || document.documentElement).appendChild(b); }
      b.textContent = m[0] + ((e && e.message) || m[1]) + (e && e.lineno ? m[2] + e.lineno + ')' : '') + m[3];
    } catch (x) { /* nada */ }
  });
})();
