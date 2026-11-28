import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';
import {
  ArticleFigure,
  PUBLISHED_ARTICLES,
  PublishedArticle,
  UPCOMING_TOPICS,
  UpcomingTopic,
} from './artigos.data';
import { ArticleBodyComponent } from './article-body/article-body';

@Component({
  selector: 'app-artigos',
  standalone: true,
  imports: [RevealOnScrollDirective, ArticleBodyComponent],
  templateUrl: './artigos.html',
  styleUrl: './artigos.scss',
})
export class ArtigosComponent {
  // Getters (em vez de "readonly x = CONSTANTE"): os dados são lidos só na hora de
  // desenhar a tela. No empacotamento dos testes (Vitest), este arquivo de dados é
  // compartilhado com a paleta de comandos e podia ainda não estar inicializado
  // quando o componente era criado.
  get articles(): PublishedArticle[] {
    return PUBLISHED_ARTICLES;
  }

  get upcomingTopics(): UpcomingTopic[] {
    return UPCOMING_TOPICS;
  }

  // ---------- Imagem ampliada ("lightbox") ----------

  private readonly lightbox = viewChild.required<ElementRef<HTMLDialogElement>>('lightbox');

  /** Imagem aberta em tela cheia (null = fechada). */
  readonly zoomed = signal<ArticleFigure | null>(null);

  openImage(figure: ArticleFigure): void {
    this.zoomed.set(figure);
    const dialog = this.lightbox().nativeElement;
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
    const dialog = this.lightbox().nativeElement;
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    }
    dialog.removeAttribute('open');
    this.zoomed.set(null);
  }

  /** Clique no fundo escuro (fora da imagem) também fecha. */
  onLightboxClick(event: MouseEvent): void {
    if (event.target === this.lightbox().nativeElement) {
      this.closeImage();
    }
  }
}
