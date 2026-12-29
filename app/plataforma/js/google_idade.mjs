// #2408: só a hora, consumida uma vez até se a volta falhar ou for cancelada.
const chave = 'fk_google_18';
export function consumirMaior(armazem, agora = Date.now()) {
  try {
    const hora = armazem.getItem(chave);
    armazem.removeItem(chave);
    return /^\d+$/.test(hora) && hora > 0 && agora >= hora && agora - hora < 900000;
  } catch { return false; }
}

export function marcarMaior(armazem) {
  try { armazem.setItem(chave, String(Date.now())); return true; }
  catch { return false; }
}

// A autorização pertence só à pergunta desta volta. Não entra no estado serializável do app.
let voltas = new WeakMap();
globalThis.addEventListener?.('pagehide', () => { voltas = new WeakMap(); });

export function perguntarNaVolta(c, { banco, sessao }) {
  Object.assign(c, { etapa: 'google', semConta: true });
  voltas.set(c, { banco, access_token: sessao.access_token });
}

export function acoesGoogle({ V, abrirCadastro, $, aviso, t, acoes, googleMenor, armazem = globalThis.localStorage }) {
  return {
    cad_google_criar: () => {
      Object.assign(V.cad, { etapa: 'google', idadeEntrada: V.menorDeclarado ? 'menor' : null });
      abrirCadastro();
      $('#cad h1')?.focus();
    },
    cad_google_voltar: () => {
      voltas.delete(V.cad);
      Object.assign(V.cad, { etapa: null, semConta: false });
      abrirCadastro();
      $('#cad [data-alvo="entrar_google"]')?.focus();
    },
    cad_google_idade: async (a) => {
      const c = V.cad;
      if (c?.etapa !== 'google' || c.idadeEntrada === 'menor' || !['adulto', 'menor'].includes(a)) return;
      if (a === 'menor' || V.menorDeclarado) {
        consumirMaior(armazem);
        const volta = voltas.get(c);
        voltas.delete(c);
        acoes().cad_idade_entrada('menor');
        if (a !== 'menor' || !volta) return;
        try {
          if (await googleMenor(volta)) return;
        } catch { /* Rede ou recusa do servidor. Não afirmar que a conta foi apagada. */ }
        if (V.cad === c && c.etapa === 'google') aviso(t('app.cad.menor_falhou'), 'erro');
        return;
      }
      if (!marcarMaior(armazem)) return aviso(t('app.cad.google_falhou'), 'erro');
      voltas.delete(c);
      const botoes = document.querySelectorAll('#cad [data-acao="cad_google_idade"]');
      botoes.forEach(b => b.disabled = true);
      aviso(t('app.conexao.conectando'));
      window.addEventListener('pageshow', () => {
        consumirMaior(armazem);
        botoes.forEach(b => b.disabled = false);
      }, { once: true });
      acoes().cad_google();
    },
  };
}
