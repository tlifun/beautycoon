import { t } from '../../i18n';

interface SideButtonsProps {
  onSoon: () => void;
}

/** Shortcuts on the left edge: rewarded-ad gold, daily gift and the booster. Not built yet. */
const ITEMS = [
  { key: 'free_gold', icon: '💰' },
  { key: 'daily_gift', icon: '🎁' },
  { key: 'booster', icon: '⚡' },
] as const;

export function SideButtons({ onSoon }: SideButtonsProps) {
  return (
    <nav class="side-buttons" aria-label={t('side.label')}>
      {ITEMS.map((item) => (
        <button key={item.key} type="button" class="side-btn" onClick={onSoon}>
          <span class="side-icon" aria-hidden="true">
            {item.icon}
          </span>
          <span class="side-text">{t(`side.${item.key}`)}</span>
        </button>
      ))}
    </nav>
  );
}
