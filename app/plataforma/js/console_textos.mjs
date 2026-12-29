// #2795: o iframe do console pode pedir os catálogos antes de o app terminar a carga.
// Guarda o pedido e responde quando o catálogo da língua pedida chega; nunca responde vazio.
import { catalogosCarregados, aoCarregarCatalogo } from './textos.js?v=7a681bc';

export function compartilhadorTextos(responder = (destino, catalogos) => {
  destino.postMessage({ tipo: 'flipkin-textos', catalogos }, location.origin);
}) {
  const espera = [];
  const entregar = (destino, lingua) => {
    const cats = catalogosCarregados();
    if (!Object.keys(cats).length || (lingua && !cats[lingua])) return false;
    responder(destino, cats);
    return true;
  };
  aoCarregarCatalogo(() => {
    for (let i = 0; i < espera.length; ) {
      if (entregar(espera[i].destino, espera[i].lingua)) espera.splice(i, 1);
      else i++;
    }
  });
  return (destino, lingua) => {
    if (entregar(destino, lingua)) return true;
    if (!espera.some((x) => x.destino === destino)) espera.push({ destino, lingua });
    return false;
  };
}
