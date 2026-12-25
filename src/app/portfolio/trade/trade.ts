export interface Trade {
  id: string;
  date: string;
  amount: number;
  shares: number;
  note: string;
}

export type TradeInput = Omit<Trade, 'id'>;
