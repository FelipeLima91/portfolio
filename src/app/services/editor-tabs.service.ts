import { Injectable, signal } from '@angular/core';

/** Identificador de cada aba do "editor" do topo da página. */
export type EditorTabId = 'resumo' | 'ia';

/**
 * Guarda qual aba do editor está aberta.
 *
 * Por que um serviço? A aba é exibida pelo ResumoComponent, mas o menu de cima
 * (App) e o botão do topo também precisam abri-la. Um serviço `providedIn: 'root'`
 * é uma instância única compartilhada: todos leem e alteram o mesmo signal.
 */
@Injectable({
  providedIn: 'root',
})
export class EditorTabsService {
  readonly activeTab = signal<EditorTabId>('resumo');

  select(tabId: EditorTabId): void {
    this.activeTab.set(tabId);
  }

  /** Abre a aba e move o foco para o botão dela (útil para quem navega pelo teclado). */
  openAndFocus(tabId: EditorTabId): void {
    this.select(tabId);
    setTimeout(() => document.getElementById(`tab-${tabId}`)?.focus({ preventScroll: true }));
  }
}
