/**
 * Fonte de letras grandes no estilo "ANSI Shadow" (a mesma usada no letreiro
 * do Claude Code CLI). Cada letra tem 6 linhas: blocos cheios (█) formam a
 * letra e os traços (╗ ║ ═ ╝ ╔ ╚) desenham a "sombra".
 *
 * Só as letras usadas no portfólio estão aqui; para escrever outra palavra,
 * basta adicionar o glifo correspondente.
 */
const GLYPHS: Record<string, string[]> = {
  A: [' █████╗ ', '██╔══██╗', '███████║', '██╔══██║', '██║  ██║', '╚═╝  ╚═╝'],
  C: [' ██████╗', '██╔════╝', '██║     ', '██║     ', '╚██████╗', ' ╚═════╝'],
  D: ['██████╗ ', '██╔══██╗', '██║  ██║', '██║  ██║', '██████╔╝', '╚═════╝ '],
  E: ['███████╗', '██╔════╝', '█████╗  ', '██╔══╝  ', '███████╗', '╚══════╝'],
  G: [' ██████╗ ', '██╔════╝ ', '██║  ███╗', '██║   ██║', '╚██████╔╝', ' ╚═════╝ '],
  I: ['██╗', '██║', '██║', '██║', '██║', '╚═╝'],
  L: ['██╗     ', '██║     ', '██║     ', '██║     ', '███████╗', '╚══════╝'],
  N: ['███╗   ██╗', '████╗  ██║', '██╔██╗ ██║', '██║╚██╗██║', '██║ ╚████║', '╚═╝  ╚═══╝'],
  O: [' ██████╗ ', '██╔═══██╗', '██║   ██║', '██║   ██║', '╚██████╔╝', ' ╚═════╝ '],
  P: ['██████╗ ', '██╔══██╗', '██████╔╝', '██╔═══╝ ', '██║     ', '╚═╝     '],
  R: ['██████╗ ', '██╔══██╗', '██████╔╝', '██╔══██╗', '██║  ██║', '╚═╝  ╚═╝'],
  T: ['████████╗', '╚══██╔══╝', '   ██║   ', '   ██║   ', '   ██║   ', '   ╚═╝   '],
  U: ['██╗   ██╗', '██║   ██║', '██║   ██║', '██║   ██║', '╚██████╔╝', ' ╚═════╝ '],
  V: ['██╗   ██╗', '██║   ██║', '██║   ██║', '╚██╗ ██╔╝', ' ╚████╔╝ ', '  ╚═══╝  '],
  Y: ['██╗   ██╗', '╚██╗ ██╔╝', ' ╚████╔╝ ', '  ╚██╔╝  ', '   ██║   ', '   ╚═╝   '],
  ' ': ['   ', '   ', '   ', '   ', '   ', '   '],
};

const GLYPH_HEIGHT = 6;

/** Um trecho de uma linha do letreiro: bloco cheio ou sombra. */
export interface BlockRun {
  text: string;
  kind: 'fill' | 'shadow';
}

/** Converte uma palavra em 6 linhas de texto grande. */
export function renderBlockText(word: string): string[] {
  const rows: string[] = Array.from({ length: GLYPH_HEIGHT }, () => '');

  for (const char of word.toUpperCase()) {
    const glyph = GLYPHS[char];
    if (!glyph) {
      throw new Error(`Letra "${char}" não existe na fonte ANSI Shadow do portfólio.`);
    }
    // Garante que todas as linhas do glifo tenham a mesma largura.
    const width = Math.max(...glyph.map((row) => row.length));
    glyph.forEach((row, index) => (rows[index] += row.padEnd(width)));
  }

  return rows;
}

/**
 * Separa uma linha em trechos de "█" e de sombra, para que o CSS
 * possa colorir a letra e a sombra com tons diferentes.
 */
export function splitRuns(row: string): BlockRun[] {
  const runs: BlockRun[] = [];
  for (const char of row) {
    const kind: BlockRun['kind'] = char === '█' ? 'fill' : 'shadow';
    const last = runs[runs.length - 1];
    if (last && last.kind === kind) {
      last.text += char;
    } else {
      runs.push({ text: char, kind });
    }
  }
  return runs;
}
