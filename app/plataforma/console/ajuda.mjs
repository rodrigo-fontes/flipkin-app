const abrir = document.getElementById('ajudaConsoleAbrir');
const dialogo = document.getElementById('ajudaConsole');
const titulo = document.getElementById('ajudaConsoleTitulo');
const sair = document.getElementById('ajudaConsoleSair');
const estado = document.getElementById('ajudaConsoleEstado');
const tentar = document.getElementById('ajudaConsoleTentar');
const guia = document.getElementById('ajudaConsoleGuia');
const rever = document.getElementById('ajudaConsoleRever');
const catalogos = new Map();
const pastaTextos = new URL('../../../textos/', import.meta.url);

function carregar(lingua) {
  if (!catalogos.has(lingua)) {
    const url = new URL(lingua + '.json', pastaTextos);
    catalogos.set(lingua, fetch(url, { cache: 'no-cache' }).then(async (resposta) => {
      if (!resposta.ok) throw new Error('Catálogo indisponível');
      const dados = await resposta.json();
      const catalogo = dados.app.console.ajuda;
      if (catalogo && document.title === '[TESTE] FlipKin') catalogo.controles = catalogo.controles.split('\n').map(linha => linha.includes('ON/OFF') ? dados.console.ajuda_off : linha).join('\n');
      if (!catalogo) throw new Error('Guia indisponível');
      return catalogo;
    }).catch((erro) => {
      catalogos.delete(lingua);
      throw erro;
    }));
  }
  return catalogos.get(lingua);
}

function secao(texto) {
  const [rotulo, ...itens] = texto.split('\n');
  const grupo = document.createElement('section');
  const cabecalho = document.createElement('h3');
  cabecalho.textContent = rotulo;
  const lista = document.createElement('ul');
  for (const item of itens) {
    const linha = document.createElement('li');
    linha.textContent = item;
    lista.append(linha);
  }
  grupo.append(cabecalho, lista);
  return grupo;
}

async function mostrarGuia() {
  const lingua = window.linguaConsole();
  guia.replaceChildren();
  titulo.textContent = window.tr('AJUDA');
  sair.textContent = window.tr('Esconder');
  estado.textContent = window.tr('Carregando…');
  tentar.hidden = true;
  try {
    const textos = await carregar(lingua);
    if (!dialogo.open || lingua !== window.linguaConsole()) return;
    titulo.textContent = textos.titulo;
    sair.textContent = textos.sair;
    guia.replaceChildren(...['controles', 'voz', 'audios', 'ajustes'].map((chave) => secao(textos[chave])));
    if (rever && textos.rever && window.parent !== window) { rever.hidden = false; rever.textContent = textos.rever; }
    else if (rever) rever.hidden = true;
    estado.textContent = '';
  } catch {
    if (!dialogo.open || lingua !== window.linguaConsole()) return;
    if (rever) rever.hidden = true;
    estado.textContent = window.tr('Sem conexão. Confira a internet e tente de novo.');
    tentar.hidden = false;
  }
}
rever?.addEventListener('click', () => {
  dialogo.close();
  window.parent.postMessage({ tipo: 'flipkin-guia-console' }, location.origin);
});

abrir.addEventListener('click', () => {
  dialogo.showModal();
  dialogo.scrollTop = 0;
  mostrarGuia();
});
dialogo.addEventListener('keydown', (evento) => evento.stopPropagation());
dialogo.addEventListener('close', () => abrir.focus());
tentar.addEventListener('click', () => {
  sair.closest('button').focus();
  mostrarGuia();
});
const observarIdioma = new MutationObserver(() => {
  if (dialogo.open) mostrarGuia();
});
observarIdioma.observe(document.documentElement, { attributeFilter: ['lang'] });
