// FlipKin · Módulo de Marca, Press Kit e Estúdio de Criação para o painel do administrador (#1178).
// 100% código próprio, sem bibliotecas externas, sem imagens de IA, sem consoles de terceiros e sem PII no git.
import { icoSecao } from './admin_icones.mjs?v=b716e84';
import { renderHtmlEstudioDinamico, renderHtmlReleaseIA } from './admin_estudio.mjs?v=b716e84';
import { esc } from './admin_vis.mjs?v=b716e84';
import { GLIFOS } from './admin_cartao_glifos.mjs?v=b716e84';

export const QR_SITE_PATH = 'M1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM8 0h1v1h-1zM10 0h1v1h-1zM11 0h1v1h-1zM14 0h1v1h-1zM18 0h1v1h-1zM19 0h1v1h-1zM20 0h1v1h-1zM21 0h1v1h-1zM22 0h1v1h-1zM23 0h1v1h-1zM24 0h1v1h-1zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM9 1h1v1h-1zM11 1h1v1h-1zM12 1h1v1h-1zM13 1h1v1h-1zM14 1h1v1h-1zM16 1h1v1h-1zM18 1h1v1h-1zM24 1h1v1h-1zM0 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM8 2h1v1h-1zM9 2h1v1h-1zM10 2h1v1h-1zM11 2h1v1h-1zM12 2h1v1h-1zM13 2h1v1h-1zM14 2h1v1h-1zM16 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM21 2h1v1h-1zM22 2h1v1h-1zM24 2h1v1h-1zM0 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM10 3h1v1h-1zM11 3h1v1h-1zM12 3h1v1h-1zM13 3h1v1h-1zM15 3h1v1h-1zM16 3h1v1h-1zM18 3h1v1h-1zM20 3h1v1h-1zM21 3h1v1h-1zM22 3h1v1h-1zM24 3h1v1h-1zM0 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM6 4h1v1h-1zM8 4h1v1h-1zM10 4h1v1h-1zM12 4h1v1h-1zM13 4h1v1h-1zM14 4h1v1h-1zM16 4h1v1h-1zM18 4h1v1h-1zM20 4h1v1h-1zM21 4h1v1h-1zM22 4h1v1h-1zM24 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM9 5h1v1h-1zM12 5h1v1h-1zM13 5h1v1h-1zM14 5h1v1h-1zM16 5h1v1h-1zM18 5h1v1h-1zM24 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM19 6h1v1h-1zM20 6h1v1h-1zM21 6h1v1h-1zM22 6h1v1h-1zM23 6h1v1h-1zM24 6h1v1h-1zM10 7h1v1h-1zM11 7h1v1h-1zM12 7h1v1h-1zM13 7h1v1h-1zM14 7h1v1h-1zM0 8h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM5 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM15 8h1v1h-1zM17 8h1v1h-1zM20 8h1v1h-1zM22 8h1v1h-1zM23 8h1v1h-1zM24 8h1v1h-1zM2 9h1v1h-1zM3 9h1v1h-1zM8 9h1v1h-1zM13 9h1v1h-1zM14 9h1v1h-1zM15 9h1v1h-1zM17 9h1v1h-1zM19 9h1v1h-1zM20 9h1v1h-1zM21 9h1v1h-1zM22 9h1v1h-1zM23 9h1v1h-1zM3 10h1v1h-1zM4 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM8 10h1v1h-1zM9 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM15 10h1v1h-1zM16 10h1v1h-1zM18 10h1v1h-1zM19 10h1v1h-1zM21 10h1v1h-1zM24 10h1v1h-1zM0 11h1v1h-1zM3 11h1v1h-1zM4 11h1v1h-1zM5 11h1v1h-1zM9 11h1v1h-1zM10 11h1v1h-1zM16 11h1v1h-1zM19 11h1v1h-1zM21 11h1v1h-1zM22 11h1v1h-1zM23 11h1v1h-1zM24 11h1v1h-1zM1 12h1v1h-1zM6 12h1v1h-1zM7 12h1v1h-1zM8 12h1v1h-1zM11 12h1v1h-1zM12 12h1v1h-1zM16 12h1v1h-1zM18 12h1v1h-1zM24 12h1v1h-1zM0 13h1v1h-1zM2 13h1v1h-1zM4 13h1v1h-1zM7 13h1v1h-1zM10 13h1v1h-1zM12 13h1v1h-1zM13 13h1v1h-1zM14 13h1v1h-1zM15 13h1v1h-1zM16 13h1v1h-1zM17 13h1v1h-1zM20 13h1v1h-1zM23 13h1v1h-1zM0 14h1v1h-1zM1 14h1v1h-1zM2 14h1v1h-1zM5 14h1v1h-1zM6 14h1v1h-1zM8 14h1v1h-1zM12 14h1v1h-1zM15 14h1v1h-1zM16 14h1v1h-1zM17 14h1v1h-1zM18 14h1v1h-1zM20 14h1v1h-1zM21 14h1v1h-1zM22 14h1v1h-1zM23 14h1v1h-1zM24 14h1v1h-1zM0 15h1v1h-1zM2 15h1v1h-1zM7 15h1v1h-1zM10 15h1v1h-1zM11 15h1v1h-1zM12 15h1v1h-1zM17 15h1v1h-1zM19 15h1v1h-1zM21 15h1v1h-1zM22 15h1v1h-1zM24 15h1v1h-1zM0 16h1v1h-1zM2 16h1v1h-1zM3 16h1v1h-1zM4 16h1v1h-1zM6 16h1v1h-1zM7 16h1v1h-1zM9 16h1v1h-1zM10 16h1v1h-1zM11 16h1v1h-1zM13 16h1v1h-1zM16 16h1v1h-1zM17 16h1v1h-1zM18 16h1v1h-1zM19 16h1v1h-1zM20 16h1v1h-1zM22 16h1v1h-1zM23 16h1v1h-1zM8 17h1v1h-1zM13 17h1v1h-1zM16 17h1v1h-1zM20 17h1v1h-1zM22 17h1v1h-1zM23 17h1v1h-1zM0 18h1v1h-1zM1 18h1v1h-1zM2 18h1v1h-1zM3 18h1v1h-1zM4 18h1v1h-1zM5 18h1v1h-1zM6 18h1v1h-1zM8 18h1v1h-1zM10 18h1v1h-1zM11 18h1v1h-1zM12 18h1v1h-1zM16 18h1v1h-1zM18 18h1v1h-1zM20 18h1v1h-1zM24 18h1v1h-1zM0 19h1v1h-1zM6 19h1v1h-1zM8 19h1v1h-1zM9 19h1v1h-1zM11 19h1v1h-1zM12 19h1v1h-1zM13 19h1v1h-1zM15 19h1v1h-1zM16 19h1v1h-1zM20 19h1v1h-1zM0 20h1v1h-1zM2 20h1v1h-1zM3 20h1v1h-1zM4 20h1v1h-1zM6 20h1v1h-1zM8 20h1v1h-1zM9 20h1v1h-1zM12 20h1v1h-1zM14 20h1v1h-1zM15 20h1v1h-1zM16 20h1v1h-1zM17 20h1v1h-1zM18 20h1v1h-1zM19 20h1v1h-1zM20 20h1v1h-1zM0 21h1v1h-1zM2 21h1v1h-1zM3 21h1v1h-1zM4 21h1v1h-1zM6 21h1v1h-1zM8 21h1v1h-1zM9 21h1v1h-1zM11 21h1v1h-1zM13 21h1v1h-1zM14 21h1v1h-1zM18 21h1v1h-1zM23 21h1v1h-1zM24 21h1v1h-1zM0 22h1v1h-1zM2 22h1v1h-1zM3 22h1v1h-1zM4 22h1v1h-1zM6 22h1v1h-1zM10 22h1v1h-1zM11 22h1v1h-1zM12 22h1v1h-1zM17 22h1v1h-1zM20 22h1v1h-1zM21 22h1v1h-1zM22 22h1v1h-1zM23 22h1v1h-1zM24 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM9 23h1v1h-1zM10 23h1v1h-1zM14 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM22 23h1v1h-1zM23 23h1v1h-1zM24 23h1v1h-1zM0 24h1v1h-1zM1 24h1v1h-1zM2 24h1v1h-1zM3 24h1v1h-1zM4 24h1v1h-1zM5 24h1v1h-1zM6 24h1v1h-1zM8 24h1v1h-1zM9 24h1v1h-1zM10 24h1v1h-1zM12 24h1v1h-1zM14 24h1v1h-1zM16 24h1v1h-1zM17 24h1v1h-1zM21 24h1v1h-1zM24 24h1v1h-1z';

export const COR = {
  noite: '#14122b',
  noite2: '#1d1b3a',
  indigo: '#2e2b6e',
  roxo: '#4d3b9e',
  papel: '#fdfaf0',
  creme: '#f4f0e4',
  amarelo: '#ffd23f',
  verde: '#4fae32',
  azul: '#3aa6e8',
  coral: '#e85a3c',
  lilas: '#c9c2ff',
  lilasClaro: '#dcd8ff',
  preto: '#111111',
  branco: '#ffffff',
};

// Emblema oficial 24×16 (livro aberto + estrela)
export function emblemaGrupo(modo = 'colorido') {
  const c = modo === 'preto'
    ? { base: COR.preto, pag: COR.branco, lin: COR.preto, lomb: COR.preto, est: COR.preto }
    : modo === 'branco'
      ? { base: COR.branco, pag: COR.branco, lin: COR.noite2, lomb: COR.branco, est: COR.branco }
      : { base: COR.azul, pag: COR.papel, lin: COR.indigo, lomb: COR.coral, est: COR.amarelo };

  const linhas = [
    [3, 6, 6], [3, 8, 5], [3, 10, 6],
    [15, 6, 6], [15, 8, 6], [15, 10, 4],
  ].map(([x, y, w]) => `<rect x="${esc(x)}" y="${esc(y)}" width="${esc(w)}" height="1" fill="${esc(c.lin)}"/>`).join('');

  if (modo === 'preto') {
    return [
      `<rect x="0" y="13" width="24" height="3" fill="${COR.preto}"/>`,
      `<rect x="1" y="3" width="10" height="11" fill="${COR.preto}"/>`,
      `<rect x="2" y="4" width="8" height="9" fill="${COR.branco}"/>`,
      `<rect x="13" y="3" width="10" height="11" fill="${COR.preto}"/>`,
      `<rect x="14" y="4" width="8" height="9" fill="${COR.branco}"/>`,
      linhas,
      `<rect x="11" y="2" width="2" height="13" fill="${COR.preto}"/>`,
      `<rect x="20" y="0" width="1" height="3" fill="${COR.preto}"/>`,
      `<rect x="19" y="1" width="3" height="1" fill="${COR.preto}"/>`,
    ].join('');
  }

  if (modo === 'branco') {
    return [
      `<rect x="0" y="13" width="24" height="3" fill="${COR.branco}"/>`,
      `<rect x="1" y="3" width="10" height="10" fill="${COR.branco}" opacity="0.92"/>`,
      `<rect x="13" y="3" width="10" height="10" fill="${COR.branco}" opacity="0.92"/>`,
      `<rect x="11" y="2" width="2" height="12" fill="${COR.branco}"/>`,
      `<rect x="20" y="0" width="1" height="3" fill="${COR.branco}"/>`,
      `<rect x="19" y="1" width="3" height="1" fill="${COR.branco}"/>`,
    ].join('');
  }

  return [
    `<rect x="0" y="13" width="24" height="3" fill="${esc(c.base)}"/>`,
    `<rect x="1" y="3" width="10" height="11" fill="${esc(c.pag)}"/>`,
    `<rect x="13" y="3" width="10" height="11" fill="${esc(c.pag)}"/>`,
    linhas,
    `<rect x="11" y="2" width="2" height="13" fill="${esc(c.lomb)}"/>`,
    `<rect x="20" y="0" width="1" height="3" fill="${esc(c.est)}"/>`,
    `<rect x="19" y="1" width="3" height="1" fill="${esc(c.est)}"/>`,
  ].join('');
}

export function barrasSvg(x, y, h, w = 10, gap = 6, mono = null) {
  const cores = mono ? [mono, mono, mono, mono] : [COR.amarelo, COR.verde, COR.azul, COR.coral];
  const itens = cores.map((cor, i) => `<rect x="${i * (w + gap)}" y="0" width="${esc(w)}" height="${h}" fill="${esc(cor)}"/>`).join('');
  return `<g transform="translate(${esc(x)} ${esc(y)}) skewX(-12)">${itens}</g>`;
}

export function wordmarkSvg({ x = 0, y = 0, tamanho = 64, corTexto = COR.indigo, monoBarras = null } = {}) {
  const hBarra = Math.round(tamanho * 0.78);
  const wBarra = Math.max(5, Math.round(tamanho * 0.16));
  const gapBarra = Math.max(3, Math.round(tamanho * 0.09));
  const bx = Math.round(tamanho * 4.18);
  const by = Math.round(-hBarra + tamanho * 0.06);
  return `<g transform="translate(${esc(x)} ${esc(y)})">
    <text x="0" y="0" transform="skewX(-12)" font-family="'Russo One', 'Arial Black', Impact, sans-serif" font-size="${esc(tamanho)}" font-weight="400" fill="${esc(corTexto)}" letter-spacing="0.5">FlipKin</text>
    ${barrasSvg(bx, by, hBarra, wBarra, gapBarra, monoBarras)}
  </g>`;
}

// E-mail impresso no verso do cartão de cada pessoa (#1355); outro nome usa o contato do projeto.
export const EMAIL_CARTAO = {
  'Rodrigo Fontes': 'rodrigo@flipkin.com.br',
  'Andressa Rospirski': 'andressa@flipkin.com.br',
};

// Modelos dinâmicos de SVG
export function gerarPostCitacaoSvg({ texto = '', autor = '', obra = '' } = {}) {
  const palavras = String(texto).trim().split(/\s+/);
  const linhas = [];
  let atual = '';
  for (const p of palavras) {
    if ((atual + ' ' + p).trim().length > 30) {
      if (atual) linhas.push(atual.trim());
      atual = p;
    } else {
      atual = atual ? (atual + ' ' + p) : p;
    }
  }
  if (atual) linhas.push(atual.trim());
  const linhasSvg = (linhas.length ? linhas.slice(0, 5) : ['Uma página por dia muda tudo.']).map((l, i) =>
    `<text x="110" y="${360 + (i * 74)}" font-family="'Crimson Pro', Georgia, serif" font-size="54" fill="${COR.noite2}">${esc(l)}</text>`
  ).join('\n  ');
  const rotulo = `— ${obra || 'Obra'} · ${autor || 'Autor'}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080" role="img" aria-label="FlipKin — post citação">
  <rect width="1080" height="1080" fill="${COR.papel}"/>
  <rect x="48" y="48" width="984" height="984" rx="28" fill="none" stroke="${COR.indigo}" stroke-width="4"/>
  <text x="110" y="210" font-family="'Crimson Pro', Georgia, serif" font-size="140" fill="${COR.coral}">“</text>
  ${linhasSvg}
  <text x="110" y="${360 + (Math.min(5, Math.max(1, linhas.length)) * 74) + 24}" font-family="Nunito, Inter, sans-serif" font-size="28" font-weight="700" fill="${COR.indigo}">${esc(rotulo)}</text>
  <g transform="translate(110 854) scale(4)" shape-rendering="crispEdges">${emblemaGrupo('colorido')}</g>
  ${wordmarkSvg({ x: 230, y: 908, tamanho: 54, corTexto: COR.indigo })}
  <text x="964" y="904" text-anchor="end" font-family="Silkscreen, monospace" font-size="20" fill="${COR.indigo}">FLIPKIN.COM.BR</text>
</svg>`;
}

export function gerarPostNovidadeSvg({ tag = 'NOVIDADE', linha1 = 'Monte seu plano', linha2 = 'de leitura em', destaque = 'um minuto.', desc1 = 'Registre pelo app ou pelo Telegram e', desc2 = 'acompanhe cada capítulo no seu ritmo.' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080" role="img" aria-label="FlipKin — post novidade">
  <rect width="1080" height="1080" fill="${COR.noite2}"/>
  <rect x="96" y="112" width="260" height="52" rx="26" fill="${COR.amarelo}"/>
  <text x="226" y="147" text-anchor="middle" font-family="Silkscreen, monospace" font-size="22" fill="${COR.noite2}">${esc(tag)}</text>
  <text x="96" y="310" font-family="'Russo One', sans-serif" font-size="78" fill="${COR.papel}">${esc(linha1)}</text>
  <text x="96" y="402" font-family="'Russo One', sans-serif" font-size="78" fill="${COR.papel}">${esc(linha2)}</text>
  <text x="96" y="494" font-family="'Russo One', sans-serif" font-size="78" fill="${COR.amarelo}">${esc(destaque)}</text>
  <text x="96" y="604" font-family="Nunito, Inter, sans-serif" font-size="36" fill="${COR.lilas}">${esc(desc1)}</text>
  <text x="96" y="654" font-family="Nunito, Inter, sans-serif" font-size="36" fill="${COR.lilas}">${esc(desc2)}</text>
  <g transform="translate(96 846) scale(4.5)" shape-rendering="crispEdges">${emblemaGrupo('colorido')}</g>
  ${wordmarkSvg({ x: 230, y: 904, tamanho: 56, corTexto: COR.papel })}
  <rect x="0" y="1056" width="270" height="24" fill="${COR.amarelo}"/>
  <rect x="270" y="1056" width="270" height="24" fill="${COR.verde}"/>
  <rect x="540" y="1056" width="270" height="24" fill="${COR.azul}"/>
  <rect x="810" y="1056" width="270" height="24" fill="${COR.coral}"/>
</svg>`;
}

export function gerarPostStorySvg({ titulo = 'Leia e estude mais,', destaque = 'se divertindo.', textoChamada = 'Espaço para chamada,', subChamada = 'enquete ou link do app' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920" role="img" aria-label="FlipKin — story">
  <rect width="1080" height="1920" fill="${COR.noite2}"/>
  <g transform="translate(396 340) scale(12)" shape-rendering="crispEdges">${emblemaGrupo('colorido')}</g>
  ${wordmarkSvg({ x: 248, y: 690, tamanho: 108, corTexto: COR.papel })}
  <text x="540" y="880" text-anchor="middle" font-family="Nunito, Inter, sans-serif" font-size="52" font-weight="800" fill="${COR.papel}">${esc(titulo)}</text>
  <text x="540" y="954" text-anchor="middle" font-family="Nunito, Inter, sans-serif" font-size="52" font-weight="800" fill="${COR.amarelo}">${esc(destaque)}</text>
  <rect x="140" y="1080" width="800" height="340" rx="28" fill="${COR.indigo}" opacity="0.55"/>
  <text x="540" y="1220" text-anchor="middle" font-family="Nunito, Inter, sans-serif" font-size="38" fill="${COR.papel}">${esc(textoChamada)}</text>
  <text x="540" y="1280" text-anchor="middle" font-family="Nunito, Inter, sans-serif" font-size="38" fill="${COR.lilas}">${esc(subChamada)}</text>
  <text x="540" y="1640" text-anchor="middle" font-family="Silkscreen, monospace" font-size="32" fill="${COR.amarelo}">FLIPKIN.COM.BR</text>
  <rect x="0" y="1890" width="270" height="30" fill="${COR.amarelo}"/>
  <rect x="270" y="1890" width="270" height="30" fill="${COR.verde}"/>
  <rect x="540" y="1890" width="270" height="30" fill="${COR.azul}"/>
  <rect x="810" y="1890" width="270" height="30" fill="${COR.coral}"/>
</svg>`;
}

// Cartão de visitas (#1357): medidas tiradas de docs/press-kit/cartao/cartao-grafica.html, a fonte do PDF da gráfica.
// Letras viram curvas para o SVG baixado sair igual sem fonte instalada; letra fora da tabela volta a ser <text>.
function curvasCartao({ fonte, linha, x, y, tamanho, espaco }) {
  const { u, g, k } = GLIFOS[fonte];
  const letras = [...linha.normalize('NFC')];
  if (letras.some((c) => !Object.hasOwn(g, c))) return null;
  const escala = tamanho / u;
  let cx = x;
  return letras.map((c, i) => {
    const [avanco, curva] = g[c];
    const inicio = cx;
    const kern = Object.entries(k[c] || {}).find(([, pares]) => letras[i + 1] && pares.includes(letras[i + 1]));
    cx += (avanco + (kern ? Number(kern[0]) : 0)) * escala + espaco;
    return curva.replace(/(-?\d+) (-?\d+)/g, (_, a, b) => `${+(inicio + a * escala).toFixed(3)} ${+(y + b * escala).toFixed(3)}`);
  }).join('');
}

function textoCartao({ fonte, familia, texto, x, y, tamanho, espaco = 0, preenche }) {
  const linha = String(texto ?? '');
  if (!linha.trim()) return '';
  const d = curvasCartao({ fonte, linha, x, y, tamanho, espaco });
  const peso = { inter500: 500, inter700: 700 }[fonte] || 400;
  if (d === null) return `<text x="${esc(x)}" y="${esc(y)}" font-family="${esc(familia)}" font-size="${esc(tamanho)}" font-weight="${esc(peso)}" letter-spacing="${esc(espaco)}" fill="${esc(preenche)}">${esc(linha)}</text>`;
  return `<path role="img" aria-label="${esc(linha)}" fill="${esc(preenche)}" d="${esc(d)}"/>`;
}

function marcasCorteCartao(cor, opacidade) {
  return `<g fill="${esc(cor)}" fill-opacity="${esc(opacidade)}">
    <path d="M3 0h.26v2H3zM0 3h2v.26H0zM92.74 0H93v2h-.26zM94 3h2v.26h-2zM3 54h.26v2H3zM0 52.74h2V53H0zM92.74 54H93v2h-.26zM94 52.74h2V53h-2z"/>
  </g>`;
}

// Logo do cartão: a frente e a máscara de verniz usam as mesmas medidas, para o verniz cair em cima do logo.
const logoCartao = (desloca = 0) => curvasCartao({ fonte: 'russo', linha: 'FlipKin', x: 27.864 + desloca, y: 34.321 + desloca, tamanho: 8.5, espaco: -0.1 });
const LOGO_CARTAO_INCLINA = 'translate(42.46 31.628) skewX(-12) translate(-42.561 -31.543)';

function barrasCartao(mono = null) {
  const itens = [COR.amarelo, COR.verde, COR.azul, COR.coral].map((cor, i) => `<rect x="${esc(i * 2.4)}" y="0" width="1.5" height="6.6" fill="${esc(mono || cor)}"/>`).join('');
  return `<g transform="translate(63.88 31.628) skewX(-12) translate(-4.35 -3.3)">${itens}</g>`;
}

function areaVernizCartao(cor) {
  return `<g transform="${esc(LOGO_CARTAO_INCLINA)}"><path role="img" aria-label="FlipKin" fill="${esc(cor)}" d="${esc(logoCartao())}"/></g>
  ${barrasCartao(cor)}`;
}

// `previaVerniz` pinta de verde a área do verniz por cima da frente: só para conferir na tela, nunca no arquivo baixado.
export function gerarCartaoFrenteSvg({ previaVerniz = false } = {}) {
  // Linhas de varredura: 1 px escuro a cada 3 px de CSS (0,79375 mm).
  const varredura = Array.from({ length: 71 }, (_, i) => `M0 ${+(i * 0.79375).toFixed(4)}h96v.26458H0z`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="96mm" height="56mm" viewBox="0 0 96 56" role="img" aria-label="Cartão de visita FlipKin — frente (90x50mm com sangria de 3mm)">
  <defs>
    <linearGradient id="cartaoFundo" gradientUnits="userSpaceOnUse" x1="10" y1="-10" x2="86" y2="66">
      <stop offset="0" stop-color="#14122b"/><stop offset=".52" stop-color="#27215d"/><stop offset=".82" stop-color="#5a43a8"/><stop offset="1" stop-color="#b96779"/>
    </linearGradient>
    <linearGradient id="cartaoCromo" gradientUnits="userSpaceOnUse" x1="0" y1="26.384" x2="0" y2="36.703">
      <stop offset="0" stop-color="#fff"/><stop offset=".44" stop-color="#e9e6ff"/><stop offset=".46" stop-color="#8f82ff"/><stop offset=".72" stop-color="#c9c2ff"/><stop offset="1" stop-color="#fff"/>
    </linearGradient>
  </defs>
  <rect width="96" height="56" fill="url(#cartaoFundo)"/>
  <path fill="#000" fill-opacity=".14" d="${varredura}"/>
  <rect x="0" y="51.5" width="24" height="4.5" fill="${COR.amarelo}"/>
  <rect x="24" y="51.5" width="24" height="4.5" fill="${COR.verde}"/>
  <rect x="48" y="51.5" width="24" height="4.5" fill="${COR.azul}"/>
  <rect x="72" y="51.5" width="24" height="4.5" fill="${COR.coral}"/>
  <path transform="translate(39.79 13.045) scale(0.75)" fill="${COR.coral}" d="M0 13h1V3h10V2h2v1h7V2h-1V1h1V0h1v1h1v1h-1v1h2v10h1v3H0z"/>
  <g transform="translate(38.89 12.145) scale(0.75)" shape-rendering="crispEdges">${emblemaGrupo('colorido')}</g>
  <g transform="${esc(LOGO_CARTAO_INCLINA)}">
    <path fill="${COR.coral}" d="${esc(logoCartao(1.2))}"/>
    <path fill="${COR.indigo}" d="${esc(logoCartao(0.6))}"/>
    <path role="img" aria-label="FlipKin" fill="url(#cartaoCromo)" d="${esc(logoCartao(0))}"/>
  </g>
  ${barrasCartao()}
  ${textoCartao({ fonte: 'silk', familia: 'Silkscreen, monospace', texto: 'SISTEMA PORTÁTIL DE LEITURA', x: 22.82, y: 41.283, tamanho: 2.2, espaco: 0.45, preenche: COR.amarelo })}
  ${marcasCorteCartao('#ffffff', 0.45)}${previaVerniz ? `
  <g opacity=".7">${areaVernizCartao('#00ff78')}</g>` : ''}
</svg>`;
}

export function gerarCartaoVersoSvg({ nome = 'Rodrigo Fontes', cargo = 'CRIADOR · FLIPKIN', url = 'www.flipkin.com.br', email = '', tel = '' } = {}) {
  const mail = email || EMAIL_CARTAO[nome] || 'contato@flipkin.com.br';
  const dados = { fonte: 'inter500', familia: 'Inter, Nunito, sans-serif', x: 11, tamanho: 2.9, preenche: COR.indigo };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="96mm" height="56mm" viewBox="0 0 96 56" role="img" aria-label="Cartão de visita FlipKin — verso ${esc(nome)} (90x50mm com sangria de 3mm)">
  <rect width="96" height="56" fill="${COR.papel}"/>
  <rect x="0" y="0" width="5.2" height="14" fill="${COR.amarelo}"/>
  <rect x="0" y="14" width="5.2" height="14" fill="${COR.verde}"/>
  <rect x="0" y="28" width="5.2" height="14" fill="${COR.azul}"/>
  <rect x="0" y="42" width="5.2" height="14" fill="${COR.coral}"/>
  ${textoCartao({ fonte: 'russo', familia: 'Russo One, sans-serif', texto: nome, x: 11, y: 12.965, tamanho: 5.4, preenche: COR.noite2 })}
  ${textoCartao({ fonte: 'silk', familia: 'Silkscreen, monospace', texto: cargo, x: 11, y: 18.256, tamanho: 2.6, espaco: 0.3, preenche: COR.coral })}
  <rect x="11" y="21.68" width="76" height=".3" fill="${COR.indigo}" fill-opacity=".18"/>
  ${textoCartao({ ...dados, fonte: 'inter700', texto: url, y: 27.517, preenche: COR.noite2 })}
  ${textoCartao({ ...dados, texto: mail, y: 32.808 })}
  ${textoCartao({ ...dados, texto: tel, y: 38.1 })}
  <!-- QR Code para o site oficial -->
  <svg x="71.96" y="33.58" width="15" height="15" viewBox="0 0 25 25" shape-rendering="crispEdges">
    <path fill="${COR.noite2}" d="${QR_SITE_PATH}"/>
  </svg>
  ${marcasCorteCartao(COR.noite2, 0.4)}
</svg>`;
}

// Máscara de verniz localizado UV: preto = área com verniz (logo e 4 barras); branco = sem verniz.
export function gerarCartaoVernizSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="96mm" height="56mm" viewBox="0 0 96 56" role="img" aria-label="Máscara de verniz localizado UV — FlipKin e 4 barras (90x50mm com sangria de 3mm)">
  <rect width="96" height="56" fill="#ffffff"/>
  ${areaVernizCartao('#000000')}
  ${marcasCorteCartao('#000000', 0.35)}
</svg>`;
}

// O que a aba Cartão de Visita mostra e baixa em cada lado: verso, frente ou verniz.
export function previaCartao(est) {
  if (est.ladoCartao === 'verniz') return gerarCartaoFrenteSvg({ previaVerniz: true });
  return est.ladoCartao === 'frente' ? gerarCartaoFrenteSvg() : gerarCartaoVersoSvg(est.cartao);
}

export function arquivoCartao(est) {
  if (est.ladoCartao === 'verniz') return { svg: gerarCartaoVernizSvg(), nome: 'flipkin-cartao-frente-verniz-localizado-96x56mm.svg' };
  if (est.ladoCartao === 'frente') return { svg: gerarCartaoFrenteSvg(), nome: 'flipkin-cartao-frente.svg' };
  return { svg: gerarCartaoVersoSvg(est.cartao), nome: 'flipkin-cartao-verso.svg' };
}

// Emblema oficial 24×16 em tabela HTML pura (mesmo padrão de email_marca.ts): funciona 100% no Gmail sem imagem externa.
const EMBLEMA_TABELA = [
  [0, 13, 24, 3, '#3aa6e8'],
  [1, 3, 10, 11, '#fdfaf0'], [13, 3, 10, 11, '#fdfaf0'], [11, 2, 2, 13, '#e85a3c'],
  [3, 6, 6, 1, '#2e2b6e'], [3, 8, 5, 1, '#2e2b6e'], [3, 10, 6, 1, '#2e2b6e'],
  [15, 6, 6, 1, '#2e2b6e'], [15, 8, 6, 1, '#2e2b6e'], [15, 10, 4, 1, '#2e2b6e'],
  [20, 0, 1, 3, '#ffd23f'], [19, 1, 3, 1, '#ffd23f'],
];

function emblemaTabelaHtml(px = 2) {
  let rows = '';
  for (let y = 0; y < 16; y++) {
    const cor = Array(24).fill('#1d1b3a');
    for (const [rx, ry, rw, rh, c] of EMBLEMA_TABELA) {
      if (y >= ry && y < ry + rh) for (let x = rx; x < rx + rw; x++) cor[x] = c;
    }
    let cel = '';
    for (let x = 0; x < 24;) {
      let n = 1;
      while (x + n < 24 && cor[x + n] === cor[x]) n++;
      cel += `<td${n > 1 ? ` colspan="${n}"` : ''} bgcolor="${esc(cor[x])}" width="${n * px}" height="${px}" style="width:${n * px}px;height:${px}px;background:${esc(cor[x])};padding:0;font-size:0;line-height:0">&nbsp;</td>`;
      x += n;
    }
    rows += `<tr>${cel}</tr>`;
  }
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse">${rows}</table>`;
}

// Assinatura HTML para e-mail (100% tabela HTML, cola direto no Gmail sem quebrar)
export function gerarAssinaturaHtml({ nome = 'Rodrigo Fontes', cargo = 'Criador · FlipKin', email = '', tel = '', site = 'www.flipkin.com.br' } = {}) {
  const mail = email || 'contato@flipkin.com.br';
  return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;color:#1d1b3a;font-size:13px;line-height:1.4;border-collapse:collapse">
  <tr>
    <td style="padding-right:14px;border-right:3px solid #ffd23f;vertical-align:middle">
      <div style="background:#1d1b3a;padding:9px 8px;border-radius:10px;display:inline-block">${emblemaTabelaHtml(2)}</div>
    </td>
    <td style="padding-left:14px;vertical-align:middle">
      <div style="font-weight:800;font-size:16px;color:#1d1b3a;line-height:1.2">${esc(nome)}</div>
      <div style="font-size:11.5px;color:#e85a3c;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;margin:2px 0 6px">${esc(cargo)}</div>
      <div style="font-size:12px;color:#2e2b6e"><a href="https://${esc(site)}" style="color:#1d1b3a;font-weight:700;text-decoration:none">${esc(site)}</a> · <a href="mailto:${esc(mail)}" style="color:#2e2b6e;text-decoration:none">${esc(mail)}</a>${tel ? ` · ${esc(tel)}` : ''}</div>
      <table cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;border-collapse:collapse">
        <tr><td bgcolor="#ffd23f" style="width:28px;height:4px;background:#ffd23f;font-size:0;line-height:0">&nbsp;</td><td bgcolor="#4fae32" style="width:28px;height:4px;background:#4fae32;font-size:0;line-height:0">&nbsp;</td><td bgcolor="#3aa6e8" style="width:28px;height:4px;background:#3aa6e8;font-size:0;line-height:0">&nbsp;</td><td bgcolor="#e85a3c" style="width:28px;height:4px;background:#e85a3c;font-size:0;line-height:0">&nbsp;</td></tr>
      </table>
    </td>
  </tr>
</table>`;
}

// Download utilitário no cliente
export function baixarBlob(conteudo, tipo, nomeArquivo) {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomeArquivo;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function baixarSvg(nomeArquivo, svgStr) {
  baixarBlob(svgStr, 'image/svg+xml;charset=utf-8', nomeArquivo);
}

export function baixarPngDeSvg(nomeArquivo, svgStr, w = 1080, h = 1080) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const img = new Image();
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  img.onload = () => {
    ctx.drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(url);
    canvas.toBlob((b) => {
      if (!b) return;
      const u = URL.createObjectURL(b);
      const a = document.createElement('a');
      a.href = u;
      a.download = nomeArquivo;
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 2000);
    }, 'image/png');
  };
  img.src = url;
}

export async function copiarTexto(texto, elBtn) {
  try {
    await navigator.clipboard.writeText(texto);
    if (elBtn) {
      const orig = elBtn.textContent;
      elBtn.textContent = 'Copiado!';
      setTimeout(() => { elBtn.textContent = orig; }, 1800);
    }
  } catch (e) { /* fallback */ }
}

export async function copiarHtmlRico(htmlStr, elBtn) {
  try {
    if (navigator.clipboard && window.ClipboardItem) {
      const item = new ClipboardItem({
        'text/html': new Blob([htmlStr], { type: 'text/html' }),
        'text/plain': new Blob([htmlStr], { type: 'text/plain' }),
      });
      await navigator.clipboard.write([item]);
    } else {
      await navigator.clipboard.writeText(htmlStr);
    }
    if (elBtn) {
      const orig = elBtn.textContent;
      elBtn.textContent = 'Assinatura copiada!';
      setTimeout(() => { elBtn.textContent = orig; }, 2000);
    }
  } catch (e) {
    copiarTexto(htmlStr, elBtn);
  }
}

// Bios e textos institucionais
export const BIOS = {
  instagram: {
    max: 150,
    pt: 'Monte seu plano de leitura ou estudo, registre pelo app ou Telegram e veja sua evolução ganhar vida. Leia mais, se divertindo. 👇 flipkin.com.br',
    en: 'Build your reading or study plan, log pages via app or Telegram, and watch your progress come alive. Read more, enjoy it more. 👇 flipkin.com.br',
    es: 'Crea tu plan de lectura o estudio, registra páginas por la app o Telegram y ve tu progreso cobrar vida. Lee más y disfrútalo. 👇 flipkin.com.br',
  },
  tiktok: {
    max: 80,
    pt: 'Planos de leitura, metas e evolução no app ou Telegram. 📚 flipkin.com.br',
    en: 'Reading plans, goals & progress via app or Telegram. 📚 flipkin.com.br',
    es: 'Planes de leitura, metas y progreso en app o Telegram. 📚 flipkin.com.br',
  },
  linkedin_tagline: {
    max: 120,
    pt: 'Sistema portátil de leitura: planos de leitura e estudo, registro simples no app ou Telegram e evolução diária.',
    en: 'Portable reading system: reading and study plans, effortless logging via app or Telegram, and daily progress.',
    es: 'Sistema portátil de lectura: planes de lectura y estudio, registro simple en la app o Telegram y progreso diario.',
  },
  linkedin_sobre: {
    max: 2000,
    pt: 'O FlipKin ajuda pessoas a transformarem leitura e estudo em hábito prazeroso e constante. Você monta planos de leitura ou estudo, registra páginas e notas pelo aplicativo ou pelo Telegram e acompanha toda a sua jornada com estatísticas, mapa de leituras e uma companheira virtual opcional que reage ao seu ritmo. Acesse www.flipkin.com.br.',
    en: 'FlipKin helps readers and learners turn reading and studying into a joyful, lasting habit. Create reading or study plans, log pages and notes from the app or Telegram, and follow your journey with stats, a reading map, and an optional virtual companion that reacts to your pace. Visit www.flipkin.com.br.',
    es: 'FlipKin ayuda a convertir la lectura y el estudio en un hábito constante y divertido. Crea planes de lectura o estudio, registra páginas y notas desde la app o Telegram, y sigue tu recorrido con estadísticas, mapa de lecturas y una compañera virtual opcional que responde a tu ritmo. Visita www.flipkin.com.br.',
  },
  facebook: {
    max: 101,
    pt: 'Monte seu plano de leitura ou estudo, registre no app ou Telegram e evolua todo dia. flipkin.com.br',
    en: 'Build your reading or study plan, log via app or Telegram, and grow every day. flipkin.com.br',
    es: 'Crea tu plan de lectura o estudio, registra en app o Telegram y avanza cada día. flipkin.com.br',
  },
  youtube: {
    max: 1000,
    pt: 'Bem-vindo ao canal oficial do FlipKin — o sistema portátil de leitura feito para você ler e estudar mais, se divertindo. Por aqui compartilhamos novidades do app, dicas de organização de leitura, bastidores do projeto e histórias de quem transformou páginas diárias em hábito. Comece em www.flipkin.com.br.',
    en: 'Welcome to the official FlipKin channel — the portable reading system built to help you read and study more while having fun. Here we share product updates, reading habit tips, behind-the-scenes stories, and highlights from our community. Start at www.flipkin.com.br.',
    es: 'Te damos la bienvenida al canal oficial de FlipKin — el sistema portátil de lectura creado para que leas y estudies más mientras disfrutas. Aquí compartimos novedades de la app, consejos para crear hábitos de lectura e historias de nuestra comunidad. Empieza en www.flipkin.com.br.',
  },
  twitter: {
    max: 160,
    pt: 'Sistema portátil de leitura 📚 Monte planos de leitura ou estudo, registre no app ou Telegram e acompanhe sua evolução. Leia mais, se divertindo: flipkin.com.br',
    en: 'Portable reading system 📚 Build reading or study plans, log pages via app or Telegram, and track your progress. Read more, have more fun: flipkin.com.br',
    es: 'Sistema portátil de lectura 📚 Crea planes de lectura o estudio, registra desde la app o Telegram y sigue tu progreso. Lee más y disfrútalo: flipkin.com.br',
  },
  telegram: {
    max: 70,
    pt: 'Leia e estude mais, se divertindo. 📚 App + bot: flipkin.com.br',
    en: 'Read and study more, having fun. 📚 App + bot: flipkin.com.br',
    es: 'Lee y estudia más, divirtiéndote. 📚 App + bot: flipkin.com.br',
  },
};

export const RELEASES = {
  curto: {
    pt: 'O FlipKin é um sistema portátil de leitura que transforma planos de leitura e estudo em um hábito leve, acompanhado pelo app ou pelo Telegram.',
    en: 'FlipKin is a portable reading system that turns reading and study plans into an enjoyable daily habit across the app and Telegram.',
    es: 'FlipKin es un sistema portátil de lectura que convierte planes de lectura y estudio en un hábito diario ligero desde la app o Telegram.',
  },
  medio: {
    pt: 'O FlipKin ajuda leitores e estudantes a criarem constância sem peso. Em poucos segundos, você monta planos de leitura ou estudo, registra páginas, citações e notas pelo aplicativo ou pelo Telegram e acompanha sua evolução em painéis claros, biblioteca organizada e mapa de leituras. Para quem quiser um toque extra de diversão, uma companheira virtual opcional reage ao seu ritmo de leitura — mantendo o foco no que mais importa: ler mais e melhor.',
    en: 'FlipKin helps readers and learners build consistency without friction. In seconds, you can set up reading or study plans, log pages, quotes, and notes from the app or Telegram, and follow your growth with clear dashboards, an organized library, and a reading map. For an extra spark of fun, an optional virtual companion reacts to your reading rhythm — keeping the focus on reading more and enjoying the journey.',
    es: 'FlipKin ayuda a lectores y estudantes a mantener la constancia sin esfuerzo. En segundos puedes armar planes de lectura o estudio, registrar páginas, citas y notas desde la app o Telegram, y seguir tu progreso con paneles claros, una biblioteca organizada y un mapa de lecturas. Si quieres un toque extra de diversión, una compañera virtual opcional responde a tu ritmo de lectura, siempre con el foco en leer más y mejor.',
  },
  longo: {
    pt: 'Criado por Rodrigo Fontes, o FlipKin nasceu com uma missão simples: ajudar pessoas a lerem e estudarem mais, se divertindo. Em vez de transformar a leitura em mais uma lista fria de tarefas, o FlipKin combina organização prática — planos de leitura, metas diárias, registro rápido de páginas, notas e citações compartilháveis — com uma experiência acolhedora disponível tanto no aplicativo web/móvel quanto diretamente pelo Telegram. Conheça em www.flipkin.com.br.',
    en: 'Founded by Rodrigo Fontes, FlipKin was built with a clear mission: helping people read and study more while genuinely enjoying the process. Instead of turning reading into another rigid checklist, FlipKin pairs practical organization — reading and study plans, daily goals, fast page logging, notes, and shareable quotes — with a warm experience available both in the web/mobile app and directly through Telegram. Learn more at www.flipkin.com.br.',
    es: 'Creado por Rodrigo Fontes, FlipKin nació con una misión clara: ayudar a las personas a leer y estudiar más mientras disfrutan el proceso. En lugar de convertir la lectura en otra lista fría de tareas, FlipKin combina organización práctica — planes de lectura y estudio, metas diarias, registro rápido de páginas, notas y citas compartibles — con una experiencia cercana disponible tanto en la app web/móvil como directamente en Telegram. Descubre más en www.flipkin.com.br.',
  },
  ficha: {
    pt: 'Nome: FlipKin\nLema: Sistema portátil de leitura — Leia e estude mais, se divertindo.\nCriador: Rodrigo Fontes\nLeitora Chefe: Andressa Rospirski\nPlataformas: Web / PWA (flipkin.app), bot no Telegram e FlipKin Reader\nIdiomas: Português (PT-BR), Inglês (EN) e Espanhol (ES)\nSite: https://www.flipkin.com.br\nImprensa: contato@flipkin.com.br',
    en: 'Name: FlipKin\nTagline: Portable reading system — Read and study more, having fun.\nCreator: Rodrigo Fontes\nChief Reader: Andressa Rospirski\nPlatforms: Web / PWA (flipkin.app), Telegram bot & FlipKin Reader\nLanguages: Portuguese (PT-BR), English (EN), Spanish (ES)\nWebsite: https://www.flipkin.com.br\nPress: contato@flipkin.com.br',
    es: 'Nombre: FlipKin\nLema: Sistema portátil de lectura — Lee y estudia más, divirtiéndote.\nCreador: Rodrigo Fontes\nLectora Jefe: Andressa Rospirski\nPlataformas: Web / PWA (flipkin.app), bot en Telegram y FlipKin Reader\nIdiomas: Portugués (PT-BR), Inglés (EN) y Español (ES)\nSitio: https://www.flipkin.com.br\nPrensa: contato@flipkin.com.br',
  },
  bio_criador: {
    pt: 'Rodrigo Fontes é o criador do FlipKin, sistema portátil de leitura criado para ajudar pessoas a transformarem leitura e estudo em um hábito constante e divertido. Apaixonado por livros, produto digital e tecnologia acessível, desenhou o FlipKin para unir organização prática no aplicativo e no Telegram a uma experiência leve que celebra cada página lida.',
    en: 'Rodrigo Fontes is the creator of FlipKin, a portable reading system built to help people turn reading and studying into a lasting, enjoyable habit. Passionate about books, digital products, and approachable technology, he designed FlipKin to combine effortless tracking across the app and Telegram with a warm experience that celebrates every page read.',
    es: 'Rodrigo Fontes es el creador de FlipKin, un sistema portátil de lectura diseñado para ayudar a las personas a convertir la lectura y el estudio en un hábito constante y divertido. Apasionado por los libros, los productos digitales y la tecnología cercana, creó FlipKin para unir el registro práctico en la app y en Telegram con una experiencia ligera que celebra cada página leída.',
  },
};

// Renderizador da Seção no Painel do Administrador
export function secaoMarcaAdmin(estadoMarca) {
  const sub = estadoMarca.sub || 'manual';
  return `<section class="marca-painel">
    <div class="marca-topo-painel">
      <div>
        <h2>${icoSecao('marca')}Marca &amp; Press Kit</h2>
        <p class="fraco">Release Visual com IA, Estúdio Dinâmico, Manual v3 completo e biblioteca oficial de ativos para imprensa e redes.</p>
      </div>
      <nav class="marca-subnav" role="tablist" aria-label="Seções de Marca">
        <button type="button" class="btn-subaba ${sub === 'ia' ? 'ativa' : ''}" data-sub="ia">Release Visual com IA</button>
        <button type="button" class="btn-subaba ${sub === 'estudio' ? 'ativa' : ''}" data-sub="estudio">Estúdio de Criação</button>
        <button type="button" class="btn-subaba ${sub === 'manual' ? 'ativa' : ''}" data-sub="manual">Manual da Marca</button>
        <button type="button" class="btn-subaba ${sub === 'arquivos' ? 'ativa' : ''}" data-sub="arquivos">Arquivos &amp; Bios</button>
      </nav>
    </div>

    ${sub === 'ia' ? renderHtmlReleaseIA() : ''}
    ${sub === 'manual' ? renderManual() : ''}
    ${sub === 'estudio' ? renderEstudio(estadoMarca) : ''}
    ${sub === 'arquivos' ? renderArquivos(estadoMarca) : ''}
  </section>`;
}

function renderManual() {
  return `<div class="marca-conteudo">
    <!-- 1. IDENTIDADE -->
    <div class="cartao">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <h3>1. Essência &amp; Propósito</h3>
        <button type="button" class="btn peq" data-baixa-oficial="aplicacoes/manual-marca-flipkin.pdf">Baixar Manual Completo (PDF · 8 págs)</button>
      </div>
      <p style="margin-top:6px;line-height:1.6">O <strong>FlipKin</strong> transforma a leitura e o estudo diário em um hábito leve e sem culpa, integrando app web/PWA, Telegram e o leitor dedicado <strong>FlipKin Reader</strong>. Sua identidade combina a assinatura oficial 16-bit com a expansão complementar Era Moderna &amp; 3D.</p>
      <div class="grade" style="margin-top:14px">
        <div class="cartao mini"><strong style="color:var(--coral)">Acolhimento</strong><p class="fraco">Celebra cada página lida, eliminando a culpa por atrasos.</p></div>
        <div class="cartao mini"><strong style="color:var(--am)">Constância</strong><p class="fraco">Planos leves, registros em segundos e companheira virtual opcional.</p></div>
        <div class="cartao mini"><strong style="color:var(--az)">16-bit + Era Moderna</strong><p class="fraco">Base 16-bit oficial expandida com 6 estilos 3D/modernos transparentes.</p></div>
      </div>
    </div>

    <!-- 2. ANATOMIA -->
    <div class="cartao">
      <h3>2. Anatomia do Logotipo &amp; Construção (Regras Unificadas)</h3>
      <div class="grade larga" style="margin-top:12px;align-items:center">
        <div style="background:var(--noite2);padding:24px;border-radius:12px;text-align:center">
          <svg viewBox="0 0 500 120" width="100%" style="max-width:380px;height:auto">
            <g transform="translate(24 28) scale(4)" shape-rendering="crispEdges">${emblemaGrupo('colorido')}</g>
            ${wordmarkSvg({ x: 144, y: 82, tamanho: 58, corTexto: COR.papel })}
          </svg>
        </div>
        <div>
          <ul style="margin:0;padding-left:18px;display:grid;gap:8px;font-size:13px;color:var(--tx2)">
            <li><strong>Wordmark:</strong> Tipografia <em>Russo One</em> com inclinação exata de <strong>-12°</strong> (<code>skewX(-12)</code>).</li>
            <li><strong>Barras:</strong> 4 barras a -12° na sequência imutável: <em>Amarelo (#ffd23f)</em>, <em>Verde (#4fae32)</em>, <em>Azul (#3aa6e8)</em> e <em>Coral (#e85a3c)</em>.</li>
            <li><strong>Emblema 24×16:</strong> Livro aberto em pixel-art com lombada coral, páginas marfim e estrela dourada.</li>
            <li><strong>Área de Proteção (Clear Space):</strong> Margem livre mínima <strong>X = altura das 4 barras</strong> ao redor de qualquer versão da marca.</li>
            <li><strong>Tamanho Mínimo:</strong> Principal 140 px (35 mm); Horizontal 110 px (26 mm); Símbolo/Ícone 24 px (6 mm).</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 2b. ERA MODERNA & 3D -->
    <div class="cartao">
      <h3>2b. Expansão Era Moderna &amp; 3D (Agregar, Nunca Substituir)</h3>
      <p class="fraco" style="margin-top:6px">6 estilos complementares (<em>3D Voxel</em>, <em>3D Vidro &amp; Metal</em>, <em>3D Cozy Clay</em>, <em>Pixel Lume</em>, <em>Cyber-Pop</em> e <em>AAA Prestige</em>), cada um disponível em <strong>Só Ícone Transparente</strong>, <strong>Horizontal Escura</strong>, <strong>Horizontal Clara</strong> e <strong>Banner Com Fundo</strong> na aba <em>Arquivos &amp; Bios</em>.</p>
    </div>

    <!-- 3. PALETA -->
    <div class="cartao">
      <h3>3. Sistema Cromático Oficial (Clique para Copiar HEX)</h3>
      <div class="paleta-admin" style="margin-top:12px">
        ${renderCor('#ffd23f', 'Amarelo', '0, 15, 80, 0')}
        ${renderCor('#4fae32', 'Verde', '65, 0, 95, 10')}
        ${renderCor('#3aa6e8', 'Azul', '70, 20, 0, 0')}
        ${renderCor('#e85a3c', 'Coral', '0, 75, 75, 0')}
        ${renderCor('#14122b', 'Noite', '88, 82, 45, 58')}
        ${renderCor('#1d1b3a', 'Noite 2', '85, 80, 40, 50')}
        ${renderCor('#2e2b6e', 'Índigo', '90, 85, 20, 10')}
        ${renderCor('#fdfaf0', 'Papel', '1, 1, 6, 0')}
        ${renderCor('#c9c2ff', 'Lilás', '25, 25, 0, 0')}
      </div>
    </div>

    <!-- 4. TIPOGRAFIA -->
    <div class="cartao">
      <h3>4. Tipografia Oficial (Licença OFL)</h3>
      <div class="grade larga" style="margin-top:12px">
        <div class="cartao mini">
          <strong style="font-family:'Russo One',sans-serif;font-size:18px">Russo One (-12°)</strong>
          <p class="fraco">Títulos de impacto e logotipo oficial.</p>
        </div>
        <div class="cartao mini">
          <strong style="font-family:Silkscreen,monospace;font-size:13px">Silkscreen</strong>
          <p class="fraco">Subtítulos técnicos, etiquetas e lema oficial.</p>
        </div>
        <div class="cartao mini">
          <strong style="font-family:Inter,sans-serif;font-size:15px">Inter &amp; Nunito</strong>
          <p class="fraco">Interface, clareza métrica e voz amigável.</p>
        </div>
        <div class="cartao mini">
          <strong style="font-family:'Crimson Pro',serif;font-style:italic;font-size:16px">Crimson Pro</strong>
          <p class="fraco">Citações literárias e trechos destacados.</p>
        </div>
      </div>
    </div>

    <!-- 5. USOS INCORRETOS -->
    <div class="cartao">
      <h3>5. Usos Incorretos ("O que NÃO fazer")</h3>
      <div class="erros-grade" style="margin-top:12px">
        <div class="erro-item"><span>PROIBIDO</span><p>Não distorcer ou esticar proporções.</p></div>
        <div class="erro-item"><span>PROIBIDO</span><p>Não alterar a ordem ou cores das 4 barras.</p></div>
        <div class="erro-item"><span>PROIBIDO</span><p>Não rotacionar fora do skew oficial de -12°.</p></div>
        <div class="erro-item"><span>PROIBIDO</span><p>Não usar contraste baixo (ex: logo escura em fundo escuro).</p></div>
        <div class="erro-item"><span>PROIBIDO</span><p>Não colar o Banner Com Fundo como figurinha em e-mails ou artes — use sempre as versões transparentes.</p></div>
        <div class="erro-item"><span>PROIBIDO</span><p>Não associar a marcas ou hardware de terceiros.</p></div>
      </div>
    </div>

    <!-- 6. CONTRASTE WCAG & TOM DE VOZ -->
    <div class="grade larga">
      <div class="cartao">
        <h3>6. Tabela de Contraste WCAG (Manual v3)</h3>
        <table class="tbl-wcag" style="margin-top:10px">
          <thead><tr><th>Combinação</th><th>Razão</th><th>Status</th></tr></thead>
          <tbody>
            <tr><td>Papel (#fdfaf0) sobre Console Night (#1d1b3a)</td><td>15.8:1</td><td><span class="wcag-pill ok">AAA</span></td></tr>
            <tr><td>Amarelo (#ffd23f) sobre Console Night (#1d1b3a)</td><td>11.4:1</td><td><span class="wcag-pill ok">AAA</span></td></tr>
            <tr><td>Tinta LCD (#22241c) sobre LCD Oficial (#c9c5a3)</td><td>9.0:1</td><td><span class="wcag-pill ok">AAA</span></td></tr>
            <tr><td>Amarelo (#ffd23f) sobre Papel (#fdfaf0)</td><td>1.4:1</td><td><span class="wcag-pill bad">PROIBIDO</span></td></tr>
          </tbody>
        </table>
      </div>
      <div class="cartao">
        <h3>7. Tom de Voz Oficial</h3>
        <div class="grade" style="margin-top:10px">
          <div class="cartao mini">
            <strong style="color:#9bf081">Fale assim</strong>
            <p class="fraco">“Seu ritmo, suas páginas — sem pressão.” · “Registre em segundos pelo app, Telegram ou FlipKin Reader.”</p>
          </div>
          <div class="cartao mini">
            <strong style="color:#ff9b86">Nunca fale assim</strong>
            <p class="fraco">“Você perdeu sua ofensiva / falhou na meta.” · Menções a marcas de terceiros ou cobrança punitiva.</p>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

function renderCor(hex, nome, cmyk) {
  return `<div class="amostra-cor" data-copiar="${esc(hex)}">
    <span class="cor-bloco" style="background:${esc(hex)}"></span>
    <div class="cor-dados">
      <b>${nome}</b>
      <code>${hex}</code>
      <small class="fraco">CMYK: ${cmyk}</small>
    </div>
  </div>`;
}

function renderEstudio(est) {
  const mod = est.modelo || 'dinamico';
  return `<div class="marca-conteudo">
    <div class="estudio-abas" role="tablist">
      <button type="button" class="btn peq ${mod === 'dinamico' ? '' : 'ghost'}" data-modelo="dinamico">Estúdio Dinâmico (Posts &amp; Console)</button>
      <button type="button" class="btn peq ${mod === 'citacao' ? '' : 'ghost'}" data-modelo="citacao">Post Citação (1:1)</button>
      <button type="button" class="btn peq ${mod === 'novidade' ? '' : 'ghost'}" data-modelo="novidade">Post Novidade (1:1)</button>
      <button type="button" class="btn peq ${mod === 'story' ? '' : 'ghost'}" data-modelo="story">Story (9:16)</button>
      <button type="button" class="btn peq ${mod === 'cartao' ? '' : 'ghost'}" data-modelo="cartao">Cartão de Visita</button>
      <button type="button" class="btn peq ${mod === 'assinatura' ? '' : 'ghost'}" data-modelo="assinatura">Assinatura de E-mail</button>
    </div>

    ${mod === 'dinamico' ? renderHtmlEstudioDinamico() : `<div class="estudio-grid" style="margin-top:16px">
      <!-- Painel de Controles -->
      <div class="cartao controles-painel">
        ${renderControles(est, mod)}
      </div>

      <!-- Pré-visualização Ao Vivo -->
      <div class="cartao preview-painel">
        <div class="preview-topo">
          <h3>Pré-visualização Ao Vivo</h3>
          <span class="fraco" id="preview-dim">${dimensaoModelo(mod, est.ladoCartao)}</span>
        </div>
        <div class="preview-moldura" id="preview-container">
          ${renderPreviewConteudo(est, mod)}
        </div>
        <div class="preview-acoes" style="margin-top:14px">
          ${renderBotoesAcao(mod, est.ladoCartao)}
        </div>
      </div>
    </div>`}
  </div>`;
}

function dimensaoModelo(mod, lado) {
  if (mod === 'citacao' || mod === 'novidade') return '1080 × 1080 px';
  if (mod === 'story') return '1080 × 1920 px (9:16)';
  if (mod === 'cartao') return `90 × 50 mm (+ 3 mm sangria) · ${lado === 'verniz' ? 'Verniz sobre a frente' : lado === 'frente' ? 'Frente' : 'Verso'}`;
  return 'Tabela HTML responsiva';
}

function renderControles(est, mod) {
  if (mod === 'citacao') {
    return `<h3>Conteúdo da Citação</h3>
      <label class="campo-bloco">Citação
        <textarea id="ctrl-texto" rows="4" maxlength="280">${esc(est.citacao.texto)}</textarea>
        <small class="fraco"><span id="cit-cont">${est.citacao.texto.length}</span> / 280 caracteres</small>
      </label>
      <label class="campo-bloco">Autor
        <input type="text" id="ctrl-autor" value="${esc(est.citacao.autor)}" maxlength="60">
      </label>
      <label class="campo-bloco">Obra / Livro
        <input type="text" id="ctrl-obra" value="${esc(est.citacao.obra)}" maxlength="80">
      </label>`;
  }
  if (mod === 'novidade') {
    return `<h3>Conteúdo da Novidade</h3>
      <label class="campo-bloco">Tag / Badge
        <input type="text" id="ctrl-tag" value="${esc(est.novidade.tag)}" maxlength="20">
      </label>
      <label class="campo-bloco">Linha de Título 1
        <input type="text" id="ctrl-l1" value="${esc(est.novidade.linha1)}" maxlength="30">
      </label>
      <label class="campo-bloco">Linha de Título 2
        <input type="text" id="ctrl-l2" value="${esc(est.novidade.linha2)}" maxlength="30">
      </label>
      <label class="campo-bloco">Palavra em Destaque
        <input type="text" id="ctrl-destaque" value="${esc(est.novidade.destaque)}" maxlength="30">
      </label>
      <label class="campo-bloco">Descrição (Linha 1)
        <input type="text" id="ctrl-desc1" value="${esc(est.novidade.desc1)}" maxlength="60">
      </label>
      <label class="campo-bloco">Descrição (Linha 2)
        <input type="text" id="ctrl-desc2" value="${esc(est.novidade.desc2)}" maxlength="60">
      </label>`;
  }
  if (mod === 'story') {
    return `<h3>Conteúdo do Story</h3>
      <label class="campo-bloco">Título
        <input type="text" id="ctrl-st-tit" value="${esc(est.story.titulo)}" maxlength="40">
      </label>
      <label class="campo-bloco">Destaque
        <input type="text" id="ctrl-st-des" value="${esc(est.story.destaque)}" maxlength="40">
      </label>
      <label class="campo-bloco">Chamada da Caixa
        <input type="text" id="ctrl-st-c1" value="${esc(est.story.textoChamada)}" maxlength="50">
      </label>
      <label class="campo-bloco">Subchamada
        <input type="text" id="ctrl-st-c2" value="${esc(est.story.subChamada)}" maxlength="50">
      </label>`;
  }
  if (mod === 'cartao') {
    return `<h3>Dados do Cartão (Gráfica)</h3>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">
        <button type="button" class="btn peq ${est.ladoCartao === 'verso' ? '' : 'ghost'}" data-lado="verso">Verso (Dados)</button>
        <button type="button" class="btn peq ${est.ladoCartao === 'frente' ? '' : 'ghost'}" data-lado="frente">Frente (Logo)</button>
        <button type="button" class="btn peq ${est.ladoCartao === 'verniz' ? '' : 'ghost'}" data-lado="verniz">Verniz Localizado</button>
      </div>
      ${est.ladoCartao === 'verniz' ? '<p class="fraco" style="font-size:12px;margin:0 0 12px">Em verde, na prévia, a área que recebe o verniz: o logo e as 4 barras. O arquivo baixado é a máscara para a gráfica, em preto e branco (preto = verniz), com 96 × 56 mm e no mesmo lugar do logo da frente. Envie junto com a frente.</p>' : ''}
      <div style="display:flex;gap:6px;margin-bottom:12px">
        <button type="button" class="btn peq ghost" id="preset-rodrigo">Preset Rodrigo</button>
        <button type="button" class="btn peq ghost" id="preset-andressa">Preset Andressa</button>
      </div>
      <label class="campo-bloco">Nome Completo
        <input type="text" id="ctrl-cv-nome" value="${esc(est.cartao.nome)}" maxlength="50">
      </label>
      <label class="campo-bloco">Cargo / Função
        <input type="text" id="ctrl-cv-cargo" value="${esc(est.cartao.cargo)}" maxlength="40">
      </label>
      <label class="campo-bloco">Site Oficial
        <input type="text" id="ctrl-cv-url" value="${esc(est.cartao.url)}" maxlength="50">
      </label>
      <label class="campo-bloco">E-mail Profissional
        <input type="text" id="ctrl-cv-email" value="${esc(est.cartao.email)}" placeholder="ex: contato@flipkin.com.br" maxlength="60">
      </label>
      <label class="campo-bloco">Telefone / WhatsApp
        <input type="text" id="ctrl-cv-tel" value="${esc(est.cartao.tel)}" placeholder="ex: +55 11 99999-9999" maxlength="30">
      </label>
      <p class="fraco" style="font-size:11px;margin-top:8px">Verso inclui automaticamente o QR Code oficial para <code>www.flipkin.com.br</code>. Dados são processados apenas localmente no navegador.</p>`;
  }
  if (mod === 'assinatura') {
    return `<h3>Assinatura de E-mail</h3>
      <label class="campo-bloco">Nome
        <input type="text" id="ctrl-as-nome" value="${esc(est.cartao.nome)}" maxlength="50">
      </label>
      <label class="campo-bloco">Cargo
        <input type="text" id="ctrl-as-cargo" value="${esc(est.cartao.cargo)}" maxlength="40">
      </label>
      <label class="campo-bloco">E-mail
        <input type="text" id="ctrl-as-email" value="${esc(est.cartao.email)}" placeholder="ex: contato@flipkin.com.br" maxlength="60">
      </label>
      <label class="campo-bloco">Telefone
        <input type="text" id="ctrl-as-tel" value="${esc(est.cartao.tel)}" placeholder="ex: +55 11 99999-9999" maxlength="30">
      </label>`;
  }
  return '';
}

function renderPreviewConteudo(est, mod) {
  if (mod === 'citacao') return gerarPostCitacaoSvg(est.citacao);
  if (mod === 'novidade') return gerarPostNovidadeSvg(est.novidade);
  if (mod === 'story') return gerarPostStorySvg(est.story);
  if (mod === 'cartao') {
    return previaCartao(est);
  }
  if (mod === 'assinatura') {
    return `<div style="background:#fff;padding:24px;border-radius:10px;display:inline-block">${gerarAssinaturaHtml({ ...est.cartao, site: 'www.flipkin.com.br' })}</div>`;
  }
  return '';
}

function renderBotoesAcao(mod, lado) {
  if (mod === 'assinatura') {
    return `<button type="button" class="btn" id="btn-copiar-assinatura">Copiar Assinatura Formatada</button>
      <button type="button" class="btn ghost" id="btn-copiar-html">Copiar Código HTML</button>`;
  }
  if (mod === 'cartao' && lado === 'verniz') {
    return '<button type="button" class="btn" id="btn-baixar-svg">Baixar Máscara de Verniz (SVG)</button>';
  }
  if (mod === 'cartao') {
    return `<button type="button" class="btn" id="btn-baixar-svg">Baixar Lado Atual (SVG)</button>
      <button type="button" class="btn ghost" id="btn-imprimir-cartao">Imprimir / Salvar PDF</button>`;
  }
  return `<button type="button" class="btn" id="btn-baixar-svg">Baixar SVG</button>
    <button type="button" class="btn ghost" id="btn-baixar-png">Baixar PNG</button>
    <button type="button" class="btn ghost" id="btn-copiar-svg">Copiar SVG</button>`;
}

const LOGOS_16BIT_LISTA = [
  ['Principal · Fundo Escuro',           'Uso oficial noturno',      'logos/principal-escura.svg',    'imagens/logos/principal-escura.png',    false],
  ['Principal · Fundo Claro',            'Uso oficial em papel',     'logos/principal-colorida.svg',  'imagens/logos/principal-colorida.png',  true],
  ['Horizontal · Fundo Escuro',          'Cabeçalhos e banners',     'logos/horizontal-escura.svg',   'imagens/logos/horizontal-escura.png',   false],
  ['Horizontal · Fundo Claro',           'Documentos e assinaturas', 'logos/horizontal-colorida.svg', 'imagens/logos/horizontal-colorida.png', true],
  ['Símbolo 16-bit · Colorido',          'Livro + estrela (24×16)',  'logos/simbolo-colorido.svg',    'imagens/logos/simbolo-colorido.png',    false],
  ['Ícone do App (512×512)',             'PWA e lojas',              'logos/icone-app.svg',           'imagens/logos/icone-app-512.png',       false],
  ['Principal · Monocromática Branca',   'Sobre foto ou cor escura', 'logos/principal-branca.svg',    'imagens/logos/principal-branca.png',    false],
  ['Principal · Monocromática Preta',    'Impressão P&B',            'logos/principal-preta.svg',     'imagens/logos/principal-preta.png',     true],
  ['Horizontal · Branca',                'Aplicação em 1 cor',       'logos/horizontal-branca.svg',   'imagens/logos/horizontal-branca.png',   false],
  ['Horizontal · Preta',                 'Carimbo / P&B',            'logos/horizontal-preta.svg',    'imagens/logos/horizontal-preta.png',    true],
  ['Símbolo · Branco',                   'Marca d’água escura',      'logos/simbolo-branco.svg',      'imagens/logos/simbolo-branco.png',      false],
  ['Símbolo · Preto',                    'Marca d’água clara',       'logos/simbolo-preto.svg',       'imagens/logos/simbolo-preto.png',       true],
];

const ESTILOS_MOD_LISTA = [
  ['01-3d-voxel',     '01-3d-voxel-toy',   '01 · 3D Voxel Toy'],
  ['02-3d-vidro',     '02-3d-vidro-metal', '02 · Vidro & Metal'],
  ['03-3d-clay',      '03-3d-cozy-clay',   '03 · Cozy Clay'],
  ['04-pixel-lume',    '04-pixel-lume',    '04 · Pixel Lume'],
  ['05-cyber-pop',    '05-cyber-pop',      '05 · Cyber-Pop'],
  ['06-aaa-prestige', '06-aaa-prestige',   '06 · AAA Prestige'],
];
const VARS_MOD_LISTA = [
  ['icone',  'Só Ícone Transparente', 'icone',             false],
  ['escuro', 'Horizontal Escuro',     'horizontal-escuro', false],
  ['claro',  'Horizontal Claro',      'horizontal-claro',  true],
  ['banner', 'Banner Com Fundo',      '',                  false],
];
const DESTAQUES_LISTA = [
  ['imagens/redes/destaque-app-1080x1080.png',    'O App'],
  ['imagens/redes/destaque-wing-1080x1080.png',   'FlipKin Reader'],
  ['imagens/redes/destaque-pets-1080x1080.png',   'Pets / Traça'],
  ['imagens/redes/destaque-comece-1080x1080.png', 'Comece Aqui'],
  ['imagens/redes/destaque-dicas-1080x1080.png',  'Dicas'],
  ['imagens/redes/destaque-beta-1080x1080.png',   'Beta'],
];
const REDES_LISTA = [
  ['imagens/redes/og-compartilhamento-1200x630.png', 'OG / Link Compartilhado', '1200×630 px'],
  ['imagens/redes/avatar-quadrado-1080x1080.png',    'Avatar Quadrado',         '1080×1080 px'],
  ['imagens/redes/avatar-redondo-1080x1080.png',     'Avatar Redondo',          '1080×1080 px'],
  ['imagens/redes/capa-linkedin-1584x396.png',       'Capa LinkedIn',           '1584×396 px'],
  ['imagens/redes/capa-x-1500x500.png',              'Capa X / Twitter',        '1500×500 px'],
  ['imagens/redes/capa-facebook-820x312.png',        'Capa Facebook',           '820×312 px'],
  ['imagens/redes/capa-youtube-2560x1440.png',       'Capa YouTube',            '2560×1440 px'],
];

const PNG_PRINCIPAL_R1 = [
  ['Transparente · para fundo escuro', 'principal-escura-transparente'],
  ['Transparente · para fundo claro',  'principal-colorida-transparente'],
  ['Sobre Noite (#1d1b3a)',            'principal-escura-sobre-noite'],
  ['Sobre Papel (#fdfaf0)',            'principal-colorida-sobre-papel'],
];
const TAMANHOS_PNG_R1 = [256, 512, 1024];

function renderArquivos(est) {
  const lang = est.linguaBio || 'pt';
  const era = est.filtroEra || 'todas';
  const flt = est.filtroMod || 'todas';

  const cards16 = LOGOS_16BIT_LISTA.map(([nome, sub, svg, png, claro]) => `
    <div class="asset-card">
      <div class="asset-thumb ${claro ? 'claro' : ''}" data-lb-src="${esc(png)}" data-lb-tit="${esc(nome)}" data-lb-claro="${claro ? '1' : '0'}" role="button" tabindex="0" aria-label="Ampliar ${esc(nome)}">
        <img src="../../docs/press-kit/${esc(png)}" alt="${esc(nome)}" loading="lazy">
      </div>
      <div class="asset-meta">
        <div><strong>${esc(nome)}</strong><br><small class="fraco">${esc(sub)}</small></div>
        <div class="marca-acoes">
          <button type="button" class="btn peq" data-baixa-oficial="${esc(svg)}">SVG</button>
          <button type="button" class="btn peq ghost" data-baixa-oficial="${esc(png)}">PNG</button>
        </div>
      </div>
    </div>`).join('');

  const modItens = [];
  for (const [base, banner, nome] of ESTILOS_MOD_LISTA) {
    for (const [cat, rot, suf, claro] of VARS_MOD_LISTA) {
      const arq = suf ? `${base}-${suf}` : banner;
      modItens.push({ cat, nome, rot, claro, svg: `logos-modernas/${arq}.svg`, png: `imagens/logos-modernas/${arq}.png` });
    }
  }
  const cardsMod = modItens
    .filter((x) => flt === 'todas' || x.cat === flt)
    .map((x) => `
      <div class="asset-card">
        <div class="asset-thumb ${x.claro ? 'claro' : ''}" data-lb-src="${esc(x.png)}" data-lb-tit="${esc(x.nome + ' · ' + x.rot)}" data-lb-claro="${x.claro ? '1' : '0'}" role="button" tabindex="0" aria-label="Ampliar ${esc(x.nome + ' ' + x.rot)}">
          <img src="../../docs/press-kit/${esc(x.png)}" alt="${esc(x.nome + ' ' + x.rot)}" loading="lazy">
        </div>
        <div class="asset-meta">
          <div><strong>${esc(x.nome)}</strong><br><small class="fraco">${esc(x.rot)}</small></div>
          <div class="marca-acoes">
            <button type="button" class="btn peq" data-baixa-oficial="${esc(x.svg)}">SVG</button>
            <button type="button" class="btn peq ghost" data-baixa-oficial="${esc(x.png)}">PNG 2x</button>
          </div>
        </div>
      </div>`).join('');

  const cardsDest = DESTAQUES_LISTA.map(([png, nome]) => `
    <div class="asset-card">
      <div class="asset-thumb" data-lb-src="${esc(png)}" data-lb-tit="${esc('Destaque · ' + nome)}" data-lb-claro="0" role="button" tabindex="0" aria-label="Ampliar ${esc(nome)}">
        <img src="../../docs/press-kit/${esc(png)}" alt="${esc(nome)}" loading="lazy">
      </div>
      <div class="asset-meta">
        <div><strong>${esc(nome)}</strong><br><small class="fraco">1080×1080 px</small></div>
        <div class="marca-acoes">
          <button type="button" class="btn peq" data-baixa-oficial="${esc(png)}">Baixar PNG</button>
        </div>
      </div>
    </div>`).join('');

  const cardsRedes = REDES_LISTA.map(([png, nome, dim]) => `
    <div class="asset-card">
      <div class="asset-thumb" data-lb-src="${esc(png)}" data-lb-tit="${esc(nome)}" data-lb-claro="0" role="button" tabindex="0" aria-label="Ampliar ${esc(nome)}">
        <img src="../../docs/press-kit/${esc(png)}" alt="${esc(nome)}" loading="lazy">
      </div>
      <div class="asset-meta">
        <div><strong>${esc(nome)}</strong><br><small class="fraco">${esc(dim)}</small></div>
        <div class="marca-acoes">
          <button type="button" class="btn peq" data-baixa-oficial="${esc(png)}">Baixar PNG</button>
        </div>
      </div>
    </div>`).join('');

  const linhasPngR1 = PNG_PRINCIPAL_R1.map(([rotulo, base]) => `
      <div style="display:grid;gap:6px;padding:8px 0;border-top:1px solid rgba(201,194,255,.14)">
        <span>${esc(rotulo)}</span>
        <div class="marca-acoes" style="min-width:0">${TAMANHOS_PNG_R1.map((tam) => `<button type="button" class="btn peq ghost" data-baixa-oficial="imagens/logos/${esc(base)}-${tam}.png">${tam}px</button>`).join('')}</div>
      </div>`).join('');

  return `<div class="marca-conteudo">
    <!-- 1. LOGOTIPOS OFICIAIS (RETRÔ 16-BIT + ERA MODERNA & 3D) -->
    <div class="cartao">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <h3>1. Logotipos Oficiais (36 arquivos)</h3>
        <button type="button" class="btn peq" data-baixa-oficial="aplicacoes/manual-marca-flipkin.pdf">Manual da Marca (PDF · 8 págs)</button>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:10px">
        <div class="marca-acoes" role="group" aria-label="Filtrar por era da marca">
          ${[['todas','Todas (36)'],['retro','Retrô · 16-bit (12)'],['moderna','Moderna & 3D (24)']].map(([id, rot]) =>
            `<button type="button" class="btn peq ${era === id ? '' : 'ghost'}" data-filtro-era="${id}">${rot}</button>`
          ).join('')}
        </div>
        <p class="fraco" style="margin:0">Clique em qualquer imagem para ampliar com alternador de fundo escuro/claro.</p>
      </div>
      ${era !== 'moderna' ? `
      <h4 style="margin:16px 0 10px;color:var(--am)">Retrô · Logotipos Oficiais 16-bit (Identidade Principal)</h4>
      <div class="asset-grid">${cards16}</div>` : ''}
      ${era !== 'retro' ? `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin:20px 0 10px">
        <h4 style="color:var(--am)">Era Moderna &amp; 3D (24 variantes)</h4>
        <div class="marca-acoes" role="group" aria-label="Filtrar variantes modernas">
          ${[['todas','Todas (24)'],['icone','Só Ícone (6)'],['escuro','Horizontal Escuro (6)'],['claro','Horizontal Claro (6)'],['banner','Banner (6)']].map(([id, rot]) =>
            `<button type="button" class="btn peq ${flt === id ? '' : 'ghost'}" data-filtro-mod="${id}">${rot}</button>`
          ).join('')}
        </div>
      </div>
      <div class="asset-grid">${cardsMod}</div>` : ''}
    </div>

    <!-- 1b. DESTAQUES INSTAGRAM -->
    <div class="cartao">
      <h3>1b. Capas de Destaques do Instagram (1080×1080)</h3>
      <div class="asset-grid" style="margin-top:14px">${cardsDest}</div>
    </div>

    <!-- 1c. AVATARES, OG E CAPAS DE REDES -->
    <div class="cartao">
      <h3>1c. Avatares, OG &amp; Capas de Redes Sociais</h3>
      <div class="asset-grid" style="margin-top:14px">${cardsRedes}</div>
    </div>

    <!-- 1d. FORMATOS FINAIS R1 -->
    <div class="cartao">
      <h3>1d. Formatos finais para entrega (PNG, gráfica, favicon e e-mail)</h3>
      <div class="grade larga" style="margin-top:14px">
        <div class="cartao mini">
          <strong>Logo principal em PNG · 256/512/1024 px de largura</strong>
          <p class="fraco" style="margin:4px 0 8px">Escolha transparente ou já assentado sobre a cor oficial.</p>
          ${linhasPngR1}
        </div>
        <div class="cartao mini">
          <strong>Gráfica, favicon e atalho</strong>
          <p class="fraco" style="margin:4px 0 8px">PDF vetorial com texto em curvas, favicon.ico (16/32/48) e ícone de atalho 180×180.</p>
          <div class="marca-acoes">
            <button type="button" class="btn peq" data-baixa-oficial="aplicacoes/logos-vetoriais-flipkin.pdf">PDF vetorial</button>
            <button type="button" class="btn peq ghost" data-baixa-oficial="imagens/logos/favicon.ico">Favicon ICO</button>
            <button type="button" class="btn peq ghost" data-baixa-oficial="logos/favicon.svg">Favicon SVG</button>
            <button type="button" class="btn peq ghost" data-baixa-oficial="imagens/logos/icone-atalho-180.png">Atalho 180px</button>
          </div>
        </div>
        <div class="cartao mini">
          <strong>Modelo de e-mail com a marca (PT/EN/ES)</strong>
          <p class="fraco" style="margin:4px 0 8px">Somente para copiar e adaptar à mão; o app não envia nada sozinho. Inclui HTML e versão text/plain.</p>
          <div style="display:grid;gap:8px">
            ${[
              ['pt', 'Português'],
              ['en', 'English'],
              ['es', 'Español'],
            ].map(([lingua, nome]) => `<div style="display:grid;gap:6px;padding-top:6px;border-top:1px solid rgba(201,194,255,.14)">
              <span>${nome}</span>
              <div class="marca-acoes" style="min-width:0"><button type="button" class="btn peq" data-baixa-oficial="aplicacoes/modelo-email-marca-${lingua}.html">HTML ${lingua.toUpperCase()}</button><button type="button" class="btn peq ghost" data-baixa-oficial="aplicacoes/modelo-email-marca-${lingua}.txt">Texto ${lingua.toUpperCase()}</button></div>
            </div>`).join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- Lightbox de visualização ampliada -->
    <div class="lb-back" id="marca-lb" hidden>
      <div class="lb-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <strong id="marca-lb-tit" style="color:var(--am)">Visualização ampliada</strong>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn peq ghost" id="marca-lb-fundo">Alternar fundo claro/escuro</button>
            <button type="button" class="btn peq" id="marca-lb-fechar">Fechar</button>
          </div>
        </div>
        <div class="lb-stage" id="marca-lb-stage"><img id="marca-lb-img" alt=""></div>
      </div>
    </div>

    <!-- CARTÕES DE VISITA & VERNIZ UV -->
    <div class="cartao">
      <h3>2. Cartões de Visita Prontos para Gráfica (com Verniz UV)</h3>
      <p class="fraco">Padrão: Couchê 300g, 4×4 cores, laminação BOPP fosca frente/verso e verniz localizado UV na frente.</p>
      <div class="grade" style="margin-top:14px">
        <div class="cartao mini">
          <strong>Frente + Máscara UV</strong>
          <p class="fraco" style="margin:4px 0 8px">Frente padrão com máscara 100% preta de verniz UV.</p>
          <div class="marca-acoes">
            <button type="button" class="btn peq" data-baixa-oficial="cartao/cartao-frente-96x56mm.svg">SVG Frente</button>
            <button type="button" class="btn peq ghost" data-baixa-oficial="cartao/cartao-frente-verniz-localizado-96x56mm.svg">SVG Máscara UV</button>
          </div>
        </div>
        <div class="cartao mini">
          <strong>Rodrigo Fontes (Criador)</strong>
          <p class="fraco" style="margin:4px 0 8px">Verso oficial com QR Code para www.flipkin.com.br.</p>
          <div class="marca-acoes">
            <button type="button" class="btn peq" data-baixa-oficial="cartao/cartao-verso-96x56mm.svg">SVG Verso</button>
            <button type="button" class="btn peq ghost" data-baixa-oficial="cartao/cartao-flipkin-90x50mm-sangria3mm.pdf">PDF Gráfica</button>
          </div>
        </div>
        <div class="cartao mini">
          <strong>Andressa Rospirski (Leitora Chefe)</strong>
          <p class="fraco" style="margin:4px 0 8px">Verso oficial com QR Code para www.flipkin.com.br.</p>
          <div class="marca-acoes">
            <button type="button" class="btn peq" data-baixa-oficial="cartao/cartao-andressa-verso-96x56mm.svg">SVG Verso</button>
            <button type="button" class="btn peq ghost" data-baixa-oficial="cartao/cartao-andressa-90x50mm-sangria3mm.pdf">PDF Gráfica</button>
          </div>
        </div>
      </div>
    </div>

    <!-- BIOS E TEXTOS DE PERFIL -->
    <div class="cartao">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <div>
          <h3>3. Bios para Redes Sociais (Dentro do Limite Oficial)</h3>
          <p class="fraco">Textos testados para cada plataforma.</p>
        </div>
        <div style="display:flex;gap:6px">
          <button type="button" class="btn peq ${lang === 'pt' ? '' : 'ghost'}" data-lingua="pt">Português</button>
          <button type="button" class="btn peq ${lang === 'en' ? '' : 'ghost'}" data-lingua="en">English</button>
          <button type="button" class="btn peq ${lang === 'es' ? '' : 'ghost'}" data-lingua="es">Español</button>
        </div>
      </div>

      <div class="grade" style="margin-top:14px">
        ${renderBioCard('Instagram', BIOS.instagram[lang], BIOS.instagram.max)}
        ${renderBioCard('TikTok', BIOS.tiktok[lang], BIOS.tiktok.max)}
        ${renderBioCard('LinkedIn (Tagline)', BIOS.linkedin_tagline[lang], BIOS.linkedin_tagline.max)}
        ${renderBioCard('LinkedIn (Sobre)', BIOS.linkedin_sobre[lang], BIOS.linkedin_sobre.max)}
        ${renderBioCard('Facebook', BIOS.facebook[lang], BIOS.facebook.max)}
        ${renderBioCard('YouTube', BIOS.youtube[lang], BIOS.youtube.max)}
        ${renderBioCard('X / Twitter', BIOS.twitter[lang], BIOS.twitter.max)}
        ${renderBioCard('Telegram', BIOS.telegram[lang], BIOS.telegram.max)}
      </div>
    </div>

    <!-- RELEASES INSTITUCIONAIS, FICHA TÉCNICA E BIO DO CRIADOR -->
    <div class="cartao">
      <h3>4. Ficha Técnica, Releases &amp; Bio do Criador</h3>
      <div style="display:grid;gap:12px;margin-top:12px">
        <div class="cartao mini">
          <strong>Ficha Técnica (Fact Sheet · ${esc(lang.toUpperCase())})</strong>
          <pre style="margin:6px 0 10px;font-size:12px;line-height:1.5;white-space:pre-wrap;color:var(--tx)">${esc(RELEASES.ficha[lang])}</pre>
          <button type="button" class="btn peq ghost" data-copiar-texto="${esc(RELEASES.ficha[lang])}">Copiar Ficha Técnica</button>
        </div>
        <div class="cartao mini">
          <strong>Bio do Criador · Rodrigo Fontes (${esc(lang.toUpperCase())})</strong>
          <p style="margin:6px 0 10px;font-size:13px;line-height:1.5">${esc(RELEASES.bio_criador[lang])}</p>
          <button type="button" class="btn peq ghost" data-copiar-texto="${esc(RELEASES.bio_criador[lang])}">Copiar Bio do Criador</button>
        </div>
        <div class="cartao mini">
          <strong>Sobre o FlipKin · Curto (1 frase · ${esc(lang.toUpperCase())})</strong>
          <p style="margin:6px 0 10px;font-size:13px;line-height:1.5">${esc(RELEASES.curto[lang])}</p>
          <button type="button" class="btn peq ghost" data-copiar-texto="${esc(RELEASES.curto[lang])}">Copiar Frase</button>
        </div>
        <div class="cartao mini">
          <strong>Sobre o FlipKin · Médio (1 parágrafo · ${esc(lang.toUpperCase())})</strong>
          <p style="margin:6px 0 10px;font-size:13px;line-height:1.5">${esc(RELEASES.medio[lang])}</p>
          <button type="button" class="btn peq ghost" data-copiar-texto="${esc(RELEASES.medio[lang])}">Copiar Parágrafo</button>
        </div>
        <div class="cartao mini">
          <strong>Sobre o FlipKin · Longo (Release de Imprensa · ${esc(lang.toUpperCase())})</strong>
          <p style="margin:6px 0 10px;font-size:13px;line-height:1.5">${esc(RELEASES.longo[lang])}</p>
          <button type="button" class="btn peq ghost" data-copiar-texto="${esc(RELEASES.longo[lang])}">Copiar Release</button>
        </div>
      </div>
    </div>
  </div>`;
}

function renderBioCard(rede, texto, max) {
  const atual = texto.length;
  return `<div class="cartao mini">
    <div style="display:flex;justify-content:space-between;align-items:baseline">
      <strong>${rede}</strong>
      <small class="fraco">${atual}/${max}</small>
    </div>
    <p style="margin:8px 0 12px;font-size:12px;line-height:1.45;color:var(--tx)">${esc(texto)}</p>
    <button type="button" class="btn peq ghost" data-copiar-texto="${esc(texto)}">Copiar Bio</button>
  </div>`;
}
