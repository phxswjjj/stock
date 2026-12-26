import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { defer, finalize, forkJoin, map, Observable, of, shareReplay, tap } from 'rxjs';

interface TpexRow {
  SecuritiesCompanyCode: string;
  CompanyName: string;
  Close: string;
  Change: string;
}

interface TwseRow {
  Code: string;
  Name: string;
  ClosingPrice: string;
  Change: string;
}

export interface MarketQuote {
  code: string;
  name: string;
  market: 'TPEX' | 'TWSE';
  price: number | null;
  change: number | null;
  changePercent: number | null;
}

interface QuoteCache {
  quotes: MarketQuote[];
  expiresAt: number;
}

const cacheKey = 'tw-market-quotes';
const cacheDuration = 10 * 60 * 1000;

export function isMarketQuote(value: unknown): value is MarketQuote {
  if (!value || typeof value !== 'object') return false;
  const quote = value as Record<string, unknown>;
  const nullableNumber = (n: unknown) => n === null || (typeof n === 'number' && Number.isFinite(n));
  return typeof quote['code'] === 'string' && typeof quote['name'] === 'string'
    && (quote['market'] === 'TPEX' || quote['market'] === 'TWSE')
    && nullableNumber(quote['price']) && nullableNumber(quote['change'])
    && nullableNumber(quote['changePercent']);
}

function parseQuoteNumber(value: string): number | null {
  const trimmed = value.trim().replace(/,/g, '');
  if (!trimmed) return null;
  const number = Number(trimmed);
  return Number.isFinite(number) ? number : null;
}

function createQuote(
  code: string, name: string, market: MarketQuote['market'],
  priceText: string, changeText: string
): MarketQuote {
  const price = parseQuoteNumber(priceText);
  const change = parseQuoteNumber(changeText);
  const previousPrice = price !== null && change !== null ? price - change : null;
  const changePercent = previousPrice !== null && previousPrice > 0 && change !== null
    ? change / previousPrice
    : null;
  return { code, name, market, price, change, changePercent };
}

@Injectable({ providedIn: 'root' })
export class MarketQuoteService {
  private inFlight?: Observable<MarketQuote[]>;

  constructor(private readonly http: HttpClient) {}

  getQuotes(): Observable<MarketQuote[]> {
    return defer(() => {
      const cached = this.readCache();
      if (cached) return of(cached);
      if (!this.inFlight) {
        this.inFlight = this.fetchQuotes().pipe(
          tap(quotes => this.writeCache(quotes)),
          finalize(() => { this.inFlight = undefined; }),
          shareReplay({ bufferSize: 1, refCount: false })
        );
      }
      return this.inFlight;
    });
  }

  private readCache(): MarketQuote[] | null {
    try {
      const raw = localStorage.getItem(cacheKey);
      if (!raw) return null;
      const cache = JSON.parse(raw) as Partial<QuoteCache> | null;
      if (!cache || typeof cache.expiresAt !== 'number' || !Number.isFinite(cache.expiresAt)
        || Date.now() >= cache.expiresAt || !Array.isArray(cache.quotes)
        || !cache.quotes.every(isMarketQuote)) return null;
      return cache.quotes;
    } catch {
      return null;
    }
  }

  private writeCache(quotes: MarketQuote[]): void {
    try {
      const cache: QuoteCache = { quotes, expiresAt: Date.now() + cacheDuration };
      localStorage.setItem(cacheKey, JSON.stringify(cache));
    } catch {
      return;
    }
  }

  private fetchQuotes(): Observable<MarketQuote[]> {
    return forkJoin({
      tpex: this.http.get<TpexRow[]>('data/TPEX.json'),
      twse: this.http.get<TwseRow[]>('data/TWSE.json')
    }).pipe(map(({ tpex, twse }) => [
      ...tpex.map(row => createQuote(
        row.SecuritiesCompanyCode, row.CompanyName, 'TPEX', row.Close, row.Change
      )),
      ...twse.map(row => createQuote(
        row.Code, row.Name, 'TWSE', row.ClosingPrice, row.Change
      ))
    ].sort((a, b) => a.code < b.code ? -1 : a.code > b.code ? 1 : 0)));
  }
}
