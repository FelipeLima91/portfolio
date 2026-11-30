import { Component, DestroyRef, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { IntroAnimationService } from '../../../services/intro-animation.service';
import { AsciiLine, renderSection } from './ascii-art';
import { BlockRun, renderBlockText, splitRuns } from './block-font';
import {
  IA_INPUT,
  IA_PIPELINE,
  IA_SECTIONS,
  IA_TIPS,
  IA_WELCOME,
  IA_WORDMARKS,
  IaWordmark,
} from './ia-stack.data';
import {
  BOOT_COMMAND,
  BOOT_INSTALL_LINES,
  BOOT_TIMING,
  SPINNER_FRAMES,
  detectShellOs,
  shellPrompt,
} from './terminal-boot';

/** Uma caixa já desenhada, pronta para o template. */
interface RenderedBlock {
  id: string;
  /** Texto lido por leitores de tela no lugar da arte ASCII. */
  label: string;
  lines: AsciiLine[];
}

/** Um letreiro grande já convertido em linhas de blocos. */
interface RenderedWordmark extends IaWordmark {
  rows: BlockRun[][];
  columns: number;
}

/**
 * Etapas da animação de abertura:
 * - idle:    esperando a aba ser aberta pela primeira vez
 * - running: terminal digitando o comando e "instalando"
 * - done:    conteúdo do painel visível
 */
type BootPhase = 'idle' | 'running' | 'done';

/**
 * Painel da aba "ia-stack.md", no padrão visual da tela inicial do Claude Code CLI.
 *
 * O conteúdo é estático, então as linhas são calculadas uma única vez
 * (campos `readonly`). Só a animação de abertura usa signals, porque ela muda
 * com o tempo.
 */
@Component({
  selector: 'app-ia-panel',
  standalone: true,
  templateUrl: './ia-panel.html',
  styleUrl: './ia-panel.scss',
})
export class IaPanelComponent {
  /** Se a aba está aberta. A animação só começa quando isso vira `true`. */
  readonly active = input<boolean>(false);

  readonly welcome: AsciiLine[] = IA_WELCOME;
  readonly tips: AsciiLine[] = IA_TIPS;
  readonly pipeline: AsciiLine = IA_PIPELINE;
  readonly input: AsciiLine[] = IA_INPUT;

  readonly wordmarks: RenderedWordmark[] = IA_WORDMARKS.map((wordmark) => {
    const rows = renderBlockText(wordmark.word);
    return { ...wordmark, rows: rows.map(splitRuns), columns: rows[0].length };
  });

  /**
   * Largura (em colunas) do maior letreiro. O CSS usa esse valor para que
   * todos os letreiros tenham o mesmo tamanho de letra e caibam na tela.
   */
  readonly wordmarkColumns: number = Math.max(...this.wordmarks.map((w) => w.columns));

  readonly blocks: RenderedBlock[] = IA_SECTIONS.map((section) => ({
    id: section.id,
    label: `${section.title}: ${section.items
      .map((item) => `${item.name} (${item.badge}) — ${item.description}`)
      .join(' ')}`,
    lines: renderSection(section),
  }));

  // ---------- Animação de abertura (terminal) ----------

  private readonly intro = inject(IntroAnimationService);

  /** Prompt do terminal no formato do sistema do visitante (Linux, macOS ou Windows). */
  readonly prompt: AsciiLine = shellPrompt(
    detectShellOs(typeof navigator === 'undefined' ? '' : navigator.userAgent),
  );

  readonly phase = signal<BootPhase>(this.shouldSkipBoot() ? 'done' : 'idle');
  /** `true` só quando o conteúdo apareceu ao fim da animação (ativa o fade-in). */
  readonly revealed = signal<boolean>(false);

  private readonly typedChars = signal<number>(0);
  readonly typedCommand = computed<string>(() => BOOT_COMMAND.slice(0, this.typedChars()));
  readonly commandSent = computed<boolean>(() => this.typedChars() >= BOOT_COMMAND.length);

  private readonly visibleLineCount = signal<number>(0);
  readonly visibleLines = computed<AsciiLine[]>(() =>
    BOOT_INSTALL_LINES.slice(0, this.visibleLineCount()),
  );
  /** O spinner aparece enquanto ainda há linhas de instalação por mostrar. */
  readonly installing = computed<boolean>(
    () => this.commandSent() && this.visibleLineCount() < BOOT_INSTALL_LINES.length,
  );

  private readonly spinnerIndex = signal<number>(0);
  readonly spinnerFrame = computed<string>(() => SPINNER_FRAMES[this.spinnerIndex()]);

  /** Timers pendentes — limpos se o componente for destruído no meio da animação. */
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private spinnerTimer?: ReturnType<typeof setInterval>;
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.timers.forEach((timer) => clearTimeout(timer));
      clearInterval(this.spinnerTimer);
    });

    // Quando a aba é aberta pela primeira vez, roda a animação.
    effect(() => {
      if (this.active() && this.phase() === 'idle') {
        // untracked: o que acontece dentro de playBoot() não deve "re-disparar" este effect.
        untracked(() => void this.playBoot());
      }
    });
  }

  /**
   * Pula a animação se ela já tocou nesta visita (ex: abriu um artigo e voltou)
   * ou se o visitante pediu menos movimento no sistema operacional.
   */
  private shouldSkipBoot(): boolean {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return prefersReducedMotion || this.intro.hasPlayed('ia');
  }

  /**
   * A sequência é escrita com async/await: cada `await this.wait(...)` é uma
   * pausa. Fica bem mais legível que vários setTimeout aninhados.
   */
  private async playBoot(): Promise<void> {
    this.phase.set('running');
    // Marca logo no início: se o visitante sair no meio, não repete ao voltar.
    this.intro.markPlayed('ia');

    await this.wait(BOOT_TIMING.startDelay);
    for (let i = 1; i <= BOOT_COMMAND.length; i++) {
      await this.wait(BOOT_TIMING.perChar);
      this.typedChars.set(i);
    }

    await this.wait(BOOT_TIMING.afterEnter);
    this.startSpinner();
    for (let i = 1; i <= BOOT_INSTALL_LINES.length; i++) {
      await this.wait(BOOT_TIMING.perLine);
      this.visibleLineCount.set(i);
    }
    clearInterval(this.spinnerTimer);

    await this.wait(BOOT_TIMING.beforeReveal);
    this.revealed.set(true);
    this.phase.set('done');
  }

  private startSpinner(): void {
    this.spinnerTimer = setInterval(() => {
      this.spinnerIndex.update((index) => (index + 1) % SPINNER_FRAMES.length);
    }, 80);
  }

  /**
   * Pausa de `ms` milissegundos. Se o componente for destruído, a Promise
   * nunca resolve — assim a sequência simplesmente para, sem erros.
   */
  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => {
      if (this.destroyed) {
        return;
      }
      const timer = setTimeout(() => {
        this.timers.delete(timer);
        resolve();
      }, ms);
      this.timers.add(timer);
    });
  }
}
