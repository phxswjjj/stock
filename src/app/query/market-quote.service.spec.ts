import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MarketQuoteService } from './market-quote.service';

describe('MarketQuoteService', () => {
  let service: MarketQuoteService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(MarketQuoteService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('merges and sorts both markets, preserving leading zeros and missing values', () => {
    service.getQuotes().subscribe(quotes => {
      expect(quotes.map(quote => quote.code)).toEqual(['0050', '2330', '9999']);
      expect(quotes[0].market).toBe('TPEX');
      expect(quotes[0].price).toBe(9.68);
      expect(quotes[0].change).toBe(-0.21);
      expect(quotes[0].changePercent).toBeCloseTo(-0.21 / 9.89);
      expect(quotes[1].market).toBe('TWSE');
      expect(quotes[1].name).toBe('台積電');
      expect(quotes[2].price).toBeNull();
      expect(quotes[2].change).toBeNull();
    });

    http.expectOne('assets/market/TPEX.json').flush([
      { SecuritiesCompanyCode: '0050', CompanyName: '測試', Close: '9.68', Change: '-0.21 ' },
      { SecuritiesCompanyCode: '9999', CompanyName: '無成交', Close: ' ---', Change: '---' }
    ]);
    http.expectOne('assets/market/TWSE.json').flush([
      { Code: '2330', Name: '台積電', ClosingPrice: '100', Change: '2' }
    ]);
  });
});
