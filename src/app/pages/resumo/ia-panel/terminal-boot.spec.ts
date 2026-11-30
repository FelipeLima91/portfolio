import { BOOT_INSTALL_LINES, detectShellOs, shellPrompt } from './terminal-boot';

const toText = (line: { text: string }[]): string => line.map((part) => part.text).join('');

describe('terminal-boot', () => {
  it('should detect the visitor operating system from the user agent', () => {
    expect(detectShellOs('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows');
    expect(detectShellOs('Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5)')).toBe('mac');
    expect(detectShellOs('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe('mac');
    expect(detectShellOs('Mozilla/5.0 (X11; Linux x86_64)')).toBe('linux');
    expect(detectShellOs('')).toBe('linux');
  });

  it('should use the default prompt of each shell', () => {
    expect(toText(shellPrompt('linux'))).toBe('felipe@portfolio:~/ia-stack$ ');
    expect(toText(shellPrompt('mac'))).toBe('felipe@MacBook-Pro ia-stack % ');
    expect(toText(shellPrompt('windows'))).toBe('PS C:\\Users\\felipe\\ia-stack> ');
  });

  it('should end the install log with 0 vulnerabilities', () => {
    const text = BOOT_INSTALL_LINES.map(toText).join('\n');
    expect(text).toContain('found 0 vulnerabilities');
  });
});
