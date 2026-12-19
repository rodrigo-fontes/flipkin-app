// Campo de código em casas (#1836): um input real invisível por cima de N casas, agrupadas com hífen.
// Serve ao pareamento do Wing e ao "Receber cartucho por código" (ambos com 8 caracteres, 4+4).
import { esc } from './ui.js?v=87baad1';

export const normalizarCodigo = (valor) => String(valor ?? '').toUpperCase().replace(/[\s-]/g, '');

export function campoCodigoHtml({ id = '', campo = '', nome = '', valor = '', tamanho = 8, grupo = 4, desativado = false, erroId = '', descricaoId = '', invalido = false, rotulo = '' } = {}) {
  const v = normalizarCodigo(valor).slice(0, tamanho);
  const atual = Math.min(v.length, tamanho - 1);
  const casas = Array.from({ length: tamanho }, (_, i) => (i > 0 && i % grupo === 0 ? '<span class="wing-codigo-traco">-</span>' : '') +
    `<span class="wing-codigo-casa${i === atual ? ' atual' : ''}">${esc(v[i] || '')}</span>`).join('');
  const colunas = Array.from({ length: Math.ceil(tamanho / grupo) }, (_, g) => `repeat(${Math.min(grupo, tamanho - g * grupo)},minmax(0,1fr))`).join(' auto ');
  return `<span class="wing-codigo-entrada" data-codigo-campo data-tamanho="${tamanho}">
    <input${id ? ` id="${esc(id)}"` : ''}${campo ? ` data-campo="${esc(campo)}"` : ''}${nome ? ` name="${esc(nome)}"` : ''} value="${esc(v)}" maxlength="${tamanho * 2}" inputmode="text" autocapitalize="characters" autocomplete="off" spellcheck="false"${rotulo ? ` aria-label="${esc(rotulo)}"` : ''}${invalido || erroId ? ' aria-invalid="true"' : ''}${erroId || descricaoId ? ` aria-describedby="${esc([erroId, descricaoId].filter(Boolean).join(' '))}"` : ''}${desativado ? ' disabled' : ''}>
    <span class="wing-codigo-casas" aria-hidden="true" style="grid-template-columns:${colunas}">${casas}</span></span>`;
}

// Normaliza o valor do input (digitado ou colado) e repinta as casas. Devolve o código.
export function sincronizarCampoCodigo(input) {
  const tamanho = Number(input.closest('[data-codigo-campo]')?.dataset.tamanho) || 8;
  const codigo = normalizarCodigo(input.value).slice(0, tamanho);
  if (input.value !== codigo) {
    const cursor = normalizarCodigo(input.value.slice(0, input.selectionStart ?? input.value.length)).length;
    input.value = codigo;
    input.setSelectionRange?.(Math.min(cursor, codigo.length), Math.min(cursor, codigo.length));
  }
  const atual = Math.min(input.selectionStart ?? codigo.length, tamanho - 1);
  input.parentElement.querySelectorAll('.wing-codigo-casa').forEach((casa, i) => {
    casa.textContent = codigo[i] || '';
    casa.classList.toggle('atual', i === atual);
  });
  const enviar = input.form?.querySelector('[type="submit"]');
  if (enviar && input.form.dataset.acaoForm) enviar.disabled = codigo.length < tamanho;
  const dica = input.form?.querySelector('#wingDica');
  if (dica) dica.textContent = dica.textContent.replace(/\d+/, String(codigo.length));
  return codigo;
}
