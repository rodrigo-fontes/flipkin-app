// Interrompe a espera e o voo quando a pessoa pula a animação das pilhas.
export function animacaoPilhas(documento, rotulo, reduzir) {
  const controle = new AbortController(), sinal = controle.signal;
  const botao = documento.createElement('button');
  botao.type = 'button';
  botao.className = 'pular-pilhas';
  botao.textContent = rotulo;
  botao.addEventListener('click', () => controle.abort(), { once: true });
  if (reduzir) controle.abort();
  else documento.body.append(botao);

  function aguardar(promessa, cancelar) {
    return new Promise((resolver, rejeitar) => {
      const parar = () => { cancelar(); rejeitar(sinal.reason); };
      sinal.addEventListener('abort', parar, { once: true });
      promessa.then((valor) => {
        sinal.removeEventListener('abort', parar);
        resolver(valor);
      }, (erro) => {
        sinal.removeEventListener('abort', parar);
        rejeitar(erro);
      });
      if (sinal.aborted) parar();
    });
  }

  return {
    iniciar: () => sinal.throwIfAborted(),
    esperar(ms) {
      let timer;
      const tempo = new Promise(resolver => { timer = setTimeout(resolver, ms); });
      return aguardar(tempo, () => clearTimeout(timer));
    },
    voo(animacao) { return aguardar(animacao.finished, () => animacao.cancel()); },
    pulou: (erro) => sinal.aborted && erro === sinal.reason,
    encerrar: () => botao.remove(),
  };
}
