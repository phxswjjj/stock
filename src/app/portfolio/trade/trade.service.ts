import { Injectable } from '@angular/core';
import { Trade, TradeInput } from './trade';

const storageKey = 'tw-stock-trades';

@Injectable({ providedIn: 'root' })
export class TradeService {
  list(code: string): Trade[] {
    return this.read()[code] ?? [];
  }

  add(code: string, input: TradeInput): void {
    const trades = this.read();
    trades[code] = [{ ...input, id: crypto.randomUUID() }, ...(trades[code] ?? [])];
    this.save(trades);
  }

  update(code: string, id: string, input: TradeInput): void {
    const trades = this.read();
    trades[code] = (trades[code] ?? []).map(trade => trade.id === id ? { ...input, id } : trade);
    this.save(trades);
  }

  remove(code: string, id: string): void {
    const trades = this.read();
    trades[code] = (trades[code] ?? []).filter(trade => trade.id !== id);
    this.save(trades);
  }

  private read(): Record<string, Trade[]> {
    const result: Record<string, Trade[]> = Object.create(null);
    const raw = localStorage.getItem(storageKey);
    if (raw === null) return result;
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      throw new Error('交易明細格式錯誤');
    }
    for (const [code, entries] of Object.entries(value)) {
      if (!Array.isArray(entries)) throw new Error('交易明細格式錯誤');
      if (!entries.every((entry): entry is Trade =>
        typeof entry === 'object' && entry !== null
        && typeof entry.id === 'string' && typeof entry.date === 'string'
        && typeof entry.amount === 'number' && Number.isFinite(entry.amount) && entry.amount >= 0
        && typeof entry.shares === 'number' && Number.isSafeInteger(entry.shares) && entry.shares > 0
        && typeof entry.note === 'string')) {
        throw new Error('交易明細格式錯誤');
      }
      result[code] = entries;
    }
    return result;
  }

  private save(trades: Record<string, Trade[]>): void {
    localStorage.setItem(storageKey, JSON.stringify(trades));
  }
}
