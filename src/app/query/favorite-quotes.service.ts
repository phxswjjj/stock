import { Injectable, signal } from '@angular/core';

const storageKey = 'tw-favorite-quotes';

export interface FavoriteQuote {
  code: string;
  portfolioIds: string[];
}

@Injectable({ providedIn: 'root' })
export class FavoriteQuotesService {
  private readonly favorites = signal<ReadonlyMap<string, FavoriteQuote>>(this.read());

  list(): readonly FavoriteQuote[] {
    return [...this.favorites().values()];
  }

  has(code: string): boolean {
    return this.favorites().has(code);
  }

  toggle(code: string): void {
    const next = new Map(this.favorites());
    if (next.has(code)) next.delete(code);
    else next.set(code, { code, portfolioIds: [] });
    this.save(next);
  }

  portfolioIds(code: string): readonly string[] {
    return this.favorites().get(code)?.portfolioIds ?? [];
  }

  setPortfolios(code: string, portfolioIds: readonly string[]): void {
    const favorite = this.favorites().get(code);
    if (!favorite) return;
    const next = new Map(this.favorites());
    next.set(code, { ...favorite, portfolioIds: [...new Set(portfolioIds)] });
    this.save(next);
  }

  private save(next: Map<string, FavoriteQuote>): void {
    this.favorites.set(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...next.values()]));
    } catch {
      return;
    }
  }

  private read(): Map<string, FavoriteQuote> {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
      if (!Array.isArray(value)) return new Map();
      const favorites = value.flatMap((entry: unknown): FavoriteQuote[] => {
        if (typeof entry === 'string') return [{ code: entry, portfolioIds: [] }];
        if (typeof entry !== 'object' || entry === null || !('code' in entry)
          || typeof entry.code !== 'string') return [];
        const portfolioIds = 'portfolioIds' in entry && Array.isArray(entry.portfolioIds)
          ? entry.portfolioIds.filter((id): id is string => typeof id === 'string') : [];
        return [{ code: entry.code, portfolioIds }];
      });
      return new Map(favorites.map(favorite => [favorite.code, favorite]));
    } catch {
      return new Map();
    }
  }
}
