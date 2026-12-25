import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { MarketQuoteService } from '../../query/market-quote.service';
import { NavComponent } from '../../share/nav/nav.component';
import { PortfolioModule } from '../portfolio.module';
import { TradeHistoryComponent } from './trade-history.component';
import { TradeService } from './trade.service';

describe('交易記錄選單', () => {
  it('opens all trades from the portfolio menu level, newest first', async () => {
    const storage = new Map<string, string>();
    spyOn(Storage.prototype, 'getItem').and.callFake(key => storage.get(key) ?? null);
    spyOn(Storage.prototype, 'setItem').and.callFake((key, value) => { storage.set(key, value); });
    await TestBed.configureTestingModule({
      imports: [PortfolioModule],
      declarations: [NavComponent],
      providers: [
        provideRouter([]),
        { provide: MarketQuoteService, useValue: {
          getQuotes: () => of([{ code: '0050', name: '元大台灣50' }, { code: '2330', name: '台積電' }])
        } }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
    const trades = TestBed.inject(TradeService);
    trades.add('2330', { date: '2026-12-02', amount: 100, shares: 10, note: '第一筆' });
    trades.add('0050', { date: '2026-12-01', amount: 20, shares: 5, note: '第二筆' });
    const nav = TestBed.createComponent(NavComponent);
    nav.detectChanges();
    const items = nav.componentInstance.items;
    const portfolioIndex = items.findIndex(item => item.label === '投資組合');
    const history = items[portfolioIndex + 1];
    expect(portfolioIndex).toBeGreaterThanOrEqual(0);
    expect(history.label).toBe('交易記錄');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/' + history.routerLink, TradeHistoryComponent);
    const rows = harness.routeNativeElement!.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].querySelector('td')?.textContent?.trim()).toBe('2026-12-01');
    expect(harness.routeNativeElement!.querySelector('thead th')?.textContent?.trim()).toBe('交易日期');
    expect(rows[0].textContent).toContain('0050');
    expect(rows[0].textContent).not.toContain('第二筆');
    expect(harness.routeNativeElement!.querySelectorAll('thead th').length).toBe(4);
    expect(rows[0].querySelector('.price')?.textContent?.trim()).toBe('20.00');
    expect(rows[1].textContent).toContain('2330');
    expect(rows[0].querySelector('a.code')?.classList.contains('non-stock')).toBeTrue();
    expect(rows[0].querySelector('.stock-name')?.textContent?.trim()).toBe('元大台灣50');
    expect(rows[1].querySelector('.stock-name')?.textContent?.trim()).toBe('台積電');
    expect(rows[1].querySelector('a.code')?.classList.contains('non-stock')).toBeFalse();
  });
});
