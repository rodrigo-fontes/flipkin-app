// FlipKin · painel do administrador (#652). Página só do dono: o servidor confere o e-mail (ação `admin`); aqui só desenha.
// Usa a mesma sessão do app (entrar no app primeiro). Atualiza sozinho: ping a cada 10 s, o painel a cada 60 s.
import { icoSecao, icoSeta } from './admin_icones.mjs?v=7eaf03b';
import * as C from './conta.js?v=7eaf03b';
import { painelAdmin, convitesAdmin, BANCOS } from './banco.js?v=7eaf03b';
import { carregarTextos, t, linguaAtual } from './textos.js?v=7eaf03b';
import { secaoConvites, secaoFila, EMAIL_OK, POR_PAGINA_CONVITES } from './convites_vis.mjs?v=7eaf03b';
import { dataCurta } from './convites_vis.mjs?v=7eaf03b';
import { esc, num, pct, bytes, reais, dataHora, haQuanto, estatPing, estadoPing, ROTULO_ESTADO, barras, linha, hbarras, funil, coortes, tabelaSerie, csv, paisAutorSecao, nomePaisPt, AVISO_PAIS, grupo, kpi, kpiEstado, listaBarras } from './admin_vis.mjs?v=7eaf03b';
import { CODIGOS_PAIS } from './paises.mjs?v=7eaf03b';
import { TELAS } from './ajuda.mjs?v=7eaf03b';
import { carregarModeracao, ligarModeracao } from './admin_moderacao.js?v=7eaf03b';
import { pausarDePessoas } from './admin_denuncias.js?v=7eaf03b';
import { fecharDialogo } from './admin_dialogo.mjs?v=7eaf03b';
import { E as ENV, celula as celulaEnvio, abrirLiberar, htmlAviso as avisoEnvio, nomeDe } from './admin_envio.js?v=7eaf03b';
import { usoActions } from './admin_actions.mjs?v=7eaf03b';
import { logoHtml } from '../marca/logo.mjs?v=7eaf03b';
import { secaoMarcaAdmin, copiarTexto } from './admin_presskit.mjs?v=7eaf03b';
import { montarEstudioERelease } from './admin_estudio.mjs?v=7eaf03b';

const $ = (s) => document.querySelector(s);
$('#marca-logo').innerHTML = logoHtml('sem_lema', { lado: true });   // a mesma logo do app (#1066): nome inclinado e quatro barras
const acesso = C.lerSessao();   // só a sessão do login: a chave antiga do app não abre o painel (#2370)
if (acesso && acesso.sessao) acesso.renovar = () => C.renovar(acesso);
const estado = { pessoasAberta: false, trintaAberto: false, painel: null, gasto: null, pings: [], servidorMs: [], redeMs: [], authMs: [], pessoas: null, pessoasErro: false, pessoasCarregando: false, pessoasPendente: false, pessoasSeq: 0, busca: '', pag: 0, erro: null,
  pais: { busca: '', obras: null, escolha: {}, salvando: {}, aviso: '', carregando: false } };   // país do autor (#816)
const POR_PAGINA = 25;
const cv = { itens: [], total: 0, carregando: true, erro: false, semPermissao: false, email: '', nome: '', enviando: false, confirmar: false, msg: null, dialogo: null, agindoId: null, ajuda: false };   // convites (#1048)
const fl = { itens: [], total: 0, carregando: true, erro: false, agindoId: null, msg: null };   // fila do beta (#1254)
const estadoMarca = { sub: 'estudio', linguaBio: 'pt' };
let pecasMod = null;   // o Estúdio de Criação (#1357) traz as letras em curvas dos modelos: só carrega quando a pessoa abre

const chamar = (valor) => painelAdmin(acesso, valor);
const semAcesso = (e) => !!(e && (e.codigo === 'acao' || e.status === 403));

const cauda = (v) => (v.length ? v[v.length - 1] : null);
const resumo = (st) => (!st.n ? '' : st.p95 == null ? t('app.adm.r_max', { med: num(Math.round(st.mediana)), max: num(Math.round(st.max)), n: st.n }) : t('app.adm.r_p95', { med: num(Math.round(st.mediana)), p95: num(Math.round(st.p95)), n: st.n }));
function saude() {   // só o miolo: o ping redesenha este bloco sem mexer no resto da página
  const u = cauda(estado.pings), bn = cauda(estado.servidorMs), rd = cauda(estado.redeMs), au = cauda(estado.authMs);
  const st = estadoPing(u, bn), p = estado.painel && estado.painel.banco;
  const f = (x) => (x == null || !Number.isFinite(x) ? '—' : `${num(Math.round(x))} ms`);
  return `<h2>${icoSecao('saude')}${esc(t('app.adm.s_titulo'))}</h2><div class="malha faixas">
    ${kpiEstado(t('app.adm.s_servidor'), st, estado.erro || t('app.adm.s_medido'))}
    ${kpi(t('app.adm.s_total'), f(u), resumo(estatPing(estado.pings)))}
    <div class="cartao duplo com-linha"><p class="legenda">${esc(t('app.adm.s_grafico'))}</p>${linha(estado.pings)}</div>
    ${kpi(t('app.adm.s_rede'), f(rd), resumo(estatPing(estado.redeMs)) || t('app.adm.s_rede_sub'))}
    ${kpi(t('app.adm.s_funcao'), f(au), resumo(estatPing(estado.authMs)) || t('app.adm.s_funcao_sub'))}
    ${kpi(t('app.adm.s_banco'), f(bn), resumo(estatPing(estado.servidorMs)) || t('app.adm.s_banco_sub'))}
    ${kpi(t('app.adm.s_bd'), p ? `Postgres ${p.versao}` : '—', p ? t('app.adm.s_ligado', { quando: haQuanto(p.ligado_desde) }) : '', 'texto')}
  </div>`;
}
function visaoGeral(p) {
  const pe = p.pessoas, at = p.atividade, cs = p.consentimentos || {};
  return `<section><h2>${icoSecao('visao')}${esc(t('app.adm.v_pessoas'))}</h2><div class="malha faixas">
    ${kpi(t('app.adm.k_cadastradas'), num(pe.total), t('app.adm.k_cadastradas_sub', { hoje: num(pe.novas_hoje), d7: num(pe.novas_7d), d30: num(pe.novas_30d) }))}
    ${kpi(t('app.adm.k_espera'), num(p.lista_espera.total), t('app.adm.k_espera_sub', { n: num(p.lista_espera.novos_7d) }))}
    ${kpi(t('app.adm.k_telegram'), pct(pe.com_telegram, pe.total), t('app.adm.k_telegram_sub', { n: num(pe.com_telegram) }))}
    ${kpi(t('app.adm.k_menores'), num(pe.menores), t('app.adm.k_menores_sub'))}
    ${kpi(t('app.adm.k_leram_hoje'), num(at.leu_hoje), t('app.adm.k_leram_hoje_sub', { d7: num(at.leu_7d), d30: num(at.leu_30d) }))}
    ${kpi(t('app.adm.k_entraram'), num(at.entrou_24h), t('app.adm.k_entraram_sub', { d7: num(at.entrou_7d), d30: num(at.entrou_30d) }))}
    ${kpi(t('app.adm.k_adesao'), pct(at.leu_7d, pe.total), t('app.adm.k_adesao_sub', { a: num(at.leu_7d), b: num(pe.total) }))}
    ${kpi(t('app.adm.k_fixacao'), pct(at.leu_hoje, at.leu_30d), t('app.adm.k_fixacao_sub'))}
  </div></section>
  <section><h2>${icoSecao('habito')}${esc(t('app.adm.v_habito'))}</h2><div class="malha">
    <div class="cartao meio"><p class="legenda">${esc(t('app.adm.v_funil_leg'))}</p>${listaBarras(funil(p.funil))}</div>
    <div class="cartao meio"><p class="legenda">${esc(t('app.adm.u_linguas'))}</p>${listaBarras(hbarras([{ rotulo: 'Português', valor: pe.pt }, { rotulo: 'English', valor: pe.en }, { rotulo: 'Español', valor: pe.es }, { rotulo: t('app.adm.u_voz'), valor: cs.voz || 0 }, { rotulo: t('app.adm.u_ia'), valor: cs.ia || 0 }, { rotulo: t('app.adm.u_memoria'), valor: cs.memoria || 0 }], { cor: 'var(--lc)' }), { fioApos: 3 })}</div>
    <div class="cartao cheio"><p class="legenda" style="margin-bottom:6px">${esc(t('app.adm.v_ret_leg'))}</p>${coortes(p.coortes)}</div>
  </div></section>
  <section><details class="mais" id="trinta"${estado.trintaAberto ? ' open' : ''}><summary id="trinta-abrir"><h2>${icoSecao('trinta')}${esc(t('app.adm.v_30'))}</h2><span class="gaveta-acao"><span class="se-fechada">${esc(t('convites_admin.ver_mais'))}</span><span class="se-aberta">${esc(t('console.esconder'))}</span>${icoSeta()}</span></summary><div class="malha">
    <div class="cartao terco"><p class="legenda">${esc(t('app.adm.g_cadastros_dia'))}</p>${barras(p.serie_30d, 'cadastros', { rotulo: t('app.adm.u_cadastros'), alta: true })}${tabelaSerie(p.serie_30d, [['cadastros', t('app.adm.c_cadastros')], ['leram', t('app.adm.c_leram')], ['leituras', t('app.adm.c_registros')], ['paginas', t('app.adm.c_paginas')]])}</div>
    <div class="cartao terco"><p class="legenda">${esc(t('app.adm.g_leram_dia'))}</p>${barras(p.serie_30d, 'leram', { cor: 'var(--lc)', rotulo: t('app.adm.u_pessoas'), alta: true })}</div>
    <div class="cartao terco"><p class="legenda">${esc(t('app.adm.g_paginas_dia'))}</p>${barras(p.serie_30d, 'paginas', { cor: 'var(--az)', rotulo: t('app.adm.u_paginas'), alta: true })}</div></div></details></section>`;
}
function uso(p) {
  const c = p.conteudo, o = p.origem_leituras_30d || {}, at = p.atividade;
  const lista = Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ rotulo: k, valor: v }));
  return `<section><h2>${icoSecao('uso')}${esc(t('app.adm.u_titulo'))}</h2><div class="malha faixas">
    ${kpi(t('app.adm.k_livros'), num(c.livros), t('app.adm.k_livros_sub', { n: num(c.obras) }))}${kpi(t('app.adm.k_roteiros'), num(c.roteiros), t('app.adm.k_roteiros_sub', { n: num(c.cartuchos_com_encarte) }))}
    ${kpi(t('app.adm.k_registros'), num(c.leituras))}${kpi(t('app.adm.k_paginas'), num(at.paginas_7d), t('app.adm.k_paginas_sub', { n: num(at.leituras_7d) }))}
    ${kpi(t('app.adm.k_notas'), num(c.notas + c.citacoes), t('app.adm.k_notas_sub', { notas: num(c.notas), cit: num(c.citacoes), voz: num(c.notas_voz) }), 'k3 largo-cel')}
    ${kpi(t('app.adm.k_conquistas'), num(c.conquistas), '', 'k3')}${kpi(t('app.adm.k_cartuchos'), num(c.cartuchos_enviados), t('app.adm.k_cartuchos_sub', { n: num(c.cartuchos_aceitos) }), 'k3')}
    <div class="cartao cheio"><p class="legenda">${esc(t('app.adm.u_origem'))}</p>${lista.length ? listaBarras(hbarras(lista)) : `<p class="fraco sem-itens" style="margin-top:6px">${esc(t('app.adm.u_sem_reg'))}</p>`}</div></div></section>`;
}
function usoIa(p) {
  const ia = p.ia;
  return `<section><h2>${icoSecao('ia')}${esc(t('app.adm.i_titulo'))}</h2><div class="malha">${kpi(t('app.adm.i_custo'), reais(ia.custo_mes_centavos), '', 'terco-tab largo-cel')}${kpi(t('app.adm.i_audios'), num(ia.audios_7d), '', 'terco-tab')}${kpi(t('app.adm.i_fotos'), num(ia.fotos_7d), '', 'terco-tab')}
    <div class="cartao cheio-tab"><p class="legenda">${esc(t('app.adm.i_custo_dia'))}</p>${barras(ia.serie_14d, 'centavos', { cor: 'var(--coral)', rotulo: t('app.adm.u_centavos') })}</div></div></section>`;
}
function usoBanco(p) {
  const bc = p.banco;
  return `<section><h2>${icoSecao('banco')}${esc(t('app.adm.s_bd'))}</h2><div class="malha faixas">
    ${kpi(t('app.adm.b_tamanho'), bytes(bc.tamanho_bytes))}${kpi(t('app.adm.b_conexoes'), `${num(bc.conexoes)} / ${num(bc.conexoes_max)}`, t('app.adm.b_do_limite', { pct: pct(bc.conexoes, bc.conexoes_max) }))}${kpi(t('app.adm.b_cache'), bc.cache_hit == null ? '—' : String(bc.cache_hit).replace('.', ',') + '%', t('app.adm.b_cache_sub'))}${kpi(t('app.adm.b_ligado_desde'), dataHora(bc.ligado_desde), haQuanto(bc.ligado_desde), 'texto')}
    <div class="cartao cheio"><p class="legenda">${esc(t('app.adm.b_tabelas'))}</p>${listaBarras(hbarras(bc.maiores_tabelas.map((tb) => ({ rotulo: tb.tabela, valor: tb.bytes, texto: t('app.adm.b_linhas', { tam: bytes(tb.bytes), n: num(tb.linhas) }) })), { cor: 'var(--az)' }), { duas: true })}</div></div></section>`;
}
function hoje() {   // só junta o que já existe: fila, convites, cadastros de 7 dias e o estado do banco
  const p = estado.painel, st = estadoPing(cauda(estado.pings), cauda(estado.servidorMs));
  const n = (x, ok) => (ok ? num(x) : '—');
  return `<section id="hoje">${grupo(t('app.adm.h_titulo'))}<div class="malha faixas">
    ${kpi(t('app.adm.h_fila'), n(fl.total, !fl.carregando && !fl.erro))}${kpi(t('app.adm.h_convites'), n(cv.total, !cv.carregando && !cv.erro))}
    ${kpi(t('app.adm.h_cadastros'), p ? num(p.pessoas.novas_7d) : '—')}${kpiEstado(t('app.adm.h_banco'), st)}
  </div></section>`;
}
function desenharHoje() { const e = $('#hoje-raiz'); if (e) e.innerHTML = hoje(); }
function pessoas() {
  const d = estado.pessoas, ocupado = !!(estado.pessoasCarregando || estado.pessoasPendente);
  const total = d ? d.total : 0, de = total ? estado.pag * POR_PAGINA + 1 : 0, ate = Math.min(total, (estado.pag + 1) * POR_PAGINA);
  const linhas = (d ? d.itens : []).map((x) => `<tr><td><b>${esc(x.nome || t('app.adm.p_sem_nome'))}</b>${x.apelido ? `<br><span class="fraco">@${esc(x.apelido)}</span>` : ''}${celulaEnvio(x, ocupado)}</td><td>${esc(x.email || '—')}<br><span class="fraco">${esc(x.provedor || '')}</span></td>
    <td>${esc(dataHora(x.criado_em))}<br><span class="fraco">${esc(haQuanto(x.criado_em))}</span></td><td>${esc(dataHora(x.ultimo_acesso))}<br><span class="fraco">${esc(haQuanto(x.ultimo_acesso))}</span></td>
    <td><span class="chip">${esc(String(x.lingua || '').toUpperCase())}</span></td><td class="num">${num(x.livros)}</td><td class="num">${num(x.roteiros)}</td><td class="num">${num(x.leituras)}</td><td>${esc(x.ultima_leitura ? String(x.ultima_leitura).replace(/^\d\d(\d\d)-(\d\d)-(\d\d).*/, '$3/$2/$1') : '—')}</td><td>${x.telegram ? esc(t('app.adm.p_sim')) : '—'}</td></tr>`).join('');
  const aberta = estado.pessoasAberta;
  const cab = `<h2 class="gaveta"><button type="button" id="pessoas-abrir" aria-expanded="${aberta ? 'true' : 'false'}" aria-controls="pessoas-lista"><span>${icoSecao('pessoas')}${esc(t('app.adm.p_titulo'))}</span><span class="gaveta-acao">${esc(t(aberta ? 'app.adm.p_fechar' : 'app.adm.p_abrir', { n: num(total) }))}${icoSeta()}</span></button></h2>`;
  if (!aberta) return `<section id="pessoas-sec">${cab}</section>`;
  const corpo = estado.pessoasErro
    ? `<div class="aviso erro" role="alert"><p>${esc(t('app.adm.p_erro'))}</p><button type="button" class="btn" id="pessoas-tentar">${esc(t('app.adm.p_tentar'))}</button></div>`
    : `<div class="rolagem"><table><thead><tr>${['pessoa', 'email', 'cadastro', 'acesso', 'lingua', 'livros', 'roteiros', 'leituras', 'ultima', 'telegram'].map((k) => `<th${['livros', 'roteiros', 'leituras'].includes(k) ? ' class="num"' : ''}>${esc(t('app.adm.p_h_' + k))}</th>`).join('')}</tr></thead>
    <tbody>${linhas || `<tr><td colspan="10" class="fraco">${esc(d && !ocupado ? t('app.adm.p_ninguem') : t('app.adm.carregando'))}</td></tr>`}</tbody></table></div>
    <div class="pag"><span class="fraco">${total ? esc(t('app.adm.p_faixa', { de: num(de), ate: num(ate), total: num(total) })) : ''}</span><button class="btn discreto" id="ant" ${estado.pag && !ocupado ? '' : 'disabled'}>${esc(t('app.adm.p_ant'))}</button><button class="btn discreto" id="prox" ${ate < total && !ocupado ? '' : 'disabled'}>${esc(t('app.adm.p_prox'))}</button></div>`;
  return `<section id="pessoas-sec">${cab}<div class="cartao" id="pessoas-lista"${ocupado ? ' aria-busy="true"' : ''}><div class="busca"><input type="search" id="busca" placeholder="${esc(t('app.adm.p_busca'))}" value="${esc(estado.busca)}" aria-label="${esc(t('app.adm.p_busca_aria'))}"><button class="btn sec" id="baixar"${!d || ocupado || estado.pessoasErro ? ' disabled' : ''}>${esc(t('app.adm.p_baixar'))}</button></div>${corpo}</div></section>`;
}
function pintarAvisoEnvio() {
  const e = $('#envio-raiz'); if (!e) return;
  e.innerHTML = avisoEnvio();
  const btn = e.querySelector('[data-env-reler]');
  if (btn) btn.onclick = async () => {
    btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.textContent = t('app.adm.carregando');
    const ok = await recarregarFilasModeracao();
    if (ok && ENV.aviso) ENV.aviso = { ...ENV.aviso, texto: ENV.aviso.textoOk || ENV.aviso.texto, reler: false };
    pintarAvisoEnvio();
  };
}
function desenhar() {
  if (parou) return;   // acesso recusado: resposta que chega depois não redesenha (#2489)
  const alvo = $('#conteudo'), foco = document.activeElement && document.activeElement.id, pos = document.activeElement && document.activeElement.selectionStart;
  const p = estado.painel;
  // #2454: país do autor fecha a Moderação; depois os grupos Sistema e uso e Usuários (os rótulos saem mesmo sem os números)
  const falta = p ? '' : estado.erroPainel ? `<div class="aviso erro" role="alert"><p>${esc(t('app.adm.s_erro_painel'))}</p><button type="button" class="btn" id="painel-tentar">${esc(t('app.adm.p_tentar'))}</button></div>` : `<p class="aviso">${esc(t('app.adm.carregando_numeros'))}</p>`;
  alvo.innerHTML = grupo(t('app.adm.grupo_moderacao')) + paisAutorSecao({ ...estado.pais, codigos: CODIGOS_PAIS })
    + grupo(t('app.adm.grupo_sistema')) + '<section id="saude"></section>' + (p ? usoBanco(p) + usoIa(p) + usoActions(estado.gasto, t, kpi, new Date(), estado.gastoErro) + uso(p) : falta)
    + grupo(t('app.adm.grupo_usuarios')) + (p ? visaoGeral(p) : '');
  const pr = $('#pessoas-raiz'); if (pr) pr.innerHTML = p ? pessoas() : '';
  if ($('#pessoas-abrir')) $('#pessoas-abrir').onclick = () => { estado.pessoasAberta = !estado.pessoasAberta; desenhar(); const b = $('#pessoas-abrir'); if (b) b.focus(); };
  if ($('#trinta')) $('#trinta').ontoggle = (e) => { estado.trintaAberto = e.target.open; };   // continua aberta quando o painel se redesenha
  if (typeof desenharHoje === 'function') desenharHoje();   // #1641: o bloco Hoje acompanha os contadores
  desenharSaude();
  if (foco === 'trinta-abrir') $('#trinta-abrir')?.focus();
  if (foco === 'busca' || foco === 'buscaObra') { const b = $('#' + foco); b.focus(); try { b.setSelectionRange(pos, pos); } catch (e) { /* campo sem seleção de texto: segue sem posicionar o cursor */ } }
  if ($('#busca')) {
    $('#busca').oninput = (e) => {
      estado.busca = e.target.value; estado.pag = 0;
      estado.pessoasSeq = (estado.pessoasSeq || 0) + 1; estado.pessoasCarregando = false; estado.pessoasPendente = true;
      const lista = $('#pessoas-lista'); if (lista) { lista.setAttribute('aria-busy', 'true'); for (const b of lista.querySelectorAll('#baixar,#ant,#prox,[data-env-bloquear],[data-env-desbloquear]')) b.disabled = true; }
      clearTimeout(desenhar.t); desenhar.t = setTimeout(() => carregarPessoas(), 300);
    };
  }
  if ($('#ant')) $('#ant').onclick = () => { if (estado.pessoasCarregando || estado.pessoasPendente) return; estado.pag = Math.max(0, estado.pag - 1); carregarPessoas(); };
  if ($('#prox')) $('#prox').onclick = () => { if (estado.pessoasCarregando || estado.pessoasPendente) return; estado.pag += 1; carregarPessoas(); };
  if ($('#baixar')) $('#baixar').onclick = baixar;
  if ($('#pessoas-tentar')) $('#pessoas-tentar').onclick = () => carregarPessoas();
  if ($('#painel-tentar')) $('#painel-tentar').onclick = () => carregarPainel();
  for (const b of document.querySelectorAll('#pessoas-lista [data-env-bloquear],#pessoas-lista [data-env-desbloquear]')) b.onclick = () => {
    if (estado.pessoasCarregando || estado.pessoasPendente) return;
    const id = b.dataset.envBloquear || b.dataset.envDesbloquear, x = ((estado.pessoas && estado.pessoas.itens) || []).find((i) => i.id === id); if (!x) return;
    const pausar = !!b.dataset.envBloquear, volta = `#pessoas-lista [data-env-${pausar ? 'bloquear' : 'desbloquear'}="${CSS.escape(id)}"]`;
    const op = { acesso, naoDono, aoFim: (av) => { ENV.aviso = av; pintarAvisoEnvio(); desenhar(); return '#envio-raiz .mod-faixa'; } };
    if (pausar) pausarDePessoas(id, nomeDe(x), volta, op); else abrirLiberar({ pessoa: id, nome: nomeDe(x), volta }, op);
  };
  if ($('#buscaObra')) $('#buscaObra').oninput = (e) => { clearTimeout(buscarObras.t); buscarObras.t = setTimeout(() => { estado.pais.busca = e.target.value; buscarObras(); }, 350); };
  for (const s of document.querySelectorAll('select[data-obra]')) s.onchange = () => { estado.pais.escolha[s.dataset.obra] = s.value; };
  for (const b of document.querySelectorAll('button[data-trocar]')) b.onclick = () => trocarPais(b.dataset.trocar);
}
// País do autor (#816): a busca vai ao servidor a cada mudança (sem cache; só o dono); a troca usa a seção pais_autor pela obra.
async function buscarObras() {
  const ps = estado.pais, busca = ps.busca.trim();
  if (busca.length < 2) { ps.obras = null; ps.carregando = false; return desenhar(); }
  ps.carregando = true; desenhar();
  try { const r = await chamar({ secao: 'obras', busca, limite: 30 }); if (ps.busca.trim() === busca) { ps.obras = r.dados || []; ps.aviso = ''; } }
  catch (e) { if (semAcesso(e)) return naoDono(); ps.aviso = t('app.adm.pa_erro_busca'); }
  ps.carregando = false; desenhar();
}
async function trocarPais(obra) {
  const ps = estado.pais;
  if (ps.salvando && ps.salvando[obra]) return;
  const pais = ps.escolha[obra] || (document.querySelector(`select[data-obra="${obra}"]`) || {}).value;
  const o = (ps.obras || []).find((x) => x.obra === obra);
  if (!/^[A-Z]{2}$/.test(pais || '')) { ps.aviso = AVISO_PAIS.pais; return desenhar(); }
  ps.salvando = { ...(ps.salvando || {}), [obra]: true }; desenhar();
  try {
    const r = await chamar({ secao: 'pais_autor', obra, pais }), d = (r && r.dados) || {};
    if (d.erro) ps.aviso = AVISO_PAIS[d.erro] || t('app.adm.pa_erro_trocar');
    else {
      const tit = o ? o.titulo : t('app.adm.pa_obra_cap');
      ps.aviso = d.trocou || (o && !o.pais_autor) ? t(d.antes ? 'app.adm.pa_trocou_antes' : 'app.adm.pa_trocou', { titulo: tit, pais: nomePaisPt(pais), antes: d.antes }) : t('app.adm.pa_ja', { titulo: tit, pais: nomePaisPt(pais) });
      if (o) { o.pais_autor = nomePaisPt(pais); o.pais_autor_fonte = 'admin'; }
      delete ps.escolha[obra];
    }
  } catch (e) { if (semAcesso(e)) { delete ps.salvando[obra]; return naoDono(); } ps.aviso = t('app.adm.pa_erro_trocar'); }
  delete ps.salvando[obra];
  desenhar();
}
// Convites (#1048): bloco próprio, redesenhado só por suas ações (o painel redesenha a página a cada 60 s e não pode apagar o que se digita aqui).
function desenharConvites() {
  const raiz = $('#convites-raiz'); if (!raiz) return;
  const foco = document.activeElement && document.activeElement.id;
  if (cv.semPermissao) { raiz.innerHTML = `<section><h2>${esc(t('convites_admin.titulo'))}</h2><p class="aviso">${esc(t('convites_admin.sem_permissao'))}</p></section>`; return; }
  raiz.innerHTML = secaoFila(fl, t) + secaoConvites(cv, t);
  if (typeof desenharHoje === 'function') desenharHoje();   // #1641: o bloco Hoje acompanha os contadores
  if ($('#fl-atualizar')) $('#fl-atualizar').onclick = () => carregarFila(false);
  if ($('#fl-mais')) $('#fl-mais').onclick = () => carregarFila(true);
  for (const b of raiz.querySelectorAll('button[data-liberar]')) b.onclick = () => agirFila('liberar', Number(b.dataset.liberar));
  for (const b of raiz.querySelectorAll('button[data-fora]')) b.onclick = () => { const x = fl.itens.find((y) => y.id === Number(b.dataset.fora)); if (x) { cv.dialogo = { tipo: 'fora', id: x.id, email: x.email, volta: b.dataset.fora }; desenharConvites(); } };
  const f = $('#cv-form');
  $('#cv-email').oninput = (e) => { cv.email = e.target.value; cv.confirmar = false; };
  $('#cv-nome').oninput = (e) => { cv.nome = e.target.value; };
  f.onsubmit = (e) => { e.preventDefault(); enviarConvite(cv.confirmar); };
  $('#cv-limpar').onclick = () => { cv.email = ''; cv.nome = ''; cv.msg = null; cv.confirmar = false; desenharConvites(); $('#cv-email').focus(); };
  if ($('#cv-atualizar')) $('#cv-atualizar').onclick = () => carregarConvites(false);
  if ($('#cv-mais')) $('#cv-mais').onclick = () => carregarConvites(true);
  if ($('#cv-ajuda-btn')) $('#cv-ajuda-btn').onclick = () => { cv.ajuda = !cv.ajuda; desenharConvites(); };
  for (const b of raiz.querySelectorAll('button[data-confirmar]')) b.onclick = () => confirmarOuRecusarConvite(b.dataset.confirmar, true);
  for (const b of raiz.querySelectorAll('button[data-recusar]')) b.onclick = () => confirmarOuRecusarConvite(b.dataset.recusar, false);
  for (const b of raiz.querySelectorAll('button[data-reenviar]')) b.onclick = () => { const c = cv.itens.find((x) => x.id === b.dataset.reenviar); if (c) { cv.dialogo = { tipo: 'reenviar', id: c.id, email: c.email, enviado_em: c.enviado_em, volta: b.dataset.reenviar }; desenharConvites(); } };
  for (const b of raiz.querySelectorAll('button[data-cancelar]')) b.onclick = () => { const c = cv.itens.find((x) => x.id === b.dataset.cancelar); if (c) { cv.dialogo = { tipo: 'cancelar', id: c.id, email: c.email, volta: b.dataset.cancelar }; desenharConvites(); } };
  if (cv.dialogo) {
    const fechar = () => { const v = cv.dialogo.volta, tipo = cv.dialogo.tipo; cv.dialogo = null; desenharConvites(); const b = raiz.querySelector(`button[data-${tipo}="${v}"]`); if (b) b.focus(); };
    $('#cv-voltar').onclick = fechar; $('#cv-confirma').onclick = () => { const d = cv.dialogo; if (d.tipo !== 'fora') return agirConvite(d); cv.dialogo = null; agirFila('recusar', d.id); };
    $('.cv-dlg').onkeydown = (e) => { if (e.key === 'Escape') fechar(); };
    $('#cv-voltar').focus();
  } else if (foco && $('#' + foco)) { try { $('#' + foco).focus(); } catch (e) { /* elemento fora da tela: segue sem foco */ } }
}
async function carregarConvites(mais) {
  cv.carregando = true; cv.erro = false; if (!mais) cv.itens = []; desenharConvites();
  try {
    const r = await convitesAdmin(acesso, { secao: 'listar', limite: POR_PAGINA_CONVITES, desloc: mais ? cv.itens.length : 0 });
    cv.itens = mais ? cv.itens.concat(r.itens || []) : (r.itens || []); cv.total = r.total || 0;
  } catch (e) { if (semAcesso(e)) { cv.semPermissao = true; return naoDono(); } cv.erro = true; }
  cv.carregando = false; desenharConvites();
}
// #1609: a fila também se atualiza sozinha junto com os convites (a cada 25 s e ao voltar à aba); antes só ao abrir o painel ou em Atualizar,
// e quem entrou na fila depois disso não aparecia. Sem redesenhar aqui (quem chama redesenha uma vez); no meio de Liberar/Recusar não mexe.
async function recarregarFila() {
  if (fl.agindoId) return;
  try {
    const r = await convitesAdmin(acesso, { secao: 'aguardando', limite: Math.max(POR_PAGINA_CONVITES, fl.itens.length), desloc: 0 });
    if (fl.agindoId) return;
    fl.itens = r.itens || []; fl.total = r.total || 0; fl.erro = false; fl.carregando = false;
  } catch (e) { /* a lista fica como estava */ }
}
// Fila "aguardando liberação" (#1254): erro aqui não derruba os convites.
async function carregarFila(mais, quieto) {
  if (!quieto) { fl.carregando = true; fl.erro = false; if (!mais) fl.itens = []; desenharConvites(); }
  try {
    const r = await convitesAdmin(acesso, { secao: 'aguardando', limite: quieto ? Math.max(POR_PAGINA_CONVITES, fl.itens.length) : POR_PAGINA_CONVITES, desloc: mais ? fl.itens.length : 0 });
    fl.itens = mais ? fl.itens.concat(r.itens || []) : (r.itens || []); fl.total = r.total || 0; fl.erro = false;
  } catch (e) { if (!quieto) fl.erro = true; }
  fl.carregando = false; desenharConvites();
}
// Depois de Liberar ou Recusar a linha some: o foco vai ao item que ficou na mesma posição, ou à mensagem da fila se não sobrou nenhum (#1254).
function focarFila(pos) {
  const raiz = $('#convites-raiz'); if (!raiz) return;
  const botoes = raiz.querySelectorAll('button[data-liberar]');
  const alvo = botoes.length ? botoes[Math.min(Math.max(pos, 0), botoes.length - 1)] : $('#fl-msg');
  if (alvo) { if (alvo.id === 'fl-msg') alvo.tabIndex = -1; alvo.focus(); }
}
async function agirFila(secao, id) {
  if (fl.agindoId) return;
  const pos = fl.itens.findIndex((y) => y.id === id);
  const x = fl.itens.find((y) => y.id === id), email = (x && x.email) || '';
  // Liberar/Recusar: a linha sai da fila na hora (#1486); se a Função falhar ela volta, com aviso.
  const guardado = pos >= 0 ? fl.itens[pos] : null, totalAntes = fl.total;
  if (guardado) { fl.itens.splice(pos, 1); fl.total = Math.max(0, (fl.total || 0) - 1); }
  const voltar = () => { if (guardado && !fl.itens.some((y) => y.id === id)) { fl.itens.splice(Math.min(pos, fl.itens.length), 0, guardado); fl.total = totalAntes; } };
  fl.agindoId = id; fl.msg = null; desenharConvites();
  try {
    const r = await convitesAdmin(acesso, { secao, id });
    if (!(r && r.ok) && !(r && r.erro === 'ja_liberado') && !(r && r.erro === 'envio')) voltar();
    if (r && r.ok) fl.msg = { texto: t(secao === 'recusar' ? 'convites_admin.recusado_ok' : r.simulado ? 'convites_admin.liberado_simulado' : 'convites_admin.liberado_ok', { email }) };
    else fl.msg = { erro: true, texto: t(r && r.erro === 'envio' ? 'convites_admin.liberar_envio' : r && r.erro === 'ja_liberado' ? 'convites_admin.fila_ja' : 'convites_admin.fila_falha', { email }) };
  } catch (e) { voltar(); fl.msg = { erro: true, texto: t('convites_admin.fila_falha') }; }
  fl.agindoId = null;
  // O convite criado ao liberar também sai de "Convites enviados" (#1486); o servidor já o filtra, aqui só tiramos o que ficou na tela.
  if (secao === 'liberar' && guardado && !fl.itens.some((y) => y.id === id)) { const n = cv.itens.length; cv.itens = cv.itens.filter((c) => c.criou_conta || String(c.email).toLowerCase() !== String(guardado.email).toLowerCase()); cv.total = Math.max(0, (cv.total || 0) - (n - cv.itens.length)); }
  await carregarFila(false, true); await recarregarConvites(); desenharConvites();
  focarFila(pos);
}
async function enviarConvite(confirmar) {
  if (cv.enviando) return;
  if (!EMAIL_OK(cv.email)) { cv.msg = { erro: true, campo: true, texto: t('convites_admin.invalido') }; desenharConvites(); $('#cv-email').focus(); return; }
  cv.enviando = true; cv.msg = null; desenharConvites();
  const email = cv.email.trim();
  try {
    const r = await convitesAdmin(acesso, { secao: 'enviar', email, nome: cv.nome.trim() || undefined, confirmar, lingua: linguaAtual() });
    if (r.ok) { cv.msg = { texto: t(r.simulado ? 'convites_admin.ok_simulado' : 'convites_admin.ok', { email }) }; cv.email = ''; cv.nome = ''; cv.confirmar = false; await recarregarConvites(); }
    else if (r.erro === 'ja_convidado') { cv.msg = { erro: true, texto: t('convites_admin.ja_form', { data: dataCurta(r.enviado_em) }) }; cv.confirmar = true; }
    else if (r.erro === 'email' || r.erro === 'nome') cv.msg = { erro: true, campo: true, texto: t('convites_admin.invalido') };
    else cv.msg = { erro: true, texto: t('convites_admin.falha') };
  } catch (e) { if (semAcesso(e)) { cv.semPermissao = true; cv.enviando = false; return naoDono(); } cv.msg = { erro: true, texto: t('convites_admin.falha') }; }
  cv.enviando = false; desenharConvites();
  if (cv.confirmar) { const b = $('#cv-enviar'); if (b) b.focus(); }
}
async function recarregarConvites(propagarErro = false) {
  const n = Math.max(POR_PAGINA_CONVITES, cv.itens.length);
  try {
    const r = await convitesAdmin(acesso, { secao: 'listar', limite: n, desloc: 0 });
    cv.itens = r.itens || []; cv.total = r.total || 0;
  } catch (e) {
    if (e && (e.codigo === 'acao' || e.status === 403)) { cv.semPermissao = true; naoDono(); }
    if (propagarErro) throw e;
    /* a lista fica como estava */
  }
}
async function agirConvite(d) {
  cv.dialogo = null; cv.msg = null;
  // Cancelar: o convite sai da lista na hora (#1471); se a Função falhar ele volta, com aviso.
  const pos = d.tipo === 'cancelar' ? cv.itens.findIndex((x) => x.id === d.id) : -1, guardado = pos >= 0 ? cv.itens[pos] : null, totalAntes = cv.total;
  if (guardado) { cv.itens.splice(pos, 1); cv.total = Math.max(0, (cv.total || 0) - 1); desenharConvites(); }
  const voltar = () => { if (guardado && !cv.itens.some((x) => x.id === d.id)) { cv.itens.splice(Math.min(pos, cv.itens.length), 0, guardado); cv.total = totalAntes; } };
  try {
    const r = await convitesAdmin(acesso, { secao: d.tipo, id: d.id });
    if (!r.ok && r.erro !== 'cancelado') voltar();
    if (r.ok) cv.msg = { texto: t(d.tipo === 'reenviar' ? 'convites_admin.reenviado' : 'convites_admin.cancelado_ok', { email: d.email }) };
    else cv.msg = { erro: true, texto: t(r.erro === 'ja_criou' ? 'convites_admin.ja_criou' : r.erro === 'cancelado' ? 'convites_admin.ja_cancelado' : 'convites_admin.falha') };
  } catch (e) { if (e && (e.codigo === 'acao' || e.status === 403)) { cv.semPermissao = true; return naoDono(); } voltar(); cv.msg = { erro: true, texto: t('convites_admin.falha') }; }
  await recarregarConvites(); desenharConvites();
}
async function confirmarOuRecusarConvite(id, aceitar) {
  if (cv.agindoId) return;
  cv.agindoId = id; cv.msg = null; desenharConvites();
  try {
    const r = await convitesAdmin(acesso, { secao: 'confirmar', id, aceitar });
    const c = cv.itens.find((x) => x.id === id);
    const emailAlvo = (c && (c.email_usado || c.conta_email || c.email)) || '';
    if (r && r.ok) {
      cv.msg = { texto: t(aceitar ? 'convites_admin.confirmado_ok' : 'convites_admin.recusado_ok', { email: emailAlvo }) };
      if (c) {
        c.confirmacao = r.confirmacao || (aceitar ? 'confirmada' : 'recusada');
        if (aceitar) c.criou_conta = true;
      }
    } else {
      const err = (r && r.erro) || 'falha';
      const chave = err === 'estado' ? 'convites_admin.erro_estado' : err === 'sem_conta' ? 'convites_admin.erro_sem_conta' : err === 'convite' ? 'convites_admin.erro_convite' : 'convites_admin.falha';
      cv.msg = { erro: true, texto: t(chave) };
    }
  } catch (e) {
    if (e && (e.codigo === 'acao' || e.status === 403)) { cv.semPermissao = true; return naoDono(); }
    cv.msg = { erro: true, texto: t('convites_admin.falha') };
  }
  cv.agindoId = null;
  await recarregarConvites(); desenharConvites();
}
let timerConvites = null;
function agendarAtualizacaoConvites(atraso = 25000) {
  clearTimeout(timerConvites);
  if (parou || document.hidden || abaAtual !== 'painel') return;
  timerConvites = setTimeout(async () => {
    if (parou || document.hidden || abaAtual !== 'painel') return;
    try {
      await Promise.all([recarregarConvites(true), recarregarFila()]);
      desenharConvites();
      agendarAtualizacaoConvites(25000);
    } catch {
      agendarAtualizacaoConvites(45000);
    }
  }, atraso);
}
function desenharSaude() { const e = $('#saude'); if (e) e.innerHTML = saude(); desenharHoje(); }
function baixar() {
  const d = estado.pessoas; if (!d || estado.pessoasCarregando || estado.pessoasPendente || estado.pessoasErro) return;
  const texto = csv([['nome', 'apelido', 'email', 'cadastro', 'ultimo_acesso', 'lingua', 'livros', 'roteiros', 'leituras', 'ultima_leitura', 'telegram']].concat(d.itens.map((x) => [x.nome, x.apelido, x.email, x.criado_em, x.ultimo_acesso, x.lingua, x.livros, x.roteiros, x.leituras, x.ultima_leitura, x.telegram ? 'sim' : 'nao'])));
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + texto], { type: 'text/csv;charset=utf-8' })); a.download = 'flipkin-pessoas.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function bloqueio(titulo, texto) {
  for (const s of ['#atualizar', '#atualizado', '#banco', '.abas-admin', '#hoje-raiz', '#envio-raiz', '#pessoas-raiz', '#convites-raiz', '#mod-raiz', '#marca-raiz']) { const e = $(s); if (e) e.hidden = true; }
  const ct = $('#conteudo'); if (ct) { ct.hidden = false; ct.innerHTML = `<section class="cartao"><h2>${esc(titulo)}</h2><p>${esc(texto)}</p><p><a class="btn" href="./">${esc(t('app.adm.bloq_ir_app'))}</a></p></section>`; }
}

async function ping(aquecimento = false) {   // aquecimento: a primeira medida paga DNS, TLS e a função acordar; não entra nas contas
  const ini = performance.now();
  try {
    const r = await chamar({ secao: 'ping' });
    const total = performance.now() - ini;
    if (aquecimento) return;
    estado.pings.push(total); estado.servidorMs.push(r.banco_ms); estado.authMs.push(r.auth_ms);
    estado.redeMs.push(Math.max(0, total - r.servidor_ms)); estado.erro = r.frio ? t('app.adm.s_frio') : null;
  } catch (e) {
    if (semAcesso(e)) return naoDono();
    if (aquecimento) return;
    estado.pings.push(NaN); estado.servidorMs.push(NaN); estado.authMs.push(NaN); estado.redeMs.push(NaN); estado.erro = t('app.adm.s_sem_resp');
  }
  for (const k of ['pings', 'servidorMs', 'authMs', 'redeMs']) estado[k] = estado[k].slice(-40);
  desenharSaude();
}
const marcarAtualizado = () => { $('#atualizado').textContent = t('app.adm.s_atualizado', { hora: new Intl.DateTimeFormat('pt-BR', { timeStyle: 'medium', timeZone: 'America/Sao_Paulo' }).format(new Date()) }); };
async function carregarPainel() {
  try { const r = await chamar({ secao: 'painel' }); estado.painel = r.dados; estado.erroPainel = false; marcarAtualizado(); }
  catch (e) { if (semAcesso(e)) return naoDono(); estado.erro = t('app.adm.s_erro_painel'); estado.erroPainel = true; }
  estado.gastoErro = false;
  try { estado.gasto = (await chamar({ secao: 'gasto_actions' })).dados; } catch { estado.gastoErro = true; /* o resto do painel segue */ }
  desenhar();
  await recarregarFilasModeracao();   // #2011: as filas do dono acompanham o painel (Atualizar, 60 s, volta da aba)
}
async function carregarPessoas() {
  const seq = (estado.pessoasSeq = (estado.pessoasSeq || 0) + 1), busca = estado.busca, pag = estado.pag;
  if (typeof desenhar === 'function') clearTimeout(desenhar.t);
  estado.pessoasPendente = false; estado.pessoasCarregando = true; estado.pessoasErro = false;
  if (estado.pessoas) desenhar();
  try {
    const r = await chamar({ secao: 'pessoas', busca: busca || undefined, limite: POR_PAGINA, desloc: pag * POR_PAGINA });
    if (estado.pessoasSeq !== seq) return;
    estado.pessoas = r.dados; estado.pessoasErro = false;
  } catch (e) {
    if (semAcesso(e)) { if (estado.pessoasSeq === seq) estado.pessoasCarregando = false; return naoDono(); }
    if (estado.pessoasSeq !== seq) return;
    estado.pessoasErro = true;
  }
  estado.pessoasCarregando = false;
  desenhar();
}
let parou = false;
let abaAtual = 'painel';
let painelIniciado = false;
let painelCarregando = false;
function pararTimersPainel() {
  clearInterval(ping.t); ping.t = null;
  clearInterval(carregarPainel.t); carregarPainel.t = null;
  clearTimeout(timerConvites); timerConvites = null;
  clearInterval(carregarPainel.tm); carregarPainel.tm = null;   // o ritmo da aba Moderação
}
function iniciarTimersPainel() {
  if (parou || abaAtual !== 'painel' || (typeof document !== 'undefined' && document.hidden)) return;
  if (!ping.t) ping.t = setInterval(ping, 10000);
  if (!carregarPainel.t) carregarPainel.t = setInterval(carregarPainel, 60000);
  agendarAtualizacaoConvites(25000);
}
// Acesso recusado (#2489): tira da página os blocos com dados (sem a raiz, resposta atrasada não tem onde desenhar) e recarrega em
// ?restrito, que descarta a memória (lista de pessoas, CSV, convites, filas) e as chamadas pendentes, sem chamar o servidor de novo.
function naoDono() {
  parou = true; pecasMod?.esquecerPecas(); pararTimersPainel(); fecharDialogo();
  for (const id of ['hoje', 'mod', 'envio', 'pessoas', 'convites', 'marca']) $(`#${id}-raiz`)?.remove();
  const ct = $('#conteudo'); if (ct) ct.hidden = false;
  telaRestrita(); location.replace(location.pathname + '?restrito');
}
function telaRestrita() {
  for (const s of ['#atualizar', '#atualizado', '.abas-admin']) { const e = $(s); if (e) e.hidden = true; }
  bloqueio(t('app.adm.bloq_acesso_t'), t('app.adm.bloq_acesso_d'));
}

function ligarAcoesMarca(raiz) {
  const statusEl = raiz.querySelector('#marca-status');
  const anunciarMarca = (msg, erro = false) => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.classList.toggle('erro', erro);
  };
  raiz.querySelectorAll('.btn-subaba').forEach((btn) => {
    btn.onclick = () => { estadoMarca.sub = btn.dataset.sub; desenharMarca(); };
  });
  raiz.querySelectorAll('[data-lingua]').forEach((btn) => {
    btn.onclick = () => { estadoMarca.linguaBio = btn.dataset.lingua; desenharMarca(); };
  });
  raiz.querySelectorAll('[data-filtro-era]').forEach((btn) => {
    btn.onclick = () => { estadoMarca.filtroEra = btn.dataset.filtroEra; desenharMarca(); };
  });
  raiz.querySelectorAll('[data-filtro-mod]').forEach((btn) => {
    btn.onclick = () => { estadoMarca.filtroMod = btn.dataset.filtroMod; desenharMarca(); };
  });
  ligarLightboxMarca(raiz);

  raiz.querySelectorAll('[data-copiar]').forEach((el) => {
    el.onclick = async () => {
      const hex = el.dataset.copiar || '';
      const nome = el.dataset.corNome || hex;
      const ok = await copiarTexto(hex, null, {
        aoAnunciar: anunciarMarca,
        msgOk: `Cor ${nome} (${hex}) copiada para a área de transferência.`,
        msgErro: `Não foi possível copiar automaticamente. Copie manualmente o código ${hex} (Ctrl+C ou Cmd+C).`,
      });
      if (ok) {
        const cod = el.querySelector('code');
        if (cod) {
          clearTimeout(cod._tCopia);
          cod.textContent = 'Copiado!';
          cod._tCopia = setTimeout(() => { cod.textContent = hex; }, 1800);
        }
      }
    };
  });
  raiz.querySelectorAll('[data-copiar-texto]').forEach((btn) => {
    btn.onclick = () => copiarTexto(btn.dataset.copiarTexto, btn, { aoAnunciar: anunciarMarca });
  });
  raiz.querySelectorAll('[data-baixa-oficial]').forEach((btn) => {
    btn.onclick = () => {
      const path = `../../docs/press-kit/${btn.dataset.baixaOficial}`;
      const a = document.createElement('a');
      a.href = path;
      a.download = btn.dataset.baixaOficial.split('/').pop();
      a.click();
    };
  });
}

function ligarLightboxMarca(raiz) {
  const lb = raiz.querySelector('#marca-lb');
  if (!lb) return;
  const img = lb.querySelector('#marca-lb-img');
  const tit = lb.querySelector('#marca-lb-tit');
  const stage = lb.querySelector('#marca-lb-stage');
  let origem = null;
  const aoFechar = () => {
    img.removeAttribute('src');
    const volta = origem;
    origem = null;
    if (volta && volta.isConnected) volta.focus({ preventScroll: true });
  };
  const fechar = () => {
    if (!lb.open && !lb.hasAttribute('open')) return;
    if (typeof lb.close === 'function') lb.close();
    else {
      lb.removeAttribute('open');
      aoFechar();
    }
  };
  lb.addEventListener('close', aoFechar);
  lb.addEventListener('cancel', (e) => { e.preventDefault(); fechar(); });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); fechar(); return; }
    if (e.key !== 'Tab') return;
    const focaveis = [...lb.querySelectorAll('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')];
    if (!focaveis.length) return;
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    const ativo = document.activeElement;
    if (e.shiftKey) {
      if (ativo === primeiro || !focaveis.includes(ativo)) { e.preventDefault(); ultimo.focus(); }
    } else if (ativo === ultimo || !focaveis.includes(ativo)) {
      e.preventDefault();
      primeiro.focus();
    }
  });
  raiz.querySelectorAll('[data-lb-src]').forEach((th) => {
    const abrir = () => {
      origem = th;
      img.src = `../../docs/press-kit/${th.dataset.lbSrc}`;
      img.alt = th.dataset.lbTit || 'Logo FlipKin';
      tit.textContent = th.dataset.lbTit || 'Visualização ampliada';
      stage.classList.toggle('claro', th.dataset.lbClaro === '1');
      if (!lb.open) {
        if (typeof lb.showModal === 'function') lb.showModal();
        else lb.setAttribute('open', '');
      }
      lb.querySelector('#marca-lb-fechar')?.focus();
    };
    th.onclick = abrir;
    th.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } };
  });
  lb.querySelector('#marca-lb-fechar').onclick = fechar;
  lb.querySelector('#marca-lb-fundo').onclick = () => stage.classList.toggle('claro');
  lb.onclick = (e) => { if (e.target === lb) fechar(); };
}

function desenharMarca() {
  const raiz = $('#marca-raiz');
  if (!raiz) return;
  raiz.innerHTML = secaoMarcaAdmin(estadoMarca);
  ligarAcoesMarca(raiz);
  if (estadoMarca.sub === 'estudio') return abrirPecas();
  pecasMod?.sairDasPecas();
  montarEstudioERelease(raiz, {
    pedirReleaseIA: async ({ notas, versao, publico }) => {
      const r = await chamar({ secao: 'release_ia', notas, versao, publico });
      return r && r.dados;
    },
    onIrParaEstudio: (livre) => { estadoMarca.sub = 'estudio'; estadoMarca.livre = livre; desenharMarca(); },
  });
}

async function abrirPecas() {
  try { pecasMod ||= await import('./admin_pecas.mjs'); }
  catch (e) {
    const r = $('#pecas-raiz'); if (!r) return;
    r.innerHTML = `<div class="aviso" role="alert"><p>${esc(t('app.adm.pec.erro_lista'))}</p><button type="button" class="btn sec">${esc(t('app.adm.pec.tentar'))}</button></div>`;
    r.querySelector('button').onclick = desenharMarca; return;
  }
  const el = $('#pecas-raiz'); if (parou || abaAtual !== 'marca' || !el) return;   // a pessoa já trocou de aba enquanto carregava
  const livre = estadoMarca.livre || null; estadoMarca.livre = null;
  pecasMod.montarPecas(el, { chamar, banco: acesso.banco || '', semAcesso, naoDono, livre });
}

// As filas do dono (#2011): carregadas por carregarPainel (na abertura, no Atualizar, a cada 60 s e na volta da aba) e, com a aba Moderação
// aberta, por ela mesma, no mesmo ritmo. Depois da leitura, Pessoas mostra as pausas em vigor.
async function recarregarFilasModeracao() { const ok = await carregarModeracao(acesso, naoDono); if (!parou) desenhar(); return ok; }
ENV.aoMudar = () => desenhar();
function ativarModeracao() {
  if (parou || abaAtual !== 'moderacao' || document.hidden) return;
  const lida = recarregarFilasModeracao().then((ok) => { if (ok && !parou && abaAtual === 'moderacao') marcarAtualizado(); });
  if (!carregarPainel.tm) carregarPainel.tm = setInterval(recarregarFilasModeracao, 60000);
  return lida;
}
async function ativarPainel() {
  if (parou || abaAtual !== 'painel') return;
  if (!painelIniciado && !painelCarregando) {
    painelCarregando = true;
    desenhar();
    await ping(true);
    if (parou || abaAtual !== 'painel') { painelCarregando = false; return; }
    await Promise.all([ping(), carregarPainel(), carregarPessoas(), carregarConvites(false), carregarFila(false)]);
    painelCarregando = false;
    if (parou || abaAtual !== 'painel') return;
    painelIniciado = true;
  }
  iniciarTimersPainel();
}

// Endereço → aba: #moderacao, #marca (e os nomes antigos do Press Kit) ou o Painel.
const abaDoEndereco = () => { const h = (window.location.hash || '').toLowerCase(); return h === '#moderacao' ? 'moderacao' : ['#marca', '#presskit', '#press-kit'].includes(h) ? 'marca' : 'painel'; };
function trocarAba(aba) {
  abaAtual = ['marca', 'moderacao'].includes(aba) ? aba : 'painel';
  const mostrar = (sel, sim) => { const e = $(sel); if (e) e.hidden = !sim; };
  for (const id of ['#conteudo', '#hoje-raiz', '#pessoas-raiz', '#convites-raiz', '#envio-raiz']) mostrar(id, abaAtual === 'painel' || (parou && id === '#conteudo'));
  mostrar('#mod-raiz', abaAtual === 'moderacao' && !parou);
  mostrar('#marca-raiz', abaAtual === 'marca');
  mostrar('#atualizar', abaAtual !== 'marca');
  mostrar('#atualizado', abaAtual !== 'marca');
  for (const k of ['painel', 'moderacao', 'marca']) {
    const b = $('#aba-' + k); if (!b) continue;
    b.classList.toggle('ativa', k === abaAtual); b.setAttribute('aria-selected', k === abaAtual ? 'true' : 'false');
  }
  if (abaAtual !== 'marca') pecasMod?.sairDasPecas();
  if (abaAtual !== 'moderacao') { clearInterval(carregarPainel.tm); carregarPainel.tm = null; }   // fora da aba, o Painel já relê as filas
  if (abaAtual === 'painel') return ativarPainel();
  pararTimersPainel();
  if (abaAtual === 'moderacao') ativarModeracao(); else desenharMarca();
}

// A ajuda [?] segue o mecanismo padrão do app: tela e itens em ajuda.mjs, textos em app.ajuda.* (#588).
function ligarAjudaAdmin() {
  const btn = $('#ajuda-btn');
  const box = $('#ajuda-box');
  if (btn) {
    const rot = t('app.ajuda.abrir_admin');
    btn.setAttribute('aria-label', rot);
    btn.setAttribute('title', rot);
    btn.onclick = () => {
      if (!box) return;
      box.hidden = !box.hidden;
      btn.setAttribute('aria-expanded', box.hidden ? 'false' : 'true');
    };
  }
  if (box) {
    box.innerHTML = `<p class="forte">${esc(t('app.ajuda.tela.admin.intro'))}</p>` + TELAS.admin.map((i) => `<p><b>${esc(t('app.ajuda.item.' + i + '.t'))}</b> ${esc(t('app.ajuda.item.' + i + '.d'))}</p>`).join('');
  }
}

// Textos fixos do admin.html: cada elemento com data-adm recebe o texto da chave app.adm.<valor> (#1639).
function textosDoHtml() {
  const marcaTeste = document.title.startsWith('[TESTE] ') ? '[TESTE] ' : '';   // a publicação de teste prefixa o título no HTML
  document.title = marcaTeste + t('app.adm.titulo_pagina');
  for (const el of document.querySelectorAll('[data-adm]')) el.textContent = t('app.adm.' + el.dataset.adm);
  const nav = $('.abas-admin'); if (nav) nav.setAttribute('aria-label', t('app.adm.nav'));
  const abaM = $('#aba-marca'); if (abaM) abaM.setAttribute('aria-label', t('app.adm.aba_marca_aria'));
}

(async () => {
  try { await carregarTextos((navigator.language || 'pt').slice(0, 2)); } catch (e) { /* sem texto, aparece a chave */ }
  textosDoHtml();
  const marca = $('#marca-logo'); if (marca) { marca.setAttribute('aria-label', t('app.geral.inicio')); marca.title = t('app.geral.inicio'); }
  ligarAjudaAdmin();   // antes do retorno: o [?] também responde sem sessão e na tela restrita
  // o endereço volta ao normal: recarregar à mão tenta de novo
  if (new URLSearchParams(location.search).has('restrito')) { history.replaceState(null, '', location.pathname); return telaRestrita(); }
  if (!acesso) return bloqueio(t('app.adm.bloq_entre_t'), t('app.adm.bloq_entre_d'));
  const b = $('#banco'); b.hidden = false; b.textContent = acesso.banco === 'producao' ? t('app.adm.banco_producao') : t('app.adm.banco_teste'); b.classList.toggle('prod', acesso.banco === 'producao');
  void BANCOS;
  ligarModeracao();   // já nasce com "Carregando…": a página não pula quando a resposta chega
  $('#atualizar').onclick = async () => {
    const b = $('#atualizar'); if (!['painel', 'moderacao'].includes(abaAtual) || b.disabled) return;
    b.disabled = true; b.setAttribute('aria-busy', 'true'); b.textContent = t('app.adm.atualizando');
    try {
      if (abaAtual === 'moderacao') await ativarModeracao();
      else await Promise.all([ping(false), carregarPainel(), carregarPessoas(), carregarConvites(false), carregarFila(false)]);
    } finally { b.disabled = false; b.removeAttribute('aria-busy'); b.textContent = t('app.adm.atualizar'); if (document.activeElement === document.body) b.focus(); }
  };
  for (const k of ['painel', 'moderacao', 'marca']) { const b = $('#aba-' + k); if (b) b.onclick = () => { window.location.hash = '#' + k; trocarAba(k); }; }
  window.addEventListener('hashchange', () => { const k = abaDoEndereco(); if (k !== abaAtual) trocarAba(k); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { pararTimersPainel(); return; }
    if (!parou && abaAtual === 'moderacao') { ativarModeracao(); return; }
    if (!parou && abaAtual === 'painel') {
      ping();
      carregarPainel();
      if (!ping.t) ping.t = setInterval(ping, 10000);
      if (!carregarPainel.t) carregarPainel.t = setInterval(carregarPainel, 60000);
      Promise.all([recarregarConvites(true), recarregarFila()]).then(() => {
        if (parou || document.hidden || abaAtual !== 'painel') return;
        desenharConvites(); agendarAtualizacaoConvites(25000);
      }).catch(() => {
        if (!parou && !document.hidden && abaAtual === 'painel') agendarAtualizacaoConvites(45000);
      });
    }
  });
  trocarAba(abaDoEndereco());
})();
