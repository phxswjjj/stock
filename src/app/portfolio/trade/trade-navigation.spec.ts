import { CommonModule } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NavigationEnd, provideRouter, Router, RouterModule } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { filter, firstValueFrom, of, take } from 'rxjs';
import { FavoriteQuotesService } from '../../query/favorite-quotes.service';
import { MarketQuoteService } from '../../query/market-quote.service';
import { HomeComponent } from '../home/home.component';
import { TradeComponent } from './trade.component';

describe('Portfolio trade navigation', () => {
  it('returns to the category used to open the trade page', async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeComponent, TradeComponent],
      imports: [CommonModule, ReactiveFormsModule, RouterModule],
      providers: [
        provideRouter([
          { path: 'portfolio', component: HomeComponent },
          { path: 'portfolio/trade/:code', component: TradeComponent }
        ]),
        {
          provide: FavoriteQuotesService,
          useValue: {
            list: () => [{ code: '2330', portfolioIds: ['id1'] }],
            listPortfolios: () => [{ id: 'id1', name: '科技' }]
          }
        },
        {
          provide: MarketQuoteService,
          useValue: { getQuotes: () => of([{ code: '2330', name: '台積電', price: null, change: null, changePercent: null }]) }
        }
      ]
    }).compileComponents();
    const harness = await RouterTestingHarness.create();
    const router = TestBed.inject(Router);
    await harness.navigateByUrl('/portfolio', HomeComponent);

    async function click(selector: string): Promise<void> {
      const nextNavigation = firstValueFrom(router.events.pipe(
        filter(event => event instanceof NavigationEnd), take(1)
      ));
      harness.routeNativeElement!.querySelector<HTMLElement>(selector)!.click();
      await nextNavigation;
      harness.detectChanges();
    }

    await click('[data-portfolio-id="id1"]');
    await click('.quote-link');
    expect(router.url).toContain('/portfolio/trade/2330');
    await click('a.back');
    expect(router.url).toContain('/portfolio?category=id1');
    expect(harness.routeNativeElement!.querySelector('.portfolio.selected')?.textContent).toContain('科技');
    expect(harness.routeNativeElement!.querySelector('.quote-link')?.textContent).toContain('台積電');
  });
});
