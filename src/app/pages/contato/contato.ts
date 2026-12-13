import { Component, inject, signal } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';
import { AnalyticsService } from '../../services/analytics/analytics.service';
import { CONTACT_EMAIL, SOCIAL_LINKS, SocialLink } from './contato.data';

@Component({
  selector: 'app-contato',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './contato.html',
  styleUrl: './contato.scss',
})
export class ContatoComponent {
  private readonly analytics = inject(AnalyticsService);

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
      this.analytics.track('contact_email_copy', { source: 'contato_section' });
      setTimeout(() => {
        this.copied.set(false);
      }, 2200);
    } catch {
      this.copied.set(false);
    }
  }

  onSocialClick(item: SocialLink): void {
    this.analytics.track('social_link_click', {
      network: item.name,
      link_url: item.url,
      source: 'contato_section',
    });
  }
}
