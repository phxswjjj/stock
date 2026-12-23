import { Component, inject } from '@angular/core';
import { catchError, map, of } from 'rxjs';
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

  readonly state$ = this.quotes.getQuotes().pipe(
    map(quotes => ({ quotes, error: false })),
    catchError(() => of({ quotes: [], error: true }))
  );

  loadMore(): void {
    this.visibleCount += this.pageSize;
  }
}
