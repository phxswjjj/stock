import { Injectable, signal } from '@angular/core';

const storageKey = 'tw-favorite-quotes';

@Injectable({ providedIn: 'root' })
export class FavoriteQuotesService {
  private readonly codes = signal<ReadonlySet<string>>(this.read());

  has(code: string): boolean {
    return this.codes().has(code);
  }

  toggle(code: string): void {
    const next = new Set(this.codes());
    if (next.has(code)) next.delete(code);
    else next.add(code);
    this.codes.set(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...next]));
    } catch {
      return;
    }
  }

  private read(): Set<string> {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
      return new Set(Array.isArray(value) ? value.filter((code): code is string => typeof code === 'string') : []);
    } catch {
      return new Set();
    }
  }
}
