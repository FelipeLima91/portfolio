import {
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '../../pages/contato/contato.data';
import { AnalyticsService } from '../../services/analytics/analytics.service';
import { SiteNavigationService } from '../../services/site-navigation.service';
import { ThemeService } from '../../services/theme.service';
import { CommandPaletteService } from './command-palette.service';
import { scoreMatch } from './fuzzy-search';
import {
  DEFAULT_GROUPS,
  GROUP_ORDER,
  PaletteActions,
  PaletteCommand,
  PaletteGroup,
  buildCommands,
} from './palette-commands';

interface ResultGroup {
  name: PaletteGroup;
  items: { command: PaletteCommand; index: number }[];
}

const MAX_RESULTS = 12;
const SEARCH_TRACK_DEBOUNCE_MS = 600;

/**
 * Paleta de comandos no estilo do VS Code (Ctrl+K / ⌘K).
 *
 * Acessibilidade:
 * - <dialog> nativo com showModal(): o resto da página fica inerte e o Esc fecha.
 * - Padrão "combobox" da WAI-ARIA: o foco fica no campo de busca e as setas movem
 *   a opção ativa (aria-activedescendant), que o leitor de tela anuncia.
 * - Ao fechar, o foco volta para onde estava antes.
 */
@Component({
  selector: 'app-command-palette',
  standalone: true,
  templateUrl: './command-palette.html',
  styleUrl: './command-palette.scss',
})
export class CommandPaletteComponent implements PaletteActions {
  readonly palette = inject(CommandPaletteService);
  private readonly themeService = inject(ThemeService);
  private readonly navigation = inject(SiteNavigationService);
  private readonly analytics = inject(AnalyticsService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  readonly commands: PaletteCommand[] = buildCommands(this);
  readonly query = signal<string>('');
  readonly activeIndex = signal<number>(0);
  /** Mensagem curta exibida depois de uma ação (ex: "E-mail copiado!"). */
  readonly toast = signal<string>('');

  private lastFocused: HTMLElement | null = null;
  /** false quando a paleta fecha porque um comando foi executado (o comando decide o foco). */
  private restoreFocusOnClose = true;
  private searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

  /** Resultados já filtrados, ordenados e separados por grupo. */
  readonly groups = computed<ResultGroup[]>(() => {
    const query = this.query().trim();
    const matches = query
      ? this.commands
          .map((command) => ({ command, score: scoreMatch(query, command.label, command.keywords) }))
          .filter((match) => match.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, MAX_RESULTS)
          .map((match) => match.command)
      : this.commands.filter((command) => DEFAULT_GROUPS.includes(command.group));

    let index = 0;
    const order = query ? [...new Set(matches.map((command) => command.group))] : GROUP_ORDER;
    return order
      .map((name) => ({
        name,
        items: matches.filter((command) => command.group === name).map((command) => ({ command, index: index++ })),
      }))
      .filter((group) => group.items.length > 0);
  });

  readonly flatResults = computed<PaletteCommand[]>(() =>
    this.groups().flatMap((group) => group.items.map((item) => item.command)),
  );

  readonly activeOptionId = computed<string | null>(() => {
    const active = this.flatResults()[this.activeIndex()];
    return active ? `palette-option-${active.id}` : null;
  });

  constructor() {
    // Abre/fecha o <dialog> sempre que o estado do serviço mudar
    // (ex: botão "Buscar" do menu, que fica em outro componente).
    effect(() => this.syncDialog(this.palette.isOpen()));
    this.destroyRef.onDestroy(() => this.clearSearchTimer());
  }

  /** Deixa o <dialog> aberto ou fechado conforme `open`. */
  private syncDialog(open: boolean): void {
    const dialog = this.dialog().nativeElement;
    if (open && !dialog.open) {
      this.lastFocused = document.activeElement as HTMLElement | null;
      this.query.set('');
      this.activeIndex.set(0);
      if (typeof dialog.showModal === 'function') {
        dialog.showModal(); // já foca o campo de busca (primeiro elemento focável)
      } else {
        dialog.setAttribute('open', ''); // ambientes sem suporte (ex: testes)
      }
      this.input().nativeElement.focus();
    } else if (!open && dialog.open) {
      this.clearSearchTimer();
      dialog.close?.();
      dialog.removeAttribute('open');
    }
  }

  /** Ctrl+K / ⌘K de qualquer lugar; "/" também abre, quando não se está digitando. */
  @HostListener('document:keydown', ['$event'])
  onGlobalKeydown(event: KeyboardEvent): void {
    const isShortcut = event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey);
    const target = event.target as HTMLElement | null;
    const isTyping = !!target && /^(input|textarea|select)$/i.test(target.tagName);

    if (isShortcut || (event.key === '/' && !isTyping && !this.palette.isOpen())) {
      event.preventDefault();
      const willOpen = !this.palette.isOpen();
      this.palette.toggle();
      if (willOpen) {
        this.analytics.track('command_palette_open', { trigger: 'keyboard_shortcut' });
      }
      // Abre na hora (sem esperar o próximo ciclo do Angular): quem digita rápido
      // logo depois do atalho não perde as primeiras letras.
      this.syncDialog(this.palette.isOpen());
    }
  }

  onInput(value: string): void {
    this.query.set(value);
    this.activeIndex.set(0);
    this.scheduleSearchTrack(value);
  }

  /** Setas, Enter, Home e End dentro do campo de busca. */
  onInputKeydown(event: KeyboardEvent): void {
    const total = this.flatResults().length;
    if (total === 0) return;

    const moves: Record<string, () => number> = {
      ArrowDown: () => (this.activeIndex() + 1) % total,
      ArrowUp: () => (this.activeIndex() - 1 + total) % total,
      Home: () => 0,
      End: () => total - 1,
    };

    if (moves[event.key]) {
      event.preventDefault();
      this.activeIndex.set(moves[event.key]());
      this.scrollActiveIntoView();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.execute(this.flatResults()[this.activeIndex()]);
    }
  }

  execute(command: PaletteCommand | undefined): void {
    if (!command) return;
    const hasQuery = this.query().trim().length > 0;
    this.clearSearchTimer();
    this.analytics.track('command_palette_select', {
      command_id: command.id,
      command_group: command.group,
      command_label: command.label,
      has_query: hasQuery,
    });
    // Fecha o <dialog> ANTES de rodar o comando: enquanto ele está aberto (modal),
    // o resto da página fica inerte e o comando não conseguiria mover o foco.
    this.restoreFocusOnClose = false;
    this.hideDialog();
    command.run();
  }

  /** Clique fora da caixa (no fundo escurecido) fecha a paleta. */
  onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.closePalette();
    }
  }

  /** Evento "close" do <dialog> (Esc, clique fora ou comando executado). */
  onDialogClose(): void {
    this.clearSearchTimer();
    this.palette.close();
    if (this.restoreFocusOnClose) {
      this.lastFocused?.focus?.();
    }
    this.restoreFocusOnClose = true;
  }

  closePalette(): void {
    this.hideDialog();
    if (this.restoreFocusOnClose) {
      this.lastFocused?.focus?.();
    }
  }

  private hideDialog(): void {
    this.clearSearchTimer();
    const dialog = this.dialog().nativeElement;
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    }
    dialog.removeAttribute('open');
    this.palette.close();
  }

  // ---------- Ações (PaletteActions) ----------

  // A navegação em si fica no SiteNavigationService (também usado pelo menu).

  goToSection(sectionId: string): void {
    this.navigation.goToSection(sectionId, true);
  }

  goToElement(elementId: string): void {
    this.navigation.goToElement(elementId);
  }

  openIaTab(blockId?: string): void {
    this.analytics.track('editor_tab_switch', { tab_id: 'ia', source: 'command_palette' });
    this.navigation.openIaTab(blockId);
  }

  openArticle(articleId: string): void {
    this.navigation.openArticle(articleId);
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
    this.analytics.track('theme_toggle', {
      theme: this.themeService.theme(),
      source: 'command_palette',
    });
    this.showToast(this.themeService.isDark() ? 'Modo escuro ativado' : 'Modo claro ativado');
  }

  async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      this.analytics.track('contact_email_copy', { source: 'command_palette' });
      this.showToast(`E-mail copiado: ${CONTACT_EMAIL}`);
    } catch {
      this.showToast(`E-mail: ${CONTACT_EMAIL}`);
    }
  }

  openUrl(url: string): void {
    const social = SOCIAL_LINKS.find((link) => link.url === url);
    this.analytics.track('social_link_click', {
      network: social?.name ?? 'external',
      link_url: url,
      source: 'command_palette',
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  // ---------- Auxiliares ----------

  private scheduleSearchTrack(rawValue: string): void {
    this.clearSearchTimer();
    const term = rawValue.trim();
    if (term.length < 2) {
      return;
    }

    this.searchDebounceTimer = setTimeout(() => {
      this.analytics.track('search', {
        search_term: term,
        results_count: this.flatResults().length,
      });
    }, SEARCH_TRACK_DEBOUNCE_MS);
  }

  private clearSearchTimer(): void {
    if (this.searchDebounceTimer !== null) {
      clearTimeout(this.searchDebounceTimer);
      this.searchDebounceTimer = null;
    }
  }

  private showToast(message: string): void {
    this.toast.set(message);
    setTimeout(() => this.toast.set(''), 2400);
  }

  private scrollActiveIntoView(): void {
    const id = this.activeOptionId();
    if (id) {
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'nearest' }));
    }
  }
}
