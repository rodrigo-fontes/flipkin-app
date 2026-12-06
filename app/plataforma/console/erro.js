// FlipKin · console: se algo quebrar na abertura, mostra o erro na tela (em vez de uma tela vazia). Tirado do index.html (#254).
// Se algo quebrar na abertura, mostra o erro na tela (em vez de uma tela vazia) para dar para consertar.
addEventListener('error', (e) => {
  try {
    let b = document.getElementById('erroApp');
    if (!b) { b = document.createElement('div'); b.id = 'erroApp'; b.style.cssText = 'position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:99;background:#fff8e6;color:#2a1d12;border:2px solid #2a1d12;border-radius:12px;padding:10px 12px;font:600 13px/1.35 system-ui,sans-serif'; (document.body || document.documentElement).appendChild(b); }
    b.textContent = 'O FlipKin tropeçou ao abrir: ' + (e.message || 'erro') + (e.lineno ? ' (linha ' + e.lineno + ')' : '') + '. Mande um print para o Claude. Feche e abra o app de novo.';
  } catch (x) { /* nada */ }
});
