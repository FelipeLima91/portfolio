import { Component, inject } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';
import { EditorTabId, EditorTabsService } from '../../services/editor-tabs.service';
import { IaPanelComponent } from './ia-panel/ia-panel';

export interface EditorTab {
  id: EditorTabId;
  fileName: string;
  /** Sigla exibida antes do nome do arquivo, como nos editores de código. */
  lang?: string;
  /** Ícone do PrimeIcons exibido no lugar da sigla (ex: "pi-sparkles"). */
  icon?: string;
}

@Component({
  selector: 'app-resumo',
  standalone: true,
  imports: [RevealOnScrollDirective, IaPanelComponent],
  templateUrl: './resumo.html',
  styleUrl: './resumo.scss',
})
export class ResumoComponent {
  readonly lineNumbers: number[] = [1, 2, 3, 4, 5, 6, 7];

  readonly tabs: EditorTab[] = [
    { id: 'resumo', fileName: 'felipe-lima.ts', lang: 'TS' },
    { id: 'ia', fileName: 'ia-stack.md', icon: 'pi-sparkles' },
  ];

  private readonly editorTabs = inject(EditorTabsService);

  /** A aba ativa vem do serviço, para o menu de cima também poder trocá-la. */
  readonly activeTab = this.editorTabs.activeTab;

  selectTab(tabId: EditorTabId): void {
    this.editorTabs.select(tabId);
  }

  /** Botão "Minha stack de IA" do topo. */
  openIaTab(): void {
    this.editorTabs.openAndFocus('ia');
  }

  /**
   * Navegação por teclado recomendada pelo padrão de abas da WAI-ARIA:
   * setas esquerda/direita trocam de aba, Home/End vão para a primeira/última.
   */
  onTabKeydown(event: KeyboardEvent): void {
    const currentIndex = this.tabs.findIndex((tab) => tab.id === this.activeTab());
    const lastIndex = this.tabs.length - 1;
    let nextIndex: number;

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = currentIndex === lastIndex ? 0 : currentIndex + 1;
        break;
      case 'ArrowLeft':
        nextIndex = currentIndex === 0 ? lastIndex : currentIndex - 1;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = lastIndex;
        break;
      default:
        return;
    }

    event.preventDefault();
    const nextTab = this.tabs[nextIndex];
    this.selectTab(nextTab.id);
    document.getElementById(`tab-${nextTab.id}`)?.focus();
  }

  scrollTo(sectionId: string, event: Event): void {
    event.preventDefault();
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
