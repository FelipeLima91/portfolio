import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';
import { AnalyticsService } from '../../services/analytics/analytics.service';
import {
  PUBLISHED_ARTICLES,
  PublishedArticle,
  UPCOMING_TOPICS,
  UpcomingTopic,
} from './artigos.data';

@Component({
  selector: 'app-artigos',
  standalone: true,
  imports: [RevealOnScrollDirective, RouterLink],
  templateUrl: './artigos.html',
  styleUrl: './artigos.scss',
})
export class ArtigosComponent {
  private readonly analytics = inject(AnalyticsService);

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

  onArticleClick(article: PublishedArticle): void {
    this.analytics.track('article_card_click', {
      article_id: article.id,
      article_title: article.title,
      article_topic: article.topic,
      source: 'artigos_list',
    });
  }
}
