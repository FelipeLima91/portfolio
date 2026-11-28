import { Component } from '@angular/core';
import { AsciiLine, renderSection } from './ascii-art';
import { IA_BANNER, IA_PIPELINE, IA_SECTIONS } from './ia-stack.data';

/** Uma caixa já desenhada, pronta para o template. */
interface RenderedBlock {
  id: string;
  /** Texto lido por leitores de tela no lugar da arte ASCII. */
  label: string;
  lines: AsciiLine[];
}

/**
 * Painel da aba "ia-stack.md": mostra as ferramentas de IA em arte ASCII.
 *
 * As linhas são calculadas uma única vez (campos `readonly`), já que o
 * conteúdo é estático — não há necessidade de signals ou recálculo.
 */
@Component({
  selector: 'app-ia-panel',
  standalone: true,
  templateUrl: './ia-panel.html',
  styleUrl: './ia-panel.scss',
})
export class IaPanelComponent {
  readonly banner: AsciiLine[] = IA_BANNER;
  readonly pipeline: AsciiLine = IA_PIPELINE;

  readonly blocks: RenderedBlock[] = IA_SECTIONS.map((section) => ({
    id: section.id,
    label: `${section.title}: ${section.items
      .map((item) => `${item.name} (${item.badge}) — ${item.description}`)
      .join(' ')}`,
    lines: renderSection(section),
  }));
}
