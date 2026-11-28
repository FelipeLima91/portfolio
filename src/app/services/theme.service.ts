import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'portfolio-theme';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  readonly theme = signal<ThemeMode>('light');
  readonly isDark = computed(() => this.theme() === 'dark');

  constructor() {
    this.initializeTheme();
  }

  toggleTheme(): void {
    const nextTheme: ThemeMode = this.isDark() ? 'light' : 'dark';
    this.setTheme(nextTheme);
  }

  setTheme(mode: ThemeMode): void {
    this.theme.set(mode);
    this.applyThemeToDocument(mode);
    this.persistTheme(mode);
  }

  private initializeTheme(): void {
    const savedTheme = this.readSavedTheme();
    if (savedTheme) {
      this.theme.set(savedTheme);
      this.applyThemeToDocument(savedTheme);
      return;
    }

    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches;

    const initialMode: ThemeMode = prefersDark ? 'dark' : 'light';
    this.theme.set(initialMode);
    this.applyThemeToDocument(initialMode);
  }

  private applyThemeToDocument(mode: ThemeMode): void {
    const root = this.document?.documentElement;
    if (!root) {
      return;
    }

    root.setAttribute('data-theme', mode);

    const themeColorMeta = this.document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', mode === 'dark' ? '#13151b' : '#f7f5f0');
    }
  }

  private readSavedTheme(): ThemeMode | null {
    if (typeof window === 'undefined' || !('localStorage' in window)) {
      return null;
    }

    try {
      const value = window.localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  private persistTheme(mode: ThemeMode): void {
    if (typeof window === 'undefined' || !('localStorage' in window)) {
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }
}
