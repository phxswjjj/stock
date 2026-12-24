import { Component, inject } from '@angular/core';
import { BehaviorSubject, catchError, combineLatest, map, of } from 'rxjs';
import { MarketQuoteService } from '../market-quote.service';
import { isNonStock } from '../stock-type';

@Component({
  standalone: false,
  selector: 'app-tw-stock',
  templateUrl: './tw-stock.component.html',
  styleUrls: ['./tw-stock.component.css']
})
export class TwStockComponent {
  readonly isNonStock = isNonStock;
  private readonly quotes = inject(MarketQuoteService);
  private readonly pageSize = 100;
  visibleCount = this.pageSize;
  private readonly filters = new BehaviorSubject({ code: '', name: '' });

  readonly state$ = combineLatest([this.quotes.getQuotes(), this.filters]).pipe(
    map(([quotes, filters]) => ({
      quotes: quotes.filter(quote => quote.code.toUpperCase().startsWith(filters.code)
        && quote.name.toLowerCase().includes(filters.name)),
      error: false
    })),
    catchError(() => of({ quotes: [], error: true }))
  );

  setFilters(code: string, name: string): void {
    this.visibleCount = this.pageSize;
    this.filters.next({ code: code.trim().toUpperCase(), name: name.trim().toLowerCase() });
  }

  loadMore(): void {
    this.visibleCount += this.pageSize;
  }
}
