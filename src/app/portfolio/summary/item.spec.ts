import { TWSEItem } from './item';

describe('Item', () => {
  it('should create an instance', () => {
    const item = new TWSEItem('2330', 'Test', 110, 100);
    expect(item.priceDiff).toBe(10);
    expect(item.percentDiff).toBe(0.1);
  });
});
