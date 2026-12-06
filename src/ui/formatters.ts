import type { DecimalSource } from 'break_eternity.js';
import { formatNumber } from '../core/format';
import { currentLocale, t } from '../i18n';

export function money(value: DecimalSource): string {
  return formatNumber(value, currentLocale());
}

export function duration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? t('time.hours_minutes', { h, m }) : t('time.minutes', { m });
}

export function percent(fraction: number): string {
  return String(Math.round(fraction * 100));
}
