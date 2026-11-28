import { Component } from '@angular/core';
import { AsciiLine, renderSection } from './ascii-art';
import { BlockRun, renderBlockText, splitRuns } from './block-font';
import {
  IA_INPUT,
  IA_PIPELINE,
  IA_SECTIONS,
  IA_TIPS,
  IA_WELCOME,
  IA_WORDMARKS,
  IaWordmark,
} from './ia-stack.data';

/** Uma caixa já desenhada, pronta para o template. */
interface RenderedBlock {
  id: string;
  /** Texto lido por leitores de tela no lugar da arte ASCII. */
  label: string;
  lines: AsciiLine[];
}

/** Um letreiro grande já convertido em linhas de blocos. */
interface RenderedWordmark extends IaWordmark {
  rows: BlockRun[][];
  columns: number;
}

/**
 * Painel da aba "ia-stack.md", no padrão visual da tela inicial do Claude Code CLI.
 *
 * Todo o conteúdo é estático, então as linhas são calculadas uma única vez
 * (campos `readonly`) — não há necessidade de signals ou recálculo.
 */
@Component({
  selector: 'app-ia-panel',
  standalone: true,
  templateUrl: './ia-panel.html',
  styleUrl: './ia-panel.scss',
})
export class IaPanelComponent {
  readonly welcome: AsciiLine[] = IA_WELCOME;
  readonly tips: AsciiLine[] = IA_TIPS;
  readonly pipeline: AsciiLine = IA_PIPELINE;
  readonly input: AsciiLine[] = IA_INPUT;

  readonly wordmarks: RenderedWordmark[] = IA_WORDMARKS.map((wordmark) => {
    const rows = renderBlockText(wordmark.word);
    return { ...wordmark, rows: rows.map(splitRuns), columns: rows[0].length };
  });

  /**
   * Largura (em colunas) do maior letreiro. O CSS usa esse valor para que
   * todos os letreiros tenham o mesmo tamanho de letra e caibam na tela.
   */
  readonly wordmarkColumns: number = Math.max(...this.wordmarks.map((w) => w.columns));

  readonly blocks: RenderedBlock[] = IA_SECTIONS.map((section) => ({
    id: section.id,
    label: `${section.title}: ${section.items
      .map((item) => `${item.name} (${item.badge}) — ${item.description}`)
      .join(' ')}`,
    lines: renderSection(section),
  }));
}
