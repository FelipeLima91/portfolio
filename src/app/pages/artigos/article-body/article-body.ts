import { Component, inject, input, output, signal } from '@angular/core';
import { ArticleBlockCopyType } from '../../../services/analytics/analytics.events';
import { AnalyticsService } from '../../../services/analytics/analytics.service';
import { ArticleFigure, PublishedArticle } from '../artigos.data';
import { InlineCodePipe } from '../inline-code.pipe';

/**
 * Desenha o conteúdo de um artigo: cada bloco (parágrafo, lista, dica, código,
 * prompt para a IA ou imagem) com o seu visual. Também cuida do botão "Copiar".
 *
 * Quando a pessoa clica numa imagem, o componente só avisa o pai (output `zoom`):
 * quem abre a imagem em tela cheia é a seção de artigos.
 */
@Component({
  selector: 'app-article-body',
  standalone: true,
  imports: [InlineCodePipe],
  templateUrl: './article-body.html',
  styleUrl: './article-body.scss',
})
export class ArticleBodyComponent {
  private readonly analytics = inject(AnalyticsService);

  readonly article = input.required<PublishedArticle>();
  readonly zoom = output<ArticleFigure>();

  /** Chave do bloco copiado por último (mostra "Copiado!" por alguns segundos). */
  readonly copiedKey = signal<string | null>(null);

  async copy(
    text: string,
    key: string,
    blockType: ArticleBlockCopyType = 'code',
    blockLabel = '',
  ): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.copiedKey.set(key);
      this.analytics.track('article_code_copy', {
        article_id: this.article().id,
        block_type: blockType,
        block_label: blockLabel,
      });
      setTimeout(() => {
        if (this.copiedKey() === key) this.copiedKey.set(null);
      }, 2000);
    } catch {
      this.copiedKey.set(null);
    }
  }

  onSourceClick(): void {
    const current = this.article();
    this.analytics.track('article_source_click', {
      article_id: current.id,
      link_url: current.sourceLink,
      link_label: current.sourceLabel,
    });
  }
}
