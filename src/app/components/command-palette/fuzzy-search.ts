/**
 * Busca aproximada (fuzzy) bem simples, sem bibliotecas.
 *
 * Cada palavra digitada precisa aparecer no item. A pontuação favorece:
 *   1. começo do título  >  2. começo de uma palavra do título  >  3. qualquer parte do título
 *   4. palavras-chave    >  5. letras na ordem certa, mesmo faltando algumas ("plywrght"),
 *      valendo mais quando a palavra parecida está no título
 * Itens com pontuação maior aparecem primeiro.
 */

/** Minúsculas e sem acentos: "Acessibilidade" e "acessibilidade" viram a mesma coisa. */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** true se todas as letras de `needle` aparecem em `word`, na mesma ordem. */
export function isSubsequence(needle: string, word: string): boolean {
  let position = 0;
  for (const char of word) {
    if (char === needle[position]) position++;
    if (position === needle.length) return true;
  }
  return false;
}

/** Aceita "letras faltando" só quando o termo cobre boa parte da palavra (evita falsos positivos). */
function fuzzyWordMatch(token: string, text: string): boolean {
  if (token.length < 3) return false;
  return text
    .split(/[^a-z0-9]+/)
    .some((word) => word.length > 0 && token.length >= word.length * 0.6 && isSubsequence(token, word));
}

/** Pontua o quanto `query` combina com o item. 0 significa "não combina". */
export function scoreMatch(query: string, label: string, keywords: string[] = []): number {
  const tokens = normalize(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return 1;

  const title = normalize(label);
  const haystack = `${title} ${normalize(keywords.join(' '))}`;
  let score = 0;

  for (const token of tokens) {
    if (title.startsWith(token)) score += 100;
    else if (new RegExp(`(^|[^a-z0-9])${escapeRegExp(token)}`).test(title)) score += 80;
    else if (title.includes(token)) score += 60;
    else if (haystack.includes(token)) score += 40;
    else if (fuzzyWordMatch(token, title)) score += 25;
    else if (fuzzyWordMatch(token, haystack)) score += 15;
    else return 0;
  }

  return score;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
