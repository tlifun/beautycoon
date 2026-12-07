import { t } from '../../i18n';

interface BottomBarProps {
  onShop: () => void;
  onSoon: () => void;
}

/** Big square buttons along the bottom: shop on the left, phone in the middle, map on the right. */
export function BottomBar({ onShop, onSoon }: BottomBarProps) {
  return (
    <nav class="bottombar" aria-label={t('menu.label')}>
      <button type="button" class="menu-btn" onClick={onShop}>
        <span class="menu-icon" aria-hidden="true">
          🏪
        </span>
        <span class="menu-text">{t('menu.shop')}</span>
      </button>
      <button type="button" class="menu-btn" onClick={onSoon}>
        <span class="menu-icon" aria-hidden="true">
          📱
        </span>
        <span class="menu-text">{t('menu.phone')}</span>
      </button>
      <span class="bottombar-gap" />
      <button type="button" class="menu-btn" onClick={onSoon}>
        <span class="menu-icon" aria-hidden="true">
          🗺️
        </span>
        <span class="menu-text">{t('menu.map')}</span>
      </button>
    </nav>
  );
}
