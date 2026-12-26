import { validateStorageImport } from './storage-import';

describe('storage import validation', () => {
  it('rejects invalid JSON and mismatched application data', () => {
    expect(() => validateStorageImport('tw-stock-trades', '{', 'json')).toThrow();
    expect(() => validateStorageImport('tw-stock-trades', '[]', 'json')).toThrow();
    expect(() => validateStorageImport('tw-stock-trades', '{"2330":[{"id":"1"}]}', 'json')).toThrow();
    expect(() => validateStorageImport('tw-favorite-portfolios', '[{"id":"1"}]', 'json')).toThrow();
    expect(() => validateStorageImport('tw-favorite-quotes', '[{"code":123}]', 'json')).toThrow();
    expect(() => validateStorageImport('tw-market-quotes', '{"quotes":[]}', 'json')).toThrow();
  });

  it('accepts existing application formats', () => {
    expect(() => validateStorageImport('tw-favorite-quotes', '["2330",{"code":"0050","portfolioIds":[]}]', 'json'))
      .not.toThrow();
    expect(() => validateStorageImport('tw-favorite-portfolios', '[{"id":"id1","name":"科技"}]', 'json'))
      .not.toThrow();
    expect(() => validateStorageImport('tw-stock-trades',
      '{"2330":[{"id":"1","date":"2026-12-01","amount":0,"shares":1,"note":""}]}', 'json')).not.toThrow();
    expect(() => validateStorageImport('tw-market-quotes', '{"expiresAt":123,"quotes":[]}', 'json')).not.toThrow();
  });

  it('rejects unknown keys regardless of file format', () => {
    expect(() => validateStorageImport('custom', 'plain text', 'txt')).toThrow();
    expect(() => validateStorageImport('custom', '{}', 'json')).toThrow();
  });
});
