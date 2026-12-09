// #1138: o console (iframe) só é "pronto" depois de carregar de verdade. Até lá a alça fica oculta e o chip diz "carregando".
let situacao = 'carregando';   // 'carregando' | 'pronto' | 'falhou'
export const situacaoConsole = () => situacao;
export const definirSituacao = (s) => { situacao = s; };
// Depois do evento load: o iframe só está pronto se a página do console de fato rodou (e não uma página de erro do navegador).
export const aoCarregar = (janela) => { try { return janela && typeof janela.ir === 'function' ? 'pronto' : 'falhou'; } catch (e) { return 'falhou'; } };
// Chave do texto do chip: enquanto não está pronto, nunca diz "ligado".
export const chaveChip = (estado, sit) => (sit === 'falhou' ? 'app.console.falhou' : sit !== 'pronto' && estado !== 'guardado' ? 'app.console.carregando' : 'app.console.estado_' + estado);
export const estadoChip = (estado, sit) => (sit === 'falhou' ? 'falhou' : sit !== 'pronto' && estado !== 'guardado' ? 'carregando' : estado);
