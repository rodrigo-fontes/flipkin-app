// FlipKin · 7 modelos de assinatura de e-mail (#1357). Só tabela e cor de fundo: nenhuma imagem, o Gmail não quebra.
// Fontes de sistema (Arial): e-mail não carrega a fonte da marca. Largura máxima de 360 px, cabe no celular.
import { C, F4, campo, esc } from './modelos_base.mjs?v=44c659a';

const TAB = 'cellpadding="0" cellspacing="0" border="0" role="presentation"';
const modelo = (id, nome, descricao, m) => ({
  id: `assinatura-${id}`, tipo: 'assinatura', nome, descricao, medidas: { unidade: 'px', largura: 360, altura: null, sangria: 0, forma: 'retangulo' }, lados: ['frente'], verniz: false, faca: false,
  campos: [campo.nome, campo.cargo, campo.email, campo.site, campo.tel].map(({ lado, ...c }) => c).concat(m.semEmblema ? [] : [campo.emblema], m.extras || []), ...m,
});
const td = (estilo, miolo, extra = '') => `<td style="padding:0;${estilo}"${extra ? ` ${extra}` : ''}>${miolo}</td>`;
const barras = (w = 28, h = 4) => `<table ${TAB} style="border-collapse:collapse"><tr>${F4.map((c) => `<td width="${w}" height="${h}" bgcolor="${c}" style="width:${w}px;height:${h}px;background:${c};padding:0;font-size:0;line-height:0">&nbsp;</td>`).join('')}</tr></table>`;
const coluna = (w, h) => `<table ${TAB} style="border-collapse:collapse;width:${w}px">${F4.map((c) => `<tr><td width="${w}" height="${h}" bgcolor="${c}" style="width:${w}px;height:${h}px;background:${c};padding:0;font-size:0;line-height:0">&nbsp;</td></tr>`).join('')}</table>`;
const PIXELS = [[0, 13, 24, 3, C.az], [1, 3, 10, 11, C.papel], [13, 3, 10, 11, C.papel], [3, 6, 6, 1, C.indigo], [3, 8, 5, 1, C.indigo], [3, 10, 6, 1, C.indigo], [15, 6, 6, 1, C.indigo], [15, 8, 6, 1, C.indigo], [15, 10, 4, 1, C.indigo], [11, 2, 2, 13, C.co], [20, 0, 1, 3, C.am], [19, 1, 3, 1, C.am]];
function emblema(px, fundo = C.noite2, mono = null) {
  let linhas = '';
  for (let y = 0; y < 16; y++) {
    const cor = Array(24).fill(fundo); let t = '';
    for (const [a, b, w, h, c] of PIXELS) if (y >= b && y < b + h) for (let x = a; x < a + w; x++) cor[x] = mono ? (c === C.papel && x !== 1 && x !== 10 && x !== 13 && x !== 22 && y > 3 ? fundo : mono) : c;
    for (let x = 0; x < 24;) { let n = 1; while (x + n < 24 && cor[x + n] === cor[x]) n++; t += `<td colspan="${n}" height="${px}" bgcolor="${cor[x]}" style="height:${px}px;background:${cor[x]};padding:0;border:0;font-size:0;line-height:0"></td>`; x += n; }
    linhas += `<tr style="height:${px}px">${t}</tr>`;
  }
  return `<table ${TAB} style="border-collapse:collapse;table-layout:fixed;width:${24 * px}px"><colgroup>${`<col style="width:${px}px">`.repeat(24)}</colgroup>${linhas}</table>`;
}
const selo = (px = 2) => `<table ${TAB} style="border-collapse:separate"><tr><td bgcolor="${C.noite2}" style="background:${C.noite2};padding:9px 8px;border-radius:10px">${emblema(px)}</td></tr></table>`;
const texto = (s, cor, t, extra = '') => `<div style="font-family:Arial,Helvetica,sans-serif;font-size:${s}px;line-height:1.3;color:${cor};${extra}">${t}</div>`;
const nome = (d, cor, s = 17) => texto(s, cor, esc(d.nome), 'font-weight:bold;');
const cargo = (d, cor, m = '3px 0 8px') => (d.cargo.trim() ? texto(11, cor, esc(d.cargo.toLocaleUpperCase('pt-BR')), `font-weight:bold;letter-spacing:.7px;margin:${m};`) : '');
// só vira link o que tem cara de endereço; o resto sai como texto
const link = (href, cor, t, negrito) => `<a href="${esc(href)}" style="color:${cor};text-decoration:none;${negrito ? 'font-weight:bold;' : ''}">${esc(t)}</a>`;
function contatos(d, forte, cor, sep = '<br>') {
  const site = d.site.trim(), email = d.email.trim(), tel = d.tel.trim();
  return [site && (/^(https:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/[^\s"<>]*)?$/i.test(site) ? link(/^https:/i.test(site) ? site : `https://${site}`, forte, site, true) : `<b style="color:${forte}">${esc(site)}</b>`),
    email && (/^[^\s@"<>?&]+@[^\s@"<>?&]+\.[^\s@"<>?&]+$/.test(email) ? link(`mailto:${email}`, cor, email) : `<span style="color:${cor}">${esc(email)}</span>`),
    tel && `<span style="color:${cor}">${esc(tel)}</span>`].filter(Boolean).join(sep);
}
const PONTO = ' &nbsp;·&nbsp; ';
const caixa = (fundo, miolo, extra = '') => `<table ${TAB} width="360"${fundo ? ` bgcolor="${fundo}"` : ''} style="border-collapse:collapse;width:360px;max-width:100%;${fundo ? `background:${fundo};` : ''}${extra}">${miolo}</table>`;

export const ASSINATURAS = [
  modelo('cartao', 'Igual ao cartão', 'Fundo papel e faixa das quatro cores', {
    _html: (d) => caixa(C.papel, `<tr>${td('width:9px;vertical-align:top', coluna(9, 30), 'width="9"')}${td('padding:12px 14px 12px 18px;vertical-align:middle', nome(d, C.noite2, 18) + cargo(d, C.coEsc) + `<div style="border-top:1px solid #d6d2d4;padding-top:8px;">${texto(12, C.indigo, contatos(d, C.noite2, C.indigo), 'line-height:1.5;')}</div>`)}${d.emblema ? td('padding:0 16px 0 0;vertical-align:middle;width:64px', selo(), 'width="64"') : ''}</tr>`),
  }),
  modelo('classica', 'Clássica', 'Símbolo, linha amarela e barras', {
    _html: (d, e) => `<table ${TAB} style="border-collapse:collapse"><tr>${d.emblema ? td(`padding:0 14px 0 0;border-right:3px solid ${C.am};vertical-align:middle`, selo()) : ''}${td(`padding:0 0 0 ${d.emblema ? 14 : 0}px`, nome(d, e ? '#ffffff' : C.noite2, 16) + cargo(d, e ? '#ff8a73' : C.coEsc, '3px 0 6px') + texto(12, e ? C.lilas : C.indigo, contatos(d, e ? '#ffffff' : C.noite2, e ? C.lilas : C.indigo), 'line-height:1.5;margin-bottom:8px;') + barras())}</tr></table>`,
  }),
  modelo('noite', 'Noite', 'Fundo escuro, igual nos dois temas', {
    _html: (d) => caixa(C.noite2, `<tr>${d.emblema ? td('padding:18px 0 14px 18px;width:66px;vertical-align:top', emblema(2), 'width="66"') : ''}${td('padding:14px 16px 14px 18px', nome(d, '#ffffff') + cargo(d, C.am) + texto(12, C.lilas, contatos(d, '#ffffff', C.lilas), 'line-height:1.5;'))}</tr><tr>${td('', barras(90, 5), `colspan="${d.emblema ? 2 : 1}"`)}</tr>`),
  }),
  modelo('linha', 'Uma linha', 'Curta, para respostas', {
    semEmblema: true,
    _html: (d, e) => `<table ${TAB} style="border-collapse:collapse"><tr>${td('padding:0 0 7px', barras(18, 3))}</tr><tr>${td('', texto(13, e ? '#ffffff' : C.noite2, `<b>${esc(d.nome)}</b>${d.cargo.trim() ? ` &nbsp;<span style="color:${e ? '#ff8a73' : C.coEsc}">${esc(d.cargo)}</span>` : ''}`) + texto(12, e ? C.lilas : C.indigo, contatos(d, e ? '#ffffff' : C.noite2, e ? C.lilas : C.indigo, PONTO), 'line-height:1.7;'))}</tr></table>`,
  }),
  modelo('lcd', 'LCD', 'A tela do console, em letra de máquina', {
    _html: (d) => { const m = "font-family:'Courier New',Courier,monospace;"; return caixa(C.lcd, `<tr>${td('padding:7px 16px 6px', texto(11, C.lcd, esc((d.cargo || 'FlipKin').toLocaleUpperCase('pt-BR')), `${m}font-weight:bold;letter-spacing:.7px;`), `bgcolor="${C.lcdT}" colspan="2"`).replace('style="', `style="background:${C.lcdT};`)}</tr><tr>${td('padding:12px 10px 14px 16px;vertical-align:middle', texto(18, C.lcdT, esc(d.nome), `${m}font-weight:bold;margin-bottom:6px;`) + texto(12, C.lcdT, contatos(d, C.lcdT, C.lcdT), `${m}line-height:1.5;`))}${d.emblema ? td('padding:0 16px 0 0;width:72px;vertical-align:middle', emblema(3, C.lcd, C.lcdT), 'width="72"') : ''}</tr>`); },
  }),
  modelo('lendo', 'Lendo agora', 'Mostra o livro que você está lendo', {
    extras: [campo.texto('livro', 'Livro', 'Dom Casmurro', 60), campo.texto('autor', 'Autor', 'Machado de Assis', 50)],
    _html: (d, e) => `<table ${TAB} style="border-collapse:collapse"><tr>${d.emblema ? td('padding:0 14px 0 0;width:64px;vertical-align:top', selo(), 'width="64"') : ''}${td('', nome(d, e ? '#ffffff' : C.noite2, 16) + cargo(d, e ? '#ff8a73' : C.coEsc, '3px 0 6px') + texto(12, e ? C.lilas : C.indigo, contatos(d, e ? '#ffffff' : C.noite2, e ? C.lilas : C.indigo), 'line-height:1.5;'))}</tr>${d.livro.trim() ? `<tr>${td('padding:10px 0 0', `<table ${TAB} bgcolor="${C.papel}" style="border-collapse:collapse;background:${C.papel}"><tr>${td(`width:6px;background:${C.co}`, '', `width="6" bgcolor="${C.co}"`)}${td('padding:8px 16px 8px 12px', texto(11, C.coEsc, 'LENDO AGORA', 'font-weight:bold;letter-spacing:.7px;margin-bottom:2px;') + texto(14, C.noite2, `<i>${esc(d.livro)}</i>${d.autor.trim() ? `, ${esc(d.autor)}` : ''}`, 'font-family:Georgia,serif;'))}</tr></table>`, `colspan="${d.emblema ? 2 : 1}"`)}</tr>` : ''}</table>`,
  }),
  modelo('convite', 'Convite', 'Com botão para conhecer o FlipKin', {
    extras: [campo.texto('chamada', 'Chamada', 'Leia e estude mais, se divertindo.', 70), campo.texto('botao', 'Texto do botão', 'Conhecer o FlipKin', 28)],
    _html: (d) => caixa(C.papel, `<tr>${td('', barras(90, 5), `colspan="${d.emblema ? 2 : 1}"`)}</tr><tr>${td('padding:14px 14px 12px 18px;vertical-align:middle', nome(d, C.noite2, 18) + cargo(d, C.coEsc) + texto(12, C.indigo, contatos(d, C.noite2, C.indigo), 'line-height:1.5;'))}${d.emblema ? td('padding:0 16px 0 0;width:64px;vertical-align:middle', selo(), 'width="64"') : ''}</tr><tr>${td(`padding:11px 18px;background:${C.am}`, texto(13, C.noite2, esc(d.chamada), 'font-weight:bold;margin-bottom:8px;') + `<table ${TAB} style="border-collapse:separate"><tr><td bgcolor="${C.noite2}" style="background:${C.noite2};border-radius:6px;padding:8px 14px;font-family:Arial,Helvetica,sans-serif;font-size:13px"><a href="https://www.flipkin.com.br" style="color:#ffffff;text-decoration:none;font-weight:bold">${esc(d.botao)}</a></td></tr></table>`, `bgcolor="${C.am}" colspan="${d.emblema ? 2 : 1}"`)}</tr>`),
  }),
];
