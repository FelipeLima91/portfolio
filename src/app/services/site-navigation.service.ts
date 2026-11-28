import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { EditorTabsService } from './editor-tabs.service';

/**
 * Navegação do site, usada pelo menu de cima e pela busca (Ctrl+K).
 *
 * As seções (Currículo, Projetos...) ficam na página inicial. Se a pessoa está
 * lendo um artigo (/artigos/...), primeiro voltamos para "/" e só depois rolamos
 * até a seção. Centralizar isso aqui evita repetir a mesma lógica em vários lugares.
 */
@Injectable({
  providedIn: 'root',
})
export class SiteNavigationService {
  private readonly router = inject(Router);
  private readonly editorTabs = inject(EditorTabsService);

  /** true quando a rota atual é a página inicial (ignorando #fragmento e ?query). */
  isHome(): boolean {
    return this.router.url.split(/[?#]/)[0] === '/';
  }

  /** Rola até uma seção da página inicial. Com `moveFocus`, leva o foco junto. */
  goToSection(sectionId: string, moveFocus = false): void {
    this.whenHome(() => {
      if (sectionId === 'resumo') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (moveFocus) this.editorTabs.openAndFocus('resumo');
        return;
      }
      this.scrollTo(sectionId, moveFocus);
    });
  }

  /** Rola até um elemento da página inicial (card de projeto, competências...) e foca nele. */
  goToElement(elementId: string): void {
    this.whenHome(() => this.scrollTo(elementId, true));
  }

  /** Abre a aba ia-stack.md do editor e, se pedido, rola o painel até uma caixa. */
  openIaTab(blockId?: string): void {
    this.whenHome(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.editorTabs.openAndFocus('ia');
      if (!blockId) return;

      setTimeout(() => {
        const panel = document.getElementById('panel-ia');
        const block = document.getElementById(`ia-${blockId}`);
        if (panel && block) {
          const offset = block.getBoundingClientRect().top - panel.getBoundingClientRect().top;
          panel.scrollTo({ top: panel.scrollTop + offset - 24, behavior: 'smooth' });
        }
      });
    });
  }

  openArticle(articleId: string): void {
    this.router.navigate(['/artigos', articleId]);
  }

  /** Executa a ação na página inicial, navegando para lá antes, se preciso. */
  private whenHome(action: () => void): void {
    if (this.isHome()) {
      action();
      return;
    }
    // Espera a página inicial ser desenhada (e o roteador terminar a rolagem dele).
    this.router.navigateByUrl('/').then(() => setTimeout(action, 120));
  }

  private scrollTo(elementId: string, moveFocus: boolean): void {
    const element = document.getElementById(elementId);
    if (!element) return;
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (!moveFocus) return;

    const focusTarget = element.querySelector<HTMLElement>('a, button, summary') ?? element;
    if (focusTarget === element && !element.hasAttribute('tabindex')) {
      element.setAttribute('tabindex', '-1');
    }
    focusTarget.focus({ preventScroll: true });
  }
}
