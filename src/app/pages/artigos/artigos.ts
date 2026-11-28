import { Component } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';
import {
  FEATURED_ARTICLE,
  PublishedArticle,
  UPCOMING_TOPICS,
  UpcomingTopic,
} from './artigos.data';

@Component({
  selector: 'app-artigos',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './artigos.html',
  styleUrl: './artigos.scss',
})
export class ArtigosComponent {
  // Getters (em vez de "readonly x = CONSTANTE"): os dados são lidos só na hora de
  // desenhar a tela. No empacotamento dos testes (Vitest), este arquivo de dados é
  // compartilhado com a paleta de comandos e podia ainda não estar inicializado
  // quando o componente era criado.
  get featured(): PublishedArticle {
    return FEATURED_ARTICLE;
  }

  get upcomingTopics(): UpcomingTopic[] {
    return UPCOMING_TOPICS;
  }
}
