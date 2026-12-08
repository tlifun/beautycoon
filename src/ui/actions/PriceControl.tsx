import { t } from '../../i18n';

interface PriceControlProps {
  level: number;
  minLevel: number;
  maxLevel: number;
  /** Price multiplier, already formatted (e.g. "1.50"). */
  factor: string;
  soldPercent: string;
  onChange: (delta: number) => void;
}

export function PriceControl({
  level,
  minLevel,
  maxLevel,
  factor,
  soldPercent,
  onChange,
}: PriceControlProps) {
  return (
    <div class="price">
      <button
        type="button"
        class="price-step"
        aria-label={t('actions.price_down')}
        disabled={level <= minLevel}
        onClick={() => {
          onChange(-1);
        }}
      >
        −
      </button>
      <div class="price-body">
        <span class="action-title">{t('actions.price_title', { level })}</span>
        <span class="price-dots" aria-hidden="true">
          {Array.from({ length: maxLevel }, (_, i) => (
            <i key={i} class={i < level ? 'on' : ''} />
          ))}
        </span>
        <span class="action-desc">{t('actions.price_desc', { factor, sold: soldPercent })}</span>
      </div>
      <button
        type="button"
        class="price-step"
        aria-label={t('actions.price_up')}
        disabled={level >= maxLevel}
        onClick={() => {
          onChange(1);
        }}
      >
        +
      </button>
    </div>
  );
}
