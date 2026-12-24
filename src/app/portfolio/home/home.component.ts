import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FavoriteQuotesService } from '../../query/favorite-quotes.service';
import { MarketQuote, MarketQuoteService } from '../../query/market-quote.service';
import { Portfolio } from '../portfolio';
import { catchError, of } from 'rxjs';
import { isNonStock } from '../../query/stock-type';

@Component({
  standalone: false,
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  readonly isNonStock = isNonStock;
  private readonly favorites = inject(FavoriteQuotesService);
  private readonly quotes = toSignal(
    inject(MarketQuoteService).getQuotes().pipe(catchError(() => of([]))),
    { initialValue: [] }
  );
  readonly selectedPortfolioId = signal('uncategorized');
  readonly portfolios = [
    new Portfolio('uncategorized', '未分類'),
    new Portfolio('id1', 'demo1'),
    new Portfolio('id2', 'demo2'),
    new Portfolio('id3', 'demo3')
  ];
  readonly visiblePortfolios = computed(() => {
    const favorites = this.favorites.list();
    return this.portfolios.filter(portfolio => favorites.some(favorite => portfolio.id === 'uncategorized'
      ? favorite.portfolioIds.length === 0 : favorite.portfolioIds.includes(portfolio.id)));
  });
  readonly activePortfolioId = computed(() => {
    const available = this.visiblePortfolios();
    return available.some(portfolio => portfolio.id === this.selectedPortfolioId())
      ? this.selectedPortfolioId() : available[0]?.id;
  });
  readonly visibleQuotes = computed(() => {
    const selectedId = this.activePortfolioId();
    if (!selectedId) return [];
    const codes = new Set(this.favorites.list()
      .filter(favorite => selectedId === 'uncategorized'
        ? favorite.portfolioIds.length === 0 : favorite.portfolioIds.includes(selectedId))
      .map(favorite => favorite.code));
    return this.quotes().filter(quote => codes.has(quote.code));
  });

  count(portfolioId: string): number {
    return this.favorites.list().filter(favorite => portfolioId === 'uncategorized'
      ? favorite.portfolioIds.length === 0 : favorite.portfolioIds.includes(portfolioId)).length;
  }

  trackByCode(_index: number, quote: MarketQuote): string {
    return quote.code;
  }
}
