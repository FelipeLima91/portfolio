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
import { ViewportScroller } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { CommandPaletteComponent } from './components/command-palette/command-palette';
import { CommandPaletteService } from './components/command-palette/command-palette.service';
import { SCROLL_DEPTH_THRESHOLDS, ScrollDepthPercent } from './services/analytics/analytics.config';
import { AnalyticsService } from './services/analytics/analytics.service';
import { NavigationLocation } from './services/analytics/analytics.events';
import { SiteNavigationService } from './services/site-navigation.service';
import { ThemeService } from './services/theme.service';

export type SectionId = 'resumo' | 'curriculo' | 'projetos' | 'artigos' | 'contato';

export interface NavItem {
  id: SectionId;
  label: string;
  index: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommandPaletteComponent],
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
  private readonly navigation = inject(SiteNavigationService);
  private readonly router = inject(Router);
  readonly palette = inject(CommandPaletteService);
  private readonly analytics = inject(AnalyticsService);

  /** Observador do "scroll spy" (qual seção está na tela); recriado a cada navegação. */
  private sectionObserver: IntersectionObserver | null = null;
  /** Garante que cada seção dispare `section_view` apenas uma vez por visita. */
  private readonly seenSections = new Set<SectionId>();
  /** Marcos de rolagem já enviados para a rota atual (25, 50, 75, 90%). */
  private readonly seenScrollDepths = new Set<ScrollDepthPercent>();
  private currentPagePath = '/';

  constructor() {
    // Ao rolar até uma #seção, desconta a altura do menu fixo.
    inject(ViewportScroller).setOffset([0, 84]);
  }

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
      // Devolve o foco ao botão que abriu o menu, para o teclado não "se perder".
      document.querySelector<HTMLButtonElement>('.hamburger')?.focus();
    }
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
    const isOpen = this.menuOpen();
    this.analytics.track('navigation_click', {
      target: 'mobile_menu',
      location: 'header_mobile',
      action: isOpen ? 'open' : 'close',
    });

    if (isOpen) {
      // Os links vêm antes do botão no HTML; levamos o foco para o primeiro link.
      // setTimeout espera o Angular aplicar a classe "open" (que torna o menu visível).
      setTimeout(() => document.querySelector<HTMLElement>('#primary-navigation a')?.focus());
    }
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  /** Links do menu. Funcionam na página inicial e também dentro de um artigo. */
  scrollToSection(
    sectionId: SectionId,
    event: Event,
    location: NavigationLocation = 'header_nav',
  ): void {
    event.preventDefault();
    this.closeMenu();
    this.activeSection.set(sectionId);
    this.analytics.track('navigation_click', { target: sectionId, location });
    this.navigation.goToSection(sectionId);
  }

  /** Link "IA" do menu: volta ao topo e abre a aba ia-stack.md do editor. */
  openIaTab(event: Event): void {
    event.preventDefault();
    this.closeMenu();
    this.activeSection.set('resumo');
    this.analytics.track('navigation_click', { target: 'ia_tab', location: 'header_nav' });
    this.analytics.track('editor_tab_switch', { tab_id: 'ia', source: 'header_nav' });
    this.navigation.openIaTab();
  }

  scrollToTop(event: Event, location: NavigationLocation = 'header_logo'): void {
    this.scrollToSection('resumo', event, location);
  }

  openCommandPalette(): void {
    this.analytics.track('command_palette_open', { trigger: 'header_button' });
    this.palette.open();
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
    this.analytics.track('theme_toggle', {
      theme: this.themeService.theme(),
      source: 'header_button',
    });
  }

  ngOnInit(): void {
    if (typeof window !== 'undefined' && 'scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    this.analytics.init();
    this.analytics.registerWebVitals();
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') {
      return;
    }

    window.scrollTo(0, 0);
    this.setupScrollListener();

    // A cada troca de página: registra page_view no GA4, reseta marcos de rolagem,
    // refaz o "scroll spy" (só a página inicial tem seções) e, dentro de um artigo,
    // deixa "Artigos" marcado no menu.
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.currentPagePath = event.urlAfterRedirects;
        this.seenScrollDepths.clear();

        if (!this.navigation.isHome()) {
          this.activeSection.set('artigos');
        }
        // Aguarda um ciclo para o componente da rota atualizar document.title antes do page_view.
        setTimeout(() => {
          this.analytics.trackPageView(this.currentPagePath);
          this.setupScrollSpy();
        });
      });
    this.destroyRef.onDestroy(() => this.sectionObserver?.disconnect());
  }

  private setupScrollListener(): void {
    const updateScrollState = (): void => {
      const scrollY = window.scrollY;
      this.isScrolled.set(scrollY > 16);

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      this.scrollProgress.set(progress);

      for (const threshold of SCROLL_DEPTH_THRESHOLDS) {
        if (progress >= threshold && !this.seenScrollDepths.has(threshold)) {
          this.seenScrollDepths.add(threshold);
          this.analytics.track('scroll_depth', {
            percent_scrolled: threshold,
            page_path: this.currentPagePath,
          });
        }
      }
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

    this.sectionObserver?.disconnect();
    const sections = document.querySelectorAll('section[id]');
    if (sections.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id') as SectionId | null;
            if (id) {
              this.activeSection.set(id);
              if (!this.seenSections.has(id)) {
                this.seenSections.add(id);
                this.analytics.track('section_view', { section_id: id });
              }
            }
          }
        });
      },
      {
        rootMargin: '-42% 0px -48% 0px',
      }
    );

    sections.forEach((section) => observer.observe(section));
    this.sectionObserver = observer;
  }
}
