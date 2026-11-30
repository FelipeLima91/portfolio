import { AsciiLine, seg } from './ascii-art';

/**
 * Roteiro da animação de "boot" da aba ia-stack.md: um terminal digita o
 * comando que abre a CLI de IA, mostra linhas de instalação no estilo do
 * `npm install` e, no fim, libera o conteúdo do painel.
 *
 * Tudo aqui é função pura / dado estático — o componente só decide *quando*
 * mostrar cada linha. Assim dá para testar o roteiro sem lidar com timers.
 */

/** Sistemas com um prompt de terminal "padrão" diferente. */
export type ShellOs = 'linux' | 'mac' | 'windows';

/** Comando digitado no terminal. */
export const BOOT_COMMAND = 'npx ia-stack@latest';

/**
 * Descobre o sistema do visitante pelo user agent, para mostrar o prompt que
 * ele reconhece. Na dúvida (ex: celular Android), usa o prompt do Linux.
 */
export function detectShellOs(userAgent: string): ShellOs {
  if (/windows/i.test(userAgent)) {
    return 'windows';
  }
  // iPhone/iPad também usam o prompt do macOS (zsh), que é o mais familiar ali.
  if (/mac os|macintosh|iphone|ipad/i.test(userAgent)) {
    return 'mac';
  }
  return 'linux';
}

/**
 * Prompt padrão de cada sistema:
 * - Linux (bash):      felipe@portfolio:~/ia-stack$
 * - macOS (zsh):       felipe@MacBook-Pro ia-stack %
 * - Windows (PowerShell): PS C:\Users\felipe\ia-stack>
 */
export function shellPrompt(os: ShellOs): AsciiLine {
  switch (os) {
    case 'windows':
      return [seg('PS ', 'muted'), seg('C:\\Users\\felipe\\ia-stack', 'default'), seg('> ', 'muted')];
    case 'mac':
      return [seg('felipe@MacBook-Pro', 'string'), seg(' ia-stack', 'keyword'), seg(' % ', 'muted')];
    case 'linux':
      return [seg('felipe@portfolio', 'string'), seg(':', 'muted'), seg('~/ia-stack', 'keyword'), seg('$ ', 'muted')];
  }
}

/** Linhas "de instalação", exibidas uma a uma depois do comando. */
export const BOOT_INSTALL_LINES: AsciiLine[] = [
  [seg('npm ', 'muted'), seg('warn ', 'ok'), seg('exec '), seg('The following package will be installed: ', 'muted'), seg('ia-stack@latest', 'string')],
  [seg('npm ', 'muted'), seg('http ', 'keyword'), seg('fetch GET 200 ', 'muted'), seg('@anthropic-ai/claude-code'), seg(' 84ms', 'muted')],
  [seg('npm ', 'muted'), seg('http ', 'keyword'), seg('fetch GET 200 ', 'muted'), seg('@github/copilot'), seg(' 61ms', 'muted')],
  [seg('npm ', 'muted'), seg('http ', 'keyword'), seg('fetch GET 200 ', 'muted'), seg('devin-cli'), seg(' 92ms', 'muted')],
  [seg('npm ', 'muted'), seg('http ', 'keyword'), seg('fetch GET 200 ', 'muted'), seg('antigravity'), seg(' 73ms', 'muted')],
  [seg('npm ', 'muted'), seg('http ', 'keyword'), seg('fetch GET 200 ', 'muted'), seg('mcp-servers, spec-kit, playwright'), seg(' 118ms', 'muted')],
  [seg('added ', 'muted'), seg('214 packages', 'default'), seg(', and audited 215 packages in ', 'muted'), seg('1s', 'default')],
  [seg('found ', 'muted'), seg('0', 'ok'), seg(' vulnerabilities', 'muted')],
  [],
  [seg('✻', 'spark'), seg(' iniciando ', 'muted'), seg('ia-stack', 'accent'), seg('...', 'muted')],
];

/** Quadros do spinner (o mesmo estilo de "pontinhos" usado pelo npm). */
export const SPINNER_FRAMES: string[] = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

/**
 * Tempos da animação, em milissegundos. Ficam juntos para facilitar o ajuste:
 * no total, a animação inteira dura cerca de 2 segundos.
 */
export const BOOT_TIMING = {
  /** Pausa antes de começar a digitar. */
  startDelay: 250,
  /** Intervalo entre cada letra digitada. */
  perChar: 40,
  /** Pausa entre apertar "Enter" e a primeira linha de instalação. */
  afterEnter: 200,
  /** Intervalo entre cada linha de instalação. */
  perLine: 110,
  /** Pausa final antes de mostrar o conteúdo. */
  beforeReveal: 350,
} as const;
