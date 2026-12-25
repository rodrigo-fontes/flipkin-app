// FlipKin · Estúdio de Criação do Painel (#1357): minhas peças (lista), nova peça e editor. As peças ficam na conta do administrador
// (seções peca_* da ação admin); o que ainda não foi salvo fica em rascunho automático neste navegador. A arte vem de modelos.mjs.
import { t, localeAtual } from './textos.js?v=1ef8526';
import { esc } from './admin_vis.mjs?v=1ef8526';
import { dataCurta } from './convites_vis.mjs?v=1ef8526';
import { PECAS_INICIAIS, TIPOS, assinaturaHtml, conferir, desenhar, medidasDe, modelosDoTipo, novaPeca, obterModelo } from './modelos.mjs?v=1ef8526';
import { baixarSvg, baixarBlob } from './admin_presskit.mjs?v=1ef8526';
import { montarEstudioERelease, renderHtmlEstudioDinamico, desenharCardNoCanvas, FORMATOS, MARCAS_ESTUDIO } from './admin_estudio.mjs?v=1ef8526';
import { LIVRE, PARA_IMPRIMIR, CAMPOS_ACABAMENTO, tipoDe, limparPeca, limparLivre, mudarModelo, lerRascunhos, guardarRascunho, apagarRascunho, recolherAntigo,
  filtrar, contagens, comecos, nomeDeArquivo, arquivosDaPeca, pixels, comoImagem, cssImpressao } from './admin_pecas_dados.mjs?v=1ef8526';

const T = (k, v, n) => t('app.adm.pec.' + k, v, n);
const novoEstado = () => ({ tela: 'lista', itens: null, erro: false, filtro: '', busca: '', menu: null, peca: null, modo: 'corte', aba: 'dados', lado: 'frente', ocupado: false, recado: null });
let E = novoEstado(), API = null, raiz = null, relogio = null, seqNova = 0;
export const estadoPecas = () => E;

const ICO = {
  mais: 'M12 5v14M5 12h14', volta: 'M15 5l-7 7 7 7', lapis: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3', texto: 'M5 6h14M12 6v13M9 19h6',
  copia: 'M9 9h11v11H9zM5 15H4V4h11v1', baixa: 'M12 4v11M7 11l5 5 5-5M5 20h14', lixo: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', ok: 'M5 12l5 5 9-10',
  pontos: 'M5 12h.01M12 12h.01M19 12h.01', alerta: 'M12 4l9 16H3zM12 10v4M12 17h.01',
};
const ico = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${esc(ICO[n])}"/></svg>`;
const medida = (m) => `${m.largura} × ${m.altura} ${m.unidade}`;
const comSangria = (m) => `${m.largura + 2 * m.sangria} × ${m.altura + 2 * m.sangria} ${m.unidade}`;
export function quando(iso, agora = new Date()) {
  if (!iso) return '';
  const d = new Date(iso), dia = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), dif = Math.round((dia(agora) - dia(d)) / 864e5);
  if (dif === 0) return T('hoje', { hora: d.toLocaleTimeString(localeAtual(), { hour: '2-digit', minute: '2-digit' }) });
  return dif === 1 ? T('ontem') : dataCurta(iso);
}
const nomeDoTipo = (modelo) => (modelo === LIVRE ? T('livre') : (TIPOS.find((x) => x.id === tipoDe(modelo)) || {}).nome || '');

// ---------- a arte ----------
const img = (svg, alt = '') => `<img class="pc" src="${esc(comoImagem(svg))}" alt="${esc(alt)}">`;
// Miniatura do Post livre: o mesmo desenho do editor, em um canvas pequeno, pintado depois que o HTML entra na tela.
const miniLivre = (dados) => `<canvas class="pc mini-livre" data-livre="${esc(JSON.stringify({ ...dados, foto: '' }))}" aria-hidden="true"></canvas>`;
function arte(p) {
  const tipo = tipoDe(p.modelo);
  if (!tipo) return `<span class="fraco arte-falta">${esc(T('desconhecida'))}</span>`;
  if (p.modelo === LIVRE) { const f = FORMATOS[p.dados.fmt] || FORMATOS['4x5']; return `<span class="${esc(classeDaMedida(f.w, f.h))} sombra">${miniLivre(p.dados)}</span>`; }
  if (tipo === 'assinatura') return `<span class="ass sombra">${assinaturaHtml(p.modelo, p.dados)}</span>`;
  const m = medidasDe(p.modelo, p.dados), lados = obterModelo(p.modelo).lados;
  if (lados.length > 1 && m.largura > m.altura) return `<span class="par"><span class="sombra">${img(desenhar(p.modelo, p.dados, { lado: 'verso' }))}</span><span class="sombra">${img(desenhar(p.modelo, p.dados))}</span></span>`;
  return `<span class="${esc(classeDaMedida(m.largura, m.altura))}${m.forma === 'retangulo' ? ' sombra' : ''}">${img(desenhar(p.modelo, p.dados))}</span>`;
}
const classeDaMedida = (l, a) => (a > l * 1.15 ? 'alta' : l > a * 1.3 ? 'larga' : 'quad');
const larguraNaMesa = (p) => ({ cartao: '280px', assinatura: '280px', marcapagina: '150px' })[tipoDe(p.modelo)] || '180px';
function pintarLivres(onde = raiz) {
  for (const cv of onde.querySelectorAll('canvas[data-livre]')) {
    const st = limparLivre(JSON.parse(cv.dataset.livre)), im = new Image(), cache = new Map([[st.lgId, im]]), item = MARCAS_ESTUDIO.find((m) => m[0] === st.lgId);
    im.onload = () => desenharCardNoCanvas(cv, st, cache, null);
    if (item) im.src = '../../docs/press-kit/' + item[2];
    desenharCardNoCanvas(cv, st, cache, null);
  }
}

// ---------- lista ----------
const ACOES = [['abrir', 'lapis'], ['renomear', 'texto'], ['duplicar', 'copia'], ['baixar', 'baixa'], ['excluir', 'lixo']];
function menu(p) {
  const aberto = E.menu === p.id;
  const itens = ACOES.filter(([a]) => tipoDe(p.modelo) || a === 'renomear' || a === 'excluir');
  return `<button type="button" class="btn-ico" data-p="menu" data-id="${esc(p.id)}" aria-haspopup="menu" aria-expanded="${esc(aberto)}" aria-label="${esc(T('opcoes', { nome: p.nome }))}">${ico('pontos')}</button>${aberto
    ? `<div class="menu" role="menu">${itens.map(([a, i]) => `<button type="button" role="menuitem" data-p="${esc(a)}" data-id="${esc(p.id)}"${a === 'excluir' ? ' class="ex"' : ''}>${ico(i)}${esc(T(a))}</button>`).join('')}</div>` : ''}`;
}
const cartaoDaPeca = (p) => `<li class="peca" style="--w:${esc(larguraNaMesa(p))}">
  <button type="button" class="arte bancada" data-p="abrir" data-id="${esc(p.id)}" aria-label="${esc(T('abrir_aria', { nome: p.nome }))}"${tipoDe(p.modelo) ? '' : ' disabled'}>${arte(p)}</button>
  <div class="leg-peca"><div><b>${esc(p.nome)}</b><span class="fraco">${esc([nomeDoTipo(p.modelo), quando(p.atualizado_em)].filter(Boolean).join(', '))}</span></div>${menu(p)}</div></li>`;
function comecosHtml(sem = '') {
  return comecos().map((g) => {
    const itens = g.itens.filter((i) => i.modelo !== sem);
    return itens.length ? `<div class="grupo"><h3>${esc(g.grupo)}</h3><ul class="mesa baixa">${itens.map((i) => {
      const p = i.modelo === LIVRE ? { modelo: LIVRE, dados: limparLivre({}) } : novaPeca(i.modelo), nome = i.nome || T('livre');
      const sub = i.modelo === LIVRE ? T('livre_d') : tipoDe(i.modelo) === 'assinatura' ? T('colar')
        : [medida(medidasDe(i.modelo, p.dados)), PARA_IMPRIMIR.has(tipoDe(i.modelo)) ? T(obterModelo(i.modelo).lados.length > 1 ? 'dois_lados' : 'um_lado') : ''].filter(Boolean).join(', ');
      return `<li class="peca" style="--w:${esc(larguraNaMesa(p))}"><button type="button" class="arte bancada" data-p="comecar" data-modelo="${esc(i.modelo)}" aria-label="${esc(nome)}">${arte(p)}</button><div class="leg-peca"><div><b>${esc(nome)}</b><span class="fraco">${esc(sub)}</span></div></div></li>`;
    }).join('')}</ul></div>` : '';
  }).join('');
}
function rascunhosHtml() {
  const ids = new Set((E.itens || []).map((p) => p.id)), soltos = lerRascunhos(API.banco).filter((r) => !r.id || !ids.has(r.id));
  if (!soltos.length) return '';
  return `<div class="cartao rasc"><h3>${esc(T('rascunhos_t'))}</h3><p class="fraco">${esc(T('rascunhos_d'))}</p><ul>${soltos.map((r) => `<li><span><b>${esc(r.nome)}</b> <span class="fraco">${esc([nomeDoTipo(r.modelo), quando(r.em)].filter(Boolean).join(', '))}</span></span><span class="rasc-ac">
    <button type="button" class="btn sec peq" data-p="abrir-rascunho" data-chave="${esc(r.chave)}" aria-label="${esc(T('abrir_aria', { nome: r.nome }))}">${esc(T('abrir'))}</button><button type="button" class="btn discreto peq" data-p="descartar" data-chave="${esc(r.chave)}" aria-label="${esc(T('descartar_aria', { nome: r.nome }))}">${esc(T('descartar'))}</button></span></li>`).join('')}</ul></div>`;
}
function mesaHtml() {
  const itens = filtrar(E.itens, { tipo: E.filtro, busca: E.busca });
  return itens.length ? `<ul class="mesa lista">${itens.map(cartaoDaPeca).join('')}</ul>` : `<p class="aviso">${esc(T('nenhuma_busca'))}</p>`;
}
export function listaHtml() {
  if (E.erro) return `<div class="aviso" role="alert"><p>${esc(T('erro_lista'))}</p><button type="button" class="btn sec" data-p="recarregar">${esc(T('tentar'))}</button></div>${rascunhosHtml()}`;
  if (!E.itens) return `<p class="aviso" role="status" aria-busy="true">${esc(T('carregando'))}</p>`;
  if (!E.itens.length) return `${rascunhosHtml()}<div class="vazio bancada"><div class="vaga"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><h3>${esc(T('vazio_t'))}</h3><p>${esc(T('vazio_d'))}</p>
    <div class="vaga-ac"><button type="button" class="btn" data-p="comecar" data-modelo="${esc(modelosDoTipo('cartao')[0].id)}">${esc(T('criar_cartao'))}</button><button type="button" class="btn sec" data-p="iniciais"${E.ocupado ? ' disabled aria-busy="true"' : ''}>${esc(T(E.ocupado ? 'criando' : 'criar_iniciais'))}</button></div></div></div>
    <h3 class="sub-titulo">${esc(T('outra'))}</h3>${comecosHtml(modelosDoTipo('cartao')[0].id)}`;
  const botao = (id, nome, n) => `<button type="button" class="seg-btn${E.filtro === id ? ' on' : ''}" data-p="filtro" data-tipo="${esc(id)}" aria-pressed="${esc(E.filtro === id)}">${esc(nome)} <b>${esc(n)}</b></button>`;
  return `${rascunhosHtml()}<div class="bib-topo"><div class="filtros" role="group" aria-label="${esc(T('filtros'))}">${botao('', T('todas'), E.itens.length)}${contagens(E.itens).map((x) => botao(x.id, x.plural, x.n)).join('')}</div>
    <input type="search" data-p="busca" value="${esc(E.busca)}" placeholder="${esc(T('buscar'))}" aria-label="${esc(T('buscar'))}"><button type="button" class="btn" data-p="nova">${ico('mais')}${esc(T('nova'))}</button></div>
    <div data-mesa>${mesaHtml()}</div>`;
}
const novaHtml = () => `<div class="ed-barra"><button type="button" class="btn-soft volta" data-p="voltar">${ico('volta')}${esc(T('voltar'))}</button><div class="ed-nome"><h1>${esc(T('nova'))}</h1></div></div>${comecosHtml()}`;

// ---------- editor ----------
const sujo = () => JSON.stringify([E.peca.modelo, E.peca.dados]) !== E.salvo;
function estadoTexto() {
  if (!sujo() && E.peca.id) return T('estado_salvo', { quando: quando(E.peca.atualizado_em) });
  if (E.semRascunho) return T('estado_sem_rascunho');
  return T(E.peca.id || E.mexeu ? 'estado_sujo' : 'estado_novo');
}
function vistas() {
  const m = obterModelo(E.peca.modelo);
  if (!PARA_IMPRIMIR.has(m.tipo)) return ['corte'];
  return ['corte', 'sangria', ...(m.verniz && E.peca.dados.verniz ? ['verniz'] : []), ...(m.faca ? ['faca'] : [])];
}
const segVistas = () => `<div class="seg" role="group" aria-label="${esc(T('ver'))}">${['corte', 'sangria', 'verniz', 'faca'].map((v) => `<button type="button" class="seg-btn" data-p="modo" data-modo="${esc(v)}">${esc(T('v_' + v))}</button>`).join('')}</div>`;
function campoHtml(c) {
  const id = `pc-${c.id}`, v = E.peca.dados[c.id], comum = `id="${esc(id)}" data-campo="${esc(c.id)}"${c.max ? ` maxlength="${esc(c.max)}"` : ''}`;
  const rotulo = `<label class="l" for="${esc(id)}">${esc(c.rotulo)}${c.ajuda ? ` <small class="fraco">${esc(c.ajuda)}</small>` : ''}</label>`;
  if (c.tipo === 'liga') return `<label class="check-inline"><input type="checkbox" ${comum}${v ? ' checked' : ''}>${esc(c.rotulo)}</label>`;
  if (c.tipo === 'escolha') return `<div class="fld"><span class="rot-c" id="${esc(id)}-r">${esc(c.rotulo)}</span><div class="seg" role="group" aria-labelledby="${esc(id)}-r">${c.opcoes.map((o) => `<button type="button" class="seg-btn${o.id === v ? ' on' : ''}" aria-pressed="${esc(o.id === v)}" data-p="escolha" data-campo-id="${esc(c.id)}" data-valor="${esc(o.id)}">${esc(o.rotulo)}</button>`).join('')}</div></div>`;
  if (c.tipo === 'imagem') return `<div class="fld"><span class="rot-c">${esc(c.rotulo)}</span><div class="upload-btns"><label class="btn-soft">${esc(T('foto_escolher'))}<input type="file" class="so-leitor" accept="image/png,image/jpeg,image/webp" data-foto="${esc(c.id)}"></label>${v ? `<button type="button" class="btn-soft" data-p="tirar-foto" data-campo-id="${esc(c.id)}">${esc(T('foto_tirar'))}</button>` : ''}</div></div>`;
  if (c.tipo === 'longo') return `<div class="fld">${rotulo}<textarea ${comum} rows="3">${esc(v)}</textarea></div>`;
  return `<div class="fld">${rotulo}<input type="${c.tipo === 'email' ? 'email' : 'text'}" ${comum} value="${esc(v)}" autocomplete="off"></div>`;
}
const barra = () => {
  const ass = tipoDe(E.peca.modelo) === 'assinatura', acao = (a, cls, txt, i = '') => `<button type="button" class="${esc(cls)}" data-p="${esc(a)}">${i ? ico(i) : ''}${esc(txt)}</button>`;
  return `<div class="ed-barra"><button type="button" class="btn-soft volta" data-p="voltar" aria-label="${esc(T('voltar'))}">${ico('volta')}<span>${esc(T('voltar'))}</span></button>
    <div class="ed-nome"><h1><span data-nome>${esc(E.peca.nome)}</span><button type="button" class="btn-ico" data-p="renomear-aqui" aria-label="${esc(T('renomear'))}">${ico('lapis')}</button></h1><span class="fraco" data-estado role="status">${esc(estadoTexto())}</span></div>
    <div class="ed-acoes">${E.peca.id ? acao('duplicar-aqui', 'btn-soft dup', T('duplicar'), 'copia') : ''}${ass ? acao('copiar-html', 'btn-soft cod', T('copiar_html')) + acao('salvar', 'btn sec', T('salvar')) + acao('copiar-ass', 'btn', T('copiar_ass')) : acao('exportar', 'btn sec', T('exportar')) + acao('salvar', 'btn', T('salvar'))}</div></div>`;
};
function ladoHtml(lado, classe = '', regua = true) {
  const m = medidasDe(E.peca.modelo, E.peca.dados), mm = m.unidade === 'mm';
  const dentro = `<span class="arte-l${m.forma === 'retangulo' ? ' sombra' : ''}"></span>`;
  return `<div class="lado${classe}" data-lado="${esc(lado)}"><span class="rot"></span>${regua && mm ? `<div class="regua"><div class="rx"><span></span></div><div class="ry"><span></span></div>${dentro}</div>` : dentro}</div>`;
}
const cartaHtml = (tema) => `<div class="lado"><span class="rot">${esc(T('tema_' + tema))}</span><div class="carta${tema === 'escuro' ? ' esc' : ''}"><header><b>${esc(T('carta_t'))}</b></header><div class="txt"><p>${esc(T('carta_d'))}</p><div data-ass="${esc(tema)}"></div></div></div></div>`;
export function editorHtml() {
  const p = E.peca;
  if (p.modelo === LIVRE) return `<div class="ed-livre"><div class="preso">${barra()}</div>${renderHtmlEstudioDinamico()}</div>`;
  const m = obterModelo(p.modelo), med = medidasDe(p.modelo, p.dados), ass = m.tipo === 'assinatura', imprime = PARA_IMPRIMIR.has(m.tipo), alto = !ass && med.altura > med.largura * 1.4;
  const dados = m.campos.filter((c) => !CAMPOS_ACABAMENTO.has(c.id)), acab = m.campos.filter((c) => CAMPOS_ACABAMENTO.has(c.id)), modelos = modelosDoTipo(m.tipo);
  const lados = m.lados || ['frente'], um = !ass && lados.length < 2, abas = ['dados', 'layout', ...(imprime ? ['grafica'] : [])];
  return `<div class="preso">${barra()}<div class="mesa-corte bancada so-cel-b"><div class="lados${ass ? ' cartas' : ''}${um ? ' um' : ''}${alto ? ' altos' : ''}">${ass ? cartaHtml('claro') : lados.map((l) => `<button type="button" class="lado${l === E.lado ? ' foco' : ''}" data-p="lado" data-lado="${esc(l)}"><span class="arte-l${med.forma === 'retangulo' ? ' sombra' : ''}"></span><span class="rot"></span></button>`).join('')}</div></div>
    <div class="tabs-cel" style="--t:${esc(abas.length)}">${abas.map((a) => `<button type="button" class="tab-btn${E.aba === a ? ' on' : ''}" aria-pressed="${esc(E.aba === a)}" data-p="aba" data-aba-cel="${esc(a)}">${esc(T(a))}</button>`).join('')}</div></div>
  <div class="ed${alto ? ' alto' : ''}" data-aba="${esc(E.aba)}"><aside class="inspector"><div class="tab-body ab-dados">${dados.length ? '' : `<p class="fraco">${esc(T('sem_campos'))}</p>`}${dados.filter((c) => c.tipo !== 'liga').map(campoHtml).join('')}<div class="lig">${dados.filter((c) => c.tipo === 'liga').map(campoHtml).join('')}</div>${ass ? `<div class="fld"><span class="rot-c">${esc(T('colar_t'))}</span><ol class="passos"><li>${esc(T('colar_1'))}</li><li>${esc(T('colar_2'))}</li><li>${esc(T('colar_3'))}</li></ol></div>` : ''}</div>
    ${imprime ? `<div class="tab-body ab-acab"><div class="so-cel-b">${segVistas()}<p class="nota-modo"></p></div>${acab.length ? `<div class="vz">${acab.filter((c) => c.tipo === 'liga').map(campoHtml).join('')}<div class="vz-det">${acab.filter((c) => c.tipo !== 'liga').map(campoHtml).join('')}<p class="fraco">${esc(T('verniz_d'))}</p></div></div>` : ''}<div class="fld"><span class="rot-c">${esc(T('conferencia'))}</span><ul class="conf" data-conf></ul></div></div>` : `<ul class="conf ab-dados" data-conf></ul>`}</aside>
    <div class="palco"><div class="mesa-corte bancada so-pc">${imprime ? `<div class="mc-topo"><p class="nota-modo"></p>${segVistas()}</div>` : ''}<div class="lados${um ? ' um' : ''}${alto ? ' altos' : ''}">${ass ? cartaHtml('claro') + cartaHtml('escuro') : lados.map((l) => ladoHtml(l)).join('')}</div></div>
      <div class="faixa-lay"><h3>${esc(T('layout'))}</h3><div class="lays" style="--n:${esc(Math.min(modelos.length, 6))}">${modelos.map((x) => `<button type="button" class="lay" data-p="layout" data-modelo="${esc(x.id)}"><span class="mini"></span><span><b>${esc(x.nome)}</b><small>${esc(x.descricao || '')}</small></span></button>`).join('')}</div></div></div></div>`;
}
function conferenciaHtml() {
  const p = E.peca, avisos = conferir(p.modelo, p.dados), m = obterModelo(p.modelo), med = medidasDe(p.modelo, p.dados);
  const linha = (txt, ruim) => `<li${ruim ? ' class="ruim"' : ''}>${ico(ruim ? 'alerta' : 'ok')}<span>${esc(txt)}</span></li>`;
  return [...(avisos.length ? avisos.map((a) => linha(a.aviso, true)) : tipoDe(p.modelo) === 'assinatura' ? [] : [linha(T('conf_ok'))]),
    ...(PARA_IMPRIMIR.has(m.tipo) ? [linha(T('conf_sangria', { n: med.sangria }))] : []), ...(m.verniz && p.dados.verniz ? [linha(T('conf_verniz'))] : [])].join('');
}
const pintarMinis = () => {
  const p = E.peca, guard = { ...E.guardados };
  for (const b of raiz.querySelectorAll('.lay')) {
    const outro = b.dataset.modelo === p.modelo ? p : mudarModelo(p, b.dataset.modelo, { ...guard }).peca, m = obterModelo(outro.modelo), em = b.dataset.modelo === p.modelo;
    b.classList.toggle('on', em); b.setAttribute('aria-pressed', em);
    b.querySelector('.mini').innerHTML = m.tipo === 'assinatura' ? `<span class="mini-ass"><span>${assinaturaHtml(outro.modelo, outro.dados)}</span></span>` : m.lados.map((l) => img(desenhar(outro.modelo, outro.dados, { lado: l }))).join('');
  }
};
// Redesenha só a prévia: o formulário fica como está, com o foco no lugar.
function pintar(minis = true) {
  const p = E.peca; if (!p || p.modelo === LIVRE) return atualizarEstado();
  const m = obterModelo(p.modelo), vs = vistas(); if (!vs.includes(E.modo)) E.modo = 'corte';
  if (m.tipo === 'assinatura') for (const e of raiz.querySelectorAll('[data-ass]')) e.innerHTML = assinaturaHtml(p.modelo, p.dados, { tema: e.dataset.ass });
  else for (const e of raiz.querySelectorAll('[data-lado]')) {
    const mask = E.modo === 'verniz' && e.dataset.lado === 'verso', lado = mask || E.modo === 'verniz' || E.modo === 'faca' ? 'frente' : e.dataset.lado, med = medidasDe(p.modelo, p.dados);
    const vista = mask ? 'mascara' : E.modo, extra = vista === 'corte' ? 0 : 2 * med.sangria, rot = mask ? T('mascara') : T(lado);
    e.querySelector('.arte-l').innerHTML = img(desenhar(p.modelo, p.dados, { lado, vista }), [p.nome, rot].join(': '));
    e.querySelector('.rot').textContent = rot;
    const rx = e.querySelector('.rx span');
    if (rx) { rx.textContent = `${med.largura + extra} mm`; e.querySelector('.ry span').textContent = `${med.altura + extra} mm`; const g = e.querySelector('.regua').style; g.setProperty('--nx', (med.largura + extra) / 5); g.setProperty('--ny', (med.altura + extra) / 5); }
  }
  for (const b of raiz.querySelectorAll('[data-modo]')) { b.hidden = !vs.includes(b.dataset.modo); b.classList.toggle('on', b.dataset.modo === E.modo); b.setAttribute('aria-pressed', b.dataset.modo === E.modo); }
  for (const n of raiz.querySelectorAll('.nota-modo')) n.textContent = T('n_' + E.modo, { medida: comSangria(medidasDe(p.modelo, p.dados)) });
  for (const c of raiz.querySelectorAll('[data-conf]')) c.innerHTML = conferenciaHtml();
  const det = raiz.querySelector('.vz-det'); if (det) det.hidden = !p.dados.verniz;
  if (minis) pintarMinis(); else { clearTimeout(relogio); relogio = setTimeout(() => { if (E.tela === 'editor') pintarMinis(); }, 250); }
  atualizarEstado();
}
function atualizarEstado() { const e = raiz.querySelector('[data-estado]'); if (e && E.peca) e.textContent = estadoTexto(); }
function mudou() {
  const p = E.peca; E.mexeu = true;
  if (sujo()) E.semRascunho = !guardarRascunho(API.banco, { ...p, chave: E.chave, em: new Date().toISOString() });
  else { apagarRascunho(API.banco, E.chave); E.semRascunho = false; }
}

// ---------- telas ----------
export function desenharPecas() {
  if (!raiz || !raiz.isConnected) return;
  const ed = E.tela === 'editor';
  document.body.classList.toggle('pecas-editor', ed);
  document.body.classList.toggle('pecas-cheia', E.tela !== 'lista');
  raiz.innerHTML = `<div class="pecas">${ed ? editorHtml() : E.tela === 'nova' ? novaHtml() : listaHtml()}</div><p class="brinde" role="status" aria-live="polite" ${E.recado ? '' : 'hidden'}>${esc(E.recado || '')}</p>`;
  if (ed && E.peca.modelo === LIVRE) montarEstudioERelease(raiz, { estadoInicial: E.peca.dados, lerFoto: (f) => reduzirFoto(f).catch((e) => { brinde(T('foto_erro')); throw e; }), aoMudar: (st) => { if (E.tela !== 'editor' || E.peca.modelo !== LIVRE) return; E.peca.dados = limparLivre(st); if (sujo() || E.mexeu) mudou(); atualizarEstado(); } });
  else if (ed) pintar();
  pintarLivres();
}
function brinde(txt) {
  E.recado = txt; const b = raiz && raiz.querySelector('.brinde'); if (b) { b.hidden = false; b.textContent = txt; }
  clearTimeout(brinde.t); brinde.t = setTimeout(() => { E.recado = null; const x = raiz && raiz.querySelector('.brinde'); if (x) x.hidden = true; }, 5000);
}
const irPara = (tela) => { E.tela = tela; E.menu = null; E.recado = null; desenharPecas(); globalThis.scrollTo?.(0, 0); };
async function chamar(valor) {
  try { const r = await API.chamar(valor); return (r && r.dados) || { erro: 'geral' }; }
  catch (e) { if (API.semAcesso(e)) { API.naoDono(); return { erro: 'acesso' }; } return { erro: e && e.status === 413 ? 'dados' : 'geral' }; }
}
export async function carregarPecas() {
  E.erro = false; const r = await chamar({ secao: 'pecas' });
  if (Array.isArray(r)) E.itens = r.map((x) => { const p = limparPeca(x); return { ...x, dados: p ? p.dados : {}, modelo: x.modelo }; }); else E.erro = true;
  if (E.tela === 'lista') desenharPecas();
}
const textoDoErro = (r) => T({ nome: 'e_nome', limite: 'e_limite', peca: 'e_peca', dados: 'e_grande' }[r.erro] || 'e_geral');

function abrirEditor(p, { chave, salvo = null, recuperada = false }) {
  const l = obterModelo(p.modelo);
  Object.assign(E, { peca: p, chave, salvo, guardados: {}, modo: 'corte', aba: 'dados', mexeu: recuperada, semRascunho: false, lado: l && l.lados && l.lados.includes('verso') && l.tipo === 'cartao' ? 'verso' : 'frente' });
  irPara('editor'); raiz.querySelector('[data-p="voltar"]')?.focus({ preventScroll: true });
  if (recuperada) brinde(T('recuperado'));
}
export function comecarPeca(modelo, dados) {
  const p = modelo === LIVRE ? { v: 1, modelo, nome: T('livre'), dados: limparLivre(dados) } : novaPeca(modelo, null, dados);
  if (modelo !== LIVRE) p.nome = tipoDe(modelo) === 'post' ? obterModelo(modelo).nome : nomeDoTipo(modelo);
  abrirEditor(p, { chave: `nova-${Date.now().toString(36)}-${(++seqNova).toString(36)}`, salvo: dados ? '' : JSON.stringify([p.modelo, p.dados]) });
}
async function inteira(id) {
  const item = E.itens.find((p) => p.id === id); if (!item) return null;
  if (!item.com_foto) return item;
  const r = await chamar({ secao: 'peca_ler', id }), p = r.erro ? null : limparPeca(r);
  if (!p) { brinde(textoDoErro(r)); return null; }
  return { ...item, dados: p.dados };
}
async function abrirPeca(id) {
  const base = await inteira(id); if (!base) return;
  const p = { id: base.id, v: base.v, modelo: base.modelo, nome: base.nome, atualizado_em: base.atualizado_em, dados: { ...base.dados } }, salvo = JSON.stringify([p.modelo, p.dados]);
  const r = lerRascunhos(API.banco).find((x) => x.chave === id);
  if (r) Object.assign(p, { modelo: r.modelo, dados: r.dados });
  abrirEditor(p, { chave: id, salvo, recuperada: !!r });
}
function abrirRascunho(chave) {
  const r = lerRascunhos(API.banco).find((x) => x.chave === chave); if (!r) return desenharPecas();
  abrirEditor({ v: 1, modelo: r.modelo, nome: r.nome, dados: r.dados }, { chave, salvo: '', recuperada: true });
}
async function gravar(p, { id = null } = {}) {
  const nome = p.nome.trim(), modelo = p.modelo, v = p.v || 1, dados = structuredClone(p.dados);
  const r = await chamar({ secao: 'peca_salvar', ...(id ? { id } : {}), nome, modelo, v, dados });
  if (r.ok) {
    const temFoto = Object.values(dados).some((x) => typeof x === 'string' && x.startsWith('data:'));
    const item = { id: r.id, nome, modelo, v, dados: { ...dados }, com_foto: temFoto, atualizado_em: r.atualizado_em };
    E.itens = [item, ...(E.itens || []).filter((x) => x.id !== r.id)];
  }
  return r;
}
async function duplicar(p) {
  const nome = [...T('copia', { nome: p.nome })].slice(0, 80).join(''), r = await gravar({ ...p, nome });
  if (r.ok) { brinde(T('duplicada')); if (E.tela === 'lista') desenharPecas(); } else if (r.erro !== 'acesso') brinde(textoDoErro(r));
  return r;
}
async function criarIniciais() {
  if (E.ocupado) return; E.ocupado = true; desenharPecas();
  let r = { ok: true };
  for (const p of [...PECAS_INICIAIS].reverse()) { r = await gravar(p); if (!r.ok) break; }
  E.ocupado = false; if (r.erro === 'acesso') return;
  desenharPecas(); brinde(r.ok ? T('iniciais_ok') : textoDoErro(r));
}

// ---------- diálogos (o <dialog> do navegador cuida do foco preso e do Esc) ----------
function dialogo(html, { grande = false, ao = {} } = {}) {
  document.getElementById('pecas-dlg')?.remove();
  const d = document.createElement('dialog'); d.id = 'pecas-dlg'; d.className = `dlg cartao${grande ? ' g' : ''}`; d.setAttribute('aria-labelledby', 'pecas-dlg-t');
  d.innerHTML = `<form method="dialog" novalidate>${html}<p class="erro" role="alert" data-erro hidden></p></form>`;
  document.body.append(d);
  const volta = document.activeElement, erro = (txt) => { const e = d.querySelector('[data-erro]'); e.textContent = txt || ''; e.hidden = !txt; };
  d.addEventListener('close', () => { d.remove(); if (volta && volta.isConnected) volta.focus({ preventScroll: true }); });
  d.addEventListener('click', (e) => { if (e.target === d && !d.dataset.ocupado) d.close(); });
  d.addEventListener('cancel', (e) => { if (d.dataset.ocupado) e.preventDefault(); });
  const cancela = d.querySelector('[data-cancela]');
  cancela.onclick = () => { if (!d.dataset.ocupado) d.close(); };
  d.querySelector('form').onsubmit = async (e) => {
    e.preventDefault(); if (d.dataset.ocupado) return;
    const ok = d.querySelector('[data-ok]'), rot = ok.textContent, travados = [...d.querySelectorAll('input, textarea, select, fieldset')].filter((x) => !x.disabled);
    erro('');
    d.dataset.ocupado = '1'; ok.disabled = true; cancela.disabled = true;
    for (const x of travados) x.disabled = true;
    ok.setAttribute('aria-busy', 'true'); if (ao.espera) ok.textContent = ao.espera;
    let falha; try { falha = await ao.confirmar(d); } catch { falha = T('e_geral'); }
    delete d.dataset.ocupado;
    if (!d.isConnected) return;
    ok.disabled = false; cancela.disabled = false;
    for (const x of travados) x.disabled = false;
    ok.removeAttribute('aria-busy'); ok.textContent = rot;
    if (falha) erro(falha); else d.close();
  };
  ao.montar?.(d); d.showModal(); pintarLivres(d); d.querySelector('[data-foco]')?.focus();
  return d;
}
const pe = (ok, classe = 'btn') => `<div class="dlg-pe"><button type="button" class="btn sec" data-cancela>${esc(T('cancelar'))}</button><button type="submit" class="${esc(classe)}" data-ok>${esc(ok)}</button></div>`;
const campoNome = (nome) => `<div class="fld"><label class="l" for="pecas-nome">${esc(T('nome_l'))}</label><input type="text" id="pecas-nome" maxlength="80" value="${esc(nome)}" autocomplete="off" data-foco></div>`;
const nomeDigitado = (d) => { const c = d.querySelector('#pecas-nome'), n = c.value.trim(); c.setAttribute('aria-invalid', n ? 'false' : 'true'); return n; };

function dlgSalvar() {
  const p = E.peca, item = p.id && E.itens && E.itens.find((x) => x.id === p.id), op = (v, tit, sub, on) => `<label class="op"><input type="radio" name="como" value="${esc(v)}"${on ? ' checked' : ''}><span>${esc(tit)}<small>${esc(sub)}</small></span></label>`;
  dialogo(`<h2 id="pecas-dlg-t">${esc(T('salvar_t'))}</h2><div class="salva"><div class="salva-arte">${arte(p)}</div>${campoNome(p.nome)}</div>
    ${p.id ? `<fieldset class="opc">${op('atualizar', T('atualizar', { nome: item ? item.nome : p.nome }), T('atualizar_d', { quando: quando(p.atualizado_em) }), true)}${op('nova', T('como_nova'), T('como_nova_d'), false)}</fieldset>` : ''}<p class="fraco">${esc(T('onde_fica'))}</p>${pe(T('salvar'))}`, { ao: { espera: T('salvando'), confirmar: async (d) => {
    const nome = nomeDigitado(d); if (!nome) return T('e_nome');
    const idAntes = p.id || null, nomeAntes = p.nome;
    const nova = !idAntes || d.querySelector('[name=como]:checked').value === 'nova';
    const comoCopia = Boolean(idAntes && nova);
    const chaveAntes = E.chave, modeloEnviado = p.modelo, dadosEnviados = structuredClone(p.dados);
    const versaoDe = (x) => JSON.stringify([x.modelo, x.dados]);
    const versaoEnviada = versaoDe({ modelo: modeloEnviado, dados: dadosEnviados });
    const r = await gravar({ ...p, nome, modelo: modeloEnviado, dados: dadosEnviados }, { id: nova ? null : idAntes });
    if (!r.ok) return textoDoErro(r);
    Object.assign(p, { id: r.id, nome: p.nome === nomeAntes ? nome : p.nome, atualizado_em: r.atualizado_em });
    const mesmaPeca = E.peca === p || (!comoCopia && (E.chave === chaveAntes || E.chave === r.id));
    if (E.tela === 'editor' && mesmaPeca) {
      const alvo = E.peca;
      Object.assign(alvo, { id: r.id, nome: alvo.nome === nomeAntes ? nome : alvo.nome, atualizado_em: r.atualizado_em });
      if (versaoDe(alvo) === versaoEnviada) {
        apagarRascunho(API.banco, chaveAntes);
        if (r.id !== chaveAntes) apagarRascunho(API.banco, r.id);
        Object.assign(E, { chave: r.id, salvo: versaoEnviada, mexeu: false, semRascunho: false });
        trocarBarra(); brinde(T('salva'));
      } else {
        const okRasc = guardarRascunho(API.banco, { ...alvo, id: r.id, chave: r.id, em: new Date().toISOString() });
        if (okRasc && chaveAntes !== r.id) apagarRascunho(API.banco, chaveAntes);
        Object.assign(E, { chave: r.id, salvo: versaoEnviada, mexeu: true, semRascunho: !okRasc });
        trocarBarra();
      }
      return;
    }
    const rascAntes = lerRascunhos(API.banco).find((x) => x.chave === chaveAntes);
    if (comoCopia && E.peca !== p) {
      if (rascAntes && versaoDe(rascAntes) === versaoEnviada && !(E.tela === 'editor' && E.chave === chaveAntes && versaoDe(E.peca) !== versaoEnviada)) {
        apagarRascunho(API.banco, chaveAntes);
      }
    } else if (rascAntes && versaoDe(rascAntes) !== versaoEnviada) {
      const nomeRasc = rascAntes.nome === nomeAntes ? nome : rascAntes.nome;
      const okRasc = guardarRascunho(API.banco, { ...rascAntes, id: r.id, chave: r.id, nome: nomeRasc, em: rascAntes.em || new Date().toISOString() });
      if (okRasc && chaveAntes !== r.id) apagarRascunho(API.banco, chaveAntes);
    } else if (E.peca === p && E.semRascunho && versaoDe(p) !== versaoEnviada) {
      const okRasc = guardarRascunho(API.banco, { ...p, id: r.id, chave: r.id, em: new Date().toISOString() });
      if (okRasc && chaveAntes !== r.id) apagarRascunho(API.banco, chaveAntes);
    } else {
      apagarRascunho(API.banco, chaveAntes);
      const rascId = r.id !== chaveAntes && lerRascunhos(API.banco).find((x) => x.chave === r.id);
      if (rascId && versaoDe(rascId) === versaoEnviada) apagarRascunho(API.banco, r.id);
    }
    if (mesmaPeca && E.peca) {
      Object.assign(E.peca, { id: r.id, nome: E.peca.nome === nomeAntes ? nome : E.peca.nome, atualizado_em: r.atualizado_em });
      Object.assign(E, { chave: r.id, salvo: versaoEnviada });
    }
    if (E.tela === 'lista') desenharPecas();
  } } });
}
function trocarBarra() { const b = raiz.querySelector('.ed-barra'); if (b) { const x = document.createElement('div'); x.innerHTML = barra(); b.replaceWith(x.firstElementChild); } }
function dlgRenomear(p, aqui = false) {
  dialogo(`<h2 id="pecas-dlg-t">${esc(T('renomear_t'))}</h2>${campoNome(p.nome)}${pe(T('salvar'))}`, { ao: { espera: T('salvando'), montar: (d) => setTimeout(() => d.querySelector('#pecas-nome').select()), confirmar: async (d) => {
    const nome = nomeDigitado(d); if (!nome) return T('e_nome');
    if (p.id) { const r = await chamar({ secao: 'peca_renomear', id: p.id, nome }); if (!r.ok) return textoDoErro(r); }
    p.nome = nome; const item = E.itens && E.itens.find((x) => x.id === p.id); if (item) item.nome = nome;
    if (aqui) { trocarBarra(); if (!p.id) mudou(); } else desenharPecas();
    if (p.id) brinde(T('renomeada'));
  } } });
}
function dlgExcluir(p) {
  dialogo(`<h2 id="pecas-dlg-t">${esc(T('excluir_t', { nome: p.nome }))}</h2><p>${esc(T('excluir_d'))}</p>${pe(T('excluir'), 'btn perigo')}`, { ao: { espera: T('excluindo'), confirmar: async () => {
    const r = await chamar({ secao: 'peca_excluir', id: p.id }); if (!r.ok && r.erro !== 'peca') return textoDoErro(r);
    apagarRascunho(API.banco, p.id); E.itens = E.itens.filter((x) => x.id !== p.id); desenharPecas(); brinde(T('excluida'));
  } } });
}
function dlgDescartar(chave) {
  const r = lerRascunhos(API.banco).find((x) => x.chave === chave); if (!r) return;
  dialogo(`<h2 id="pecas-dlg-t">${esc(T('descartar_t'))}</h2><p>${esc(T('descartar_d', { nome: r.nome }))}</p>${pe(T('descartar'), 'btn perigo')}`, { ao: { confirmar: () => { apagarRascunho(API.banco, chave); desenharPecas(); } } });
}

// ---------- exportar ----------
export function opcoesDeExportar(p) {
  const tipo = tipoDe(p.modelo), arqs = arquivosDaPeca(p);
  if (tipo === 'post') return [{ id: 'png', tit: T('x_png'), sub: medida(medidasDe(p.modelo, p.dados)), on: true }, { id: 'svg', tit: T('x_svg'), sub: T('x_svg_d', { n: 1 }), arqs }];
  const px = pixels(p), med = medidasDe(p.modelo, p.dados), lados = arqs.filter((a) => a.chave === 'frente' || a.chave === 'verso'), extras = arqs.filter((a) => !lados.includes(a));
  return [{ id: 'pdf', tit: T('x_pdf'), sub: T('x_pdf_d', { lados: T(lados.length > 1 ? 'dois_lados' : 'um_lado'), medida: comSangria(med) }), on: true, arqs: lados },
    ...extras.map((a) => ({ id: 'pdf-' + a.chave, tit: T('x_pdf_extra', { nome: a.rotulo }), sub: T('x_pdf_extra_d', { medida: comSangria(med) }), on: true, arqs: [a] })),
    { id: 'svg', tit: T('x_svg'), sub: T('x_svg_d', { n: arqs.length }), arqs }, { id: 'png', tit: T('x_png'), sub: T('x_png_d', { medida: `${px.w} × ${px.h} px` }) }];
}
export function recadoGrafica(p) {
  const m = obterModelo(p.modelo), med = medidasDe(p.modelo, p.dados);
  return [T('recado_' + m.tipo, { medida: medida(med) }), m.verniz && p.dados.verniz ? T('recado_verniz') : '', T('recado_fim', { n: med.sangria })].filter(Boolean).join(' ');
}
const respiro = (ms) => new Promise((ok) => setTimeout(ok, ms));
function pngDoSvg(svg, w, h) {
  return new Promise((ok, erro) => { const im = new Image(); im.onerror = () => erro(new Error('imagem')); im.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); c.toBlob((b) => (b ? ok(b) : erro(new Error('png'))), 'image/png'); }; im.src = comoImagem(svg); });
}
async function imprimir(lista, nome) {
  document.getElementById('pecas-impressao')?.remove(); document.getElementById('pecas-impressao-css')?.remove();
  const css = document.createElement('style'), folha = document.createElement('div'), titulo = document.title;
  css.id = 'pecas-impressao-css'; css.textContent = cssImpressao(lista); folha.id = 'pecas-impressao'; folha.setAttribute('aria-hidden', 'true');
  folha.innerHTML = lista.map((a) => img(a.conteudo)).join('');
  document.head.append(css); document.body.append(folha);
  await Promise.all([...folha.querySelectorAll('img')].map((i) => i.decode()));
  document.title = nome;   // o navegador sugere o título da página como nome do PDF
  // Chrome e Firefox param em print(); o Safari segue adiante e avisa no afterprint. Vale o que vier por último, com teto de 1 minuto.
  const fim = new Promise((ok) => { globalThis.addEventListener('afterprint', ok, { once: true }); setTimeout(ok, 60000); });
  try { globalThis.print(); await fim; } finally { document.title = titulo; css.remove(); folha.remove(); }
}
async function baixarOpcoes(p, ops) {
  const base = nomeDeArquivo(p.nome);
  for (const o of ops.filter((x) => !x.id.startsWith('pdf'))) {
    if (o.id === 'svg') for (const a of o.arqs) { baixarSvg(a.nome, a.conteudo); await respiro(350); }   // seguidos demais, o navegador segura
    if (o.id === 'png') {
      const px = pixels(p), lados = obterModelo(p.modelo).lados;
      for (const l of lados) { baixarBlob(await pngDoSvg(desenhar(p.modelo, p.dados, { lado: l }), px.w, px.h), 'image/png', `${base}${lados.length > 1 ? '-' + l : ''}-${px.w}x${px.h}.png`); await respiro(350); }
    }
  }
  for (const o of ops.filter((x) => x.id.startsWith('pdf'))) await imprimir(o.arqs, o.id === 'pdf' ? base : `${base}-${o.arqs[0].chave}`);
}
function dlgExportar(p) {
  const ops = opcoesDeExportar(p), imprime = PARA_IMPRIMIR.has(tipoDe(p.modelo)), antes = E.peca; E.peca = p;
  const conf = conferenciaHtml(), recado = imprime ? recadoGrafica(p) : ''; E.peca = antes;
  const n = (d) => ops.filter((o) => d.querySelector(`[value="${o.id}"]`).checked);
  dialogo(`<h2 id="pecas-dlg-t">${esc(T('exportar_t', { nome: p.nome }))}</h2><div class="dlg-2"><fieldset class="col opc"><legend>${esc(T('arquivos'))}</legend>${ops.map((o) => `<label class="op"><input type="checkbox" value="${esc(o.id)}"${o.on ? ' checked' : ''}><span>${esc(o.tit)}<small>${esc(o.sub)}</small></span></label>`).join('')}</fieldset>
    <div class="col"><h3>${esc(T('conferencia'))}</h3><ul class="conf">${conf}</ul>${recado ? `<h3>${esc(T('recado_t'))}</h3><div class="recado">${esc(recado)}</div><button type="button" class="btn-soft" data-recado>${ico('copia')}<span>${esc(T('copiar_recado'))}</span></button>` : ''}</div></div>${pe('')}`, { grande: true, ao: {
    montar: (d) => {
      const conta = () => { const q = n(d).reduce((s, o) => s + (o.id === 'svg' ? o.arqs.length : o.id === 'png' ? obterModelo(p.modelo).lados.length : 1), 0); d.querySelector('[data-ok]').textContent = T('baixar_n', { n: q }); };
      d.addEventListener('change', conta); conta();
      const r = d.querySelector('[data-recado]'); if (r) r.onclick = async () => { const ok = await copiar(recado); r.querySelector('span').textContent = T(ok ? 'copiado' : 'erro_copiar'); };
    },
    confirmar: async (d) => { const quais = n(d); if (!quais.length) return T('x_nada'); try { await baixarOpcoes(p, quais); } catch { return T('x_erro'); } },
  } });
}
async function copiar(texto, html = null) {
  try {
    if (html && globalThis.ClipboardItem) await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([texto], { type: 'text/plain' }) })]);
    else await navigator.clipboard.writeText(html || texto);
    return true;
  } catch { return false; }
}
function baixar(p) {
  if (p.modelo === LIVRE) {
    const cv = document.createElement('canvas'), st = limparLivre(p.dados), item = MARCAS_ESTUDIO.find((m) => m[0] === st.lgId), carregar = (src) => new Promise((ok) => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
    return Promise.all([carregar(item && '../../docs/press-kit/' + item[2]), carregar(st.foto), document.fonts?.ready]).then(([logo, foto]) => { desenharCardNoCanvas(cv, { ...st, grade: false }, new Map(logo ? [[st.lgId, logo]] : []), foto); cv.toBlob((b) => (b ? baixarBlob(b, 'image/png', `${nomeDeArquivo(p.nome)}.png`) : brinde(T('x_erro')))); });
  }
  if (tipoDe(p.modelo) === 'assinatura') { const [a] = arquivosDaPeca(p); return baixarBlob(a.conteudo, 'text/html;charset=utf-8', a.nome); }
  dlgExportar(p);
}

// Foto do post: reduzida no navegador (até 1200 px, JPEG) para caber no salvar e no rascunho.
export async function reduzirFoto(arquivo, teto = 450000) {
  const url = URL.createObjectURL(arquivo);
  try {
    const im = new Image(); im.src = url; await im.decode();
    for (const [lado, q] of [[1200, 0.84], [1200, 0.7], [1000, 0.7], [800, 0.65], [640, 0.6]]) {
      const k = Math.min(1, lado / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const s = c.toDataURL('image/jpeg', q); if (s.length <= teto) return s;
    }
    throw new Error('grande');
  } finally { URL.revokeObjectURL(url); }
}

// ---------- toques ----------
const refazer = () => { const y = globalThis.scrollY; desenharPecas(); globalThis.scrollTo?.(0, y); };
async function tocar(b) {
  const a = b.dataset.p, id = b.dataset.id, item = id && E.itens && E.itens.find((p) => p.id === id);
  if (a === 'menu') { E.menu = E.menu === id ? null : id; refazerMesa(); raiz.querySelector(E.menu ? '.menu button' : `[data-p=menu][data-id="${id}"]`)?.focus({ preventScroll: true }); return; }
  if (item && a !== 'menu' && E.menu) { E.menu = null; refazerMesa(); }
  const depois = () => raiz.querySelector(`[data-p=menu][data-id="${id}"]`)?.focus({ preventScroll: true });
  switch (a) {
    case 'recarregar': E.erro = false; E.itens = null; desenharPecas(); return carregarPecas();
    case 'iniciais': return criarIniciais();
    case 'nova': return irPara('nova');
    case 'voltar': return irPara('lista');
    case 'comecar': return comecarPeca(b.dataset.modelo);
    case 'filtro': E.filtro = b.dataset.tipo; refazer(); return raiz.querySelector(`[data-p=filtro][data-tipo="${E.filtro}"]`)?.focus({ preventScroll: true });
    case 'abrir': b.setAttribute('aria-busy', 'true'); await abrirPeca(id); return b.removeAttribute('aria-busy');
    case 'renomear': depois(); return dlgRenomear(item);
    case 'excluir': depois(); return dlgExcluir(item);
    case 'duplicar': { const p = await inteira(id); return p && duplicar(p); }
    case 'baixar': { depois(); const p = await inteira(id); return p && baixar(p); }
    case 'abrir-rascunho': return abrirRascunho(b.dataset.chave);
    case 'descartar': return dlgDescartar(b.dataset.chave);
    case 'salvar': return dlgSalvar();
    case 'exportar': return baixar(E.peca);
    case 'renomear-aqui': return dlgRenomear(E.peca, true);
    case 'duplicar-aqui': { b.disabled = true; const p = E.peca, r = await duplicar(p); b.disabled = false; return r.ok && abrirPeca(r.id); }
    case 'copiar-ass': case 'copiar-html': { const h = assinaturaHtml(E.peca.modelo, E.peca.dados), d = E.peca.dados, ok = await (a === 'copiar-ass' ? copiar([d.nome, d.cargo, d.site, d.email, d.tel].filter(Boolean).join('\n'), h) : copiar(h)); return brinde(T(ok ? 'copiado' : 'erro_copiar')); }
    case 'modo': E.modo = b.dataset.modo; if (E.modo === 'verniz') focarLado('frente'); return pintar(false);
    case 'aba': E.aba = b.dataset.abaCel; raiz.querySelector('.ed').dataset.aba = E.aba; for (const x of raiz.querySelectorAll('[data-p=aba]')) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); } return;
    case 'lado': return focarLado(b.dataset.lado);
    case 'layout': { const r = mudarModelo(E.peca, b.dataset.modelo, E.guardados); E.guardados = r.guardados; Object.assign(E.peca, { modelo: r.peca.modelo, dados: r.peca.dados }); mudou(); refazer(); return raiz.querySelector(`.lay[data-modelo="${b.dataset.modelo}"]`)?.focus({ preventScroll: true }); }
    case 'escolha': E.peca.dados[b.dataset.campoId] = b.dataset.valor; for (const x of raiz.querySelectorAll(`[data-campo-id="${b.dataset.campoId}"]`)) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); } if (b.dataset.campoId === 'vernizArea') { E.modo = 'verniz'; focarLado('frente'); } mudou(); return pintar(false);
    case 'tirar-foto': E.peca.dados[b.dataset.campoId] = ''; mudou(); return refazer();
  }
}
function focarLado(l) { E.lado = l; for (const x of raiz.querySelectorAll('.preso [data-lado]')) x.classList.toggle('foco', x.dataset.lado === l); }
function refazerMesa() { const m = raiz.querySelector('[data-mesa]'); if (m) { m.innerHTML = mesaHtml(); pintarLivres(); } }
function digitar(e) {
  const el = e.target;
  if (el.dataset.p === 'busca') { E.busca = el.value; E.menu = null; return refazerMesa(); }
  const c = el.dataset.campo; if (!c || !E.peca) return;
  E.peca.dados[c] = el.type === 'checkbox' ? el.checked : el.value;
  if (c === 'verniz') { E.modo = el.checked ? 'verniz' : 'corte'; if (el.checked) focarLado('frente'); }
  mudou(); pintar(false);
}
async function escolherFoto(e) {
  const c = e.target.dataset.foto, f = e.target.files && e.target.files[0]; if (!c || !f) return;
  try { E.peca.dados[c] = await reduzirFoto(f); mudou(); refazer(); } catch { brinde(T('foto_erro')); }
}
function trazerLado(e) {   // no celular, o lado do campo em foco vem para a frente
  const m = E.peca && obterModelo(E.peca.modelo), c = m && m.campos.find((x) => x.id === e.target.dataset.campo);
  if (c && c.lado && m.lados.includes(c.lado)) focarLado(c.lado);
}

// Monta no #pecas-raiz. A lista fica na memória entre as trocas de sub-aba; o Painel avisa em naoDono quando a conta perde o acesso.
export function montarPecas(el, { chamar: api, banco = '', semAcesso = () => false, naoDono = () => {}, livre = null }) {
  raiz = el; API = { chamar: api, banco, semAcesso, naoDono };
  el.onclick = (e) => { const b = e.target.closest('[data-p]'); if (b && b.tagName === 'BUTTON' && !b.disabled) return tocar(b); if (E.menu) { E.menu = null; refazerMesa(); } };
  el.oninput = digitar; el.onchange = escolherFoto; el.addEventListener('focusin', trazerLado);
  el.onkeydown = (e) => { if (!E.menu) return; if (e.key === 'Escape') { const id = E.menu; E.menu = null; refazerMesa(); raiz.querySelector(`[data-p=menu][data-id="${id}"]`)?.focus(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const l = [...raiz.querySelectorAll('.menu button')], i = l.indexOf(document.activeElement); if (i >= 0) { e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length].focus(); } } };
  recolherAntigo(banco);
  if (livre) comecarPeca(LIVRE, livre); else desenharPecas();
  if (!E.itens) return carregarPecas();
}
export function sairDasPecas() { document.body.classList.remove('pecas-editor', 'pecas-cheia'); }
export function esquecerPecas() { E = novoEstado(); sairDasPecas(); document.getElementById('pecas-dlg')?.remove(); }
