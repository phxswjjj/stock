import { TradeService } from './trade.service';
import { TradeInput } from './trade';
import { FavoriteQuotesService } from '../../query/favorite-quotes.service';

describe('TradeService', () => {
  let service: TradeService;
  let storage: Map<string, string>;
  const first: TradeInput = { date: '2026-12-01', amount: 1000, shares: 10, note: '第一筆' };
  const second: TradeInput = { date: '2026-12-02', amount: 2000, shares: 20, note: '第二筆' };

  beforeEach(() => {
    storage = new Map();
    spyOn(Storage.prototype, 'getItem').and.callFake(key => storage.get(key) ?? null);
    spyOn(Storage.prototype, 'setItem').and.callFake((key, value) => { storage.set(key, value); });
    service = new TradeService();
  });

  it('keeps new trades first and isolates each stock across service instances', () => {
    service.add('2330', first);
    service.add('0050', first);
    service.add('2330', second);
    const restored = new TradeService();
    expect(restored.list('2330').map(trade => trade.note)).toEqual(['第二筆', '第一筆']);
    expect(restored.list('0050').map(trade => trade.note)).toEqual(['第一筆']);
  });

  it('lists trades across stocks newest first and keeps edits in their original position', () => {
    spyOn(Date, 'now').and.returnValue(1000);
    service.add('2330', first);
    service.add('0050', second);
    service.add('2330', { ...first, date: '2020-01-01', note: '最新新增' });
    const oldest = service.list('2330')[1];
    service.update('2330', oldest.id, { ...first, note: '修改' });
    expect(service.listAll().map(record => [record.code, record.trade.note])).toEqual([
      ['2330', '最新新增'], ['0050', '第二筆'], ['2330', '修改']
    ]);
  });

  it('includes older records without creation timestamps after newly added records', () => {
    storage.set('tw-stock-trades', JSON.stringify({
      '2330': [{ ...first, id: 'old1' }],
      '0050': [{ ...second, id: 'old2' }]
    }));
    service.add('9999', { ...first, date: '2000-01-01', note: '新紀錄' });
    expect(new TradeService().listAll().map(record => record.trade.note)).toEqual(['新紀錄', '第二筆', '第一筆']);
  });

  it('edits in place and deletes only the selected trade', () => {
    service.add('2330', first);
    service.add('2330', second);
    const [newest, oldest] = service.list('2330');
    service.update('2330', oldest.id, { ...first, note: '修改' });
    expect(service.list('2330').map(trade => trade.note)).toEqual(['第二筆', '修改']);
    service.remove('2330', newest.id);
    expect(new TradeService().list('2330').map(trade => trade.note)).toEqual(['修改']);
  });

  it('keeps trades after a stock is removed from favorites and added again', () => {
    const favorites = new FavoriteQuotesService();
    favorites.toggle('2330');
    service.add('2330', first);
    favorites.toggle('2330');
    expect(favorites.has('2330')).toBeFalse();
    expect(new TradeService().list('2330')).toEqual([jasmine.objectContaining(first)]);
    favorites.toggle('2330');
    expect(new TradeService().list('2330')).toEqual([jasmine.objectContaining(first)]);
  });

  it('preserves malformed stored data when a write is attempted', () => {
    storage.set('tw-stock-trades', '{');
    expect(() => service.add('2330', first)).toThrow();
    expect(storage.get('tw-stock-trades')).toBe('{');
  });
});
