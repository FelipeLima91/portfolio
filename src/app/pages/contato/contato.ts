import { Component, signal } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';

export interface SocialLink {
  name: string;
  handle: string;
  url: string;
  icon: string;
  external: boolean;
}

@Component({
  selector: 'app-contato',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './contato.html',
  styleUrl: './contato.scss',
})
export class ContatoComponent {
  readonly email = 'felipaao@gmail.com';
  copied = signal<boolean>(false);

  readonly socialLinks: SocialLink[] = [
    {
      name: 'GitHub',
      handle: '@FelipeLima91',
      url: 'https://github.com/FelipeLima91',
      icon: 'pi pi-github',
      external: true,
    },
    {
      name: 'LinkedIn',
      handle: '/in/felipe-lima-de-oliveira',
      url: 'https://www.linkedin.com/in/felipe-lima-de-oliveira/',
      icon: 'pi pi-linkedin',
      external: true,
    },
    {
      name: 'WhatsApp',
      handle: 'Mensagem direta',
      url: 'https://wa.me/5511985087383',
      icon: 'pi pi-whatsapp',
      external: true,
    },
    {
      name: 'E-mail',
      handle: 'felipaao@gmail.com',
      url: 'mailto:felipaao@gmail.com',
      icon: 'pi pi-envelope',
      external: false,
    },
  ];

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
