import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';
import { ProjectClickElement } from '../../services/analytics/analytics.events';
import { AnalyticsService } from '../../services/analytics/analytics.service';
import { PROJECTS, Project, projectAnchorId } from './projetos.data';

@Component({
  selector: 'app-projetos',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './projetos.html',
  styleUrl: './projetos.scss',
})
export class ProjetosComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly analytics = inject(AnalyticsService);

  // Getter (em vez de "readonly x = CONSTANTE"): os dados são lidos só na hora de
  // desenhar a tela. No empacotamento dos testes (Vitest), este arquivo de dados é
  // compartilhado com a paleta de comandos e podia ainda não estar inicializado
  // quando o componente era criado.
  get projects(): Project[] {
    return PROJECTS;
  }

  readonly anchorId = projectAnchorId;

  constructor() {
    // afterNextRender: roda só no navegador, depois que os cards existem na tela.
    afterNextRender(() => this.setupStackEffect());
  }

  /** "01", "02"... */
  indexLabel(index: number): string {
    return String(index + 1).padStart(2, '0');
  }

  onProjectClick(project: Project, index: number, element: ProjectClickElement): void {
    this.analytics.track('project_click', {
      project_title: project.title,
      project_category: project.category,
      link_url: project.link,
      position: index + 1,
      element,
    });
  }

  /**
   * Teclado: se o foco entrar num card que está coberto pelos de cima da pilha,
   * rolamos a página até a posição em que ele aparece inteiro.
   */
  revealCard(index: number): void {
    const cards = this.cards();
    const card = cards[index];
    const next = cards[index + 1];
    if (!card || !next) return;

    const isCovered = next.getBoundingClientRect().top < card.getBoundingClientRect().bottom - 1;
    if (isCovered) {
      // "instant": pula direto (sem a rolagem suave do site), para o card já aparecer inteiro.
      window.scrollTo({ top: this.naturalTop(index) - this.stickyTop(card), behavior: 'instant' });
    }
  }

  /** Onde o card gruda (lido do CSS, que muda no celular). */
  private stickyTop(card: HTMLElement): number {
    return parseFloat(getComputedStyle(card).top) || 0;
  }

  private cards(): HTMLElement[] {
    return Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('.project-card'));
  }

  /** Posição do card na página "antes de grudar" (soma das alturas dos anteriores). */
  private naturalTop(index: number): number {
    const cards = this.cards();
    const stack = cards[0].parentElement as HTMLElement;
    let top = stack.getBoundingClientRect().top + window.scrollY;
    for (let i = 0; i < index; i++) {
      top += cards[i].offsetHeight + parseFloat(getComputedStyle(cards[i]).marginBottom);
    }
    return top;
  }

  /**
   * Efeito de "baralho": quanto mais o próximo card cobre o atual, mais o atual
   * encolhe e escurece. O cálculo vira a variável CSS --shrink (de 0 a 1).
   */
  private setupStackEffect(): void {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const update = (): void => {
      frame = 0;
      const cards = this.cards();
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const current = card.getBoundingClientRect();
        const covered = (current.bottom - next.getBoundingClientRect().top) / current.height;
        card.style.setProperty('--shrink', String(Math.min(1, Math.max(0, covered))));
      });
    };
    // requestAnimationFrame: no máximo um cálculo por quadro, mesmo rolando rápido.
    const onScroll = (): void => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    });
  }
}
