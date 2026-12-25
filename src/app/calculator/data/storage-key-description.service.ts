import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class StorageKeyDescriptionService {
  private readonly descriptions = new Map<string, string>([
    ['tw-favorite-portfolios', '台股-我的最愛分類(投資組合)'],
    ['tw-favorite-quotes', '台股-我的最愛清單'],
    ['tw-market-quotes', '台股-TWSE, TPEX 資料快取'],
    ['tw-stock-trades', '交易記錄']
  ]);

  getDescription(key: string): string {
    return this.descriptions.get(key) ?? '';
  }
}
