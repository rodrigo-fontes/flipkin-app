// Tela de boot do console (#1250): ligar, desligar, reset e troca de cartucho, em pixels no LCD.
// Só a máquina de estados e o desenho do #boot; quem chama entrega a gravação (promessa), o pet e o som.
(function (g) {
  var ESPERA_LONGA = 5000;
  // barra = quando começa e quando enche; pet = quanto dura depois da gravação confirmada.
  var TEMPOS = { primeira: { ini: 800, cheia: 2400, pet: 1100 }, ligar: { ini: 0, cheia: 900, pet: 450 },
    desligar: { ini: 0, cheia: 900, pet: 450 }, reset: { ini: 0, cheia: 900, pet: 450 }, cartucho: { ini: 0, cheia: 900, pet: 450 } };
  var GRAVA = { primeira: 1, ligar: 1, desligar: 1 };   // só o switch tem gravação; reset e cartucho são leitura
  function criarBoot(o) {
    var el = o.el, q = function (s) { return el.querySelector(s); };
    var txt = q('.boot-txt'), denovo = q('.boot-de-novo'), quadrados = el.querySelectorAll('.boot-barra i');
    var cv = q('canvas'), agora = o.agora || function () { return Date.now(); };
    var atual = null, relogio = null;
    function texto(t, alerta) {
      var s = o.tr(t);
      if (txt.textContent === s) return;
      txt.setAttribute('role', alerta ? 'alert' : 'status');
      txt.textContent = s;
    }
    function pintar() {
      var a = atual; if (!a || a.erro) return;
      var T = TEMPOS[a.motivo], t = agora() - a.t0, calmo = o.calmo();
      var n = Math.max(0, Math.min(4, Math.floor(4 * (t - T.ini) / (T.cheia - T.ini))));
      if (a.ok !== true) n = Math.min(n, 3);
      for (var i = 0; i < quadrados.length; i++) quadrados[i].classList.toggle('on', i < n);
      if (a.ok === true && t >= T.cheia && a.pet === null) a.pet = t;
      var p = a.pet === null ? 0 : Math.min(1, (t - a.pet) / T.pet);
      var desce = a.motivo === 'desligar';
      if (desce) o.pet(cv, 1, calmo ? 0 : p);
      else o.pet(cv, calmo ? (a.pet === null ? 0 : 1) : p, 0);
      el.classList.toggle('fase-logo', t < T.ini);
      if (p >= 1) {
        if (a.motivo === 'primeira' && !a.pulado) { el.classList.add('pronto'); texto('TOQUE PARA COMEÇAR'); return; }
        return fechar();
      }
      if (a.ok !== true && t >= ESPERA_LONGA) texto('Esse cartucho está pedindo um sopro. Ainda estou tentando; é só esperar um pouco.');
      else if (a.ok === null && t >= T.cheia && GRAVA[a.motivo]) texto('Gravando…');
      else texto(desce ? 'Desligando…' : 'ABRINDO O CARTUCHO');
    }
    function falhou() {
      atual.erro = true;
      clearInterval(relogio);
      el.classList.add('erro'); el.classList.remove('fase-logo');
      txt.textContent = '';
      texto('Não consegui gravar. Confira a internet e tente de novo.', true);
      denovo.textContent = o.tr('Tentar de novo');
      denovo.hidden = false; denovo.focus({ preventScroll: true });
    }
    function rodar(repetindo) {
      var a = atual;
      a.t0 = agora(); a.ok = null; a.erro = false; a.pet = null; a.pulado = false;
      el.classList.remove('erro', 'pronto'); denovo.hidden = true;
      clearInterval(relogio); relogio = setInterval(pintar, 50);
      pintar();
      var vez = a.vez = (a.vez || 0) + 1;
      var responde = function (ok) {
        if (atual !== a || a.vez !== vez) return;
        a.ok = ok !== false;
        if (!a.ok) return falhou();
        if (a.pulado) return fechar();
        pintar();
      };
      Promise.resolve(a.gravar ? a.gravar(!!repetindo) : true).then(responde, function () { responde(false); });
    }
    function fechar() {
      var a = atual; if (!a) return;
      atual = null; clearInterval(relogio);
      el.hidden = true; el.classList.remove('erro', 'pronto', 'fase-logo');
      o.aoMudar(false);
      if (a.depois) a.depois(a.ok);
    }
    denovo.addEventListener('click', function (e) { e.stopPropagation(); if (atual && atual.erro) rodar(true); });
    var api = {
      abrir: function (p) {
        if (atual) fechar();
        atual = { motivo: p.motivo, gravar: p.gravar, depois: p.depois };
        el.hidden = false; el.dataset.motivo = p.motivo;
        el.classList.toggle('calmo', !!o.calmo());
        o.aoMudar(true);
        if (o.som) o.som(p.motivo === 'desligar');
        rodar(false);
      },
      ativo: function () { return !!atual; },
      // Toque, A, Enter ou Espaço: fecha, mas só depois que a gravação terminar. No erro não faz nada (há o botão).
      pular: function () {
        if (!atual || atual.erro) return;
        atual.pulado = true;
        if (atual.ok === true) fechar();
      },
      voltar: function () { if (!atual) return; if (atual.erro) fechar(); else api.pular(); },   // B e Esc
      pintar: pintar,
    };
    q('.boot-pular').addEventListener('click', function () { api.pular(); });
    return api;
  }
  g.criarBoot = criarBoot;
})(typeof window !== 'undefined' ? window : globalThis);
