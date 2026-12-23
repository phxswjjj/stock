export function isNonStock(code: string): boolean {
  return code.startsWith('00') || !/^\d{4}$/.test(code);
}
