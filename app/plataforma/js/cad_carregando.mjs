// FlipKin · tela de carregamento ao criar a conta (#1157): aparece no botão "Criar minha conta" (passo 4) enquanto o app trabalha.
// Duas histórias: com pet (o ovo chegando com o console) e "só leitura" (a estante sendo arrumada, sem pet nem console).
// Sempre pelo menos 1 s na tela; a partir de 8 s avisa que está demorando (região role=status própria, vazia até lá, para o leitor de tela anunciar); aos 30 s vira erro; com movimento reduzido tudo fica parado (CSS).
// A falha mostra o erro e "Tentar de novo". Puro (sem DOM), para o teste de node.
import { esc } from './ui.js?v=7dd3754';

export const MINIMO_MS = 1000, DEMORA_MS = 8000, TETO_MS = 30000;   // passou do teto, vira erro de rede com "Tentar de novo"

// O ovo (pixel art 16x16 em retângulos) e o console pequeno; as partes que se mexem têm classe para o CSS.
const OVO = `<svg class="cc-ovo" viewBox="0 0 16 20" width="64" height="80" shape-rendering="crispEdges" aria-hidden="true" focusable="false"><g fill="#fdfaf0"><rect x="5" y="1" width="6" height="1"/><rect x="4" y="2" width="8" height="1"/><rect x="3" y="3" width="10" height="3"/><rect x="2" y="6" width="12" height="7"/><rect x="3" y="13" width="10" height="3"/><rect x="4" y="16" width="8" height="1"/><rect x="5" y="17" width="6" height="1"/></g><g fill="#8f82ff"><rect x="5" y="5" width="2" height="2"/><rect x="9" y="8" width="3" height="2"/><rect x="4" y="11" width="2" height="2"/></g><g fill="#2e2b6e"><rect x="6" y="9" width="1" height="1"/><rect x="9" y="12" width="1" height="1"/></g></svg>`;
const CONSOLE = `<svg class="cc-console" viewBox="0 0 24 16" width="72" height="48" shape-rendering="crispEdges" aria-hidden="true" focusable="false"><rect x="1" y="1" width="22" height="14" fill="#e85a3c"/><rect x="3" y="3" width="18" height="7" fill="#c9cfa0"/><rect x="4" y="12" width="3" height="1" fill="#ffd23f"/><rect x="17" y="11" width="2" height="2" fill="#ffd23f"/></svg>`;
const ESTANTE = `<svg class="cc-estante" viewBox="0 0 32 20" width="128" height="80" shape-rendering="crispEdges" aria-hidden="true" focusable="false"><rect x="1" y="9" width="30" height="1" fill="#c9c2ff"/><rect x="1" y="19" width="30" height="1" fill="#c9c2ff"/><rect class="cc-l l1" x="3" y="2" width="3" height="7" fill="#ffd23f"/><rect class="cc-l l2" x="7" y="3" width="3" height="6" fill="#7bd88f"/><rect class="cc-l l3" x="11" y="1" width="3" height="8" fill="#8f82ff"/><rect class="cc-l l4" x="16" y="3" width="3" height="6" fill="#e85a3c"/><rect class="cc-l l5" x="4" y="12" width="3" height="7" fill="#3aa6e8"/><rect class="cc-l l6" x="9" y="13" width="3" height="6" fill="#ffd23f"/><rect class="cc-l l7" x="14" y="11" width="3" height="8" fill="#7bd88f"/></svg>`;

// estado: { pet: bool, demora: bool }
export function htmlCarregando({ pet, demora }, t) {
  const k = pet ? 'pet' : 'leitura';
  // O contêiner não é status nem aria-busy: o h1 recebe o foco (anuncia o título) e só o aviso de demora fica numa região viva própria.
  return `<div class="cc ${pet ? 'cc-pet' : 'cc-leitura'}">
    <div class="cc-palco" aria-hidden="true">${pet ? `${OVO}${CONSOLE}` : ESTANTE}</div>
    <h1 tabindex="-1">${esc(t(`app.cad.carregando.${k}_t`))}</h1><p class="fraco">${esc(t(`app.cad.carregando.${k}_d`))}</p>
    <p class="fraco cc-demora" role="status" aria-live="polite">${demora ? esc(t('app.cad.carregando.demora')) : ''}</p></div>`;
}

// erro: 'rede' (tentar de novo) | 'sessao' (a sessão caiu: só recarregar adianta)
export function htmlErro(erro, t, verificando = false, lingua = 'pt') {
  // Fila do beta (#1254, PR C): diz o que fica guardado, por quanto tempo e como sair. A resposta do servidor é a mesma para todos.
  // #1609: sem "Voltar" ao formulário (que deixava mandar o cadastro de novo): "Verificar de novo" consulta na mesma tela ("Verificando…"),
  // "Entrar com outro e-mail" encerra a sessão local; só "Sair da fila" pede a exclusão no servidor.
  if (erro === 'fila') return `<div class="cc cc-erro" role="group" aria-labelledby="ccErrT" aria-describedby="ccErrD"><h1 id="ccErrT" tabindex="-1">${esc(t('app.fila.titulo'))}</h1>
    <div id="ccErrD"><p class="fraco">${esc(t('app.fila.l1'))}</p><p class="fraco">${esc(t('app.fila.l2'))}</p><p class="fraco">${esc(t('app.fila.l3'))} <a href="https://flipkin.com.br/privacidade.html?lang=${esc(lingua)}" target="_blank" rel="noopener">${esc(t('app.fila.politica'))}</a></p></div>
    <button class="btn cheio" data-acao="cad_fila_verificar"${verificando ? ' disabled aria-disabled="true"' : ''}>${esc(t(verificando ? 'app.convite.verificando' : 'app.convite.de_novo'))}</button>
    <button class="btn discreto cheio" data-acao="cad_fila_trocar">${esc(t('app.convite.sair'))}</button>
    <button class="btn discreto cheio" data-acao="cad_fila_sair">${esc(t('app.fila.sair'))}</button></div>`;
  // Convite com outro e-mail (#1254): o dono ainda não confirmou. Explica e dá saída (verificar de novo ou voltar), nunca fica sem botão.
  if (erro === 'aguardando_confirmacao' || erro === 'recusado') {
    if (erro === 'recusado') return `<div class="cc cc-erro" role="group" aria-labelledby="ccErrT" aria-describedby="ccErrD"><h1 id="ccErrT" tabindex="-1">${esc(t('app.convite.recusado_t'))}</h1><p id="ccErrD" class="fraco">${esc(t('app.convite.recusado'))}</p>
    <button class="btn cheio" data-acao="cad_voltar_erro" data-arg="trocar">${esc(t('app.convite.sair'))}</button></div>`;
    // Aguardando: relógio decorativo, duas linhas curtas e a tranquilização; "Verificar de novo" vira "Verificando…" (e desliga) durante a consulta.
    return `<div class="cc cc-erro" role="group" aria-labelledby="ccErrT" aria-describedby="ccErrD"><div class="cc-relogio" aria-hidden="true"><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div><h1 id="ccErrT" tabindex="-1">${esc(t('app.convite.aguardando_t'))}</h1>
    <div id="ccErrD"><p class="fraco">${esc(t('app.convite.aguardando_l1'))}</p><p class="fraco">${esc(t('app.convite.aguardando_l2'))}</p><p class="fraco">${esc(t('app.convite.aguardando_l3'))}</p></div>
    <button class="btn cheio" data-acao="cad_verificar"${verificando ? ' disabled aria-disabled="true"' : ''}>${esc(t(verificando ? 'app.convite.verificando' : 'app.convite.de_novo'))}</button>
    <button class="btn discreto cheio" data-acao="cad_voltar_erro" data-arg="trocar">${esc(t('app.convite.sair'))}</button></div>`;
  }
  // #2004: o Google trouxe um e-mail que já tem conta (ou que ele não confirmou): diz o caminho certo em vez de "Tentar de novo".
  if (erro === 'conta_existente' || erro === 'google_sem_verificar') {
    const k = erro === 'conta_existente' ? 'app.cad.existente' : 'app.cad.semverificar';
    return `<div class="cc cc-erro" role="group" aria-labelledby="ccErrT" aria-describedby="ccErrD"><h1 id="ccErrT" tabindex="-1">${esc(t(k + '.titulo'))}</h1><p id="ccErrD" class="fraco">${esc(t(erro === 'conta_existente' ? 'app.cad.existente.texto' : 'app.cad.google_sem_verificar'))}</p>
    <button class="btn cheio" data-acao="cad_existente_entrar">${esc(t(erro === 'conta_existente' ? 'app.cad.existente.botao' : 'app.cad.semverificar.botao'))}</button></div>`;
  }
  const sessao = erro === 'sessao';
  return `<div class="cc cc-erro" role="group" aria-labelledby="ccErrT" aria-describedby="ccErrD"><h1 id="ccErrT" tabindex="-1">${esc(t('app.cad.carregando.erro_t'))}</h1><p id="ccErrD" class="fraco">${esc(t(sessao ? 'app.cad.carregando.erro_sessao' : 'app.cad.carregando.erro_d'))}</p>
    <button class="btn cheio" data-acao="${sessao ? 'cad_recarregar' : 'cad_fim'}">${esc(t(sessao ? 'app.cad.carregando.recarregar' : 'app.cad.carregando.tentar'))}</button>
    ${sessao ? '' : `<button class="btn discreto cheio" data-acao="cad_voltar_erro">${esc(t('app.geral.voltar'))}</button>`}</div>`;
}

// Espera o que falta para completar o mínimo de tela (para o carregamento não piscar).
export const faltaParaMinimo = (inicio, agora = Date.now()) => Math.max(0, MINIMO_MS - (agora - inicio));

// O resultado de uma sessão antiga não fecha o diálogo de outra conta.
export async function salvarAceite(el, t, salvar, fechar) {
  if (!el) return;
  const marca = el.querySelector('[data-campo="aceite_marca"]');
  const botao = el.querySelector('[data-acao="aceite_ok"]');
  const estado = el.querySelector('#aceiteEstado');
  if (botao.disabled || !marca.checked) return;
  marca.disabled = botao.disabled = true;
  botao.setAttribute('aria-busy', 'true');
  estado.classList.add('so-leitor');
  estado.textContent = botao.textContent = t('app.senha.salvando');
  try { await salvar(); }
  catch {
    if (!botao.isConnected) return;
    marca.disabled = false;
    botao.disabled = !marca.checked;
    botao.removeAttribute('aria-busy');
    botao.textContent = t('app.espera.tentar');
    estado.classList.remove('so-leitor');
    estado.textContent = t('app.aceite.falhou');
    botao.focus();
    return;
  }
  if (botao.isConnected) fechar();
}
