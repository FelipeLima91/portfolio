import {
  Component,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CONTACT_EMAIL } from '../../pages/contato/contato.data';
import { EditorTabsService } from '../../services/editor-tabs.service';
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
  private readonly editorTabs = inject(EditorTabsService);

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
    // Abre/fecha o <dialog> sempre que o estado do serviço mudar.
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.palette.isOpen() && !dialog.open) {
        this.lastFocused = document.activeElement as HTMLElement | null;
        this.query.set('');
        this.activeIndex.set(0);
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', ''); // navegadores/ambientes sem suporte (ex: testes)
        }
        setTimeout(() => this.input().nativeElement.focus());
      } else if (!this.palette.isOpen() && dialog.open) {
        dialog.close?.();
        dialog.removeAttribute('open');
      }
    });
  }

  /** Ctrl+K / ⌘K de qualquer lugar; "/" também abre, quando não se está digitando. */
  @HostListener('document:keydown', ['$event'])
  onGlobalKeydown(event: KeyboardEvent): void {
    const isShortcut = event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey);
    const target = event.target as HTMLElement | null;
    const isTyping = !!target && /^(input|textarea|select)$/i.test(target.tagName);

    if (isShortcut || (event.key === '/' && !isTyping && !this.palette.isOpen())) {
      event.preventDefault();
      this.palette.toggle();
    }
  }

  onInput(value: string): void {
    this.query.set(value);
    this.activeIndex.set(0);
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
    const dialog = this.dialog().nativeElement;
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    }
    dialog.removeAttribute('open');
    this.palette.close();
  }

  // ---------- Ações (PaletteActions) ----------

  goToSection(sectionId: string): void {
    if (sectionId === 'resumo') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.editorTabs.openAndFocus('resumo');
      return;
    }
    this.goToElement(sectionId);
  }

  goToElement(elementId: string): void {
    const element = document.getElementById(elementId);
    if (!element) return;
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Leva o foco junto, para o teclado continuar a partir dali.
    const focusTarget = element.querySelector<HTMLElement>('a, button, summary') ?? element;
    if (focusTarget === element && !element.hasAttribute('tabindex')) {
      element.setAttribute('tabindex', '-1');
    }
    focusTarget.focus({ preventScroll: true });
  }

  openIaTab(blockId?: string): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.editorTabs.openAndFocus('ia');
    if (!blockId) return;

    // Rola o painel da aba até a caixa escolhida (depois que a aba ficou visível).
    setTimeout(() => {
      const panel = document.getElementById('panel-ia');
      const block = document.getElementById(`ia-${blockId}`);
      if (panel && block) {
        const offset = block.getBoundingClientRect().top - panel.getBoundingClientRect().top;
        panel.scrollTo({ top: panel.scrollTop + offset - 24, behavior: 'smooth' });
      }
    });
  }

  openArticle(articleId: string): void {
    const article = document.getElementById(`artigo-${articleId}`);
    const details = article?.querySelector('details');
    if (details) details.open = true;
    article?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    article?.querySelector<HTMLElement>('summary')?.focus({ preventScroll: true });
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
    this.showToast(this.themeService.isDark() ? 'Modo escuro ativado' : 'Modo claro ativado');
  }

  async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      this.showToast(`E-mail copiado: ${CONTACT_EMAIL}`);
    } catch {
      this.showToast(`E-mail: ${CONTACT_EMAIL}`);
    }
  }

  openUrl(url: string): void {
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  // ---------- Auxiliares ----------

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
