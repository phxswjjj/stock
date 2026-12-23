import { isNonStock } from './stock-type';

describe('stock classification', () => {
  it('classifies four-digit codes without a 00 prefix as stocks', () => {
    expect(isNonStock('2330')).toBeFalse();
  });

  it('classifies codes starting with 00 as non-stock', () => {
    expect(isNonStock('0050')).toBeTrue();
    expect(isNonStock('0099')).toBeTrue();
  });

  it('classifies all other codes as non-stock', () => {
    expect(isNonStock('006208')).toBeTrue();
    expect(isNonStock('00400A')).toBeTrue();
    expect(isNonStock('123A')).toBeTrue();
    expect(isNonStock('123')).toBeTrue();
    expect(isNonStock('')).toBeTrue();
  });
});
