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
