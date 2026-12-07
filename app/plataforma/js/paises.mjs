// FlipKin · códigos ISO 3166-1 dos países que a pessoa pode escolher como país do autor (Issue #578). O nome de cada um vem do Intl, na língua dela.
export const CODIGOS_PAIS = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ');
export const nomePaisDe = (c, lingua) => { try { return new Intl.DisplayNames([lingua || 'pt'], { type: 'region' }).of(c) || c; } catch (e) { return c; } };
// Bandeira emoji do código ISO de 2 letras (Issue #844): cada letra vira um "indicador regional" (A = U+1F1E6). Só códigos de CODIGOS_PAIS; o resto devolve ''.
export const bandeiraDe = (c) => {
  const s = typeof c === 'string' ? c : '';
  if (!/^[A-Z]{2}$/.test(s) || !CODIGOS_PAIS.includes(s)) return '';
  return String.fromCodePoint(...[...s].map((l) => 0x1F1E6 + l.charCodeAt(0) - 65));
};
// Normaliza (como o Mapa Mundi: minúsculas, NFD sem acento) e ainda tira pontuação e espaços repetidos.
const norm = (s) => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const APELIDOS = { eua: 'US', usa: 'US', us: 'US', 'u s a': 'US', 'u s': 'US', 'estados unidos da america': 'US', 'united states of america': 'US', 'estados unidos de america': 'US',
  uk: 'GB', 'u k': 'GB', 'reino unido': 'GB', 'great britain': 'GB', 'grã bretanha': 'GB', 'gra bretanha': 'GB', inglaterra: 'GB', england: 'GB', escocia: 'GB', scotland: 'GB',
  holanda: 'NL', holland: 'NL', 'paises baixos': 'NL', russia: 'RU', 'russian federation': 'RU', tchequia: 'CZ', 'republica tcheca': 'CZ', 'czech republic': 'CZ', 'republica checa': 'CZ', chequia: 'CZ',
  'coreia do sul': 'KR', 'south korea': 'KR', 'corea del sur': 'KR', 'coreia do norte': 'KP', 'north korea': 'KP', 'corea del norte': 'KP',
  'costa do marfim': 'CI', 'ivory coast': 'CI', 'costa de marfil': 'CI', 'birmania': 'MM', burma: 'MM', 'timor leste': 'TL', 'cabo verde': 'CV', 'cape verde': 'CV',
  'congo kinshasa': 'CD', 'rd congo': 'CD', 'republica democratica do congo': 'CD', turquia: 'TR', turkey: 'TR', 'emirados arabes': 'AE', uae: 'AE', 'suica': 'CH', 'vaticano': 'VA', 'macedonia': 'MK', 'macedonia do norte': 'MK', 'north macedonia': 'MK', 'palestina': 'PS', 'hong kong': 'HK' };
let _indice = null;
const indice = () => {
  if (_indice) return _indice;
  _indice = new Map();
  for (const lg of ['pt', 'en', 'es']) for (const c of CODIGOS_PAIS) { const k = norm(nomePaisDe(c, lg)); if (k && k !== norm(c) && !_indice.has(k)) _indice.set(k, c); }
  for (const [k, c] of Object.entries(APELIDOS)) _indice.set(norm(k), c);
  return _indice;
};
// Código ISO de 2 letras (qualquer caixa) ou nome do país em pt/en/es, com apelidos (Issue #844). Devolve o código de CODIGOS_PAIS ou null.
export const codigoDePais = (valor) => {
  const bruto = typeof valor === 'string' ? valor.trim() : '';
  if (!bruto) return null;
  if (/^[A-Za-z]{2}$/.test(bruto)) { const c = bruto.toUpperCase(); if (CODIGOS_PAIS.includes(c)) return c; }
  const k = norm(bruto);
  return indice().get(k) || null;
};
