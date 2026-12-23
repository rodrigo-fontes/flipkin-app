// FlipKin · denunciar um cartucho recebido (Issue #1758). A folha pede o motivo (lista fechada) e, só em "Outro", um texto de 1 a 280 caracteres.
// Quem denuncia deixa de ver o cartucho; a decisão de Ocultar é do dono, no Painel. A tela não promete prazo nem diz se quem enviou é avisado.
import { t } from './textos.js?v=8b1179a';
import { esc } from './ui.js?v=8b1179a';

export const MOTIVOS = ['direito_autoral', 'dados_pessoais', 'ofensivo', 'outro'];
export const TETO_TEXTO = 280;   // o mesmo do servidor (supabase/functions/plataforma/denuncia.ts)

export const novaDenuncia = (entrega) => ({ entrega, motivo: '', texto: '', erro: '', fazendo: false });
const tamanho = (s) => [...String(s || '').trim()].length;

// O que o app manda ao servidor, ou { erro } (chave de app.denuncia.erro.*) sem chamar a rede.
export function corpoDaDenuncia(d) {
  if (!d || !MOTIVOS.includes(d.motivo)) return { erro: 'motivo' };
  if (d.motivo !== 'outro') return { corpo: { entrega: d.entrega, motivo: d.motivo } };
  const n = tamanho(d.texto);
  if (!n || n > TETO_TEXTO) return { erro: 'texto' };
  return { corpo: { entrega: d.entrega, motivo: 'outro', texto: String(d.texto).trim() } };
}

// Resposta do servidor → chave do texto. 'ok' e 'ja' fecham a folha (o cartucho já sumiu da lista); o resto fica na folha.
export function resultadoDaDenuncia(r) {
  if (r && r.ok) return r.ja ? 'ja' : 'ok';
  const e = r && r.erro;
  return e === 'motivo' || e === 'texto' ? 'texto' : e === 'entrega_nao_encontrada' ? 'nao_achou' : e === 'proprio' ? 'proprio' : e === 'muitas_denuncias' ? 'muitas' : 'geral';
}

export const denunciaFolha = (d) => {
  const outro = d.motivo === 'outro', n = tamanho(d.texto);
  return `<h2>${esc(t('app.denuncia.titulo'))}</h2><p class="fraco">${esc(t('app.denuncia.explica'))}</p>
  <div class="seg" role="group" aria-label="${esc(t('app.denuncia.motivo_rotulo'))}" style="flex-direction:column;align-items:stretch">${MOTIVOS.map((k) => `<button class="alvo44" aria-pressed="${d.motivo === k}" data-acao="denuncia_motivo" data-arg="${k}">${esc(t('app.denuncia.motivo.' + k))}</button>`).join('')}</div>
  ${outro ? `<label class="campo"><span class="rot">${esc(t('app.denuncia.texto_rotulo', { n: TETO_TEXTO }))}</span><textarea class="lcdin" data-campo="den_texto" rows="4" maxlength="${TETO_TEXTO}" aria-describedby="denConta">${esc(d.texto)}</textarea>
    <small id="denConta" class="fraco">${esc(t('app.denuncia.contador', { n, max: TETO_TEXTO }))}</small></label>` : ''}
  ${d.erro ? `<p class="hint-erro" role="alert">${esc(t('app.denuncia.erro.' + d.erro))}</p>` : ''}
  <button class="btn perigo cheio" data-acao="denuncia_enviar" ${!d.motivo || d.fazendo ? 'disabled' : ''}>${esc(t('app.denuncia.enviar'))}</button>
  <button class="btn discreto cheio" data-acao="fechar">${esc(t('app.denuncia.cancelar'))}</button>`;
};
