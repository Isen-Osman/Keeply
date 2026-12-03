import { Injectable, signal } from '@angular/core';

export type ThemeName = 'keeply' | 'keeplydark';
const STORAGE_KEY = 'keeply-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  theme = signal<ThemeName>(this.initial());

  constructor() {
    this.apply(this.theme());
  }

  toggle() {
    this.setTheme(this.theme() === 'keeply' ? 'keeplydark' : 'keeply');
  }

  setTheme(theme: ThemeName) {
    this.theme.set(theme);
    this.apply(theme);
  }

  isDark() {
    return this.theme() === 'keeplydark';
  }

  private initial(): ThemeName {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (saved === 'keeply' || saved === 'keeplydark') return saved;
    const prefersDark = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'keeplydark' : 'keeply';
  }

  private apply(theme: ThemeName) {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // storage may be unavailable
    }
  }
}
