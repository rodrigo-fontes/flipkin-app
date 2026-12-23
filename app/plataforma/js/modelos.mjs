// FlipKin · modelos do Estúdio de Criação (#1357). ESTE ARQUIVO É A PORTA DE ENTRADA: importe só daqui.
//
// O QUE É
//   Modelo = desenho pronto da marca, com campos que a pessoa edita (não é um preset: não guarda dados de ninguém).
//   Peça   = o que se salva: { v, modelo, nome, dados }. A arte nunca é guardada; sempre é refeita a partir dos dados.
//   Tudo aqui é função pura: recebe dados, devolve texto (SVG ou HTML). Não usa DOM, rede, relógio nem localStorage.
//
// INTERFACE (estável; v1)
//   TIPOS                               [{ id, nome, plural, grupo }]  ids: cartao · assinatura · marcapagina · adesivo · post
//   MODELOS                             [Modelo]  na ordem em que devem aparecer na tela
//   modelosDoTipo(tipo)                 [Modelo]
//   obterModelo(id)                     Modelo ou null
//   dadosPadrao(id)                     dados novos, com o padrão de cada campo (objeto novo a cada chamada)
//   desenhar(id, dados, opcoes)         texto SVG (nas assinaturas, SVG não existe: use assinaturaHtml)
//       opcoes.lado      'frente' (padrão) | 'verso'      só os que estiverem em modelo.lados
//       opcoes.vista     'corte'    (padrão) como fica na mão: já cortado, sem sangria
//                        'sangria'  conferência na tela: arquivo inteiro, linha rosa no corte
//                        'arquivo'  o que vai para a gráfica: com sangria e marcas de corte, sem linha rosa
//                        'verniz'   prévia: a frente escurecida e só a área do verniz acesa    (se modelo.verniz)
//                        'mascara'  arquivo do verniz: preto = verniz, branco = sem verniz     (se modelo.verniz)
//                        'faca'     arquivo da faca de corte: só o contorno, em magenta        (se modelo.faca)
//       opcoes.rotulo    texto do aria-label (opcional)
//   assinaturaHtml(id, dados, opcoes)   HTML em tabela, para copiar como texto formatado.  opcoes.tema 'claro' | 'escuro'
//                                       'escuro' é SÓ para a prévia; copie sempre a versão 'claro'.
//   arquivos(id, dados)                 [{ chave, nome, rotulo, tipo:'svg'|'html', conteudo, largura, altura, unidade }]
//                                       tudo o que a peça tem para baixar, já com nome de arquivo.
//                                       Post: gere o PNG a partir do SVG com largura × altura em px.
//   conferir(id, dados)                 [{ campo, aviso }]  vazio = pronto para exportar. O texto já vem em português.
//   novaPeca(id, nome?, dados?)         { v, modelo, nome, dados }  pronta para salvar
//   normalizarPeca(peca)                a mesma peça limpa (campo desconhecido sai, campo que falta ganha o padrão), ou
//                                       null se o modelo não existe. Passe por aqui TUDO o que vier do banco.
//   PECAS_INICIAIS                      peças prontas, com nome, para criar a lista na primeira vez (tomam o lugar dos presets)
//
// Modelo = {
//   id, tipo, nome, descricao,
//   medidas: { unidade:'mm'|'px', largura, altura, sangria, forma:'retangulo'|'redondo'|'contorno' },   medida já cortada
//   lados:   ['frente'] ou ['frente','verso'],
//   campos:  [Campo],            monte o formulário a partir daqui, nesta ordem
//   verniz:  true | false,       true: os dados têm verniz (liga) e vernizArea ('nome' | 'simbolo'); veja CAMPOS_VERNIZ
//   faca:    true | false,
// }
// Nos posts com campo 'formato', a medida muda com o dado: use medidasDe(id, dados), que vale para todos os modelos.
//
// Campo = { id, rotulo, tipo, padrao, max?, opcoes?, lado?, ajuda? }
//   tipo: 'texto' (uma linha) | 'longo' (várias linhas) | 'email' | 'liga' (true/false) | 'escolha' (opcoes: [{ id, rotulo }])
//         'imagem' (data:image/png|jpeg|webp em base64; vazio = sem foto)
//   lado: em qual lado o campo aparece; no celular, use para trazer esse lado para a frente.
//
// TEXTO
//   Todas as letras saem em curvas (o SVG abre igual em qualquer gráfica). Se o texto não couber, o corpo diminui até um
//   mínimo legível; abaixo dele, conferir() avisa. Letra fora da tabela de glifos (emoji, cirílico) vira <text>, e conferir() avisa.
//
// ARQUIVOS DO MÓDULO (copiar juntos para app/plataforma/js/)
//   modelos.mjs · modelos_base.mjs · modelos_cartao.mjs · modelos_marcapagina.mjs · modelos_adesivo.mjs · modelos_assinatura.mjs
//   modelos_post.mjs · modelos_glifos.mjs (Crimson Pro, Nunito e Inter com acentos; gerado por gerar_modelos_glifos.py) · admin_cartao_glifos.mjs (já existe no ramo; o mesmo arquivo)
//
// EXEMPLO
//   const peca = novaPeca('cartao-original', 'Cartão do Rodrigo');
//   peca.dados.nome = 'Rodrigo Fontes';
//   caixa.innerHTML = desenhar(peca.modelo, peca.dados, { lado: 'verso' });
//   for (const a of arquivos(peca.modelo, peca.dados)) baixar(a.nome, a.conteudo);

import { limparDados, padroes, moldura, CAMPOS_VERNIZ } from './modelos_base.mjs?v=76b8ad4';
import { CARTOES } from './modelos_cartao.mjs?v=76b8ad4';
import { MARCAPAGINAS } from './modelos_marcapagina.mjs?v=76b8ad4';
import { ADESIVOS } from './modelos_adesivo.mjs?v=76b8ad4';
import { ASSINATURAS } from './modelos_assinatura.mjs?v=76b8ad4';
import { POSTS } from './modelos_post.mjs?v=76b8ad4';

export { CAMPOS_VERNIZ };
export const VERSAO = 1;

export const TIPOS = [
  { id: 'cartao', nome: 'Cartão de visitas', plural: 'Cartões', grupo: 'Para imprimir' },
  { id: 'marcapagina', nome: 'Marca-páginas', plural: 'Marca-páginas', grupo: 'Para imprimir' },
  { id: 'adesivo', nome: 'Adesivo', plural: 'Adesivos', grupo: 'Para imprimir' },
  { id: 'assinatura', nome: 'Assinatura de e-mail', plural: 'Assinaturas', grupo: 'Para e-mail' },
  { id: 'post', nome: 'Post', plural: 'Posts', grupo: 'Para redes sociais' },
];

// Por dentro, cada modelo também tem as funções de desenho (começam com _): não chame de fora.
export const MODELOS = [...CARTOES, ...MARCAPAGINAS, ...ADESIVOS, ...ASSINATURAS, ...POSTS];

const POR_ID = new Map(MODELOS.map((m) => [m.id, m]));
export const obterModelo = (id) => POR_ID.get(id) || null;
export const modelosDoTipo = (tipo) => MODELOS.filter((m) => m.tipo === tipo);
const exigir = (id) => { const m = obterModelo(id); if (!m) throw new Error(`Modelo desconhecido: ${id}`); return m; };

export const dadosPadrao = (id) => padroes(exigir(id));
export function medidasDe(id, dados) { const m = exigir(id); return m._medidas ? m._medidas(limparDados(m, dados)) : m.medidas; }

export function desenhar(id, dados, { lado = 'frente', vista = 'corte', rotulo = '' } = {}) {
  const m = exigir(id);
  if (m.tipo === 'assinatura') throw new Error('Assinatura é HTML: use assinaturaHtml()');
  if (!m.lados.includes(lado)) throw new Error(`${id} não tem ${lado}`);
  if ((vista === 'verniz' || vista === 'mascara') && !m.verniz) throw new Error(`${id} não tem verniz`);
  if (vista === 'faca' && !m.faca) throw new Error(`${id} não tem faca`);
  return moldura(m, limparDados(m, dados), { lado, vista, rotulo });
}

export function assinaturaHtml(id, dados, { tema = 'claro' } = {}) {
  const m = exigir(id);
  if (m.tipo !== 'assinatura') throw new Error(`${id} não é assinatura`);
  return m._html(limparDados(m, dados), tema === 'escuro');
}

export function arquivos(id, dados) {
  const m = exigir(id), d = limparDados(m, dados), base = `flipkin-${id}`;
  if (m.tipo === 'assinatura') return [{ chave: 'html', nome: `${base}.html`, rotulo: 'Assinatura em HTML', tipo: 'html', conteudo: m._html(d, false), largura: null, altura: null, unidade: null }];
  const { largura, altura, sangria, unidade } = medidasDe(id, d);
  const L = largura + 2 * sangria, A = altura + 2 * sangria, medida = `${L}x${A}${unidade}`;
  const item = (chave, rotulo, lado, vista) => ({ chave, nome: `${base}-${chave}-${medida}.svg`, rotulo, tipo: 'svg', conteudo: moldura(m, d, { lado, vista, rotulo: '' }), largura: L, altura: A, unidade });
  if (m.tipo === 'post') return [item('post', 'Post', 'frente', 'arquivo')];
  const nomes = { frente: 'Frente', verso: 'Verso' };
  const lista = m.lados.map((l) => item(l, nomes[l], l, 'arquivo'));
  if (m.verniz && d.verniz) lista.push(item('verniz', 'Máscara do verniz', 'frente', 'mascara'));
  if (m.faca) lista.push(item('faca', 'Faca de corte', 'frente', 'faca'));
  return lista;
}

export function conferir(id, dados) {
  const m = exigir(id), d = limparDados(m, dados), avisos = [];
  if (m.tipo === 'assinatura') { if (!d.nome.trim()) avisos.push({ campo: 'nome', aviso: 'Preencha o nome.' }); return avisos; }
  for (const lado of m.lados) moldura(m, d, { lado, vista: 'corte', rotulo: '', avisos });
  if (m.campos.some((c) => c.id === 'nome') && !d.nome.trim()) avisos.push({ campo: 'nome', aviso: 'Preencha o nome.' });
  return avisos.filter((a, i) => avisos.findIndex((b) => b.aviso === a.aviso) === i);
}

export function novaPeca(id, nome, dados) {
  const m = exigir(id);
  return { v: VERSAO, modelo: id, nome: String(nome || m.nome).slice(0, 80), dados: limparDados(m, dados) };
}

export function normalizarPeca(peca) {
  const m = peca && typeof peca === 'object' ? obterModelo(peca.modelo) : null;
  return m ? novaPeca(m.id, peca.nome, peca.dados) : null;
}

const RODRIGO = { nome: 'Rodrigo Fontes', cargo: 'Criador · FlipKin', email: 'rodrigo@flipkin.com.br' };
const ANDRESSA = { nome: 'Andressa Rospirski', cargo: 'Leitora chefe · FlipKin', email: 'andressa@flipkin.com.br' };
export const PECAS_INICIAIS = [
  novaPeca('cartao-original', 'Cartão do Rodrigo', RODRIGO),
  novaPeca('cartao-original', 'Cartão da Andressa', ANDRESSA),
  novaPeca('assinatura-cartao', 'Assinatura do Rodrigo', RODRIGO),
  novaPeca('assinatura-cartao', 'Assinatura da Andressa', ANDRESSA),
  novaPeca('marcapagina-registro', 'Marca-páginas Onde parei'),
  novaPeca('adesivo-redondo', 'Adesivo redondo'),
  novaPeca('post-console', 'Post do Reader'),
  novaPeca('post-citacao', 'Post de citação'),
];
