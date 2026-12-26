import { Injectable } from '@angular/core';

const descriptions = new Map<string, string>([
  ['tw-favorite-portfolios', '台股-我的最愛分類(投資組合)'],
  ['tw-favorite-quotes', '台股-我的最愛清單'],
  ['tw-market-quotes', '台股-TWSE, TPEX 資料快取'],
  ['tw-stock-trades', '交易記錄']
]);

export function isKnownStorageKey(key: string): boolean {
  return descriptions.has(key);
}

@Injectable({ providedIn: 'root' })
export class StorageKeyDescriptionService {
  getDescription(key: string): string {
    return descriptions.get(key) ?? '';
  }
}
