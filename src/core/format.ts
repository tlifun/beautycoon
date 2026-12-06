import Decimal, { type DecimalSource } from 'break_eternity.js';

/** Korean large-number units, one every 10^4. */
const KO_UNITS = [
  '',
  '만',
  '억',
  '조',
  '경',
  '해',
  '자',
  '양',
  '구',
  '간',
  '정',
  '재',
  '극',
] as const;
/** Short English units, one every 10^3. */
const EN_UNITS = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'] as const;

export type NumberLocale = 'ko' | 'en';

function trimmed(value: number): string {
  const digits = value >= 100 ? 0 : value >= 10 ? 1 : 2;
  return value.toFixed(digits).replace(/\.?0+$/, '');
}

function formatWithUnits(value: Decimal, units: readonly string[], step: number): string {
  const exponent = Math.floor(value.log10().toNumber() / step);
  const index = Math.min(exponent, units.length - 1);
  if (exponent > index) return value.toExponential(2).replace('+', '');
  const unit = units.at(index) ?? '';
  const scaled = value.div(Decimal.pow(10, index * step)).toNumber();
  return `${trimmed(scaled)}${unit}`;
}

/**
 * Formats money for display: "9,999", "1.23만", "45.6억" (ko) or "1.23K", "45.6M" (en).
 * The single shared formatter for large numbers; UI must not stringify Decimals itself.
 */
export function formatNumber(source: DecimalSource, locale: NumberLocale = 'ko'): string {
  const value = new Decimal(source);
  if (value.lt(0)) return `-${formatNumber(value.neg(), locale)}`;
  const step = locale === 'ko' ? 4 : 3;
  if (value.lt(10 ** step)) {
    const n = value.toNumber();
    return n < 100 && n % 1 !== 0 ? trimmed(n) : Math.floor(n).toLocaleString('en-US');
  }
  return formatWithUnits(value, locale === 'ko' ? KO_UNITS : EN_UNITS, step);
}
