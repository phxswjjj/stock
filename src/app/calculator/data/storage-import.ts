import { isMarketQuote } from '../../query/market-quote.service';
import { isTrade } from '../../portfolio/trade/trade';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFavorite(value: unknown): boolean {
  return typeof value === 'string' || (isObject(value) && typeof value['code'] === 'string'
    && (value['portfolioIds'] === undefined || (Array.isArray(value['portfolioIds'])
      && value['portfolioIds'].every(id => typeof id === 'string'))));
}

export function validateStorageImport(key: string, text: string, extension: string): void {
  const known = ['tw-favorite-quotes', 'tw-favorite-portfolios', 'tw-market-quotes', 'tw-stock-trades'];
  if (extension !== 'json' && extension !== 'txt') throw new Error('僅支援 JSON 或 TXT 檔案。');
  if (extension === 'txt' && !known.includes(key)) return;

  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error('檔案不是合法的 JSON。');
  }

  let valid = true;
  switch (key) {
    case 'tw-favorite-quotes':
      valid = Array.isArray(value) && value.every(isFavorite);
      break;
    case 'tw-favorite-portfolios':
      valid = Array.isArray(value) && value.every(item => isObject(item)
        && typeof item['id'] === 'string' && typeof item['name'] === 'string');
      break;
    case 'tw-market-quotes':
      valid = isObject(value) && typeof value['expiresAt'] === 'number' && Number.isFinite(value['expiresAt'])
        && Array.isArray(value['quotes']) && value['quotes'].every(isMarketQuote);
      break;
    case 'tw-stock-trades':
      valid = isObject(value) && Object.values(value).every(trades => Array.isArray(trades) && trades.every(isTrade));
      break;
  }
  if (!valid) throw new Error('JSON 資料結構與此 Key 不符。');
}
