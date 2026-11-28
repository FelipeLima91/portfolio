import {
  AfterViewInit,
  Component,
  DestroyRef,
  HostListener,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';
import { CurriculoComponent } from './pages/curriculo/curriculo';
import { ProjetosComponent } from './pages/projetos/projetos';
import { ArtigosComponent } from './pages/artigos/artigos';
import { ContatoComponent } from './pages/contato/contato';
import { ResumoComponent } from './pages/resumo/resumo';
import { ThemeService } from './services/theme.service';

export type SectionId = 'resumo' | 'curriculo' | 'projetos' | 'artigos' | 'contato';

export interface NavItem {
  id: SectionId;
  label: string;
  index: string;
}

@Component({
  selector: 'app-root',
  imports: [
    CurriculoComponent,
    ProjetosComponent,
    ArtigosComponent,
    ContatoComponent,
    ResumoComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-6px)' }),
        animate('500ms cubic-bezier(0.22, 1, 0.36, 1)', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
  ],
})
export class App implements AfterViewInit, OnInit {
  private readonly destroyRef = inject(DestroyRef);
  readonly themeService = inject(ThemeService);

  readonly navItems: NavItem[] = [
    { id: 'curriculo', label: 'Currículo', index: '01' },
    { id: 'projetos', label: 'Projetos', index: '02' },
    { id: 'artigos', label: 'Artigos', index: '03' },
    { id: 'contato', label: 'Contato', index: '04' },
  ];

  readonly currentYear = new Date().getFullYear();

  activeSection = signal<SectionId>('resumo');
  menuOpen = signal<boolean>(false);
  isScrolled = signal<boolean>(false);
  scrollProgress = signal<number>(0);

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.menuOpen()) {
      this.closeMenu();
    }
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  scrollToSection(sectionId: SectionId, event: Event): void {
    event.preventDefault();
    this.closeMenu();
    this.activeSection.set(sectionId);

    if (sectionId === 'resumo') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const targetElement = document.getElementById(sectionId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  scrollToTop(event: Event): void {
    this.scrollToSection('resumo', event);
  }

  ngOnInit(): void {
    if (typeof window !== 'undefined' && 'scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') {
      return;
    }

    window.scrollTo(0, 0);
    this.setupScrollSpy();
    this.setupScrollListener();
  }

  private setupScrollListener(): void {
    const updateScrollState = (): void => {
      const scrollY = window.scrollY;
      this.isScrolled.set(scrollY > 16);

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      this.scrollProgress.set(progress);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('scroll', updateScrollState);
    });
  }

  private setupScrollSpy(): void {
    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    const sections = document.querySelectorAll('section[id]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id') as SectionId | null;
            if (id) {
              this.activeSection.set(id);
            }
          }
        });
      },
      {
        rootMargin: '-42% 0px -48% 0px',
      }
    );

    sections.forEach((section) => observer.observe(section));
    this.destroyRef.onDestroy(() => observer.disconnect());
  }
}
