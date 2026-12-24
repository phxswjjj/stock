import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MarketQuoteService } from './market-quote.service';

describe('MarketQuoteService', () => {
  let service: MarketQuoteService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.removeItem('tw-market-quotes');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(MarketQuoteService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.removeItem('tw-market-quotes');
  });

  it('caches successful results for ten minutes and refreshes at expiry', () => {
    let now = 1000;
    spyOn(Date, 'now').and.callFake(() => now);
    service.getQuotes().subscribe();
    http.expectOne('data/TPEX.json').flush([]);
    http.expectOne('data/TWSE.json').flush([
      { Code: '2330', Name: '台積電', ClosingPrice: '100', Change: '2' }
    ]);
    expect(JSON.parse(localStorage.getItem('tw-market-quotes')!).expiresAt).toBe(601000);
    now = 600999;
    service.getQuotes().subscribe(quotes => expect(quotes[0].code).toBe('2330'));
    http.expectNone('data/TPEX.json');
    http.expectNone('data/TWSE.json');
    now = 601000;
    service.getQuotes().subscribe();
    http.expectOne('data/TPEX.json').flush([]);
    http.expectOne('data/TWSE.json').flush([]);
    expect(JSON.parse(localStorage.getItem('tw-market-quotes')!).expiresAt).toBe(1201000);
  });

  it('shares requests and does not cache failures', () => {
    service.getQuotes().subscribe({ error: () => {} });
    service.getQuotes().subscribe({ error: () => {} });
    http.expectOne('data/TPEX.json').flush('error', { status: 500, statusText: 'Error' });
    expect(localStorage.getItem('tw-market-quotes')).toBeNull();
    service.getQuotes().subscribe();
    http.expectOne('data/TPEX.json').flush([]);
    http.match('data/TWSE.json').forEach(request => {
      if (!request.cancelled) request.flush([]);
    });
  });

  it('refetches malformed cached data', () => {
    localStorage.setItem('tw-market-quotes', JSON.stringify({ quotes: [{}], expiresAt: Date.now() + 60000 }));
    service.getQuotes().subscribe(quotes => expect(quotes).toEqual([]));
    http.expectOne('data/TPEX.json').flush([]);
    http.expectOne('data/TWSE.json').flush([]);
  });

  it('returns quotes when localStorage is unavailable', () => {
    spyOn(Storage.prototype, 'getItem').and.throwError('Storage unavailable');
    spyOn(Storage.prototype, 'setItem').and.throwError('Storage unavailable');
    let result: string | undefined;
    service.getQuotes().subscribe(quotes => { result = quotes[0]?.code; });
    http.expectOne('data/TPEX.json').flush([]);
    http.expectOne('data/TWSE.json').flush([
      { Code: '2330', Name: '台積電', ClosingPrice: '100', Change: '2' }
    ]);
    expect(result).toBe('2330');
  });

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

    http.expectOne('data/TPEX.json').flush([
      { SecuritiesCompanyCode: '0050', CompanyName: '測試', Close: '9.68', Change: '-0.21 ' },
      { SecuritiesCompanyCode: '9999', CompanyName: '無成交', Close: ' ---', Change: '---' }
    ]);
    http.expectOne('data/TWSE.json').flush([
      { Code: '2330', Name: '台積電', ClosingPrice: '100', Change: '2' }
    ]);
  });
});
