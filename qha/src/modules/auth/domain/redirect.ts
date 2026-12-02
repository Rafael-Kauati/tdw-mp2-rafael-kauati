/**
 * O destino pós-login vem do estado da navegação, que não é de confiança. Só se aceitam caminhos
 * internos: "//site.com" e "/\site.com" seriam lidos pelo browser como outro site (open redirect),
 * e tabs ou quebras de linha são removidas pelo parser de URLs e podem esconder o mesmo truque.
 */
export function safeRedirectPath(value: unknown, fallback = '/'): string {
  if (typeof value !== 'string') return fallback;
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(value)) return fallback;
  return value;
}
