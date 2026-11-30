import { Injectable } from '@angular/core';

/** Controla o tema claro/escuro escrevendo data-theme no <html> (persistido). */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly key = 'meteora-theme';

  constructor() {
    try {
      const saved = localStorage.getItem(this.key);
      if (saved) document.documentElement.dataset['theme'] = saved;
    } catch {
      /* localStorage indisponível — segue com o tema do sistema */
    }
  }

  toggle(): void {
    const root = document.documentElement;
    const current = root.dataset['theme'];
    const isDark = current
      ? current === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    const next = isDark ? 'light' : 'dark';
    root.dataset['theme'] = next;
    try {
      localStorage.setItem(this.key, next);
    } catch {
      /* ignora falha de persistência */
    }
  }
}
