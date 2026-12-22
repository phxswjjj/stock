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
            code: String(index), name: '測試', market: 'TWSE',
            price: 10, change: 1, changePercent: 1 / 9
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
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(100);
  });

  it('should load 100 more quotes at a time until all are displayed', () => {
    const host = fixture.nativeElement as HTMLElement;
    const button = host.querySelector<HTMLButtonElement>('button')!;
    button.click();
    fixture.detectChanges();
    expect(host.querySelectorAll('tbody tr').length).toBe(200);

    button.click();
    fixture.detectChanges();
    expect(host.querySelectorAll('tbody tr').length).toBe(250);
    expect(host.querySelector('button')).toBeNull();
  });
});
