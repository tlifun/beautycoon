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

function digitsFor(value: number): number {
  return value >= 100 ? 0 : value >= 10 ? 1 : 2;
}

/** Rounds for display; trailing zeros are dropped only after a decimal point. */
function trimmed(value: number): string {
  const digits = digitsFor(value);
  const text = value.toFixed(digits);
  return digits === 0 ? text : text.replace(/\.?0+$/, '');
}

function rounded(value: number): number {
  return Number(value.toFixed(digitsFor(value)));
}

function formatWithUnits(value: Decimal, units: readonly string[], step: number): string {
  let index = Math.floor(value.log10().toNumber() / step);
  if (index >= units.length) return value.toExponential(2).replace('+', '');
  let scaled = value.div(Decimal.pow(10, index * step)).toNumber();
  // 9999.6만 rounds to 10000만: carry into the next unit (1억).
  if (rounded(scaled) >= 10 ** step) {
    if (index + 1 >= units.length) return value.toExponential(2).replace('+', '');
    index += 1;
    scaled /= 10 ** step;
  }
  return `${trimmed(scaled)}${units.at(index) ?? ''}`;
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
