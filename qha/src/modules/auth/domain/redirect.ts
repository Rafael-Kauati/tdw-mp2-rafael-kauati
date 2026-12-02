/**
 * O destino pós-login vem do estado da navegação, que não é de confiança. Só se aceitam caminhos
 * internos: "//site.com" e "/\site.com" seriam lidos pelo browser como outro site (open redirect),
 * e tabs ou quebras de linha são removidas pelo parser de URLs e podem esconder o mesmo truque.
 */
export function safeRedirectPath(value: unknown, fallback = '/'): string {
  if (typeof value !== 'string') return fallback;
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback;
  if (hasControlCharacter(value)) return fallback;
  return value;
}

/**
 * Equivalente a /[\u0000-\u001f\u007f]/.test(value), mas sem caracteres de controlo literais na
 * regex: o ESLint (regra no-control-regex) bloqueia-os por serem, na maioria dos casos, um erro
 * de escrita. Aqui são intencionais, por isso evita-se a regra em vez de a desligar.
 */
function hasControlCharacter(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}