/**
 * Money is stored server-side as an integer in the currency's minor unit
 * (e.g. cents) alongside a currency_code. Never use floats for money math —
 * these helpers only convert between the display (major unit) representation
 * and the wire (minor unit) representation.
 */

export function toMinorUnits(majorValue: number, decimalPlaces: number): number {
  return Math.round(majorValue * 10 ** decimalPlaces);
}

export function toMajorUnits(minorValue: number, decimalPlaces: number): number {
  return minorValue / 10 ** decimalPlaces;
}

export function formatMoney(minorValue: number, decimalPlaces: number, symbol: string): string {
  const major = toMajorUnits(minorValue, decimalPlaces);
  return `${major.toFixed(decimalPlaces)} ${symbol}`;
}
