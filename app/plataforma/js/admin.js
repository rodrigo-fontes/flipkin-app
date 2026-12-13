// FlipKin · painel do administrador (#652). Página só do dono: o servidor confere o e-mail (ação `admin`); aqui só desenha.
// Usa a mesma sessão do app (entrar no app primeiro). Atualiza sozinho: ping a cada 10 s, o painel a cada 60 s.
import * as C from './conta.js?v=ee2d269';
import { painelAdmin, convitesAdmin, lerChave, BANCOS } from './banco.js?v=ee2d269';
import { carregarTextos, t } from './textos.js?v=ee2d269';
import { secaoConvites, secaoFila, EMAIL_OK, POR_PAGINA_CONVITES } from './convites_vis.mjs?v=ee2d269';
import { dataCurta } from './convites_vis.mjs?v=ee2d269';
import { esc, num, pct, bytes, reais, dataHora, haQuanto, estatPing, estadoPing, ROTULO_ESTADO, barras, linha, hbarras, funil, coortes, tabelaSerie, csv, paisAutorSecao, nomePaisPt, AVISO_PAIS } from './admin_vis.mjs?v=ee2d269';
import { CODIGOS_PAIS } from './paises.mjs?v=ee2d269';
import { TELAS } from './ajuda.mjs?v=ee2d269';
import { carregarRevisoes } from './admin_revisao.js?v=ee2d269';
import { logoHtml } from '../marca/logo.mjs?v=ee2d269';
import { secaoMarcaAdmin, baixarSvg, baixarPngDeSvg, copiarTexto, copiarHtmlRico, gerarPostCitacaoSvg, gerarPostNovidadeSvg, gerarPostStorySvg, gerarCartaoFrenteSvg, gerarCartaoVersoSvg, gerarAssinaturaHtml } from './admin_presskit.mjs?v=ee2d269';

const $ = (s) => document.querySelector(s);
$('#marca-logo').innerHTML = logoHtml('sem_lema', { lado: true });   // a mesma logo do app (#1066): nome inclinado e quatro barras
const acesso = lerChave() || C.lerSessao();   // a mesma entrada do app: a chave do Telegram ou a sessão de e-mail
if (acesso && acesso.sessao) acesso.renovar = () => C.renovar(acesso);
const estado = { painel: null, pings: [], servidorMs: [], redeMs: [], authMs: [], pessoas: null, busca: '', pag: 0, erro: null,
  pais: { busca: '', obras: null, escolha: {}, aviso: '', carregando: false } };   // país do autor (#816)
const POR_PAGINA = 25;
const cv = { itens: [], total: 0, carregando: true, erro: false, semPermissao: false, email: '', nome: '', enviando: false, confirmar: false, msg: null, dialogo: null, agindoId: null, ajuda: false };   // convites (#1048)
const fl = { itens: [], total: 0, carregando: true, erro: false, agindoId: null, msg: null };   // fila do beta (#1254)
const estadoMarca = {
  sub: 'manual',
  modelo: 'citacao',
  ladoCartao: 'verso',
  linguaBio: 'pt',
  citacao: { texto: 'Uma página por dia muda o jeito que você aprende e lembra do que leu.', autor: 'Autor', obra: 'Obra' },
  novidade: { tag: 'NOVIDADE', linha1: 'Monte seu plano', linha2: 'de leitura em', destaque: 'um minuto.', desc1: 'Registre pelo app ou pelo Telegram e', desc2: 'acompanhe cada capítulo no seu ritmo.' },
  story: { titulo: 'Leia e estude mais,', destaque: 'se divertindo.', textoChamada: 'Espaço para chamada,', subChamada: 'enquete ou link do app' },
  cartao: { nome: 'Rodrigo Fontes', cargo: 'CEO · FLIPKIN', url: 'www.flipkin.com.br', email: '', tel: '' },
};

const chamar = (valor) => painelAdmin(acesso, valor);
const kpi = (rot, n, sub = '') => `<div class="cartao kpi"><p class="rot">${esc(rot)}</p><p class="n">${esc(n)}</p><p class="sub">${esc(sub)}</p></div>`;

const cauda = (v) => (v.length ? v[v.length - 1] : null);
const resumo = (st) => (st.n ? `mediana ${num(Math.round(st.mediana))} ms · ${st.p95 == null ? `máx ${num(Math.round(st.max))}` : `p95 ${num(Math.round(st.p95))}`} (${st.n} ${st.n === 1 ? 'medida' : 'medidas'})` : '');
function saude() {   // só o miolo: o ping redesenha este bloco sem mexer no resto da página
  const u = cauda(estado.pings), bn = cauda(estado.servidorMs), rd = cauda(estado.redeMs), au = cauda(estado.authMs);
  const st = estadoPing(u, bn), p = estado.painel && estado.painel.banco;
  const f = (x) => (x == null || !Number.isFinite(x) ? '—' : `${num(Math.round(x))} ms`);
  return `<h2>Saúde</h2><div class="grade">
    <div class="cartao kpi"><p class="rot">Servidor</p><p class="n"><span class="estado ${st}">${ROTULO_ESTADO[st]}</span></p><p class="sub">${estado.erro ? esc(estado.erro) : 'medido a cada 10 s; a primeira medida de cada visita é descartada (aquecimento)'}</p></div>
    ${kpi('Total do pedido', f(u), resumo(estatPing(estado.pings)))}
    ${kpi('Rede (app ↔ servidor)', f(rd), resumo(estatPing(estado.redeMs)) || 'o que sobra do total depois do tempo dentro da função')}
    ${kpi('Dentro da função', f(au), resumo(estatPing(estado.authMs)) || 'achar a pessoa e conferir o dono, antes de tocar no banco')}
    ${kpi('Banco (ida e volta)', f(bn), resumo(estatPing(estado.servidorMs)) || 'uma consulta com a conexão já aberta')}
    ${kpi('Banco de dados', p ? `Postgres ${p.versao}` : '—', p ? `ligado ${haQuanto(p.ligado_desde)}` : '')}
  </div><div class="cartao" style="margin-top:12px"><p class="fraco" style="margin:0 0 4px">Total do pedido (ms), mais recente à direita; a linha pontilhada é a mediana</p>${linha(estado.pings)}</div>`;
}
function visaoGeral(p) {
  const pe = p.pessoas, at = p.atividade;
  return `<section><h2>Pessoas</h2><div class="grade">
    ${kpi('Cadastradas', num(pe.total), `${num(pe.novas_hoje)} hoje · ${num(pe.novas_7d)} em 7 dias · ${num(pe.novas_30d)} em 30`)}
    ${kpi('Leram hoje', num(at.leu_hoje), `${num(at.leu_7d)} em 7 dias · ${num(at.leu_30d)} em 30 dias`)}
    ${kpi('Entraram no app', num(at.entrou_24h), `nas últimas 24 h · ${num(at.entrou_7d)} em 7 dias · ${num(at.entrou_30d)} em 30`)}
    ${kpi('Adesão à leitura', pct(at.leu_7d, pe.total), `${num(at.leu_7d)} de ${num(pe.total)} leram em 7 dias`)}
    ${kpi('Fixação', pct(at.leu_hoje, at.leu_30d), 'quem leu hoje ÷ quem leu em 30 dias')}
    ${kpi('Páginas na semana', num(at.paginas_7d), `${num(at.leituras_7d)} registros de leitura`)}
    ${kpi('Telegram conectado', pct(pe.com_telegram, pe.total), `${num(pe.com_telegram)} pessoas`)}
    ${kpi('Menores de 18', num(pe.menores), 'pela data de nascimento informada')}
  </div></section>
  <section><h2>Últimos 30 dias</h2><div class="grade larga">
    <div class="cartao"><p class="fraco" style="margin:0">Novos cadastros por dia</p>${barras(p.serie_30d, 'cadastros', { rotulo: 'cadastros' })}${tabelaSerie(p.serie_30d, [['cadastros', 'Cadastros'], ['leram', 'Leram'], ['leituras', 'Registros'], ['paginas', 'Páginas']])}</div>
    <div class="cartao"><p class="fraco" style="margin:0">Pessoas que leram por dia</p>${barras(p.serie_30d, 'leram', { cor: 'var(--lc)', rotulo: 'pessoas' })}</div>
    <div class="cartao"><p class="fraco" style="margin:0">Páginas lidas por dia</p>${barras(p.serie_30d, 'paginas', { cor: 'var(--az)', rotulo: 'páginas' })}</div></div></section>
  <section><h2>Do cadastro ao hábito</h2><div class="grade larga"><div class="cartao"><p class="fraco" style="margin:0 0 6px">Quantas pessoas chegaram a cada etapa (e quanto isso é do total)</p>${funil(p.funil)}</div>
    <div class="cartao"><p class="fraco" style="margin:0 0 6px">Retenção por semana de cadastro: quem leu na semana, de cada turma</p>${coortes(p.coortes)}</div></div></section>`;
}
function uso(p) {
  const c = p.conteudo, o = p.origem_leituras_30d || {}, cs = p.consentimentos || {}, pe = p.pessoas, ia = p.ia, bc = p.banco;
  const lista = Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ rotulo: k, valor: v }));
  return `<section><h2>Conteúdo e uso</h2><div class="grade">
    ${kpi('Livros nas estantes', num(c.livros), `${num(c.obras)} obras no catálogo`)}${kpi('Roteiros', num(c.roteiros), `${num(c.cartuchos_com_encarte)} cartuchos com encarte`)}
    ${kpi('Registros de leitura', num(c.leituras))}${kpi('Notas e citações', num(c.notas + c.citacoes), `${num(c.notas)} notas · ${num(c.citacoes)} citações · ${num(c.notas_voz)} de voz`)}
    ${kpi('Conquistas', num(c.conquistas))}${kpi('Cartuchos enviados', num(c.cartuchos_enviados), `${num(c.cartuchos_aceitos)} aceitos`)}
    ${kpi('Lista de espera', num(p.lista_espera.total), `${num(p.lista_espera.novos_7d)} nos últimos 7 dias`)}
  </div><div class="grade larga" style="margin-top:12px">
    <div class="cartao"><p class="fraco" style="margin:0 0 6px">De onde vêm os registros (30 dias)</p>${lista.length ? hbarras(lista) : '<p class="fraco">Sem registros no período.</p>'}</div>
    <div class="cartao"><p class="fraco" style="margin:0 0 6px">Línguas e consentimentos</p>${hbarras([{ rotulo: 'Português', valor: pe.pt }, { rotulo: 'English', valor: pe.en }, { rotulo: 'Español', valor: pe.es }, { rotulo: 'Voz (consentida)', valor: cs.voz || 0 }, { rotulo: 'IA (consentida)', valor: cs.ia || 0 }, { rotulo: 'Memória (consentida)', valor: cs.memoria || 0 }], { cor: 'var(--lc)' })}</div></div></section>
  <section><h2>Inteligência artificial</h2><div class="grade larga"><div class="grade">${kpi('Custo do mês', reais(ia.custo_mes_centavos))}${kpi('Áudios na semana', num(ia.audios_7d))}${kpi('Fotos na semana', num(ia.fotos_7d))}</div>
    <div class="cartao"><p class="fraco" style="margin:0">Custo por dia (14 dias, em centavos)</p>${barras(ia.serie_14d, 'centavos', { cor: 'var(--coral)', rotulo: 'centavos', altura: 120 })}</div></div></section>
  <section><h2>Banco de dados</h2><div class="grade">
    ${kpi('Tamanho', bytes(bc.tamanho_bytes))}${kpi('Conexões', `${num(bc.conexoes)} / ${num(bc.conexoes_max)}`, pct(bc.conexoes, bc.conexoes_max) + ' do limite')}${kpi('Acerto de cache', bc.cache_hit == null ? '—' : String(bc.cache_hit).replace('.', ',') + '%', 'quanto mais perto de 100%, melhor')}${kpi('Ligado desde', dataHora(bc.ligado_desde), haQuanto(bc.ligado_desde))}</div>
    <div class="cartao" style="margin-top:12px"><p class="fraco" style="margin:0 0 6px">Maiores tabelas (espaço em disco)</p>${hbarras(bc.maiores_tabelas.map((t) => ({ rotulo: t.tabela, valor: t.bytes, texto: `${bytes(t.bytes)} · ${num(t.linhas)} linhas` })), { cor: 'var(--az)' })}</div></section>`;
}
function pessoas() {
  const d = estado.pessoas, total = d ? d.total : 0, de = total ? estado.pag * POR_PAGINA + 1 : 0, ate = Math.min(total, (estado.pag + 1) * POR_PAGINA);
  const linhas = (d ? d.itens : []).map((x) => `<tr><td><b>${esc(x.nome || '(sem nome)')}</b>${x.apelido ? `<br><span class="fraco">@${esc(x.apelido)}</span>` : ''}</td><td>${esc(x.email || '—')}<br><span class="fraco">${esc(x.provedor || '')}</span></td>
    <td>${esc(dataHora(x.criado_em))}<br><span class="fraco">${esc(haQuanto(x.criado_em))}</span></td><td>${esc(dataHora(x.ultimo_acesso))}<br><span class="fraco">${esc(haQuanto(x.ultimo_acesso))}</span></td>
    <td><span class="chip">${esc(String(x.lingua || '').toUpperCase())}</span></td><td class="num">${num(x.livros)}</td><td class="num">${num(x.roteiros)}</td><td class="num">${num(x.leituras)}</td><td>${esc(x.ultima_leitura || '—')}</td><td>${x.telegram ? 'sim' : '—'}</td></tr>`).join('');
  return `<section><h2>Quem se cadastrou</h2><div class="cartao"><div class="busca"><input type="search" id="busca" placeholder="Buscar por nome, apelido ou e-mail" value="${esc(estado.busca)}" aria-label="Buscar pessoas"><button class="btn sec" id="baixar">Baixar esta página (CSV)</button></div>
    <div class="rolagem"><table><thead><tr><th>Pessoa</th><th>E-mail</th><th>Cadastro</th><th>Último acesso</th><th>Língua</th><th class="num">Livros</th><th class="num">Roteiros</th><th class="num">Leituras</th><th>Última leitura</th><th>Telegram</th></tr></thead>
    <tbody>${linhas || `<tr><td colspan="10" class="fraco">${d ? 'Ninguém encontrado.' : 'Carregando…'}</td></tr>`}</tbody></table></div>
    <div class="pag"><span class="fraco">${total ? `${num(de)}–${num(ate)} de ${num(total)}` : ''}</span><button class="btn discreto" id="ant" ${estado.pag ? '' : 'disabled'}>‹ Anteriores</button><button class="btn discreto" id="prox" ${ate < total ? '' : 'disabled'}>Próximas ›</button></div></div></section>`;
}
function desenhar() {
  const alvo = $('#conteudo'), foco = document.activeElement && document.activeElement.id, pos = document.activeElement && document.activeElement.selectionStart;
  const p = estado.painel;
  alvo.innerHTML = (p ? pessoas() : '') + '<section id="saude"></section>' + (p ? visaoGeral(p) + paisAutorSecao({ ...estado.pais, codigos: CODIGOS_PAIS }) + uso(p) : '<p class="aviso">Carregando os números…</p>');
  desenharSaude();
  if (foco === 'busca' || foco === 'buscaObra') { const b = $('#' + foco); b.focus(); try { b.setSelectionRange(pos, pos); } catch (e) { /* */ } }
  if ($('#busca')) { $('#busca').oninput = (e) => { clearTimeout(desenhar.t); desenhar.t = setTimeout(() => { estado.busca = e.target.value; estado.pag = 0; carregarPessoas(); }, 300); }; }
  if ($('#ant')) $('#ant').onclick = () => { estado.pag = Math.max(0, estado.pag - 1); carregarPessoas(); };
  if ($('#prox')) $('#prox').onclick = () => { estado.pag += 1; carregarPessoas(); };
  if ($('#baixar')) $('#baixar').onclick = baixar;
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
  catch (e) { if (e && e.codigo === 'acao') return naoDono(); ps.aviso = 'Não consegui buscar agora.'; }
  ps.carregando = false; desenhar();
}
async function trocarPais(obra) {
  const ps = estado.pais, pais = ps.escolha[obra] || (document.querySelector(`select[data-obra="${obra}"]`) || {}).value;
  const o = (ps.obras || []).find((x) => x.obra === obra);
  if (!/^[A-Z]{2}$/.test(pais || '')) { ps.aviso = AVISO_PAIS.pais; return desenhar(); }
  try {
    const r = await chamar({ secao: 'pais_autor', obra, pais }), d = (r && r.dados) || {};
    if (d.erro) ps.aviso = AVISO_PAIS[d.erro] || 'Não consegui trocar o país agora.';
    else {
      ps.aviso = d.trocou || (o && !o.pais_autor) ? `${o ? o.titulo : 'Obra'}: país agora é ${nomePaisPt(pais)}${d.antes ? ` (era ${d.antes})` : ''}.` : `${o ? o.titulo : 'Obra'} já estava com ${nomePaisPt(pais)}.`;
      if (o) { o.pais_autor = nomePaisPt(pais); o.pais_autor_fonte = 'admin'; }
      delete ps.escolha[obra];
    }
  } catch (e) { if (e && e.codigo === 'acao') return naoDono(); ps.aviso = 'Não consegui trocar o país agora.'; }
  desenhar();
}
// Convites (#1048): bloco próprio, redesenhado só por suas ações (o painel redesenha a página a cada 60 s e não pode apagar o que se digita aqui).
function desenharConvites() {
  const raiz = $('#convites-raiz'); if (!raiz) return;
  const foco = document.activeElement && document.activeElement.id;
  if (cv.semPermissao) { raiz.innerHTML = `<section><h2>${esc(t('convites_admin.titulo'))}</h2><p class="aviso">${esc(t('convites_admin.sem_permissao'))}</p></section>`; return; }
  raiz.innerHTML = secaoConvites(cv, t) + secaoFila(fl, t);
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
  } else if (foco && $('#' + foco)) { try { $('#' + foco).focus(); } catch (e) { /* */ } }
}
async function carregarConvites(mais) {
  cv.carregando = true; cv.erro = false; if (!mais) cv.itens = []; desenharConvites();
  try {
    const r = await convitesAdmin(acesso, { secao: 'listar', limite: POR_PAGINA_CONVITES, desloc: mais ? cv.itens.length : 0 });
    cv.itens = mais ? cv.itens.concat(r.itens || []) : (r.itens || []); cv.total = r.total || 0;
  } catch (e) { if (e && e.codigo === 'acao') { cv.semPermissao = true; return naoDono(); } cv.erro = true; }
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
    const r = await convitesAdmin(acesso, { secao: 'enviar', email, nome: cv.nome.trim() || undefined, confirmar });
    if (r.ok) { cv.msg = { texto: t(r.simulado ? 'convites_admin.ok_simulado' : 'convites_admin.ok', { email }) }; cv.email = ''; cv.nome = ''; cv.confirmar = false; await recarregarConvites(); }
    else if (r.erro === 'ja_convidado') { cv.msg = { erro: true, texto: t('convites_admin.ja_form', { data: dataCurta(r.enviado_em) }) }; cv.confirmar = true; }
    else if (r.erro === 'email' || r.erro === 'nome') cv.msg = { erro: true, campo: true, texto: t('convites_admin.invalido') };
    else cv.msg = { erro: true, texto: t('convites_admin.falha') };
  } catch (e) { if (e && e.codigo === 'acao') { cv.semPermissao = true; cv.enviando = false; return naoDono(); } cv.msg = { erro: true, texto: t('convites_admin.falha') }; }
  cv.enviando = false; desenharConvites();
  if (cv.confirmar) { const b = $('#cv-enviar'); if (b) b.focus(); }
}
async function recarregarConvites(propagarErro = false) {
  const n = Math.max(POR_PAGINA_CONVITES, cv.itens.length);
  try {
    const r = await convitesAdmin(acesso, { secao: 'listar', limite: n, desloc: 0 });
    cv.itens = r.itens || []; cv.total = r.total || 0;
  } catch (e) {
    if (e && e.codigo === 'acao') { cv.semPermissao = true; naoDono(); }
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
  } catch (e) { if (e && e.codigo === 'acao') { cv.semPermissao = true; return naoDono(); } voltar(); cv.msg = { erro: true, texto: t('convites_admin.falha') }; }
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
    if (e && e.codigo === 'acao') { cv.semPermissao = true; return naoDono(); }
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
function desenharSaude() { const e = $('#saude'); if (e) e.innerHTML = saude(); }
function baixar() {
  const d = estado.pessoas; if (!d) return;
  const texto = csv([['nome', 'apelido', 'email', 'cadastro', 'ultimo_acesso', 'lingua', 'livros', 'roteiros', 'leituras', 'ultima_leitura', 'telegram']].concat(d.itens.map((x) => [x.nome, x.apelido, x.email, x.criado_em, x.ultimo_acesso, x.lingua, x.livros, x.roteiros, x.leituras, x.ultima_leitura, x.telegram ? 'sim' : 'nao'])));
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + texto], { type: 'text/csv;charset=utf-8' })); a.download = 'flipkin-pessoas.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function bloqueio(titulo, texto) { $('#conteudo').innerHTML = `<section class="cartao"><h2>${esc(titulo)}</h2><p>${esc(texto)}</p><p><a class="btn" href="./">Ir para o app</a></p></section>`; }

async function ping(aquecimento = false) {   // aquecimento: a primeira medida paga DNS, TLS e a função acordar; não entra nas contas
  const ini = performance.now();
  try {
    const r = await chamar({ secao: 'ping' });
    const total = performance.now() - ini;
    if (aquecimento) return;
    estado.pings.push(total); estado.servidorMs.push(r.banco_ms); estado.authMs.push(r.auth_ms);
    estado.redeMs.push(Math.max(0, total - r.servidor_ms)); estado.erro = r.frio ? 'a função acabou de acordar (partida a frio)' : null;
  } catch (e) {
    if (e && e.codigo === 'acao') return naoDono();
    if (aquecimento) return;
    estado.pings.push(NaN); estado.servidorMs.push(NaN); estado.authMs.push(NaN); estado.redeMs.push(NaN); estado.erro = 'sem resposta do servidor';
  }
  for (const k of ['pings', 'servidorMs', 'authMs', 'redeMs']) estado[k] = estado[k].slice(-40);
  desenharSaude();
}
async function carregarPainel() {
  try { const r = await chamar({ secao: 'painel' }); estado.painel = r.dados; $('#atualizado').textContent = 'Atualizado às ' + new Intl.DateTimeFormat('pt-BR', { timeStyle: 'medium', timeZone: 'America/Sao_Paulo' }).format(new Date()); }
  catch (e) { if (e && e.codigo === 'acao') return naoDono(); estado.erro = 'não consegui ler o painel'; }
  desenhar();
}
async function carregarPessoas() {
  try { const r = await chamar({ secao: 'pessoas', busca: estado.busca || undefined, limite: POR_PAGINA, desloc: estado.pag * POR_PAGINA }); estado.pessoas = r.dados; }
  catch (e) { if (e && e.codigo === 'acao') return naoDono(); }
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
}
function iniciarTimersPainel() {
  if (parou || abaAtual !== 'painel') return;
  if (!ping.t) ping.t = setInterval(ping, 10000);
  if (!carregarPainel.t) carregarPainel.t = setInterval(() => { carregarPainel(); }, 60000);
  agendarAtualizacaoConvites(25000);
}
function naoDono() { parou = true; pararTimersPainel(); const rz = $('#convites-raiz'); if (rz) rz.innerHTML = ''; const rv = $('#revisao-raiz'); if (rv) rv.innerHTML = ''; const mr = $('#marca-raiz'); if (mr) mr.innerHTML = ''; bloqueio('Acesso restrito', 'Esta página é só do administrador. A conta com que você entrou no app precisa ter o e-mail do administrador, confirmado. Entre com esse e-mail e abra a página de novo.'); }

function obterSvgAtual() {
  const mod = estadoMarca.modelo;
  if (mod === 'citacao') return { svg: gerarPostCitacaoSvg(estadoMarca.citacao), nome: 'flipkin-post-citacao.svg', w: 1080, h: 1080 };
  if (mod === 'novidade') return { svg: gerarPostNovidadeSvg(estadoMarca.novidade), nome: 'flipkin-post-novidade.svg', w: 1080, h: 1080 };
  if (mod === 'story') return { svg: gerarPostStorySvg(estadoMarca.story), nome: 'flipkin-post-story.svg', w: 1080, h: 1920 };
  if (mod === 'cartao') {
    const frente = estadoMarca.ladoCartao === 'frente';
    return {
      svg: frente ? gerarCartaoFrenteSvg() : gerarCartaoVersoSvg(estadoMarca.cartao),
      nome: frente ? 'flipkin-cartao-frente.svg' : 'flipkin-cartao-verso.svg',
      w: 1000,
      h: 583,
    };
  }
  return null;
}

function atualizarPreviewMarca() {
  const cont = $('#preview-container');
  if (!cont) return;
  const mod = estadoMarca.modelo;
  if (mod === 'citacao') cont.innerHTML = gerarPostCitacaoSvg(estadoMarca.citacao);
  else if (mod === 'novidade') cont.innerHTML = gerarPostNovidadeSvg(estadoMarca.novidade);
  else if (mod === 'story') cont.innerHTML = gerarPostStorySvg(estadoMarca.story);
  else if (mod === 'cartao') {
    cont.innerHTML = estadoMarca.ladoCartao === 'frente' ? gerarCartaoFrenteSvg() : gerarCartaoVersoSvg(estadoMarca.cartao);
  } else if (mod === 'assinatura') {
    cont.innerHTML = `<div style="background:#fff;padding:24px;border-radius:10px;display:inline-block">${gerarAssinaturaHtml({ ...estadoMarca.cartao, site: 'www.flipkin.com.br' })}</div>`;
  }
}

function ligarAcoesMarca(raiz) {
  raiz.querySelectorAll('.btn-subaba').forEach((btn) => {
    btn.onclick = () => { estadoMarca.sub = btn.dataset.sub; desenharMarca(); };
  });
  raiz.querySelectorAll('[data-modelo]').forEach((btn) => {
    btn.onclick = () => { estadoMarca.modelo = btn.dataset.modelo; desenharMarca(); };
  });
  raiz.querySelectorAll('[data-lado]').forEach((btn) => {
    btn.onclick = () => { estadoMarca.ladoCartao = btn.dataset.lado; desenharMarca(); };
  });
  raiz.querySelectorAll('[data-lingua]').forEach((btn) => {
    btn.onclick = () => { estadoMarca.linguaBio = btn.dataset.lingua; desenharMarca(); };
  });

  const bind = (id, obj, prop, fn) => {
    const el = $(id);
    if (!el) return;
    el.oninput = () => {
      obj[prop] = el.value;
      if (fn) fn();
      atualizarPreviewMarca();
    };
  };

  bind('#ctrl-texto', estadoMarca.citacao, 'texto', () => {
    const cnt = $('#cit-cont');
    if (cnt) cnt.textContent = estadoMarca.citacao.texto.length;
  });
  bind('#ctrl-autor', estadoMarca.citacao, 'autor');
  bind('#ctrl-obra', estadoMarca.citacao, 'obra');

  bind('#ctrl-tag', estadoMarca.novidade, 'tag');
  bind('#ctrl-l1', estadoMarca.novidade, 'linha1');
  bind('#ctrl-l2', estadoMarca.novidade, 'linha2');
  bind('#ctrl-destaque', estadoMarca.novidade, 'destaque');
  bind('#ctrl-desc1', estadoMarca.novidade, 'desc1');
  bind('#ctrl-desc2', estadoMarca.novidade, 'desc2');

  bind('#ctrl-st-tit', estadoMarca.story, 'titulo');
  bind('#ctrl-st-des', estadoMarca.story, 'destaque');
  bind('#ctrl-st-c1', estadoMarca.story, 'textoChamada');
  bind('#ctrl-st-c2', estadoMarca.story, 'subChamada');

  const pRod = $('#preset-rodrigo');
  if (pRod) {
    pRod.onclick = () => {
      estadoMarca.cartao.nome = 'Rodrigo Fontes';
      estadoMarca.cartao.cargo = 'CRIADOR · FLIPKIN';
      estadoMarca.cartao.url = 'www.flipkin.com.br';
      estadoMarca.cartao.email = '';
      estadoMarca.cartao.tel = '';
      desenharMarca();
    };
  }
  const pAnd = $('#preset-andressa');
  if (pAnd) {
    pAnd.onclick = () => {
      estadoMarca.cartao.nome = 'Andressa Rospirski';
      estadoMarca.cartao.cargo = 'LEITORA CHEFE · FLIPKIN';
      estadoMarca.cartao.url = 'www.flipkin.com.br';
      estadoMarca.cartao.email = '';
      estadoMarca.cartao.tel = '';
      desenharMarca();
    };
  }

  bind('#ctrl-cv-nome', estadoMarca.cartao, 'nome');
  bind('#ctrl-cv-cargo', estadoMarca.cartao, 'cargo');
  bind('#ctrl-cv-url', estadoMarca.cartao, 'url');
  bind('#ctrl-cv-email', estadoMarca.cartao, 'email');
  bind('#ctrl-cv-tel', estadoMarca.cartao, 'tel');

  bind('#ctrl-as-nome', estadoMarca.cartao, 'nome');
  bind('#ctrl-as-cargo', estadoMarca.cartao, 'cargo');
  bind('#ctrl-as-email', estadoMarca.cartao, 'email');
  bind('#ctrl-as-tel', estadoMarca.cartao, 'tel');

  const btnSvg = $('#btn-baixar-svg');
  if (btnSvg) {
    btnSvg.onclick = () => {
      const item = obterSvgAtual();
      if (item) baixarSvg(item.nome, item.svg);
    };
  }
  const btnPng = $('#btn-baixar-png');
  if (btnPng) {
    btnPng.onclick = () => {
      const item = obterSvgAtual();
      if (item) baixarPngDeSvg(item.nome.replace(/\.svg$/, '.png'), item.svg, item.w, item.h);
    };
  }
  const btnCopiarSvg = $('#btn-copiar-svg');
  if (btnCopiarSvg) {
    btnCopiarSvg.onclick = () => {
      const item = obterSvgAtual();
      if (item) copiarTexto(item.svg, btnCopiarSvg);
    };
  }
  const btnAss = $('#btn-copiar-assinatura');
  if (btnAss) {
    btnAss.onclick = () => {
      const html = gerarAssinaturaHtml({ ...estadoMarca.cartao, site: 'www.flipkin.com.br' });
      copiarHtmlRico(html, btnAss);
    };
  }
  const btnHtml = $('#btn-copiar-html');
  if (btnHtml) {
    btnHtml.onclick = () => {
      const html = gerarAssinaturaHtml({ ...estadoMarca.cartao, site: 'www.flipkin.com.br' });
      copiarTexto(html, btnHtml);
    };
  }
  const btnImp = $('#btn-imprimir-cartao');
  if (btnImp) btnImp.onclick = () => window.print();

  raiz.querySelectorAll('[data-copiar]').forEach((el) => {
    el.onclick = () => copiarTexto(el.dataset.copiar);
  });
  raiz.querySelectorAll('[data-copiar-texto]').forEach((btn) => {
    btn.onclick = () => copiarTexto(btn.dataset.copiarTexto, btn);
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

function desenharMarca() {
  const raiz = $('#marca-raiz');
  if (!raiz) return;
  raiz.innerHTML = secaoMarcaAdmin(estadoMarca);
  ligarAcoesMarca(raiz);
}

const carregarRevisoesAdmin = () => carregarRevisoes(acesso, naoDono);
async function ativarPainel() {
  if (parou || abaAtual !== 'painel') return;
  if (!painelIniciado && !painelCarregando) {
    painelCarregando = true;
    desenhar();
    await ping(true);
    if (parou || abaAtual !== 'painel') { painelCarregando = false; return; }
    await Promise.all([ping(), carregarPainel(), carregarPessoas(), carregarConvites(false), carregarFila(false), carregarRevisoesAdmin()]);
    painelCarregando = false;
    if (parou || abaAtual !== 'painel') return;
    painelIniciado = true;
  }
  iniciarTimersPainel();
}

function trocarAba(aba) {
  abaAtual = aba === 'marca' ? 'marca' : 'painel';
  const painelAtivo = abaAtual === 'painel';
  const conteudo = $('#conteudo');
  const convites = $('#convites-raiz');
  const marca = $('#marca-raiz');
  const abaP = $('#aba-painel');
  const abaM = $('#aba-marca');
  const atualizar = $('#atualizar');
  const atualizado = $('#atualizado');
  if (conteudo) conteudo.hidden = !painelAtivo;
  if (convites) convites.hidden = !painelAtivo;
  const revisoes = $('#revisao-raiz'); if (revisoes) revisoes.hidden = !painelAtivo;
  if (marca) marca.hidden = painelAtivo;
  if (atualizar) atualizar.hidden = !painelAtivo;
  if (atualizado) atualizado.hidden = !painelAtivo;
  if (abaP) {
    abaP.classList.toggle('ativa', painelAtivo);
    abaP.setAttribute('aria-selected', painelAtivo ? 'true' : 'false');
  }
  if (abaM) {
    abaM.classList.toggle('ativa', !painelAtivo);
    abaM.setAttribute('aria-selected', !painelAtivo ? 'true' : 'false');
  }
  if (painelAtivo) {
    ativarPainel();
  } else {
    pararTimersPainel();
    desenharMarca();
  }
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

(async () => {
  if (!acesso) return bloqueio('Entre primeiro', 'Para ver o painel, entre no app com a conta do administrador e volte aqui.');
  const b = $('#banco'); b.hidden = false; b.textContent = acesso.banco === 'producao' ? 'Produção' : 'Teste'; b.classList.toggle('prod', acesso.banco === 'producao');
  void BANCOS;
  try { await carregarTextos((navigator.language || 'pt').slice(0, 2)); } catch (e) { /* sem texto, aparece a chave */ }
  const marca = $('#marca-logo'); marca.setAttribute('aria-label', t('app.geral.inicio')); marca.title = t('app.geral.inicio');
  ligarAjudaAdmin();
  $('#atualizar').onclick = () => { if (abaAtual !== 'painel') return; ping(false); carregarPainel(); carregarPessoas(); carregarConvites(false); carregarFila(false); };
  const abaP = $('#aba-painel'), abaM = $('#aba-marca');
  if (abaP) abaP.onclick = () => { window.location.hash = '#painel'; trocarAba('painel'); };
  if (abaM) abaM.onclick = () => { window.location.hash = '#marca'; trocarAba('marca'); };
  window.addEventListener('hashchange', () => {
    const h = (window.location.hash || '').toLowerCase();
    trocarAba(h === '#marca' || h === '#presskit' || h === '#press-kit' ? 'marca' : 'painel');
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearTimeout(timerConvites); return; }
    if (!parou && abaAtual === 'painel') {
      Promise.all([recarregarConvites(true), recarregarFila()]).then(() => { desenharConvites(); agendarAtualizacaoConvites(25000); }).catch(() => { agendarAtualizacaoConvites(45000); });
    }
  });
  const hInicial = (window.location.hash || '').toLowerCase();
  trocarAba(['#marca', '#presskit', '#press-kit'].includes(hInicial) ? 'marca' : 'painel');
})();
