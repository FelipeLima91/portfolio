import { Injectable, signal } from '@angular/core';

/**
 * Controla se a paleta de comandos (Ctrl+K) está aberta.
 * Fica em um serviço porque quem abre (botão do menu, atalho de teclado)
 * não é o mesmo componente que desenha a paleta.
 */
@Injectable({
  providedIn: 'root',
})
export class CommandPaletteService {
  readonly isOpen = signal<boolean>(false);

  /** "⌘K" no Mac, "Ctrl K" no resto — como os editores mostram. */
  readonly shortcutLabel: string =
    typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform) ? '⌘K' : 'Ctrl K';

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    this.isOpen.update((open) => !open);
  }
}
