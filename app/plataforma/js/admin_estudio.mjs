// FlipKin · Estúdio Dinâmico de Marca & Gerador de Release Visual com IA (Painel Admin).
// Implementa o estúdio aprovado (6 formatos, 9 presets, Console real do app, 4 LCDs, fundos do Press Kit e Manual,
// upload de foto + overlay, 21 marcas transparentes, validador WCAG e URL editável). É o "Post livre" do Estúdio de Criação (#1357):
// quem guarda o rascunho e salva na conta é admin_pecas.mjs, por estadoInicial e aoMudar
// + integração autenticada com a rota admin `release_ia` (_shared/gemini.ts).
import { COR, copiarTexto } from './admin_presskit.mjs?v=9d7028e';
import { esc } from './admin_vis.mjs?v=9d7028e';

const BASE_PK = '../../docs/press-kit/';
// Um listener de click delegado por raiz (#2047): a montagem substitui o da montagem anterior.
const CLIQUES_ESTUDIO = new WeakMap();

export const FORMATOS = {
  '4x5':   { w: 1080, h: 1350, rot: 'Feed 4:5' },
  '1x1':   { w: 1080, h: 1080, rot: 'Post 1:1' },
  '9x16':  { w: 1080, h: 1920, rot: 'Story 9:16' },
  'dest':  { w: 1080, h: 1080, rot: 'Destaque IG' },
  'og':    { w: 1200, h: 630,  rot: 'OG / Banner' },
  'card':  { w: 1134, h: 661,  rot: 'Cartão 90×50 mm' },
};

export const PALETA_ESTUDIO = [
  { n: 'Noite',    h: '#14122b' },
  { n: 'Noite 2',  h: '#1d1b3a' },
  { n: 'Índigo',   h: '#2e2b6e' },
  { n: 'Papel',    h: '#fdfaf0' },
  { n: 'Amarelo',  h: '#ffd23f' },
  { n: 'Verde',    h: '#4fae32' },
  { n: 'Azul',     h: '#3aa6e8' },
  { n: 'Coral',    h: '#e85a3c' },
  { n: 'Lilás',    h: '#c9c2ff' },
  { n: 'LCD App',  h: '#22241c' },
  { n: 'LCD 80s',  h: '#1e2b18' },
];

export const FUNDOS_PRONTOS = [
  { id: 'lcd-flipkin', cat: 'lcd',    nome: 'LCD Oficial FlipKin',   sub: 'Original do app (#c9c5a3)',      ref: '#c9c5a3', css: 'linear-gradient(135deg,#d4d0b0,#c9c5a3)' },
  { id: 'lcd-80',      cat: 'lcd',    nome: 'LCD Oliva · Anos 80',   sub: 'Clássico 1989 (#a8b878)',        ref: '#a8b878', css: 'linear-gradient(135deg,#b5c484,#96a668)' },
  { id: 'lcd-90',      cat: 'lcd',    nome: 'LCD Pocket · Anos 90',  sub: 'Prata-oliva 1996 (#c8d0be)',     ref: '#c8d0be', css: 'linear-gradient(135deg,#d4dcd0,#b6c0ae)' },
  { id: 'lcd-00',      cat: 'lcd',    nome: 'LCD Backlit · Anos 00', sub: 'Retroiluminado 2003 (#1b335c)',  ref: '#1b335c', css: 'linear-gradient(135deg,#24437a,#132445)' },
  { id: 'pk-voxel',    cat: 'logos',  nome: '01 · 3D Voxel Toy',     sub: 'Grade noite índigo',             ref: '#191738', css: 'radial-gradient(circle at 30% 25%,#2d286b,#14122b)' },
  { id: 'pk-vidro',    cat: 'logos',  nome: '02 · Vidro & Metal',    sub: 'Reflexo grafite next-gen',       ref: '#14192b', css: 'linear-gradient(135deg,#1d2845,#0e111f)' },
  { id: 'pk-clay',     cat: 'logos',  nome: '03 · Cozy Clay',        sub: 'Papel quente acolhedor',         ref: '#f5efe0', css: 'linear-gradient(135deg,#fdfaf0,#eee5cf)' },
  { id: 'pk-lume',     cat: 'logos',  nome: '04 · Pixel Lume',       sub: 'Luz quente em noite roxa',       ref: '#1d1638', css: 'radial-gradient(circle at 50% 25%,#4d3b9e,#14122b)' },
  { id: 'pk-cyber',    cat: 'logos',  nome: '05 · Cyber-Pop',        sub: 'Arcade neon ciano/roxo',         ref: '#151133', css: 'linear-gradient(135deg,#2b1c66,#14122b 65%,#123659)' },
  { id: 'pk-aaa',      cat: 'logos',  nome: '06 · AAA Prestige',     sub: 'Editorial obsidiana',            ref: '#12121a', css: 'radial-gradient(circle at 50% 20%,#26243a,#0c0b14)' },
  { id: 'man-noite',   cat: 'manual', nome: 'Noite Estrelada 16-bit',sub: 'Manual v3 · Console Night',      ref: '#1d1b3a', css: 'linear-gradient(180deg,#14122b,#2e2b6e)' },
  { id: 'man-papel',   cat: 'manual', nome: 'Papel Editorial Creme', sub: 'Manual v3 · Citações',           ref: '#fdfaf0', css: 'linear-gradient(180deg,#fdfaf0,#f4f0e4)' },
  { id: 'man-grade',   cat: 'manual', nome: 'Console Índigo Grade',  sub: 'Manual v3 · Tela 16-bit',        ref: '#1d1b3a', css: 'linear-gradient(180deg,#1d1b3a,#262357)' },
  { id: 'man-calor',   cat: 'manual', nome: 'Leitura Acolhedora',    sub: 'Manual v3 · Coral suave',        ref: '#241838', css: 'radial-gradient(circle at 80% 15%,#4d2848,#14122b)' },
];

export const MARCAS_ESTUDIO = [
  ['16bit-horiz-esc', 'Oficial 16-bit · Horizontal Escuro',  'imagens/logos/horizontal-escura.png'],
  ['16bit-horiz-cla', 'Oficial 16-bit · Horizontal Claro',   'imagens/logos/horizontal-colorida.png'],
  ['16bit-simbolo',   'Oficial 16-bit · Só Símbolo',         'imagens/logos/simbolo-colorido.png'],
  ['01-ico',          '01 · 3D Voxel (Só Ícone)',            'imagens/logos-modernas/01-3d-voxel-icone.png'],
  ['01-esc',          '01 · 3D Voxel (Horizontal Escuro)',   'imagens/logos-modernas/01-3d-voxel-horizontal-escuro.png'],
  ['01-cla',          '01 · 3D Voxel (Horizontal Claro)',    'imagens/logos-modernas/01-3d-voxel-horizontal-claro.png'],
  ['02-ico',          '02 · Vidro & Metal (Só Ícone)',       'imagens/logos-modernas/02-3d-vidro-icone.png'],
  ['02-esc',          '02 · Vidro & Metal (Horiz. Escuro)',  'imagens/logos-modernas/02-3d-vidro-horizontal-escuro.png'],
  ['02-cla',          '02 · Vidro & Metal (Horiz. Claro)',   'imagens/logos-modernas/02-3d-vidro-horizontal-claro.png'],
  ['03-ico',          '03 · Cozy Clay (Só Ícone)',           'imagens/logos-modernas/03-3d-clay-icone.png'],
  ['03-esc',          '03 · Cozy Clay (Horiz. Escuro)',      'imagens/logos-modernas/03-3d-clay-horizontal-escuro.png'],
  ['03-cla',          '03 · Cozy Clay (Horiz. Claro)',       'imagens/logos-modernas/03-3d-clay-horizontal-claro.png'],
  ['04-ico',          '04 · Pixel Lume (Só Ícone)',          'imagens/logos-modernas/04-pixel-lume-icone.png'],
  ['04-esc',          '04 · Pixel Lume (Horiz. Escuro)',     'imagens/logos-modernas/04-pixel-lume-horizontal-escuro.png'],
  ['04-cla',          '04 · Pixel Lume (Horiz. Claro)',      'imagens/logos-modernas/04-pixel-lume-horizontal-claro.png'],
  ['05-ico',          '05 · Cyber-Pop (Só Ícone)',           'imagens/logos-modernas/05-cyber-pop-icone.png'],
  ['05-esc',          '05 · Cyber-Pop (Horiz. Escuro)',      'imagens/logos-modernas/05-cyber-pop-horizontal-escuro.png'],
  ['05-cla',          '05 · Cyber-Pop (Horiz. Claro)',       'imagens/logos-modernas/05-cyber-pop-horizontal-claro.png'],
  ['06-ico',          '06 · AAA Prestige (Só Ícone)',        'imagens/logos-modernas/06-aaa-prestige-icone.png'],
  ['06-esc',          '06 · AAA Prestige (Horiz. Escuro)',   'imagens/logos-modernas/06-aaa-prestige-horizontal-escuro.png'],
  ['06-cla',          '06 · AAA Prestige (Horiz. Claro)',    'imagens/logos-modernas/06-aaa-prestige-horizontal-claro.png'],
];

export const EXEMPLOS_RELEASE = {
  wing: {
    versao: 'NOVIDADE · FLIPKIN READER',
    notas: '- Novo FlipKin Reader: leitor dedicado que sincroniza páginas automaticamente com o app\n- Modo leitura noturna confortável e bateria de semanas\n- Registro de progresso e citações sem precisar abrir o celular\n- Companheira virtual opcional reage ao seu ritmo sem culpa',
    titulo: 'Seu console de leitura dedicado chegou.',
    subtitulo: 'FlipKin Reader sincroniza páginas e citações automaticamente, com leveza e zero distrações.',
    instagram: 'Chegou o FlipKin Reader: a experiência do FlipKin agora em um leitor dedicado para você mergulhar nos livros sem distrações.\n\nO que muda na sua leitura:\n• Páginas sincronizadas automaticamente com o app e Telegram\n• Conforto visual para ler de dia ou à noite\n• Citações e progresso salvos no seu ritmo, sem culpa\n\nLeia e estude mais, se divertindo. Conheça em flipkin.com.br',
    telegram: 'Novidade no FlipKin: chegou o FlipKin Reader!\n\nAgora você pode ler com zero distrações e sincronizar suas páginas direto com o app e o bot do Telegram.\n\n• Progresso automático no seu ritmo\n• Citações salvas em segundos\n• Companheira virtual opcional celebrando cada página\n\nSaiba mais em flipkin.com.br',
    nota_curta: 'Chegou o FlipKin Reader: leitura dedicada sem distrações, com páginas e citações sincronizadas automaticamente ao app e ao Telegram. Seu ritmo, sua constância. flipkin.com.br',
  },
  console: {
    versao: 'ATUALIZAÇÃO · CONSOLE V2',
    notas: '- Nova carcaça retrô do console portátil com tela LCD de pontos fiel\n- Estante de cartuchos coloridos por livro e estado de leitura\n- Easter egg: console gira em 3D para mostrar o cartucho atrás\n- Carregamento mais rápido e acessível no celular',
    titulo: 'Novo Console v2 e Estante de Cartuchos.',
    subtitulo: 'Cada livro vira um cartucho único na sua coleção, com o charme 16-bit no bolso.',
    instagram: 'O console portátil do FlipKin ganhou visual novo — e cada livro da sua estante agora tem seu próprio cartucho.\n\nNovidades desta atualização:\n• Tela LCD de pontos com acabamento clássico\n• Cartuchos com cores únicas para cada leitura em andamento ou concluída\n• Experiência mais rápida e leve direto no celular\n\nAbra o app e teste agora em flipkin.app',
    telegram: 'Atualização no ar: Console v2 + Estante de Cartuchos!\n\nCada livro que você lê agora vira um cartucho colecionável no seu console portátil.\n\nDica: toque para virar o console e ver o cartucho encaixado atrás.\n\nTeste agora em flipkin.app',
    nota_curta: 'Atualização no ar: o FlipKin ganhou Console v2 com tela LCD clássica e estante de cartuchos únicos para cada livro. Leia e estude mais, se divertindo: flipkin.app',
  },
  voz: {
    versao: 'TELEGRAM · VOZ',
    notas: '- Envie um áudio curto no Telegram dizendo quantas páginas leu\n- O FlipKin entende o livro, atualiza seu plano e salva sua nota\n- Funciona em português, inglês e espanhol',
    titulo: 'Registre sua leitura falando um áudio.',
    subtitulo: 'Mande um áudio rápido no Telegram e o FlipKin atualiza páginas e notas em segundos.',
    instagram: 'Terminou o capítulo antes de dormir e está sem vontade de digitar? Agora basta mandar um áudio curto no Telegram.\n\nComo funciona:\n• Fale o livro e a página onde parou\n• O FlipKin atualiza seu plano e guarda suas reflexões\n• Disponível em português, inglês e espanhol\n\nConstância leve é constância que dura. flipkin.com.br',
    telegram: 'Novidade no bot do Telegram: registro por voz!\n\nAgora você pode mandar um áudio rápido dizendo onde parou na leitura ou ditando uma citação — o FlipKin organiza tudo para você em segundos.',
    nota_curta: 'Novo no FlipKin: mande um áudio curto no Telegram dizendo onde parou no livro e seu progresso, notas e plano se atualizam sozinhos. flipkin.com.br',
  },
};

export function hexToRgb(h) {
  const n = parseInt(String(h || '#14122b').replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function lum(h) {
  return hexToRgb(h)
    .map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; })
    .reduce((a, b, i) => a + b * [0.2126, 0.7152, 0.0722][i], 0);
}
export function contrasteWcag(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function criarEstadoEstudioPadrao() {
  return {
    fmt: '4x5',
    bgTipo: 'galeria',
    bgPreset: 'pk-voxel',
    bgCor: '#1d1b3a',
    bgCor2: '#2e2b6e',
    ovCor: '#14122b',
    ovOp: 0.55,
    imgZoom: 1,
    frEstilo: 'console',
    hhShell: '80s',
    frCor: '#ffd23f',
    frEsp: 4,
    frRaio: 24,
    barrasPos: 'rodape',
    txCor: '#fdfaf0',
    tagCor: '#ffd23f',
    align: 'left',
    lgPos: 'rodape-esq',
    lgId: '01-esc',
    lgSize: 92,
    txFonte: 'Russo One',
    txSize: 64,
    aspas: false,
    grade: false,
    tag: 'FLIPKIN READER',
    titulo: 'Seu console portátil de leitura em qualquer lugar.',
    sub: 'Planos leves, registros no app ou Telegram e sua evolução no seu ritmo.',
    rodapeUrl: 'FLIPKIN.COM.BR',
  };
}

export function renderHtmlEstudioDinamico() {
  const optsMarcas = MARCAS_ESTUDIO.map(([id, rot]) => `<option value="${id}">${rot}</option>`).join('');
  return `
  <div class="est-wrap">
    <div class="toolbar">
      <div class="toolbar-left">
        <div class="toolbar-field">
          <label for="ed-sel-fmt">Formato</label>
          <select id="ed-sel-fmt">
            <option value="4x5">Feed Instagram 4:5 (1080×1350)</option>
            <option value="1x1">Post Quadrado 1:1 (1080×1080)</option>
            <option value="9x16">Story / Reels 9:16 (1080×1920)</option>
            <option value="dest">Destaque IG (1080×1080)</option>
            <option value="og">OG / Banner (1200×630)</option>
            <option value="card">Cartão 90×50 mm</option>
          </select>
        </div>
        <div class="toolbar-field">
          <label for="ed-sel-preset">Modelo pronto</label>
          <select id="ed-sel-preset">
            <option value="console">Console Night (Moldura Console)</option>
            <option value="handheld80">Console FlipKin · LCD Oficial (App)</option>
            <option value="handheld90">Console Coral (v1) · LCD Anos 90</option>
            <option value="handheld00">Console Índigo · LCD Anos 00</option>
            <option value="papel">Editorial Papel · Citação</option>
            <option value="lume">Pixel Lume · Destaque</option>
            <option value="cyber">Cyber-Pop · Lançamento</option>
            <option value="foto">Foto + Overlay Escuro</option>
            <option value="og">OG / Banner de Link</option>
          </select>
        </div>
      </div>
      <div class="toolbar-right">
        <button type="button" class="btn-soft" id="ed-btn-reset">Restaurar</button>
        <button type="button" class="btn primario" id="ed-btn-baixar">Baixar PNG</button>
      </div>
    </div>

    <div class="studio">
      <aside class="inspector">
        <div class="tabs-nav" role="tablist" aria-label="Controles do Estúdio">
          <button type="button" class="tab-btn on" data-ed-tab="texto" role="tab" aria-selected="true">Texto</button>
          <button type="button" class="tab-btn" data-ed-tab="fundo" role="tab" aria-selected="false">Fundo</button>
          <button type="button" class="tab-btn" data-ed-tab="moldura" role="tab" aria-selected="false">Moldura</button>
          <button type="button" class="tab-btn" data-ed-tab="marca" role="tab" aria-selected="false">Marca</button>
        </div>

        <!-- ABA TEXTO -->
        <div class="tab-body" id="ed-tab-texto">
          <div class="fld">
            <div class="fld-label"><label for="ed-tx-tag">Selo / Tag (opcional)</label></div>
            <input type="text" id="ed-tx-tag" maxlength="40" value="FLIPKIN READER">
          </div>
          <div class="fld">
            <div class="fld-label"><label for="ed-tx-titulo">Título ou Citação</label><small id="ed-tx-count">0 / 280</small></div>
            <textarea id="ed-tx-titulo" maxlength="280" rows="3"></textarea>
          </div>
          <div class="fld">
            <div class="fld-label"><label for="ed-tx-sub">Subtítulo ou Autor</label></div>
            <textarea id="ed-tx-sub" maxlength="200" rows="2"></textarea>
          </div>
          <div class="row2">
            <div class="fld">
              <div class="fld-label"><label for="ed-tx-fonte">Fonte oficial (OFL)</label></div>
              <select id="ed-tx-fonte">
                <option value="Russo One">Russo One</option>
                <option value="Crimson Pro">Crimson Pro (Editorial)</option>
                <option value="Nunito">Nunito</option>
                <option value="Silkscreen">Silkscreen (Pixel / LCD)</option>
              </select>
            </div>
            <div class="fld">
              <div class="fld-label"><span>Alinhamento</span></div>
              <div class="seg" id="ed-seg-align">
                <button type="button" class="seg-btn on" data-seg="align" data-val="left">Esquerda</button>
                <button type="button" class="seg-btn" data-seg="align" data-val="center">Centro</button>
              </div>
            </div>
          </div>
          <div class="fld">
            <div class="fld-label"><label for="ed-tx-size">Tamanho do título</label><small id="ed-tx-size-v">64 px</small></div>
            <input type="range" id="ed-tx-size" min="32" max="96" value="64">
          </div>
          <div class="fld">
            <div class="fld-label"><span>Cor do texto</span></div>
            <div class="swatches" id="ed-sw-tx"></div>
          </div>
          <div class="fld">
            <div class="fld-label"><span>Cor do selo</span></div>
            <div class="swatches" id="ed-sw-tag"></div>
          </div>
          <div class="row2">
            <div class="fld">
              <div class="fld-label"><label for="ed-rodape-url">Rodapé / URL (deixe vazio p/ ocultar)</label></div>
              <input type="text" id="ed-rodape-url" maxlength="40" value="FLIPKIN.COM.BR" placeholder="FLIPKIN.COM.BR">
            </div>
            <div class="fld" style="align-content:end">
              <label class="check-inline"><input type="checkbox" id="ed-aspas"> Mostrar aspas editoriais</label>
            </div>
          </div>
        </div>

        <!-- ABA FUNDO -->
        <div class="tab-body" id="ed-tab-fundo" hidden>
          <div class="fld">
            <div class="fld-label"><span>Tipo de fundo</span></div>
            <div class="seg" id="ed-seg-bg">
              <button type="button" class="seg-btn on" data-bg-tipo="galeria">Fundos Prontos</button>
              <button type="button" class="seg-btn" data-bg-tipo="solido">Cor Sólida</button>
              <button type="button" class="seg-btn" data-bg-tipo="gradiente">Gradiente</button>
              <button type="button" class="seg-btn" data-bg-tipo="imagem">Sua Foto</button>
            </div>
          </div>

          <div id="ed-bg-galeria-box" class="fld">
            <div class="fld-label"><span>Telas LCD (App &amp; Retrô 80/90/00)</span></div>
            <div class="bg-gallery" id="ed-gal-lcd"></div>
            <div class="fld-label" style="margin-top:8px"><span>Fundos das Logos do Press Kit</span></div>
            <div class="bg-gallery" id="ed-gal-logos"></div>
            <div class="fld-label" style="margin-top:8px"><span>Fundos Oficiais do Manual v3</span></div>
            <div class="bg-gallery" id="ed-gal-manual"></div>
          </div>

          <div id="ed-bg-cor-box" class="fld" hidden>
            <div class="fld-label"><span>Cor principal (paleta oficial)</span></div>
            <div class="swatches" id="ed-sw-bg"></div>
          </div>
          <div id="ed-bg-cor2-box" class="fld" hidden>
            <div class="fld-label"><span>Cor secundária do gradiente</span></div>
            <div class="swatches" id="ed-sw-bg2"></div>
          </div>

          <div id="ed-bg-img-box" class="fld" hidden>
            <div class="upload-area">
              <span style="font-size:13px;color:var(--tx2)">Envie uma foto do computador para usar de fundo</span>
              <div class="upload-btns">
                <label class="btn-soft" style="display:inline-flex;align-items:center;cursor:pointer">Escolher foto<input type="file" id="ed-file-img" accept="image/*" hidden></label>
              </div>
            </div>
            <div class="fld">
              <div class="fld-label"><label for="ed-img-zoom">Zoom da foto</label><small id="ed-img-zoom-v">100%</small></div>
              <input type="range" id="ed-img-zoom" min="100" max="200" value="100">
            </div>
            <div class="fld">
              <div class="fld-label"><label for="ed-ov-op">Opacidade do overlay de contraste</label><small id="ed-ov-op-v">55%</small></div>
              <input type="range" id="ed-ov-op" min="0" max="90" value="55">
            </div>
            <div class="fld">
              <div class="fld-label"><span>Cor do overlay</span></div>
              <div class="swatches" id="ed-sw-ov"></div>
            </div>
          </div>
        </div>

        <!-- ABA MOLDURA -->
        <div class="tab-body" id="ed-tab-moldura" hidden>
          <div class="fld">
            <div class="fld-label"><span>Estilo da moldura</span></div>
            <div class="seg" id="ed-seg-fr">
              <button type="button" class="seg-btn" data-seg="frEstilo" data-val="nenhuma">Nenhuma</button>
              <button type="button" class="seg-btn" data-seg="frEstilo" data-val="linha">Linha Fina</button>
              <button type="button" class="seg-btn" data-seg="frEstilo" data-val="dupla">Dupla</button>
              <button type="button" class="seg-btn on" data-seg="frEstilo" data-val="console">Console</button>
              <button type="button" class="seg-btn" data-seg="frEstilo" data-val="cantos">Pixel</button>
              <button type="button" class="seg-btn" data-seg="frEstilo" data-val="handheld">Console App</button>
            </div>
          </div>

          <div id="ed-hh-opts" class="fld" hidden>
            <div class="fld-label"><span>Carcaça do Console FlipKin</span></div>
            <div class="seg" id="ed-seg-hh">
              <button type="button" class="seg-btn on" data-seg="hhShell" data-val="80s">Cinza App (v2)</button>
              <button type="button" class="seg-btn" data-seg="hhShell" data-val="coral">Coral App (v1)</button>
              <button type="button" class="seg-btn" data-seg="hhShell" data-val="00s">Índigo 00s</button>
              <button type="button" class="seg-btn" data-seg="hhShell" data-val="noite">FlipKin Night</button>
            </div>
          </div>

          <div id="ed-fr-std-opts" class="fld">
            <div class="fld-label"><span>Cor da moldura</span></div>
            <div class="swatches" id="ed-sw-fr"></div>
            <div class="row2" style="margin-top:8px">
              <div class="fld">
                <div class="fld-label"><label for="ed-fr-esp">Espessura</label><small id="ed-fr-esp-v">4 px</small></div>
                <input type="range" id="ed-fr-esp" min="2" max="12" value="4">
              </div>
              <div class="fld">
                <div class="fld-label"><label for="ed-fr-raio">Cantos</label><small id="ed-fr-raio-v">24 px</small></div>
                <input type="range" id="ed-fr-raio" min="0" max="48" value="24">
              </div>
            </div>
          </div>

          <div class="fld">
            <div class="fld-label"><span>4 Barras Oficiais (ordem imutável)</span></div>
            <div class="seg" id="ed-seg-barras">
              <button type="button" class="seg-btn on" data-seg="barrasPos" data-val="rodape">Rodapé</button>
              <button type="button" class="seg-btn" data-seg="barrasPos" data-val="topo">Topo</button>
              <button type="button" class="seg-btn" data-seg="barrasPos" data-val="nenhuma">Ocultar</button>
            </div>
          </div>
        </div>

        <!-- ABA MARCA -->
        <div class="tab-body" id="ed-tab-marca" hidden>
          <div class="fld">
            <div class="fld-label"><label for="ed-lg-id">Logotipo transparente aplicado</label></div>
            <select id="ed-lg-id">${optsMarcas}</select>
          </div>
          <div class="fld">
            <div class="fld-label"><span>Posição da marca</span></div>
            <div class="seg" id="ed-seg-lgpos">
              <button type="button" class="seg-btn on" data-seg="lgPos" data-val="rodape-esq">Rodapé Esq.</button>
              <button type="button" class="seg-btn" data-seg="lgPos" data-val="topo-esq">Topo Esq.</button>
              <button type="button" class="seg-btn" data-seg="lgPos" data-val="centro">Centro</button>
              <button type="button" class="seg-btn" data-seg="lgPos" data-val="nenhuma">Ocultar</button>
            </div>
          </div>
          <div class="fld">
            <div class="fld-label"><label for="ed-lg-size">Tamanho da marca</label><small id="ed-lg-size-v">92 px</small></div>
            <input type="range" id="ed-lg-size" min="48" max="150" value="92">
          </div>
          <div class="ia-note">
            <span>Rascunho salvo automaticamente no navegador. O rodapé e o selo podem ser personalizados na aba <strong>Texto</strong>.</span>
          </div>
        </div>
      </aside>

      <section class="stage">
        <div class="stage-head">
          <span class="wcag-pill ok" id="ed-wcag-pill">WCAG AAA</span>
          <span id="ed-wcag-msg" style="font-size:12.5px;color:var(--tx2)">Contraste aprovado pelo Manual v3</span>
          <span id="ed-dim" style="font:11px var(--pixel);color:var(--lc)">1080 × 1350 px · Feed 4:5</span>
        </div>
        <div class="canvas-box">
          <canvas id="ed-cv" width="1080" height="1350" aria-label="Prévia do post no Estúdio de Criação"></canvas>
        </div>
        <div class="stage-foot">
          <label class="check-inline"><input type="checkbox" id="ed-grade"> Mostrar grade de área segura</label>
          <span style="font-size:12px;color:var(--apagado)" id="ed-rascunho-status">Rascunho automático ativo</span>
        </div>
      </section>
    </div>
  </div>`;
}

export function renderHtmlReleaseIA() {
  return `
  <div class="ia-wrap">
    <div class="toolbar">
      <div class="toolbar-left">
        <div class="toolbar-field">
          <label for="ia-ex">Exemplo</label>
          <select id="ia-ex">
            <option value="wing">FlipKin Reader (Leitor dedicado)</option>
            <option value="console">Console v2 + Estante de Cartuchos</option>
            <option value="voz">Registro por Voz no Telegram</option>
          </select>
        </div>
        <div class="toolbar-field">
          <label for="ia-vis">Visual do card</label>
          <select id="ia-vis">
            <option value="console">Console Night (Moldura Console)</option>
            <option value="handheld">Console FlipKin · LCD Oficial (App)</option>
            <option value="papel">Editorial Papel</option>
          </select>
        </div>
      </div>
      <div class="toolbar-right">
        <button type="button" class="btn-soft" id="ia-btn-estudio">Ajustar no Estúdio</button>
        <button type="button" class="btn-soft" id="ia-btn-png">Baixar PNG</button>
        <button type="button" class="btn primario" id="ia-btn-gerar">Gerar com IA</button>
      </div>
    </div>

    <div class="studio">
      <aside class="inspector">
        <div class="ia-tabs" role="tablist" aria-label="Abas do Release Visual com IA">
          <button type="button" class="tab-btn on" data-ia-tab="brief" role="tab" aria-selected="true">1. Briefing</button>
          <button type="button" class="tab-btn" data-ia-tab="textos" role="tab" aria-selected="false">2. Textos (exemplo)</button>
        </div>

        <div class="ia-note" id="ia-status" role="status" aria-live="polite">
          <span>Os textos e o card exibidos são um <strong>exemplo pronto</strong>. Clique em <strong>Gerar com IA</strong> para criar a partir das suas notas.</span>
        </div>
        <div class="ia-erro" id="ia-erro-box" role="alert" hidden>
          <span id="ia-erro-msg"></span>
          <button type="button" class="btn-soft" id="ia-btn-tentar">Tentar de novo</button>
        </div>

        <div class="tab-body" id="ia-tab-brief">
          <div class="fld">
            <div class="fld-label"><label for="ia-notas">Notas da atualização</label><small>cole tópicos ou resumo do PR</small></div>
            <textarea id="ia-notas" rows="6">${esc(EXEMPLOS_RELEASE.wing.notas)}</textarea>
          </div>
          <div class="row2">
            <div class="fld">
              <div class="fld-label"><label for="ia-versao">Selo / Marco</label></div>
              <input type="text" id="ia-versao" maxlength="40" value="${esc(EXEMPLOS_RELEASE.wing.versao)}">
            </div>
            <div class="fld">
              <div class="fld-label"><label for="ia-publico">Público-alvo</label></div>
              <select id="ia-publico">
                <option value="leitores">Leitores (IG / Telegram)</option>
                <option value="beta">Beta Testers</option>
                <option value="imprensa">Imprensa &amp; Parceiros</option>
              </select>
            </div>
          </div>
          <button type="button" class="btn-soft" id="ia-btn-ver-textos" style="width:100%">Ver os 3 textos de exemplo →</button>
        </div>

        <div class="tab-body" id="ia-tab-textos" hidden>
          <div class="ia-guards" id="ia-guard-ig"></div>
          <div class="ia-txt-block">
            <div class="ia-txt-head">
              <label for="ia-out-ig">Instagram / LinkedIn</label>
              <button type="button" class="btn-soft peq-btn" data-ia-copy="ia-out-ig">Copiar</button>
            </div>
            <div class="fld"><textarea id="ia-out-ig" rows="5"></textarea></div>
          </div>
          <div class="ia-txt-block">
            <div class="ia-txt-head">
              <label for="ia-out-tg">Telegram / Comunidade</label>
              <button type="button" class="btn-soft peq-btn" data-ia-copy="ia-out-tg">Copiar</button>
            </div>
            <div class="fld"><textarea id="ia-out-tg" rows="4"></textarea></div>
          </div>
          <div class="ia-txt-block">
            <div class="ia-txt-head">
              <label for="ia-out-x">Nota Curta (X / Imprensa)</label>
              <button type="button" class="btn-soft peq-btn" data-ia-copy="ia-out-x">Copiar</button>
            </div>
            <div class="fld"><textarea id="ia-out-x" rows="3"></textarea></div>
          </div>
        </div>
      </aside>

      <section class="stage">
        <div class="stage-head">
          <span class="wcag-pill ok">WCAG AAA · Manual v3</span>
          <span class="wcag-pill warn" id="ia-origem-pill">Exemplo pronto</span>
          <span style="font:11px var(--pixel);color:var(--lc)">1080 × 1350 px · Feed 4:5</span>
        </div>
        <div class="canvas-box">
          <canvas id="ia-cv" width="1080" height="1350" aria-label="Card visual gerado para o Release"></canvas>
        </div>
        <div class="stage-foot">
          <span style="font-size:12.5px;color:var(--apagado)">Card renderizado com o mesmo motor oficial do Estúdio de Criação.</span>
          <button type="button" class="btn-soft" id="ia-btn-estudio-rod">Abrir no Estúdio para customizar</button>
        </div>
      </section>
    </div>
  </div>`;
}

// ===== Motor de renderização em Canvas (compartilhado entre Estúdio e Release IA) =====
function wrapText(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function desenharCardNoCanvas(cv, st, imgCache, fotoUpload) {
  if (!cv) return;
  const fm = FORMATOS[st.fmt] || FORMATOS['4x5'];
  const w = fm.w, h = fm.h;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const ctx = cv.getContext('2d');
  if (!ctx) return;

  const pintarVidroLcd = (x, y, rw, rh, base1, base2, scanCol, reflexoAlpha = 0.2) => {
    const g = ctx.createLinearGradient(x, y, x, y + rh);
    g.addColorStop(0, base1); g.addColorStop(1, base2);
    ctx.fillStyle = g; ctx.fillRect(x, y, rw, rh);
    ctx.fillStyle = scanCol;
    for (let gy = y; gy < y + rh; gy += 3) ctx.fillRect(x, gy, rw, 1);
    ctx.save();
    ctx.fillStyle = `rgba(255,255,255,${reflexoAlpha})`;
    ctx.beginPath();
    ctx.moveTo(x + rw * 0.36, y); ctx.lineTo(x + rw * 0.46, y);
    ctx.lineTo(x + rw * 0.14, y + rh); ctx.lineTo(x + rw * 0.04, y + rh);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${reflexoAlpha * 0.55})`;
    ctx.beginPath();
    ctx.moveTo(x + rw * 0.50, y); ctx.lineTo(x + rw * 0.55, y);
    ctx.lineTo(x + rw * 0.23, y + rh); ctx.lineTo(x + rw * 0.18, y + rh);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    const topSh = ctx.createLinearGradient(x, y, x, y + 26);
    topSh.addColorStop(0, 'rgba(0,0,0,0.22)'); topSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topSh; ctx.fillRect(x, y, rw, 26);
  };

  const desenharFundo = (x, y, rw, rh) => {
    if (st.bgTipo === 'solido') {
      ctx.fillStyle = st.bgCor; ctx.fillRect(x, y, rw, rh); return;
    }
    if (st.bgTipo === 'gradiente') {
      const g = ctx.createLinearGradient(x, y, x + rw, y + rh);
      g.addColorStop(0, st.bgCor); g.addColorStop(1, st.bgCor2);
      ctx.fillStyle = g; ctx.fillRect(x, y, rw, rh); return;
    }
    if (st.bgTipo === 'imagem') {
      ctx.fillStyle = st.bgCor; ctx.fillRect(x, y, rw, rh);
      if (fotoUpload) {
        const sc = Math.max(rw / fotoUpload.width, rh / fotoUpload.height) * (st.imgZoom || 1);
        const dw = fotoUpload.width * sc, dh = fotoUpload.height * sc;
        ctx.drawImage(fotoUpload, x + (rw - dw) / 2, y + (rh - dh) / 2, dw, dh);
      }
      const [r, g2, b] = hexToRgb(st.ovCor || '#14122b');
      ctx.fillStyle = `rgba(${r},${g2},${b},${st.ovOp ?? 0.55})`;
      ctx.fillRect(x, y, rw, rh);
      return;
    }
    const id = st.bgPreset || 'pk-voxel';
    if (id === 'lcd-flipkin') return pintarVidroLcd(x, y, rw, rh, '#d1cdb0', '#c4c09c', 'rgba(34,36,28,0.045)', 0.22);
    if (id === 'lcd-80') return pintarVidroLcd(x, y, rw, rh, '#b5c484', '#9aa96c', 'rgba(30,43,24,0.055)', 0.18);
    if (id === 'lcd-90') return pintarVidroLcd(x, y, rw, rh, '#d5ddd0', '#bcc6b4', 'rgba(30,43,36,0.045)', 0.24);
    if (id === 'lcd-00') return pintarVidroLcd(x, y, rw, rh, '#224075', '#132445', 'rgba(108,196,255,0.06)', 0.10);

    const g = ctx.createLinearGradient(x, y, x + rw, y + rh);
    if (id === 'pk-clay' || id === 'man-papel') {
      g.addColorStop(0, '#fdfaf0'); g.addColorStop(1, '#f0e8d4');
      ctx.fillStyle = g; ctx.fillRect(x, y, rw, rh);
    } else if (id === 'pk-vidro') {
      g.addColorStop(0, '#1d2845'); g.addColorStop(1, '#0e111f');
      ctx.fillStyle = g; ctx.fillRect(x, y, rw, rh);
    } else if (id === 'pk-lume') {
      const rg = ctx.createRadialGradient(x + rw * 0.5, y + rh * 0.22, 40, x + rw * 0.5, y + rh * 0.5, Math.max(rw, rh) * 0.8);
      rg.addColorStop(0, '#4d3b9e'); rg.addColorStop(1, '#14122b');
      ctx.fillStyle = rg; ctx.fillRect(x, y, rw, rh);
    } else if (id === 'pk-cyber') {
      g.addColorStop(0, '#2b1c66'); g.addColorStop(0.65, '#14122b'); g.addColorStop(1, '#123659');
      ctx.fillStyle = g; ctx.fillRect(x, y, rw, rh);
    } else if (id === 'pk-aaa') {
      const rg = ctx.createRadialGradient(x + rw * 0.5, y + rh * 0.2, 20, x + rw * 0.5, y + rh * 0.5, Math.max(rw, rh) * 0.75);
      rg.addColorStop(0, '#26243a'); rg.addColorStop(1, '#0c0b14');
      ctx.fillStyle = rg; ctx.fillRect(x, y, rw, rh);
    } else if (id === 'man-calor') {
      const rg = ctx.createRadialGradient(x + rw * 0.8, y + rh * 0.15, 20, x + rw * 0.5, y + rh * 0.5, Math.max(rw, rh) * 0.8);
      rg.addColorStop(0, '#4d2848'); rg.addColorStop(1, '#14122b');
      ctx.fillStyle = rg; ctx.fillRect(x, y, rw, rh);
    } else {
      g.addColorStop(0, '#1d1b3a'); g.addColorStop(1, '#2a2662');
      ctx.fillStyle = g; ctx.fillRect(x, y, rw, rh);
    }

    if (id === 'pk-voxel' || id === 'man-grade') {
      ctx.strokeStyle = 'rgba(201,194,255,0.09)'; ctx.lineWidth = 1;
      for (let gx = x; gx < x + rw; gx += 48) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + rh); ctx.stroke(); }
      for (let gy = y; gy < y + rh; gy += 48) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + rw, gy); ctx.stroke(); }
    } else if (id === 'man-noite') {
      ctx.fillStyle = 'rgba(255,210,63,0.45)';
      for (let i = 0; i < 28; i++) {
        const sx = x + ((i * 197 + 43) % rw);
        const sy = y + ((i * 131 + 29) % rh);
        ctx.fillRect(sx, sy, i % 3 === 0 ? 4 : 2, i % 3 === 0 ? 4 : 2);
      }
    }
  };

  const BARS = [COR.amarelo, COR.verde, COR.azul, COR.coral];
  let area = { x: 0, y: 0, w, h, pad: Math.round(Math.min(w, h) * 0.08) };

  if (st.frEstilo === 'handheld') {
    const shells = {
      '80s':   { stage: '#1d1b3a', s2: '#2a2566', b1: '#ebe7de', b2: '#d8d3c7', b3: '#c2bcae', bez1: '#62667a', bez2: '#55586a', dpad: '#2c2b33', ab1: '#e27aa3', ab2: '#b83a6c', ab3: '#8e2050', ink: '#2e2b6e' },
      'coral': { stage: '#f2c94c', s2: '#e3b536', b1: '#ff8a6b', b2: '#ff7a5c', b3: '#e85a3c', bez1: '#453e39', bez2: '#3b3530', dpad: '#2c2b33', ab1: '#fffaf0', ab2: '#f1e2c4', ab3: '#d8bf92', ink: '#fff4dc' },
      '00s':   { stage: '#14122b', s2: '#231f4d', b1: '#3c4a94', b2: '#2e3b7a', b3: '#1f2959', bez1: '#25283d', bez2: '#1a1d30', dpad: '#181a29', ab1: '#ffe27a', ab2: '#ffd23f', ab3: '#d4a216', ink: '#c9c2ff' },
      'noite': { stage: '#100e22', s2: '#1d1b3a', b1: '#292652', b2: '#1d1b3a', b3: '#14122b', bez1: '#181630', bez2: '#100e22', dpad: '#2e2b6e', ab1: '#ff957d', ab2: '#e85a3c', ab3: '#b83a22', ink: '#c9c2ff' },
    };
    const sh = shells[st.hhShell] || shells['80s'];
    const stg = ctx.createLinearGradient(0, 0, 0, h);
    stg.addColorStop(0, sh.stage); stg.addColorStop(1, sh.s2);
    ctx.fillStyle = stg; ctx.fillRect(0, 0, w, h);

    if (st.barrasPos === 'rodape') BARS.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i * (w / 4), h - 18, w / 4 + 1, 18); });
    if (st.barrasPos === 'topo') BARS.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i * (w / 4), 0, w / 4 + 1, 18); });

    const isWide = w > h;
    let gw, gh, gx, gy;
    if (isWide) {
      gh = Math.round(h * 0.86); gw = Math.round(w * 0.86);
      gx = Math.round((w - gw) / 2); gy = Math.round((h - gh) / 2);
    } else {
      gh = Math.round(h * 0.88);
      gw = Math.min(Math.round(w * 0.82), Math.round(gh / 1.52));
      gh = Math.round(gw * 1.52);
      gx = Math.round((w - gw) / 2); gy = Math.round((h - gh) / 2);
    }
    const u = gw / 100;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.48)'; ctx.shadowBlur = 46; ctx.shadowOffsetY = 22;
    const cg = ctx.createLinearGradient(gx, gy, gx + gw, gy + gh);
    cg.addColorStop(0, sh.b1); cg.addColorStop(0.4, sh.b2); cg.addColorStop(1, sh.b3);
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, [6.5 * u, 6.5 * u, 6.5 * u, 16 * u]); ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(60,55,45,0.22)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(gx + 1.8 * u, gy + 1.8 * u, gw - 3.6 * u, gh - 3.6 * u, [5 * u, 5 * u, 5 * u, 14 * u]); ctx.stroke();

    [[gx + 3.8 * u, gy + 3.8 * u], [gx + gw - 3.8 * u, gy + 3.8 * u], [gx + gw - 4.8 * u, gy + gh - 4.8 * u], [gx + 14 * u, gy + gh - 4.8 * u]].forEach(([px, py]) => {
      ctx.fillStyle = 'rgba(60,55,45,0.35)'; ctx.beginPath(); ctx.arc(px, py, 1.3 * u, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(40,35,30,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(px - 0.8 * u, py - 0.5 * u); ctx.lineTo(px + 0.8 * u, py + 0.5 * u); ctx.stroke();
    });

    ctx.fillStyle = sh.ink; ctx.font = `400 ${2.4 * u}px Silkscreen, monospace`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.globalAlpha = 0.55; ctx.fillText('OFF', gx + 14 * u, gy + 5.2 * u); ctx.globalAlpha = 1;
    ctx.fillStyle = '#3b3934'; ctx.beginPath(); ctx.roundRect(gx + 22 * u, gy + 3.6 * u, 10 * u, 3.2 * u, 0.8 * u); ctx.fill();
    ctx.fillStyle = '#e85a3c'; ctx.beginPath(); ctx.roundRect(gx + 26.8 * u, gy + 4.1 * u, 4.6 * u, 2.2 * u, 0.5 * u); ctx.fill();
    ctx.fillStyle = sh.ink; ctx.fillText('ON', gx + 33.5 * u, gy + 5.2 * u);

    const mx = gx + 5.5 * u, my = gy + 9.5 * u, mw = gw - 11 * u;
    const mh = isWide ? (gh - 18 * u) : Math.round(gh * 0.52);
    const mg = ctx.createLinearGradient(mx, my, mx, my + mh);
    mg.addColorStop(0, sh.bez1); mg.addColorStop(1, sh.bez2);
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, [3 * u, 3 * u, 3 * u, 11 * u]); ctx.fill();

    ctx.fillStyle = '#e3e5ef'; ctx.font = `400 ${2.1 * u}px Silkscreen, monospace`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('TELA DE PONTOS · FLIPKIN', mx + 5 * u, my + 3.8 * u);
    ctx.fillStyle = '#ff5a3c'; ctx.beginPath(); ctx.arc(mx + mw - 16 * u, my + 3.8 * u, 1.1 * u, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3ddc6e'; ctx.beginPath(); ctx.arc(mx + mw - 12.8 * u, my + 3.8 * u, 1.1 * u, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c4c7d6'; ctx.font = `400 ${1.8 * u}px Silkscreen, monospace`; ctx.fillText('BAT', mx + mw - 10.5 * u, my + 3.9 * u);

    const sx = mx + 5 * u, sy = my + 7 * u, sw = mw - 10 * u, shH = mh - 12.5 * u;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(sx, sy, sw, shH, 1.6 * u); ctx.clip();
    desenharFundo(sx, sy, sw, shH);
    ctx.restore();
    ctx.strokeStyle = 'rgba(0,0,0,0.32)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(sx, sy, sw, shH, 1.6 * u); ctx.stroke();

    if (!isWide) {
      const botTop = my + mh;
      const botH = (gy + gh) - botTop;
      ctx.save();
      ctx.translate(gx + gw / 2 - 12 * u, botTop + 7.5 * u);
      ctx.transform(1, 0, -0.21, 1, 0, 0);
      ctx.fillStyle = sh.ink; ctx.font = `400 ${5.6 * u}px "Russo One", sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('FlipKin', 0, 0);
      BARS.forEach((cor, i) => { ctx.fillStyle = cor; ctx.fillRect(23.5 * u + i * 2.2 * u, -2.5 * u, 1.4 * u, 4.8 * u); });
      ctx.restore();

      const ctrlY = botTop + botH * 0.48;
      const dx = gx + 21 * u, dy = ctrlY, arm = 9 * u;
      ctx.save();
      ctx.shadowColor = '#15141a'; ctx.shadowOffsetY = 0.9 * u; ctx.shadowBlur = 0;
      ctx.fillStyle = sh.dpad;
      ctx.beginPath(); ctx.roundRect(dx - arm * 1.5, dy - arm * 0.5, arm * 3, arm, 1.4 * u); ctx.fill();
      ctx.beginPath(); ctx.roundRect(dx - arm * 0.5, dy - arm * 1.5, arm, arm * 3, 1.4 * u); ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.arc(dx, dy, 2.5 * u, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#3b3934'; ctx.beginPath(); ctx.roundRect(gx + gw / 2 - 5.5 * u, ctrlY - 2.2 * u, 11 * u, 4.4 * u, 0.9 * u); ctx.fill();
      ctx.fillStyle = '#e6e3db'; ctx.beginPath(); ctx.roundRect(gx + gw / 2 + 0.2 * u, ctrlY - 1.6 * u, 4.6 * u, 3.2 * u, 0.6 * u); ctx.fill();
      ctx.fillStyle = sh.ink; ctx.font = `400 ${2.4 * u}px Silkscreen, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText('SOM', gx + gw / 2, ctrlY + 3.4 * u);

      const btnAB = (bx2, by2, letra) => {
        ctx.save();
        ctx.fillStyle = 'rgba(60,55,45,0.22)'; ctx.beginPath(); ctx.arc(bx2, by2, 7.6 * u, 0, Math.PI * 2); ctx.fill();
        const bgAB = ctx.createRadialGradient(bx2 - 2 * u, by2 - 2 * u, 1 * u, bx2, by2, 6.5 * u);
        bgAB.addColorStop(0, sh.ab1); bgAB.addColorStop(0.5, sh.ab2); bgAB.addColorStop(1, sh.ab3);
        ctx.fillStyle = bgAB; ctx.beginPath(); ctx.arc(bx2, by2, 6.3 * u, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = sh.ink; ctx.font = `400 ${3.4 * u}px Silkscreen, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText(letra, bx2, by2 + 8.2 * u);
        ctx.restore();
      };
      btnAB(gx + gw - 27 * u, ctrlY + 4.5 * u, 'B');
      btnAB(gx + gw - 13 * u, ctrlY - 3 * u, 'A');

      [['MIC', -8 * u], ['RESET', 7 * u]].forEach(([rot, ox]) => {
        ctx.save();
        ctx.translate(gx + gw / 2 + ox, botTop + botH * 0.78);
        ctx.rotate(-0.42);
        ctx.fillStyle = '#8f8b83'; ctx.beginPath(); ctx.roundRect(-4.6 * u, -1.6 * u, 9.2 * u, 3.2 * u, 1.5 * u); ctx.fill();
        ctx.fillStyle = sh.ink; ctx.font = `400 ${2.1 * u}px Silkscreen, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText(rot, 0, 2.8 * u);
        ctx.restore();
      });

      ctx.save();
      ctx.translate(gx + gw - 18 * u, gy + gh - 12 * u);
      ctx.transform(1, 0, -0.38, 1, 0, 0);
      ctx.fillStyle = 'rgba(46,43,60,0.42)';
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.roundRect(i * 2.2 * u, 0, 1.1 * u, 5.8 * u, 0.5 * u); ctx.fill(); }
      ctx.restore();
    }

    area = { x: sx, y: sy, w: sw, h: shH, pad: 24 };
  } else {
    desenharFundo(0, 0, w, h);
    if (st.barrasPos === 'rodape') BARS.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i * (w / 4), h - 22, w / 4 + 1, 22); });
    if (st.barrasPos === 'topo') BARS.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i * (w / 4), 0, w / 4 + 1, 22); });

    const m = Math.round(Math.min(w, h) * 0.045);
    const fx = m, fy = m + (st.barrasPos === 'topo' ? 20 : 0);
    const fw = w - m * 2, fh = h - m * 2 - (st.barrasPos !== 'nenhuma' ? 20 : 0);
    if (st.frEstilo === 'linha' || st.frEstilo === 'dupla') {
      ctx.strokeStyle = st.frCor; ctx.lineWidth = st.frEsp;
      ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, st.frRaio); ctx.stroke();
      if (st.frEstilo === 'dupla') {
        ctx.lineWidth = Math.max(1.5, st.frEsp * 0.5);
        ctx.beginPath(); ctx.roundRect(fx + 14, fy + 14, fw - 28, fh - 28, Math.max(0, st.frRaio - 8)); ctx.stroke();
      }
    } else if (st.frEstilo === 'console') {
      ctx.save();
      ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, st.frRaio); ctx.clip();
      ctx.fillStyle = st.frCor; ctx.fillRect(fx, fy, fw, 42);
      ctx.fillStyle = lum(st.frCor) > 0.4 ? '#14122b' : '#fdfaf0';
      ctx.font = '700 14px Silkscreen, monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('FLIPKIN SYSTEM // PRESS KIT', fx + 24, fy + 21);
      ctx.restore();
      ctx.strokeStyle = st.frCor; ctx.lineWidth = st.frEsp;
      ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, st.frRaio); ctx.stroke();
    } else if (st.frEstilo === 'cantos') {
      const cLen = 46;
      ctx.strokeStyle = st.frCor; ctx.lineWidth = st.frEsp + 2;
      [[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx, fy + fh, 1, -1], [fx + fw, fy + fh, -1, -1]].forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath(); ctx.moveTo(cx, cy + dy * cLen); ctx.lineTo(cx, cy); ctx.lineTo(cx + dx * cLen, cy); ctx.stroke();
      });
    }
  }

  // Conteúdo textual
  const isHH = st.frEstilo === 'handheld';
  const compact = area.h < 760;
  const padX = area.pad + (st.frEstilo === 'nenhuma' || isHH ? 0 : 28);
  const maxW = area.w - padX * 2;
  const textX = st.align === 'center' ? area.x + area.w / 2 : area.x + padX;
  let curY = area.y + (isHH ? 30 : (st.frEstilo === 'console' ? 128 : (compact ? 64 : 110)));

  ctx.textAlign = st.align === 'center' ? 'center' : 'left';
  ctx.textBaseline = 'top';

  if (st.tag && st.tag.trim()) {
    const tagTxt = st.tag.trim().toUpperCase();
    ctx.font = `700 ${isHH ? 14 : 18}px Silkscreen, monospace`;
    const tw = ctx.measureText(tagTxt).width + 30;
    const th = isHH ? 30 : 38;
    const tx = st.align === 'center' ? textX - tw / 2 : textX;
    ctx.fillStyle = st.tagCor;
    ctx.beginPath(); ctx.roundRect(tx, curY, tw, th, 999); ctx.fill();
    ctx.fillStyle = lum(st.tagCor) > 0.42 ? '#14122b' : '#fdfaf0';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagTxt, st.align === 'center' ? textX : tx + 15, curY + th / 2 + 1);
    ctx.textBaseline = 'top';
    curY += th + (isHH ? 22 : 34);
  }

  if (st.aspas) {
    ctx.fillStyle = COR.coral; ctx.font = '700 84px "Crimson Pro", Georgia, serif';
    ctx.fillText('“', textX, curY - 14);
    curY += 54;
  }

  const titSize = isHH ? Math.min(st.txSize, 46) : (compact ? Math.min(st.txSize, 50) : st.txSize);
  const peso = st.txFonte === 'Russo One' || st.txFonte === 'Silkscreen' ? '400' : '700';
  ctx.font = `${peso} ${titSize}px "${st.txFonte}", sans-serif`;
  ctx.fillStyle = st.txCor;
  const titLines = wrapText(ctx, st.titulo, maxW);
  const lineH = Math.round(titSize * 1.18);
  titLines.forEach((l) => { ctx.fillText(l, textX, curY); curY += lineH; });

  if (st.sub && st.sub.trim()) {
    curY += isHH ? 14 : 24;
    const subSize = isHH ? 20 : (compact ? 24 : 30);
    ctx.font = `500 ${subSize}px Nunito, sans-serif`;
    ctx.fillStyle = st.txCor;
    ctx.globalAlpha = 0.85;
    const subLines = wrapText(ctx, st.sub, maxW);
    subLines.forEach((l) => { ctx.fillText(l, textX, curY); curY += Math.round(subSize * 1.38); });
    ctx.globalAlpha = 1;
  }

  // Logo transparente aplicada
  if (st.lgPos !== 'nenhuma') {
    const img = imgCache.get(st.lgId);
    if (img && img.complete && img.naturalWidth > 0) {
      const lh = isHH ? Math.min(st.lgSize, 54) : st.lgSize;
      const lw = (img.naturalWidth / img.naturalHeight) * lh;
      let lx = area.x + padX;
      let ly = area.y + area.h - lh - (isHH ? 22 : (st.barrasPos === 'rodape' ? 68 : 48));
      if (st.lgPos === 'topo-esq') ly = area.y + (isHH ? 16 : 64);
      if (st.lgPos === 'centro') lx = area.x + (area.w - lw) / 2;
      ctx.drawImage(img, lx, ly, lw, lh);
    }
  }

  // Rodapé / URL editável
  if (st.rodapeUrl && st.rodapeUrl.trim()) {
    ctx.fillStyle = st.txCor; ctx.globalAlpha = 0.72;
    ctx.font = `400 ${isHH ? 12 : 16}px Silkscreen, monospace`;
    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillText(st.rodapeUrl.trim().toUpperCase(), area.x + area.w - padX, area.y + area.h - (isHH ? 26 : (st.barrasPos === 'rodape' ? 76 : 56)));
    ctx.globalAlpha = 1;
  }

  if (st.grade) {
    ctx.strokeStyle = 'rgba(58,166,232,0.5)'; ctx.setLineDash([8, 8]); ctx.lineWidth = 2;
    ctx.strokeRect(area.x + padX, area.y + padX, area.w - padX * 2, area.h - padX * 2);
    ctx.setLineDash([]);
  }
}

export function montarEstudioERelease(raiz, { pedirReleaseIA, onIrParaEstudio, estadoInicial = null, aoMudar = null, lerFoto = null } = {}) {
  // A raiz (#marca-raiz) sobrevive às trocas de aba e de sub-aba, mas cada montagem tem estado
  // próprio: remove o listener da montagem anterior, mesmo quando esta montagem não tem estúdio
  // na tela — senão o listener morto fica pendurado ou se acumula (#2047).
  const cliqueAnterior = CLIQUES_ESTUDIO.get(raiz);
  if (cliqueAnterior) { raiz.removeEventListener('click', cliqueAnterior); CLIQUES_ESTUDIO.delete(raiz); }

  const imgCache = new Map();
  let fotoUpload = null;
  const st = { ...criarEstadoEstudioPadrao(), ...(estadoInicial || {}) };

  const garantirLogoCarregada = (id, cb) => {
    if (imgCache.has(id)) { cb?.(); return; }
    const item = MARCAS_ESTUDIO.find((m) => m[0] === id);
    if (!item) return;
    const im = new Image();
    im.onload = () => cb?.();
    im.src = BASE_PK + item[2];
    imgCache.set(id, im);
  };

  const $ = (sel) => raiz.querySelector(sel);

  // ===== ESTÚDIO DINÂMICO =====
  const cvEst = $('#ed-cv');
  const atualizarWcag = () => {
    const bgRef = st.bgTipo === 'galeria'
      ? (FUNDOS_PRONTOS.find((f) => f.id === st.bgPreset)?.ref || '#1d1b3a')
      : (st.bgTipo === 'imagem' ? st.ovCor : st.bgCor);
    const r = contrasteWcag(st.txCor, bgRef);
    const pill = $('#ed-wcag-pill');
    const msg = $('#ed-wcag-msg');
    if (!pill || !msg) return;
    if (r >= 7) { pill.className = 'wcag-pill ok'; pill.textContent = `WCAG AAA · ${r.toFixed(1)}:1`; msg.textContent = 'Contraste excelente (Manual v3)'; }
    else if (r >= 4.5) { pill.className = 'wcag-pill warn'; pill.textContent = `WCAG AA · ${r.toFixed(1)}:1`; msg.textContent = 'Legível · prefira contraste mais alto'; }
    else { pill.className = 'wcag-pill bad'; pill.textContent = `BAIXO · ${r.toFixed(1)}:1`; msg.textContent = 'Proibido pelo Manual v3 — ajuste cor do texto ou fundo'; }
  };

  const desenharEstudio = () => {
    if (!cvEst) return;
    garantirLogoCarregada(st.lgId, () => desenharCardNoCanvas(cvEst, st, imgCache, fotoUpload));
    desenharCardNoCanvas(cvEst, st, imgCache, fotoUpload);
    const fm = FORMATOS[st.fmt] || FORMATOS['4x5'];
    if ($('#ed-dim')) $('#ed-dim').textContent = `${fm.w} × ${fm.h} px · ${fm.rot}`;
    if ($('#ed-tx-count')) $('#ed-tx-count').textContent = `${st.titulo.length} / 280`;
    atualizarWcag();
    aoMudar?.({ ...st });
  };

  const usarFoto = () => { if (!st.foto) return; const im = new Image(); im.onload = () => { fotoUpload = im; desenharEstudio(); }; im.src = st.foto; };

  const syncControlesEstudio = () => {
    if (!cvEst) return;
    $('#ed-sel-fmt').value = st.fmt;
    $('#ed-tx-tag').value = st.tag;
    $('#ed-tx-titulo').value = st.titulo;
    $('#ed-tx-sub').value = st.sub;
    $('#ed-tx-fonte').value = st.txFonte;
    $('#ed-tx-size').value = st.txSize;
    $('#ed-tx-size-v').textContent = `${st.txSize} px`;
    $('#ed-rodape-url').value = st.rodapeUrl;
    $('#ed-aspas').checked = !!st.aspas;
    $('#ed-grade').checked = !!st.grade;
    $('#ed-fr-esp').value = st.frEsp; $('#ed-fr-esp-v').textContent = `${st.frEsp} px`;
    $('#ed-fr-raio').value = st.frRaio; $('#ed-fr-raio-v').textContent = `${st.frRaio} px`;
    $('#ed-lg-id').value = st.lgId;
    $('#ed-lg-size').value = st.lgSize; $('#ed-lg-size-v').textContent = `${st.lgSize} px`;
    $('#ed-img-zoom').value = Math.round((st.imgZoom || 1) * 100); $('#ed-img-zoom-v').textContent = `${Math.round((st.imgZoom || 1) * 100)}%`;
    $('#ed-ov-op').value = Math.round((st.ovOp ?? 0.55) * 100); $('#ed-ov-op-v').textContent = `${Math.round((st.ovOp ?? 0.55) * 100)}%`;

    $('#ed-bg-galeria-box').hidden = st.bgTipo !== 'galeria';
    $('#ed-bg-cor-box').hidden = !(st.bgTipo === 'solido' || st.bgTipo === 'gradiente');
    $('#ed-bg-cor2-box').hidden = st.bgTipo !== 'gradiente';
    $('#ed-bg-img-box').hidden = st.bgTipo !== 'imagem';

    const isHH = st.frEstilo === 'handheld';
    $('#ed-hh-opts').hidden = !isHH;
    $('#ed-fr-std-opts').hidden = isHH || st.frEstilo === 'nenhuma';

    raiz.querySelectorAll('[data-bg-tipo]').forEach((b) => b.classList.toggle('on', b.dataset.bgTipo === st.bgTipo));
    raiz.querySelectorAll('[data-seg]').forEach((b) => b.classList.toggle('on', st[b.dataset.seg] === b.dataset.val));
    raiz.querySelectorAll('.bg-card').forEach((c) => c.classList.toggle('on', c.dataset.bgPreset === st.bgPreset));

    const montarSw = (sel, key) => {
      const box = $(sel);
      if (!box) return;
      box.innerHTML = PALETA_ESTUDIO.map((c) =>
        `<button type="button" class="sw ${st[key] === c.h ? 'on' : ''}" style="background:${esc(c.h)}" title="${esc(c.n)} (${esc(c.h)})" aria-label="${esc(c.n)} (${esc(c.h)})" aria-pressed="${st[key] === c.h ? 'true' : 'false'}" data-sw-key="${esc(key)}" data-sw-hex="${esc(c.h)}"></button>`,
      ).join('');
    };
    montarSw('#ed-sw-tx', 'txCor');
    montarSw('#ed-sw-tag', 'tagCor');
    montarSw('#ed-sw-bg', 'bgCor');
    montarSw('#ed-sw-bg2', 'bgCor2');
    montarSw('#ed-sw-ov', 'ovCor');
    montarSw('#ed-sw-fr', 'frCor');
  };

  const aplicarPreset = (p) => {
    if ($('#ed-sel-preset')) $('#ed-sel-preset').value = p;
    if (p === 'console') {
      Object.assign(st, { fmt: '4x5', bgTipo: 'galeria', bgPreset: 'pk-voxel', frEstilo: 'console', frCor: '#ffd23f', barrasPos: 'rodape', txCor: '#fdfaf0', tagCor: '#ffd23f', align: 'left', lgPos: 'rodape-esq', lgId: '01-esc', lgSize: 92, txFonte: 'Russo One', txSize: 64, aspas: false, tag: 'FLIPKIN READER', titulo: 'Seu console portátil de leitura em qualquer lugar.', sub: 'Planos leves, registros no app ou Telegram e sua evolução no seu ritmo.' });
    } else if (p === 'handheld80') {
      Object.assign(st, { fmt: '4x5', bgTipo: 'galeria', bgPreset: 'lcd-flipkin', frEstilo: 'handheld', hhShell: '80s', barrasPos: 'rodape', txCor: '#22241c', tagCor: '#22241c', align: 'left', lgPos: 'rodape-esq', lgId: '16bit-horiz-cla', lgSize: 56, txFonte: 'Silkscreen', txSize: 42, aspas: false, tag: 'CONSOLE FLIPKIN', titulo: 'LEIA E ESTUDE MAIS, SE DIVERTINDO.', sub: 'Tela LCD oficial do app com leveza 16-bit.' });
    } else if (p === 'handheld90') {
      Object.assign(st, { fmt: '4x5', bgTipo: 'galeria', bgPreset: 'lcd-90', frEstilo: 'handheld', hhShell: 'coral', barrasPos: 'rodape', txCor: '#22241c', tagCor: '#22241c', align: 'left', lgPos: 'rodape-esq', lgId: '16bit-horiz-cla', lgSize: 56, txFonte: 'Russo One', txSize: 46, aspas: false, tag: 'POCKET 90S', titulo: 'Seu hábito de leitura cabe no bolso.', sub: 'Registre páginas em segundos pelo app ou Telegram.' });
    } else if (p === 'handheld00') {
      Object.assign(st, { fmt: '4x5', bgTipo: 'galeria', bgPreset: 'lcd-00', frEstilo: 'handheld', hhShell: '00s', barrasPos: 'rodape', txCor: '#fdfaf0', tagCor: '#ffd23f', align: 'left', lgPos: 'rodape-esq', lgId: '01-esc', lgSize: 56, txFonte: 'Russo One', txSize: 46, aspas: false, tag: 'BACKLIT 2003', titulo: 'Leitura noturna sem pressa e sem culpa.', sub: 'Tela retroiluminada índigo dos anos 2000.' });
    } else if (p === 'papel') {
      Object.assign(st, { fmt: '4x5', bgTipo: 'galeria', bgPreset: 'pk-clay', frEstilo: 'dupla', frCor: '#2e2b6e', barrasPos: 'rodape', txCor: '#1d1b3a', tagCor: '#e85a3c', align: 'left', lgPos: 'rodape-esq', lgId: '03-cla', lgSize: 88, txFonte: 'Crimson Pro', txSize: 62, aspas: true, tag: 'CITAÇÃO', titulo: 'Uma página por dia muda a relação inteira que você tem com os livros.', sub: '— FlipKin · Sistema Portátil de Leitura' });
    } else if (p === 'lume') {
      Object.assign(st, { fmt: '4x5', bgTipo: 'galeria', bgPreset: 'pk-lume', frEstilo: 'cantos', frCor: '#ffd23f', barrasPos: 'rodape', txCor: '#fdfaf0', tagCor: '#ffd23f', align: 'left', lgPos: 'rodape-esq', lgId: '04-esc', lgSize: 90, txFonte: 'Russo One', txSize: 64, aspas: false, tag: 'PIXEL LUME', titulo: 'Cada capítulo iluminado no seu mapa de leituras.', sub: 'Acompanhe sua jornada com clareza e leveza.' });
    } else if (p === 'cyber') {
      Object.assign(st, { fmt: '4x5', bgTipo: 'galeria', bgPreset: 'pk-cyber', frEstilo: 'linha', frCor: '#3aa6e8', barrasPos: 'rodape', txCor: '#fdfaf0', tagCor: '#3aa6e8', align: 'left', lgPos: 'rodape-esq', lgId: '05-esc', lgSize: 90, txFonte: 'Russo One', txSize: 64, aspas: false, tag: 'NOVIDADE', titulo: 'Registre páginas no app, Telegram ou FlipKin Reader.', sub: 'Seu ritmo, sem cobrança.' });
    } else if (p === 'foto') {
      Object.assign(st, { fmt: '4x5', bgTipo: 'imagem', ovCor: '#14122b', ovOp: 0.6, frEstilo: 'linha', frCor: '#ffd23f', barrasPos: 'rodape', txCor: '#fdfaf0', tagCor: '#ffd23f', align: 'left', lgPos: 'rodape-esq', lgId: '16bit-horiz-esc', lgSize: 80, txFonte: 'Russo One', txSize: 60, aspas: false });
    } else if (p === 'og') {
      Object.assign(st, { fmt: 'og', bgTipo: 'galeria', bgPreset: 'man-noite', frEstilo: 'console', frCor: '#ffd23f', barrasPos: 'rodape', txCor: '#fdfaf0', tagCor: '#ffd23f', align: 'left', lgPos: 'rodape-esq', lgId: '01-esc', lgSize: 72, txFonte: 'Russo One', txSize: 48, aspas: false, tag: 'FLIPKIN.COM.BR', titulo: 'Leia e estude mais, se divertindo.', sub: 'Sistema portátil de leitura: app, Telegram e FlipKin Reader.' });
    }
    syncControlesEstudio();
    desenharEstudio();
  };

  if (cvEst) {
    // Popular galerias de fundos prontos
    const renderGal = (sel, cat) => {
      const el = $(sel);
      if (!el) return;
      el.innerHTML = FUNDOS_PRONTOS.filter((f) => f.cat === cat).map((f) => `
        <button type="button" class="bg-card ${st.bgPreset === f.id ? 'on' : ''}" data-bg-preset="${f.id}">
          <span class="bg-card-swatch" style="background:${f.css}"></span>
          <span class="bg-card-name">${f.nome}</span>
          <span class="bg-card-sub">${f.sub}</span>
        </button>`).join('');
    };
    renderGal('#ed-gal-lcd', 'lcd');
    renderGal('#ed-gal-logos', 'logos');
    renderGal('#ed-gal-manual', 'manual');

    raiz.querySelectorAll('[data-ed-tab]').forEach((b) => {
      b.onclick = () => {
        const alvo = b.dataset.edTab;
        raiz.querySelectorAll('[data-ed-tab]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
        ['texto', 'fundo', 'moldura', 'marca'].forEach((t) => { const p = $(`#ed-tab-${t}`); if (p) p.hidden = t !== alvo; });
      };
    });

    $('#ed-sel-fmt').onchange = (e) => { st.fmt = e.target.value; desenharEstudio(); };
    $('#ed-sel-preset').onchange = (e) => aplicarPreset(e.target.value);
    $('#ed-btn-reset').onclick = () => { aplicarPreset('console'); };
    $('#ed-btn-baixar').onclick = () => {
      const a = document.createElement('a');
      a.download = `flipkin-post-${st.fmt}.png`;
      a.href = cvEst.toDataURL('image/png');
      a.click();
    };

    const ligarInput = (sel, key, parse = (v) => v, onAfter) => {
      const el = $(sel);
      if (!el) return;
      el.oninput = (e) => { st[key] = parse(e.target.type === 'checkbox' ? e.target.checked : e.target.value); onAfter?.(st[key]); desenharEstudio(); };
    };
    ligarInput('#ed-tx-tag', 'tag');
    ligarInput('#ed-tx-titulo', 'titulo');
    ligarInput('#ed-tx-sub', 'sub');
    ligarInput('#ed-tx-fonte', 'txFonte');
    ligarInput('#ed-tx-size', 'txSize', Number, (v) => { $('#ed-tx-size-v').textContent = `${v} px`; });
    ligarInput('#ed-rodape-url', 'rodapeUrl');
    ligarInput('#ed-aspas', 'aspas');
    ligarInput('#ed-grade', 'grade');
    ligarInput('#ed-fr-esp', 'frEsp', Number, (v) => { $('#ed-fr-esp-v').textContent = `${v} px`; });
    ligarInput('#ed-fr-raio', 'frRaio', Number, (v) => { $('#ed-fr-raio-v').textContent = `${v} px`; });
    ligarInput('#ed-lg-id', 'lgId');
    ligarInput('#ed-lg-size', 'lgSize', Number, (v) => { $('#ed-lg-size-v').textContent = `${v} px`; });
    ligarInput('#ed-img-zoom', 'imgZoom', (v) => Number(v) / 100, (v) => { $('#ed-img-zoom-v').textContent = `${Math.round(v * 100)}%`; });
    ligarInput('#ed-ov-op', 'ovOp', (v) => Number(v) / 100, (v) => { $('#ed-ov-op-v').textContent = `${Math.round(v * 100)}%`; });

    const fileInput = $('#ed-file-img');
    if (fileInput) {
      fileInput.onchange = (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        // A foto vai reduzida para o estado: assim ela entra no rascunho e na peça salva.
        lerFoto?.(f).then((dados) => { st.foto = dados; st.bgTipo = 'imagem'; usarFoto(); syncControlesEstudio(); }).catch(() => {});
      };
    }

    const aoClicarEstudio = (e) => {
      const btnBg = e.target.closest('[data-bg-tipo]');
      if (btnBg) { st.bgTipo = btnBg.dataset.bgTipo; syncControlesEstudio(); desenharEstudio(); return; }
      const btnSeg = e.target.closest('[data-seg]');
      if (btnSeg) { st[btnSeg.dataset.seg] = btnSeg.dataset.val; syncControlesEstudio(); desenharEstudio(); return; }
      const card = e.target.closest('[data-bg-preset]');
      if (card) { st.bgTipo = 'galeria'; st.bgPreset = card.dataset.bgPreset; syncControlesEstudio(); desenharEstudio(); return; }
      const sw = e.target.closest('[data-sw-key]');
      if (sw) { st[sw.dataset.swKey] = sw.dataset.swHex; syncControlesEstudio(); desenharEstudio(); }
    };
    CLIQUES_ESTUDIO.set(raiz, aoClicarEstudio);
    raiz.addEventListener('click', aoClicarEstudio);

    syncControlesEstudio();
    desenharEstudio();
    usarFoto();
    if (document.fonts?.ready) document.fonts.ready.then(() => { if (cvEst.isConnected) desenharEstudio(); });
  }

  // ===== RELEASE VISUAL COM IA =====
  const cvIa = $('#ia-cv');
  if (cvIa) {
    let iaVis = 'console';
    let ultimoIa = { ...EXEMPLOS_RELEASE.wing, selo: EXEMPLOS_RELEASE.wing.versao, origem: 'exemplo' };

    const irIaTab = (alvo) => {
      raiz.querySelectorAll('[data-ia-tab]').forEach((b) => {
        const on = b.dataset.iaTab === alvo;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if ($('#ia-tab-brief')) $('#ia-tab-brief').hidden = alvo !== 'brief';
      if ($('#ia-tab-textos')) $('#ia-tab-textos').hidden = alvo !== 'textos';
    };

    const atualizarOrigemIa = () => {
      const ehIa = ultimoIa.origem === 'ia';
      const pill = $('#ia-origem-pill');
      if (pill) {
        pill.className = `wcag-pill ${ehIa ? 'ok' : 'warn'}`;
        pill.textContent = ehIa ? 'Gerado com IA' : 'Exemplo pronto';
      }
      const abaTxt = raiz.querySelector('[data-ia-tab="textos"]');
      if (abaTxt) abaTxt.textContent = ehIa ? '2. Textos Gerados (3)' : '2. Textos (exemplo)';
      const btnVer = $('#ia-btn-ver-textos');
      if (btnVer) btnVer.textContent = ehIa ? 'Ver os 3 textos gerados →' : 'Ver os 3 textos de exemplo →';
    };

    const atualizarContadorNotaCurta = () => {
      const campoX = $('#ia-out-x');
      const texto = campoX ? campoX.value : (ultimoIa.nota_curta || '');
      ultimoIa.nota_curta = texto;
      const xLen = texto.length;
      const pill = $('#ia-nota-curta-pill');
      if (pill) {
        pill.className = `wcag-pill ${xLen <= 280 ? 'ok' : 'bad'}`;
        pill.textContent = `Nota curta: ${xLen}/280`;
      }
    };

    const desenharIa = () => {
      const stIa = criarEstadoEstudioPadrao();
      if (iaVis === 'handheld') {
        Object.assign(stIa, { bgTipo: 'galeria', bgPreset: 'lcd-flipkin', frEstilo: 'handheld', hhShell: '80s', txCor: '#22241c', tagCor: '#22241c', lgId: '16bit-horiz-cla', lgSize: 54, txFonte: 'Russo One', txSize: 44 });
      } else if (iaVis === 'papel') {
        Object.assign(stIa, { bgTipo: 'galeria', bgPreset: 'pk-clay', frEstilo: 'dupla', frCor: '#2e2b6e', txCor: '#1d1b3a', tagCor: '#e85a3c', lgId: '03-cla', lgSize: 86, txFonte: 'Crimson Pro', txSize: 58 });
      } else {
        Object.assign(stIa, { bgTipo: 'galeria', bgPreset: 'pk-voxel', frEstilo: 'console', frCor: '#ffd23f', txCor: '#fdfaf0', tagCor: '#ffd23f', lgId: '01-esc', lgSize: 90, txFonte: 'Russo One', txSize: 60 });
      }
      stIa.tag = ultimoIa.selo || ultimoIa.versao || 'NOVIDADE · FLIPKIN';
      stIa.titulo = ultimoIa.titulo;
      stIa.sub = ultimoIa.subtitulo;
      garantirLogoCarregada(stIa.lgId, () => desenharCardNoCanvas(cvIa, stIa, imgCache, null));
      desenharCardNoCanvas(cvIa, stIa, imgCache, null);
    };

    const preencherSaidaIa = (dados, origem = 'exemplo') => {
      ultimoIa = { ...dados, origem };
      if ($('#ia-out-ig')) $('#ia-out-ig').value = ultimoIa.instagram || '';
      if ($('#ia-out-tg')) $('#ia-out-tg').value = ultimoIa.telegram || '';
      if ($('#ia-out-x')) $('#ia-out-x').value = ultimoIa.nota_curta || '';
      const xLen = (ultimoIa.nota_curta || '').length;
      const ehIa = origem === 'ia';
      if ($('#ia-guard-ig')) {
        $('#ia-guard-ig').innerHTML = `
          <span class="wcag-pill ${ehIa ? 'ok' : 'warn'}" id="ia-guard-origem">${ehIa ? 'Gerado com IA' : 'Exemplo pronto'}</span>
          <span class="wcag-pill ok">Tom acolhedor</span>
          <span class="wcag-pill ok">Zero marcas de terceiros</span>
          <span class="wcag-pill ${xLen <= 280 ? 'ok' : 'bad'}" id="ia-nota-curta-pill">Nota curta: ${esc(xLen)}/280</span>`;
      }
      atualizarOrigemIa();
      desenharIa();
    };

    const executarGeracaoIA = async () => {
      const btn = $('#ia-btn-gerar');
      const stEl = $('#ia-status');
      const errBox = $('#ia-erro-box');
      const errMsg = $('#ia-erro-msg');
      const notas = ($('#ia-notas')?.value || '').trim();
      const versao = ($('#ia-versao')?.value || '').trim();
      const publico = $('#ia-publico')?.value || 'leitores';
      const avisoOrigem = ultimoIa.origem === 'ia'
        ? 'O último resultado gerado foi mantido.'
        : 'Os textos e o card exibidos continuam sendo o exemplo pronto.';
      if (notas.length < 8) {
        const msg = 'Escreva pelo menos uma frase descrevendo a novidade.';
        if (errMsg) errMsg.textContent = msg;
        if (errBox) errBox.hidden = false;
        if (stEl) stEl.innerHTML = `<span>${esc(msg)} ${esc(avisoOrigem)}</span>`;
        return;
      }
      if (errBox) errBox.hidden = true;
      btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Gerando com IA…';
      if (stEl) stEl.innerHTML = '<span>Consultando o Gemini do app com as diretrizes do Manual v3…</span>';

      try {
        if (typeof pedirReleaseIA !== 'function') throw new Error('sem_api');
        const dados = await pedirReleaseIA({ notas, versao, publico });
        if (dados?.ok) {
          preencherSaidaIa(dados, 'ia');
          if (stEl) stEl.innerHTML = `<span>Gerado com <strong>${esc(dados.modelo || 'Gemini')}</strong>. Os 3 textos gerados estão na aba <strong>2. Textos Gerados (3)</strong>.</span>`;
          irIaTab('textos');
        } else {
          const motivo = dados?.erro === 'desligada'
            ? 'A IA (IA_ATIVA / GEMINI_API_KEY) não está ativa neste ambiente.'
            : 'Não foi possível gerar agora com o Gemini.';
          if (errMsg) errMsg.textContent = motivo;
          if (errBox) errBox.hidden = false;
          if (stEl) stEl.innerHTML = `<span>${esc(motivo)} ${esc(avisoOrigem)} Você pode tentar de novo ou editar os textos manualmente.</span>`;
        }
      } catch {
        const motivo = 'Falha de conexão ao consultar a IA do app.';
        if (errMsg) errMsg.textContent = motivo;
        if (errBox) errBox.hidden = false;
        if (stEl) stEl.innerHTML = `<span>${esc(motivo)} ${esc(avisoOrigem)} Tente novamente ou edite os textos manualmente.</span>`;
      } finally {
        btn.disabled = false; btn.removeAttribute('aria-busy'); btn.textContent = 'Gerar com IA';
      }
    };

    raiz.querySelectorAll('[data-ia-tab]').forEach((b) => { b.onclick = () => irIaTab(b.dataset.iaTab); });
    if ($('#ia-btn-ver-textos')) $('#ia-btn-ver-textos').onclick = () => irIaTab('textos');
    if ($('#ia-ex')) $('#ia-ex').onchange = (e) => {
      const ex = EXEMPLOS_RELEASE[e.target.value];
      if (!ex) return;
      $('#ia-versao').value = ex.versao;
      $('#ia-notas').value = ex.notas;
      if ($('#ia-erro-box')) $('#ia-erro-box').hidden = true;
      preencherSaidaIa({ ...ex, selo: ex.versao }, 'exemplo');
      if ($('#ia-status')) $('#ia-status').innerHTML = '<span>Os textos e o card exibidos são um <strong>exemplo pronto</strong>. Clique em <strong>Gerar com IA</strong> para criar a partir das suas notas.</span>';
    };
    if ($('#ia-vis')) $('#ia-vis').onchange = (e) => { iaVis = e.target.value; desenharIa(); };
    if ($('#ia-out-x')) $('#ia-out-x').oninput = atualizarContadorNotaCurta;
    if ($('#ia-out-ig')) $('#ia-out-ig').oninput = (e) => { ultimoIa.instagram = e.target.value; };
    if ($('#ia-out-tg')) $('#ia-out-tg').oninput = (e) => { ultimoIa.telegram = e.target.value; };
    if ($('#ia-btn-gerar')) $('#ia-btn-gerar').onclick = executarGeracaoIA;
    if ($('#ia-btn-tentar')) $('#ia-btn-tentar').onclick = executarGeracaoIA;
    if ($('#ia-btn-png')) $('#ia-btn-png').onclick = () => {
      const a = document.createElement('a');
      a.download = 'flipkin-release-ia.png';
      a.href = cvIa.toDataURL('image/png');
      a.click();
    };
    const mandarParaEstudio = () => {
      st.tag = ultimoIa.selo || ultimoIa.versao || 'NOVIDADE · FLIPKIN';
      st.titulo = ultimoIa.titulo;
      st.sub = ultimoIa.subtitulo;
      st.frEstilo = iaVis === 'handheld' ? 'handheld' : (iaVis === 'papel' ? 'dupla' : 'console');
      st.bgTipo = 'galeria';
      st.bgPreset = iaVis === 'handheld' ? 'lcd-flipkin' : (iaVis === 'papel' ? 'pk-clay' : 'pk-voxel');
      st.txCor = iaVis === 'handheld' ? '#22241c' : (iaVis === 'papel' ? '#1d1b3a' : '#fdfaf0');
      st.tagCor = iaVis === 'handheld' ? '#22241c' : (iaVis === 'papel' ? '#e85a3c' : '#ffd23f');
      onIrParaEstudio?.({ ...st });
    };
    if ($('#ia-btn-estudio')) $('#ia-btn-estudio').onclick = mandarParaEstudio;
    if ($('#ia-btn-estudio-rod')) $('#ia-btn-estudio-rod').onclick = mandarParaEstudio;

    raiz.querySelectorAll('[data-ia-copy]').forEach((b) => {
      b.onclick = async () => {
        const el = $(`#${b.dataset.iaCopy}`);
        if (!el) return;
        const stEl = $('#ia-status');
        await copiarTexto(el.value, b, {
          campo: el,
          msgOk: 'Texto copiado para a área de transferência.',
          msgErro: 'Não foi possível copiar automaticamente. O texto foi selecionado: copie manualmente com Ctrl+C ou Cmd+C.',
          aoAnunciar: (msg) => {
            if (stEl) stEl.innerHTML = `<span>${esc(msg)}</span>`;
          },
        });
      };
    });

    preencherSaidaIa(ultimoIa, 'exemplo');
    if (document.fonts?.ready) document.fonts.ready.then(desenharIa);
  }
}
