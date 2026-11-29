import { Component } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';
import { PROJECTS, Project, projectAnchorId } from './projetos.data';

@Component({
  selector: 'app-projetos',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './projetos.html',
  styleUrl: './projetos.scss',
})
export class ProjetosComponent {
  // Getters (em vez de "readonly x = CONSTANTE"): os dados são lidos só na hora de
  // desenhar a tela. No empacotamento dos testes (Vitest), este arquivo de dados é
  // compartilhado com a paleta de comandos e podia ainda não estar inicializado
  // quando o componente era criado.
  get projects(): Project[] {
    return PROJECTS;
  }

  readonly anchorId = projectAnchorId;

  /**
   * Padrão da grade "bento", repetido a cada 4 cards:
   * largo, estreito / estreito, largo.
   */
  isWide(index: number): boolean {
    const position = index % 4;
    return position === 0 || position === 3;
  }

  /** "01", "02"... */
  indexLabel(index: number): string {
    return String(index + 1).padStart(2, '0');
  }
}
