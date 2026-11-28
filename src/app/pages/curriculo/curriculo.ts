import { Component } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';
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
}
