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
  readonly featured: PublishedArticle = FEATURED_ARTICLE;
  readonly upcomingTopics: UpcomingTopic[] = UPCOMING_TOPICS;
}
