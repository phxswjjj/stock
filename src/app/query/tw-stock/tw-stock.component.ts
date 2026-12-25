import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { BehaviorSubject, catchError, combineLatest, map, of, scan, startWith, Subject, switchMap } from 'rxjs';
import { MarketQuote, MarketQuoteService } from '../market-quote.service';
import { isNonStock } from '../stock-type';
import { FavoriteQuotesService } from '../favorite-quotes.service';

@Component({
  standalone: false,
  selector: 'app-tw-stock',
  templateUrl: './tw-stock.component.html',
  styleUrls: ['./tw-stock.component.css', '../stock-code.css']
})
export class TwStockComponent {
  readonly favorites = inject(FavoriteQuotesService);
  readonly isNonStock = isNonStock;
  favoriteOnly = false;
  private readonly quotes = inject(MarketQuoteService);
  private pageSize = 10;
  private pageSizeInitialized = false;
  visibleCount = 10;
  private readonly filters = new BehaviorSubject({ code: '', name: '', favoriteOnly: false });
  private readonly shuffleRequests = new Subject<void>();

  @ViewChild('quoteList')
  set quoteList(element: ElementRef<HTMLUListElement> | undefined) {
    if (!element || this.pageSizeInitialized) return;
    this.pageSizeInitialized = true;
    const listTop = element.nativeElement.getBoundingClientRect().top;
    const availableHeight = window.innerHeight - listTop - 72;
    this.pageSize = Math.max(10, Math.floor(availableHeight / 48));
    this.visibleCount = this.pageSize;
  }

  private readonly orderedQuotes$ = this.quotes.getQuotes().pipe(
    switchMap(quotes => this.shuffleRequests.pipe(
      scan((ordered: MarketQuote[]) => {
        const shuffled = [...ordered];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
      }, quotes),
      startWith(quotes)
    ))
  );

  readonly state$ = combineLatest([this.orderedQuotes$, this.filters]).pipe(
    map(([quotes, filters]) => ({
      quotes: quotes.filter(quote => quote.code.toUpperCase().startsWith(filters.code)
        && quote.name.toLowerCase().includes(filters.name)
        && (!filters.favoriteOnly || this.favorites.has(quote.code))),
      error: false
    })),
    catchError(() => of({ quotes: [], error: true }))
  );

  setFilters(code: string, name: string): void {
    this.visibleCount = this.pageSize;
    this.filters.next({
      ...this.filters.value,
      code: code.trim().toUpperCase(),
      name: name.trim().toLowerCase()
    });
  }

  setFavoriteOnly(enabled: boolean): void {
    this.favoriteOnly = enabled;
    this.visibleCount = this.pageSize;
    this.filters.next({ ...this.filters.value, favoriteOnly: enabled });
  }

  toggleFavorite(code: string): void {
    this.favorites.toggle(code);
    if (this.favoriteOnly) this.filters.next({ ...this.filters.value });
  }

  trackByCode(_index: number, quote: MarketQuote): string {
    return quote.code;
  }

  loadMore(): void {
    this.visibleCount += this.pageSize;
  }

  shuffle(): void {
    this.visibleCount = this.pageSize;
    this.shuffleRequests.next();
  }
}
