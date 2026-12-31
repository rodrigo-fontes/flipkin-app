// A oferta pertence à leitura confirmada. O Reader também pode trazê-la ao sincronizar.
import * as D from './dados.js?v=064fa27';
import { $, aviso, avisoComAcao } from './ui.js?v=064fa27';
import { mudarConsole } from './banco.js?v=064fa27';
import { data as dataNaLingua, t, linguaAtual } from './textos.js?v=064fa27';

// Consultar a conta e o estado atuais depois de cada espera evita reaplicar uma escolha antiga.
export function criarOfertas(ctx) {
  const { especie, salvar, desenhar, nomeDe, comBanco, retrato, lerDoBanco } = ctx;
  let ultimaOferta = null, esperaOferta;
  function jaOferecida(id) {
    try { return ultimaOferta === id || sessionStorage.getItem('flipkin.oferta.console') === id; }
    catch { return ultimaOferta === id; }
  }
  function oferecerCartucho(oferta, texto = '', comeu = false) {
    if (!oferta || ctx.E.console.oferta?.id !== oferta.id) return false;
    const destino = D.vivos(ctx.E).find(r => r.id === oferta.roteiro && r.cartucho.estado !== 'concluido');
    if (!destino) return false;
    ultimaOferta = oferta.id;
    try { sessionStorage.setItem('flipkin.oferta.console', oferta.id); } catch { /* só nesta tela */ }
    const volta = oferta.acao === 'desfazer', conta = ctx.geracaoConta;
    const mensagem = comeu ? '' : volta ? t('app.registro.polvo') : t('app.registro.oferta', { nome: nomeDe(destino) });
    const acao = volta ? t('app.roteiro.desfazer') : t('app.registro.encaixar');
    const separador = /[.!?…]$/.test(texto) ? ' ' : '. ';
    avisoComAcao([texto, mensagem].filter(Boolean).join(separador), acao, async () => {
      if (conta !== ctx.geracaoConta) return;
      const vigente = () => ctx.E.console.oferta?.id === oferta.id && !ctx.instalando;
      const expirada = () => aviso(t('app.registro.oferta_expirada'), 'erro');
      if (!vigente()) return expirada();
      if (ctx.E.fonte !== 'banco') {
        D.porNoConsole(ctx.E, destino.id); salvar(); desenhar();
      } else {
        if (!comBanco()) return aviso(t('app.registro.falha_cartucho'), 'erro');
        try {
          await ctx.fila;
          if (conta !== ctx.geracaoConta) return;
          if (!vigente()) return expirada();
          const resposta = await mudarConsole(ctx.acesso, 'responder_cartucho', { id: oferta.id, aceitar: true });
          if (conta !== ctx.geracaoConta || !vigente()) return;
          if (!await lerDoBanco(true, vigente)) throw new Error('console');
          if (conta !== ctx.geracaoConta) return;
          desenhar();
          if (resposta.erro || retrato().encaixado !== destino.id) return expirada();
        } catch {
          if (conta === ctx.geracaoConta) aviso(t('app.registro.falha_cartucho'), 'erro');
          return;
        }
      }
      aviso(t('app.registro.encaixado', { nome: nomeDe(destino) }), 'ok');
    }, 'ok');
    return true;
  }
  // Uma leitura do Reader chega na sincronização. Não cobrir uma folha ou outro aviso.
  function lembrarOferta() {
    const oferta = ctx.E.console?.oferta, conta = ctx.geracaoConta;
    clearTimeout(esperaOferta);
    if (!oferta || jaOferecida(oferta.id) || !comBanco()) return;
    esperaOferta = setTimeout(function mostrar() {
      if (conta !== ctx.geracaoConta || ctx.E.console?.oferta?.id !== oferta.id || jaOferecida(oferta.id)) return;
      if ($('#folha.on, #aviso.on, .tut-veu, #cad') || document.hidden) { esperaOferta = setTimeout(mostrar, 1000); return; }
      const avulsa = oferta.acao === 'desfazer' && D.petLigado(ctx.E) && !D.vivos(ctx.E).some(r => r.cartucho.no_console);
      if (avulsa) ctx.alimentarPolvo(ctx.E);
      oferecerCartucho(oferta, avulsa ? t('app.registro.polvo_reader') : '', avulsa);
    }, 0);
  }
  // O pet que come é o do cartucho encaixado, com livro do roteiro dele ou avulso (a regra de pet_estado); livro de outro roteiro não o alimenta (#2228).
  function avisoSalvo(livroId, n, marco, dia, oferta) {
    const l = D.livro(ctx.E, livroId), r = l && D.petLigado(ctx.E) ? D.quemCome(ctx.E, l) : null, pag = t('unidades.paginas', { n }, n);
    const comeu = l?.rot === null && n > 0 && (!dia || dia === ctx.E.hoje) && D.petLigado(ctx.E) && !r;
    if (comeu) ctx.alimentarPolvo(ctx.E);
    const texto = comeu ? t('app.registro.polvo_comeu', { paginas: pag }) : dia && dia !== ctx.E.hoje ? t('app.registro.salvo_em', { paginas: pag, data: dataNaLingua(dia, 'curta') }) : r ? t('app.registro.salvo_pet', { paginas: pag, pet: especie(r.cartucho.especie).nome[linguaAtual()] }) : t('app.registro.salvo', { paginas: pag });
    // a meta do ano cruzou 50%, 75% ou 100% neste registro (#383): o banco manda o marco, o app só comemora
    const m = marco && [50, 75, 100].includes(Number(marco.marco)) ? t('app.registro.meta_ano_' + marco.marco) : '';
    const completo = m ? texto + ' ' + m : texto;
    if (!oferecerCartucho(oferta, completo, comeu)) aviso(completo, 'ok');
  }

  async function concluirRegistro(conta, livroId, dia, r) {
    await ctx.fila;
    if (conta !== ctx.geracaoConta) return;
    const pendentes = ctx.fila;
    const atualizado = await lerDoBanco(true, () => ctx.fila === pendentes);
    if (conta !== ctx.geracaoConta) return;
    if (!atualizado) return aviso(t('app.registro.falha_cartucho'), 'erro');
    desenhar();
    avisoSalvo(livroId, r.sessao, r.meta_ano_marco, dia, r.oferta_console);
  }

  return { avisoSalvo, lembrarOferta, concluirRegistro };
}

// O que muda no encaixe e nas pilhas quando a inspeção 3D está disponível.
export function descricaoCartucho(item, texto) {
  const teste = globalThis.document?.title === '[TESTE] FlipKin';
  if (teste && item === 'r_instalar') return t('app.ajuda.item.r_instalar.d_3d');
  if (teste && item === 'p_pet') return texto + ' ' + t('app.ajuda.item.p_pet.d_3d');
  if (teste && item === 'j_pet') return texto + ' ' + t('console.ajuda_off');
  return texto;
}
