export interface Trade {
  id: string;
  date: string;
  amount: number;
  shares: number;
  note: string;
  createdAt?: number;
}

export type TradeInput = Omit<Trade, 'id' | 'createdAt'>;

export interface StockTrade {
  code: string;
  trade: Trade;
}

export function isTrade(entry: unknown): entry is Trade {
  if (typeof entry !== 'object' || entry === null) return false;
  const trade = entry as Record<string, unknown>;
  return typeof trade['id'] === 'string' && typeof trade['date'] === 'string'
    && typeof trade['amount'] === 'number' && Number.isFinite(trade['amount']) && trade['amount'] >= 0
    && typeof trade['shares'] === 'number' && Number.isSafeInteger(trade['shares']) && trade['shares'] > 0
    && typeof trade['note'] === 'string'
    && (trade['createdAt'] === undefined || (typeof trade['createdAt'] === 'number'
      && Number.isFinite(trade['createdAt']) && trade['createdAt'] > 0));
}
