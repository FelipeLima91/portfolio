import { Component, signal } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';
import { CONTACT_EMAIL, SOCIAL_LINKS, SocialLink } from './contato.data';

@Component({
  selector: 'app-contato',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './contato.html',
  styleUrl: './contato.scss',
})
export class ContatoComponent {
  get email(): string {
    return CONTACT_EMAIL;
  }

  copied = signal<boolean>(false);

  // Getters (em vez de "readonly x = CONSTANTE"): os dados são lidos só na hora de
  // desenhar a tela. No empacotamento dos testes (Vitest), este arquivo de dados é
  // compartilhado com a paleta de comandos e podia ainda não estar inicializado
  // quando o componente era criado.
  get socialLinks(): SocialLink[] {
    return SOCIAL_LINKS;
  }

  async copyEmail(): Promise<void> {
    if (typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(this.email);
      this.copied.set(true);
      setTimeout(() => {
        this.copied.set(false);
      }, 2200);
    } catch {
      this.copied.set(false);
    }
  }
}
