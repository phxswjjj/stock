import { Injectable, signal } from '@angular/core';

const storageKey = 'tw-favorite-quotes';
const portfolioStorageKey = 'tw-favorite-portfolios';

export interface FavoriteQuote {
  code: string;
  portfolioIds: string[];
}

export interface FavoritePortfolio {
  id: string;
  name: string;
}

@Injectable({ providedIn: 'root' })
export class FavoriteQuotesService {
  private readonly favorites = signal<ReadonlyMap<string, FavoriteQuote>>(this.read());
  private readonly portfolios = signal<FavoritePortfolio[]>(this.readPortfolios());

  list(): readonly FavoriteQuote[] {
    return [...this.favorites().values()];
  }

  listPortfolios(): readonly FavoritePortfolio[] {
    return this.portfolios();
  }

  reloadFromStorage(): void {
    this.favorites.set(this.read());
    this.portfolios.set(this.readPortfolios());
  }

  getOrCreatePortfolio(name: string): FavoritePortfolio {
    const normalizedName = name.trim();
    if (normalizedName.toLocaleLowerCase() === '未分類') {
      return { id: 'uncategorized', name: '未分類' };
    }
    const existing = this.portfolios().find(portfolio =>
      portfolio.name.toLocaleLowerCase() === normalizedName.toLocaleLowerCase());
    if (existing) return existing;
    const portfolio = { id: `portfolio-${crypto.randomUUID()}`, name: normalizedName };
    const next = [...this.portfolios(), portfolio];
    this.portfolios.set(next);
    try {
      localStorage.setItem(portfolioStorageKey, JSON.stringify(next));
    } catch {
      return portfolio;
    }
    return portfolio;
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

  addToPortfolio(code: string, portfolioId: string): void {
    if (portfolioId === 'uncategorized') {
      this.setPortfolios(code, []);
      return;
    }
    this.setPortfolios(code, [...this.portfolioIds(code), portfolioId]);
  }

  mergePortfolios(sourceId: string, targetId: string): void {
    if (sourceId === targetId || sourceId === 'uncategorized') return;
    if (!this.portfolios().some(portfolio => portfolio.id === sourceId)) return;
    if (targetId !== 'uncategorized' && !this.portfolios().some(portfolio => portfolio.id === targetId)) return;

    const nextFavorites = new Map(this.favorites());
    for (const [code, favorite] of nextFavorites) {
      if (!favorite.portfolioIds.includes(sourceId)) continue;
      const portfolioIds = targetId === 'uncategorized'
        ? favorite.portfolioIds.filter(id => id !== sourceId)
        : [...new Set(favorite.portfolioIds.map(id => id === sourceId ? targetId : id))];
      nextFavorites.set(code, { ...favorite, portfolioIds });
    }
    const nextPortfolios = this.portfolios().filter(portfolio => portfolio.id !== sourceId);
    this.portfolios.set(nextPortfolios);
    this.save(nextFavorites);
    try {
      localStorage.setItem(portfolioStorageKey, JSON.stringify(nextPortfolios));
    } catch {
      return;
    }
  }

  deletePortfolio(portfolioId: string): void {
    if (portfolioId === 'uncategorized' || !this.portfolios().some(portfolio => portfolio.id === portfolioId)) return;
    const nextFavorites = new Map(this.favorites());
    for (const [code, favorite] of nextFavorites) {
      if (!favorite.portfolioIds.includes(portfolioId)) continue;
      nextFavorites.set(code, {
        ...favorite,
        portfolioIds: favorite.portfolioIds.filter(id => id !== portfolioId)
      });
    }
    const nextPortfolios = this.portfolios().filter(portfolio => portfolio.id !== portfolioId);
    this.portfolios.set(nextPortfolios);
    this.save(nextFavorites);
    try {
      localStorage.setItem(portfolioStorageKey, JSON.stringify(nextPortfolios));
    } catch {
      return;
    }
  }

  private readPortfolios(): FavoritePortfolio[] {
    const defaults: FavoritePortfolio[] = [
      { id: 'id1', name: 'demo1' },
      { id: 'id2', name: 'demo2' },
      { id: 'id3', name: 'demo3' }
    ];
    try {
      const savedPortfolios = localStorage.getItem(portfolioStorageKey);
      if (savedPortfolios === null) return defaults;
      const value: unknown = JSON.parse(savedPortfolios);
      if (!Array.isArray(value)) return defaults;
      const saved = value.filter((entry): entry is FavoritePortfolio =>
        typeof entry === 'object' && entry !== null && 'id' in entry && typeof entry.id === 'string'
        && 'name' in entry && typeof entry.name === 'string');
      const reservedIds = new Set(saved
        .filter(portfolio => portfolio.name.trim().toLocaleLowerCase() === '未分類')
        .map(portfolio => portfolio.id));
      if (reservedIds.size > 0) {
        const next = new Map(this.favorites());
        for (const [code, favorite] of next) {
          const portfolioIds = favorite.portfolioIds.filter(id => !reservedIds.has(id));
          if (portfolioIds.length !== favorite.portfolioIds.length) next.set(code, { ...favorite, portfolioIds });
        }
        this.save(next);
      }
      return saved.filter((portfolio, index) => portfolio.name.trim().toLocaleLowerCase() !== '未分類'
        && saved.findIndex(item => item.name.trim().toLocaleLowerCase()
          === portfolio.name.trim().toLocaleLowerCase()) === index);
    } catch {
      return defaults;
    }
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
