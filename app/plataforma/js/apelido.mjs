// FlipKin · regra do nome de exibição (Issue #525), a mesma do banco (apelido_valido): estilo mIRC.
// 3 a 20 caracteres ASCII, só letras, números, _ e -, sem espaço nem acento, começando por letra ou _. Palavras reservadas não valem.
export const RESERVADOS = ['flipkin', 'admin', 'administrador', 'suporte', 'support', 'bot', 'root', 'moderador', 'mod', 'sistema', 'system', 'claude', 'anthropic', 'telegram', 'null', 'undefined'];
const FORMATO = /^[A-Za-z_][A-Za-z0-9_-]{2,19}$/;
export const apelidoValido = (s) => typeof s === 'string' && FORMATO.test(s) && !RESERVADOS.includes(s.toLowerCase());
