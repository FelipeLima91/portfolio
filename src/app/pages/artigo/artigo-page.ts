import {
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { ArticleBodyComponent } from '../artigos/article-body/article-body';
import { ArticleFigure, PUBLISHED_ARTICLES, PublishedArticle } from '../artigos/artigos.data';

const DEFAULT_DESCRIPTION =
  'Portfólio profissional de Felipe Lima de Oliveira. Desenvolvedor de software e Analista de Engenharia de TI com foco em front-end moderno, Angular, React, serviços AWS, observabilidade e IA aplicada à engenharia.';

/**
 * Página de um artigo (rota /artigos/:id).
 *
 * O ":id" da URL chega como input() graças ao withComponentInputBinding()
 * (veja app.config.ts). A partir dele, encontramos o artigo nos dados.
 */
@Component({
  selector: 'app-artigo-page',
  standalone: true,
  imports: [RouterLink, ArticleBodyComponent],
  templateUrl: './artigo-page.html',
  styleUrl: './artigo-page.scss',
})
export class ArticlePageComponent implements OnDestroy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  readonly id = input<string>('');

  readonly article = computed<PublishedArticle | undefined>(() =>
    PUBLISHED_ARTICLES.find((article) => article.id === this.id()),
  );

  /** Artigos vizinhos, para os links "anterior" e "próximo" no fim da página. */
  readonly previous = computed(() => this.neighbour(-1));
  readonly next = computed(() => this.neighbour(1));

  private readonly heading = viewChild<ElementRef<HTMLHeadingElement>>('heading');

  constructor() {
    effect(() => {
      const article = this.article();
      // Título da aba e descrição (usada por buscadores) mudam para os do artigo.
      this.title.setTitle(article ? `${article.title} — Felipe Lima` : 'Artigo não encontrado — Felipe Lima');
      this.meta.updateTag({ name: 'description', content: article?.summary ?? DEFAULT_DESCRIPTION });

      // Leva o foco para o título: quem usa leitor de tela "ouve" que mudou de página.
      setTimeout(() => this.heading()?.nativeElement.focus({ preventScroll: true }));
    });
  }

  ngOnDestroy(): void {
    this.meta.updateTag({ name: 'description', content: DEFAULT_DESCRIPTION });
  }

  private neighbour(step: number): PublishedArticle | undefined {
    const index = PUBLISHED_ARTICLES.findIndex((article) => article.id === this.id());
    return index === -1 ? undefined : PUBLISHED_ARTICLES[index + step];
  }

  // ---------- Imagem ampliada ("lightbox") ----------

  private readonly lightbox = viewChild<ElementRef<HTMLDialogElement>>('lightbox');

  /** Imagem aberta em tela cheia (null = fechada). */
  readonly zoomed = signal<ArticleFigure | null>(null);

  openImage(figure: ArticleFigure): void {
    this.zoomed.set(figure);
    const dialog = this.lightbox()?.nativeElement;
    if (!dialog) return;
    // <dialog> nativo: deixa o resto da página inerte, fecha com Esc e devolve o foco.
    // setTimeout espera o Angular desenhar o conteúdo, para o foco cair no botão
    // "Fechar" (autofocus) e não na janela inteira.
    setTimeout(() => {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    });
  }

  closeImage(): void {
    const dialog = this.lightbox()?.nativeElement;
    if (dialog) {
      if (typeof dialog.close === 'function' && dialog.open) dialog.close();
      dialog.removeAttribute('open');
    }
    this.zoomed.set(null);
  }

  /** Clique no fundo escuro (fora da imagem) também fecha. */
  onLightboxClick(event: MouseEvent): void {
    if (event.target === this.lightbox()?.nativeElement) {
      this.closeImage();
    }
  }
}
