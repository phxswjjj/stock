import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of } from 'rxjs';
import { MarketQuoteService } from '../../query/market-quote.service';
import { StockTrade } from './trade';
import { TradeService } from './trade.service';
import { isNonStock } from '../../query/stock-type';

@Component({
  standalone: false,
  selector: 'app-trade-history',
  templateUrl: './trade-history.component.html',
  styleUrls: ['./trade-history.component.css', '../../query/stock-code.css']
})
export class TradeHistoryComponent {
  readonly isNonStock = isNonStock;
  readonly names = toSignal(inject(MarketQuoteService).getQuotes().pipe(
    map(quotes => new Map(quotes.map(quote => [quote.code, quote.name]))),
    catchError(() => of(new Map<string, string>()))
  ), { initialValue: new Map<string, string>() });
  readonly records = signal<StockTrade[]>([]);
  readonly error = signal('');

  constructor() {
    try {
      this.records.set(inject(TradeService).listAll());
    } catch {
      this.error.set('無法讀取交易記錄，請確認瀏覽器儲存資料。');
    }
  }
}
