import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { of } from 'rxjs';
import { MarketQuoteService } from '../market-quote.service';

import { TwStockComponent } from './tw-stock.component';

describe('TwStockComponent', () => {
  let component: TwStockComponent;
  let fixture: ComponentFixture<TwStockComponent>;

  beforeEach(async () => {
    localStorage.removeItem('tw-favorite-quotes');
    await TestBed.configureTestingModule({
      declarations: [ TwStockComponent ],
      imports: [CommonModule],
      providers: [{
        provide: MarketQuoteService,
        useValue: {
          getQuotes: () => of(Array.from({ length: 250 }, (_, index) => ({
            code: index === 0 ? '00400A' : String(2330 + index),
            name: index === 0 ? '主動基金' : index === 1 ? '台積電' : '測試', market: 'TWSE',
            price: 10, change: index === 0 ? 1 : -1, changePercent: index === 0 ? 1 / 9 : -1 / 11
          })))
        }
      }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TwStockComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => localStorage.removeItem('tw-favorite-quotes'));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the calculated first page of quotes', () => {
    expect(fixture.nativeElement.querySelectorAll('.quote').length).toBeGreaterThanOrEqual(10);
    expect(fixture.nativeElement.querySelectorAll('.quote').length).toBe(component.visibleCount);
  });

  it('filters by code prefix and name substring together', () => {
    const host = fixture.nativeElement as HTMLElement;
    const inputs = host.querySelectorAll<HTMLInputElement>('input[type="search"]');
    inputs[0].value = ' 233 ';
    inputs[0].dispatchEvent(new Event('input'));
    inputs[1].value = '積電';
    inputs[1].dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(host.querySelectorAll('.quote').length).toBe(1);
    expect(host.querySelector('.quote .code')?.textContent?.trim()).toBe('2331');

    inputs[1].value = '不存在';
    inputs[1].dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(host.querySelectorAll('.quote').length).toBe(0);
    expect(host.querySelector('[role="status"]')?.textContent).toContain('沒有符合');
  });

  it('toggles a quote favorite and persists it without categories', () => {
    const host = fixture.nativeElement as HTMLElement;
    const button = host.querySelector<HTMLButtonElement>('.favorite')!;
    expect(button.getAttribute('aria-pressed')).toBe('false');
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(JSON.parse(localStorage.getItem('tw-favorite-quotes')!)).toEqual([
      { code: '00400A', portfolioIds: [] }
    ]);
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it('marks non-stock codes and shows gains and losses in the corresponding colors', () => {
    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('.quote');
    expect(rows[0].querySelector('.code.non-stock')?.textContent?.trim()).toBe('00400A');
    expect(rows[1].querySelector('.code.non-stock')).toBeNull();
    expect(rows[0].querySelectorAll('.up').length).toBe(2);
    expect(rows[1].querySelectorAll('.down').length).toBe(2);
  });

  it('loads the initial page size until all quotes are displayed', () => {
    const host = fixture.nativeElement as HTMLElement;
    const pageSize = component.visibleCount;
    while (component.visibleCount < 250) {
      host.querySelector<HTMLButtonElement>('.load-more')!.click();
      fixture.detectChanges();
    }
    expect(pageSize).toBeGreaterThanOrEqual(10);
    expect(host.querySelectorAll('.quote').length).toBe(250);
    expect(host.querySelector('.load-more')).toBeNull();
  });

  it('shuffles the full filtered list and restarts incremental loading', () => {
    const host = fixture.nativeElement as HTMLElement;
    const codes = () => Array.from(host.querySelectorAll('.quote .code'), element => element.textContent?.trim());
    const pageSize = component.visibleCount;
    const original = codes();
    spyOn(Math, 'random').and.returnValue(0);

    host.querySelector<HTMLButtonElement>('.load-more')!.click();
    fixture.detectChanges();
    expect(codes().length).toBe(pageSize * 2);

    host.querySelector<HTMLButtonElement>('.shuffle')!.click();
    fixture.detectChanges();
    expect(codes().length).toBe(pageSize);
    expect(codes()).not.toEqual(original);
    const shuffled = codes();
    host.querySelector<HTMLButtonElement>('.load-more')!.click();
    fixture.detectChanges();
    expect(codes().slice(0, pageSize)).toEqual(shuffled);
    expect(codes().length).toBe(pageSize * 2);

    const name = host.querySelectorAll<HTMLInputElement>('input[type="search"]')[1];
    name.value = '台積電';
    name.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(codes()).toEqual(['2331']);
    host.querySelector<HTMLButtonElement>('.shuffle')!.click();
    fixture.detectChanges();
    expect(codes()).toEqual(['2331']);
  });
});
