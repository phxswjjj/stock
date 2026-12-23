import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { of } from 'rxjs';
import { MarketQuoteService } from '../market-quote.service';

import { TwStockComponent } from './tw-stock.component';

describe('TwStockComponent', () => {
  let component: TwStockComponent;
  let fixture: ComponentFixture<TwStockComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TwStockComponent ],
      imports: [CommonModule],
      providers: [{
        provide: MarketQuoteService,
        useValue: {
          getQuotes: () => of(Array.from({ length: 250 }, (_, index) => ({
            code: index === 0 ? '00400A' : String(2330 + index), name: '測試', market: 'TWSE',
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

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the first 100 quotes', () => {
    expect(fixture.nativeElement.querySelectorAll('.quote').length).toBe(100);
  });

  it('marks non-stock codes and shows gains and losses in the corresponding colors', () => {
    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('.quote');
    expect(rows[0].querySelector('.code.non-stock')?.textContent?.trim()).toBe('00400A');
    expect(rows[1].querySelector('.code.non-stock')).toBeNull();
    expect(rows[0].querySelectorAll('.up').length).toBe(2);
    expect(rows[1].querySelectorAll('.down').length).toBe(2);
  });

  it('should load 100 more quotes at a time until all are displayed', () => {
    const host = fixture.nativeElement as HTMLElement;
    const button = host.querySelector<HTMLButtonElement>('button')!;
    button.click();
    fixture.detectChanges();
    expect(host.querySelectorAll('.quote').length).toBe(200);

    button.click();
    fixture.detectChanges();
    expect(host.querySelectorAll('.quote').length).toBe(250);
    expect(host.querySelector('button')).toBeNull();
  });
});
