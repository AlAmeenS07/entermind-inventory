/**
 * LIKE pattern util
 *
 * Prisma turns `contains` into SQL LIKE without escaping, where % means "anything" and _ means
 * "any one character". Escaping them makes a search for "100%" match the text "100%" only.
 */

export function escapeLikePattern(text: string): string {
  const escaped = text.replace(/[\\%_]/g, '\\$&');
  return escaped;
}
