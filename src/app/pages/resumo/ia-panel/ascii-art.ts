/**
 * Utilitários para desenhar "caixas" de terminal com bordas arredondadas
 * (╭ ─ ╮ │ ╰ ╯), no mesmo padrão visual do Claude Code CLI.
 *
 * Por que gerar via código em vez de escrever a arte à mão no HTML?
 * - O alinhamento das bordas é calculado automaticamente (padding), então
 *   editar um texto nunca "quebra" a caixa.
 * - Cada pedaço de texto carrega um `tone` (cor), permitindo um visual de
 *   syntax highlight sem misturar estilo com conteúdo.
 * - Funções puras são fáceis de testar (veja `ascii-art.spec.ts`).
 */

/** Tons de cor disponíveis — mapeados para classes CSS no componente. */
export type AsciiTone =
  | 'default'
  | 'muted'
  | 'accent'
  | 'keyword'
  | 'string'
  | 'comment'
  | 'ok'
  /** Símbolo ✻ — ocupa exatamente 1 coluna via CSS, mesmo vindo de outra fonte. */
  | 'spark'
  /** Cursor piscando do campo de input. */
  | 'cursor';

/** Um trecho de texto com uma cor. */
export interface AsciiSegment {
  text: string;
  tone: AsciiTone;
}

/** Uma linha é uma sequência de trechos coloridos. */
export type AsciiLine = AsciiSegment[];

/** Uma ferramenta/competência exibida dentro de uma caixa. */
export interface AsciiItem {
  name: string;
  /** Selo exibido à direita do nome, ex: "usar", "criar". */
  badge: string;
  description: string;
  /** Mini desenho opcional (uma linha colorida por item), exibido após a descrição. */
  diagram?: AsciiLine[];
  tags: string[];
}

/** Uma caixa com título e itens. */
export interface AsciiSection {
  id: string;
  title: string;
  items: AsciiItem[];
}

/** Largura total de cada caixa (em caracteres), incluindo as bordas. */
export const BOX_WIDTH = 50;

/** Espaço útil dentro da caixa: largura menos "│ " e " │". */
export const INNER_WIDTH = BOX_WIDTH - 4;

export function seg(text: string, tone: AsciiTone = 'default'): AsciiSegment {
  return { text, tone };
}

/** Quantidade de caracteres visíveis em uma linha. */
export function lineLength(line: AsciiLine): number {
  return line.reduce((total, segment) => total + segment.text.length, 0);
}

/**
 * Quebra um texto em linhas de no máximo `maxLength` caracteres,
 * sem cortar palavras no meio.
 */
export function wrapText(text: string, maxLength: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxLength) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
      }
      current = word;
    }
  }

  if (current) {
    lines.push(current);
  }

  return lines;
}

/** `╭─── titulo ────────╮` (sem título: `╭──────────╮`). */
export function boxTop(title?: string): AsciiLine {
  if (!title) {
    return [seg(`╭${'─'.repeat(BOX_WIDTH - 2)}╮`, 'muted')];
  }
  const prefix = '╭─── ';
  const fill = BOX_WIDTH - prefix.length - title.length - 2;
  return [
    seg(prefix, 'muted'),
    seg(title, 'accent'),
    seg(` ${'─'.repeat(Math.max(0, fill))}╮`, 'muted'),
  ];
}

/** `╰──────────────────────────────╯` */
export function boxBottom(): AsciiLine {
  return [seg(`╰${'─'.repeat(BOX_WIDTH - 2)}╯`, 'muted')];
}

/** `│ conteúdo                      │` — completa com espaços até a borda. */
export function boxRow(content: AsciiLine = []): AsciiLine {
  const padding = INNER_WIDTH - lineLength(content);
  if (padding < 0) {
    throw new Error(`Conteúdo maior que a caixa (${lineLength(content)}/${INNER_WIDTH}).`);
  }
  return [seg('│ ', 'muted'), ...content, seg(`${' '.repeat(padding)} │`, 'muted')];
}

/** Atalho: uma caixa completa (topo, linhas e base) a partir do conteúdo. */
export function box(rows: AsciiLine[], title?: string): AsciiLine[] {
  return [boxTop(title), ...rows.map((row) => boxRow(row)), boxBottom()];
}

/** Desenha um item: nome + selo à direita, descrição quebrada e tags. */
export function renderItem(item: AsciiItem): AsciiLine[] {
  const indent = '    ';
  const badge = `[${item.badge}]`;
  const nameText = `> ${item.name}`;
  const gap = INNER_WIDTH - nameText.length - badge.length;

  const lines: AsciiLine[] = [
    boxRow([seg('> ', 'accent'), seg(item.name, 'keyword'), seg(' '.repeat(gap)), seg(badge, 'ok')]),
  ];

  for (const textLine of wrapText(item.description, INNER_WIDTH - indent.length)) {
    lines.push(boxRow([seg(indent), seg(textLine, 'default')]));
  }

  for (const diagramLine of item.diagram ?? []) {
    lines.push(boxRow([seg(indent), ...diagramLine]));
  }

  const tagsText = item.tags.map((tag) => `#${tag}`).join(' ');
  for (const tagLine of wrapText(tagsText, INNER_WIDTH - indent.length)) {
    lines.push(boxRow([seg(indent), seg(tagLine, 'comment')]));
  }

  return lines;
}

/** Desenha uma caixa completa, com uma linha em branco entre os itens. */
export function renderSection(section: AsciiSection): AsciiLine[] {
  const lines: AsciiLine[] = [boxTop(section.title)];

  section.items.forEach((item, index) => {
    lines.push(...renderItem(item));
    if (index < section.items.length - 1) {
      lines.push(boxRow());
    }
  });

  lines.push(boxBottom());
  return lines;
}
