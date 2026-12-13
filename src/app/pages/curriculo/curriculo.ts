import { Component, inject } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';
import { AnalyticsService } from '../../services/analytics/analytics.service';
import {
  CV_URL,
  CareerHighlight,
  HIGHLIGHTS,
  SKILL_GROUPS,
  SkillGroup,
} from './curriculo.data';

@Component({
  selector: 'app-curriculo',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './curriculo.html',
  styleUrl: './curriculo.scss',
})
export class CurriculoComponent {
  private readonly analytics = inject(AnalyticsService);

  // Getters (em vez de "readonly x = CONSTANTE"): os dados são lidos só na hora de
  // desenhar a tela. No empacotamento dos testes (Vitest), este arquivo de dados é
  // compartilhado com a paleta de comandos e podia ainda não estar inicializado
  // quando o componente era criado.
  get cvUrl(): string {
    return CV_URL;
  }

  get highlights(): CareerHighlight[] {
    return HIGHLIGHTS;
  }

  get skillGroups(): SkillGroup[] {
    return SKILL_GROUPS;
  }

  onCvClick(): void {
    this.analytics.track('cv_view_click', {
      link_url: this.cvUrl,
      location: 'curriculo',
    });
  }
}
