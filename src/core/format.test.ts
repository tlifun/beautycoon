import Decimal from 'break_eternity.js';
import { describe, expect, it } from 'vitest';
import { formatNumber } from './format';

describe('formatNumber (ko)', () => {
  it.each([
    [0, '0'],
    [7, '7'],
    [2.5, '2.5'],
    [9999, '9,999'],
    [10000, '1만'],
    [12345, '1.23만'],
    [987654321, '9.88억'],
    [1.5e12, '1.5조'],
    [-12345, '-1.23만'],
  ])('%s → %s', (input, expected) => {
    expect(formatNumber(input)).toBe(expected);
  });
  it('falls back to exponent notation past the last unit', () => {
    expect(formatNumber(new Decimal('1.234e60'))).toBe('1.23e60');
  });
});

describe('formatNumber (en)', () => {
  it.each([
    [999, '999'],
    [1234, '1.23K'],
    [45_600_000, '45.6M'],
  ])('%s → %s', (input, expected) => {
    expect(formatNumber(input, 'en')).toBe(expected);
  });
});
