// FlipKin · regra e medidor de senha do app (Issue #1254, decisão do Rodrigo em 09/12). Mesma regra do servidor (supabase/functions/_shared/senha.ts):
// mínimo de 12 caracteres, sem exigir composição (NIST), no máximo 72 bytes, diferente do e-mail e do nome e fora das senhas óbvias.
// A qualidade vem do zxcvbn-ts, empacotado em app/plataforma/senha/ e carregado só quando a tela de senha abre (import dinâmico, do nosso domínio,
// sem rede externa). Quatro níveis (fraca, razoável, boa, forte); criar ou trocar a senha exige "boa" ou mais. A checagem de senha vazada (HIBP)
// é só do servidor: o app nunca manda a senha nem parte dela a ninguém além da função `conta`.
export const SENHA_MIN = 12;
export const SENHA_MAX_BYTES = 72;
export const NIVEL_MIN = 2;                                  // 0 fraca, 1 razoável, 2 boa, 3 forte
export const NIVEIS = ['fraca', 'razoavel', 'boa', 'forte'];
const ARQUIVO = { pt: 'zxcvbn-pt-br', en: 'zxcvbn-en', es: 'zxcvbn-es-es' };
const OBVIAS = ['senha', 'password', 'contraseña', 'contrasena', 'flipkin', 'qwerty', 'asdfgh', 'abcdef', '123456', '654321', 'abc123', 'iloveyou', 'admin', 'welcome', 'bemvindo'];
const normal = (s) => String(s || '').normalize('NFKC').toLowerCase().replace(/\s+/g, '');

// Regras que não dependem de biblioteca (iguais às do servidor). Devolve o motivo ou null.
export function conferirSenha(senha, dados = {}) {
  if (typeof senha !== 'string' || [...senha].length < SENHA_MIN) return 'curta';
  if (new TextEncoder().encode(senha).length > SENHA_MAX_BYTES) return 'longa';
  const s = normal(senha);
  const email = normal(dados.email), usuario = email.split('@')[0];
  if (email && (s === email || (usuario.length >= 4 && s.includes(usuario) && s.length - usuario.length < 6))) return 'igual_email';
  const nome = normal(dados.nome);
  if (nome.length >= 3 && (s === nome || (s.includes(nome) && s.length - nome.length < 6))) return 'igual_nome';
  if (new Set(s).size <= 3) return 'comum';
  let resto = s;
  for (const o of OBVIAS) resto = resto.split(o).join('');
  if (resto.replace(/[0-9!@#$%&*._-]/g, '').length < 4) return 'comum';
  return null;
}

// Carrega o motor da língua da tela (uma vez por língua; a promessa fica guardada). `importar` entra como argumento para testar sem navegador.
const motores = new Map();
export function carregarMotor(lingua, importar = (a) => import(/* @vite-ignore */ new URL(`../senha/${a}.min.mjs`, import.meta.url).href)) {
  const arq = ARQUIVO[lingua] || ARQUIVO.en;
  if (!motores.has(arq)) {
    const p = importar(arq).then((m) => m.criar());
    p.catch(() => motores.delete(arq));                      // falhou (offline, arquivo velho): a próxima abertura tenta de novo
    motores.set(arq, p);
  }
  return motores.get(arq);
}
export const esquecerMotores = () => motores.clear();

// zxcvbn dá 0 a 4; os quatro níveis do app: 0-1 fraca, 2 razoável, 3 boa, 4 forte.
export const nivelDe = (pontos) => (pontos >= 4 ? 3 : pontos === 3 ? 2 : pontos === 2 ? 1 : 0);

// Avalia uma senha. `motor` pode ser null (ainda carregando ou sem arquivo): sem motor só vale a regra mínima e ok é false (não libera "criar" sem medir).
// Devolve { erro, nivel, ok, medido }. `dados` = { email, nome } (ficam de fora da senha e entram como palavras conhecidas).
export function avaliarSenha(senha, dados = {}, motor = null) {
  const erro = conferirSenha(senha, dados);
  if (!motor) return { erro, nivel: 0, ok: false, medido: false };
  const extra = [dados.email, dados.nome, ...String(dados.email || '').split(/[@.]/), ...String(dados.nome || '').split(/\s+/)].filter((x) => x && x.length >= 3);
  const r = motor.check(String(senha || '').slice(0, 100), extra);
  const nivel = nivelDe(r.score);
  return { erro, nivel, ok: !erro && nivel >= NIVEL_MIN, medido: true };
}

// Texto do medidor: a chave de textos para o nível (ou para o erro), a classe de cor e o ícone. Sempre há texto e ícone (nunca só cor).
// Tons: neutro, ruim (vermelho: curta ou erro), medio (âmbar: razoável, sem gritar erro) e bom (verde). `vermelho` manda a borda e o aria-invalid.
export function resumoSenha(av, senha) {
  if (!senha) return { chave: 'app.senha.vazia', nivel: null, tom: 'neutro', icone: '', vermelho: false };
  if (av.erro === 'curta') return { chave: 'app.senha.faltam', nivel: 0, tom: 'ruim', icone: '✕', vermelho: true, n: Math.max(1, SENHA_MIN - [...senha].length) };
  if (av.erro) return { chave: 'app.senha.erro_' + av.erro, nivel: 0, tom: 'ruim', icone: '✕', vermelho: true };
  if (!av.medido) return { chave: 'app.senha.medindo', nivel: null, tom: 'neutro', icone: '', vermelho: false };
  const tom = av.ok ? 'bom' : av.nivel === 1 ? 'medio' : 'ruim';
  return { chave: 'app.senha.nivel_' + NIVEIS[av.nivel], nivel: av.nivel, tom, icone: tom === 'bom' ? '✓' : tom === 'medio' ? '!' : '✕', vermelho: false };
}

// Erros do servidor (função conta) para a chave de texto.
export const chaveErroServidor = (codigo) => ({ curta: 'app.senha.erro_curta', longa: 'app.senha.erro_longa', igual_email: 'app.senha.erro_igual_email', igual_nome: 'app.senha.erro_igual_nome', comum: 'app.senha.erro_comum', vazada: 'app.senha.erro_vazada', limite: 'app.senha.erro_limite', senha_atual: 'app.senha.erro_atual_pedir', senha_atual_errada: 'app.senha.erro_atual_errada', rede: 'app.banco.falhou' }[codigo] || 'app.senha.erro_geral');
