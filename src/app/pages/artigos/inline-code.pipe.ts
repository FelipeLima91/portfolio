import { Pipe, PipeTransform } from '@angular/core';

export interface InlineSegment {
  text: string;
  code: boolean;
}

/**
 * Divide um texto em pedaços normais e pedaços de código (entre `crases`).
 * Ex: "rode `npm test` agora" -> [texto "rode ", código "npm test", texto " agora"].
 *
 * É um pipe "puro": o Angular só recalcula quando o texto muda, não a cada
 * ciclo de detecção de mudanças.
 */
@Pipe({
  name: 'inlineCode',
  standalone: true,
})
export class InlineCodePipe implements PipeTransform {
  transform(text: string): InlineSegment[] {
    return text
      .split('`')
      .map((part, index) => ({ text: part, code: index % 2 === 1 }))
      .filter((segment) => segment.text.length > 0);
  }
}
