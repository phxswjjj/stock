import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { forkJoin, map, Observable } from 'rxjs';

interface TpexRow {
  SecuritiesCompanyCode: string;
  CompanyName: string;
  Close: string;
  Change: string;
}

interface TwseRow {
  Code: string;
  Name: string;
  ClosingPrice: string;
  Change: string;
}

export interface MarketQuote {
  code: string;
  name: string;
  market: 'TPEX' | 'TWSE';
  price: number | null;
  change: number | null;
  changePercent: number | null;
}

function parseQuoteNumber(value: string): number | null {
  const trimmed = value.trim().replace(/,/g, '');
  if (!trimmed) return null;
  const number = Number(trimmed);
  return Number.isFinite(number) ? number : null;
}

function createQuote(
  code: string, name: string, market: MarketQuote['market'],
  priceText: string, changeText: string
): MarketQuote {
  const price = parseQuoteNumber(priceText);
  const change = parseQuoteNumber(changeText);
  const previousPrice = price !== null && change !== null ? price - change : null;
  const changePercent = previousPrice !== null && previousPrice > 0 && change !== null
    ? change / previousPrice
    : null;
  return { code, name, market, price, change, changePercent };
}

@Injectable({ providedIn: 'root' })
export class MarketQuoteService {
  constructor(private readonly http: HttpClient) {}

  getQuotes(): Observable<MarketQuote[]> {
    return forkJoin({
      tpex: this.http.get<TpexRow[]>('assets/market/TPEX.json'),
      twse: this.http.get<TwseRow[]>('assets/market/TWSE.json')
    }).pipe(map(({ tpex, twse }) => [
      ...tpex.map(row => createQuote(
        row.SecuritiesCompanyCode, row.CompanyName, 'TPEX', row.Close, row.Change
      )),
      ...twse.map(row => createQuote(
        row.Code, row.Name, 'TWSE', row.ClosingPrice, row.Change
      ))
    ].sort((a, b) => a.code < b.code ? -1 : a.code > b.code ? 1 : 0)));
  }
}
