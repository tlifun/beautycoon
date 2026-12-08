import type { GameController } from '../../app/GameController';
import type { GameState } from '../../core/state';
import type { Balance } from '../../data/balanceSchema';
import { t } from '../../i18n';
import { ActionPanel } from '../actions/ActionPanel';
import { AutoPressCard } from './AutoPressCard';

interface ShopSheetProps {
  balance: Balance;
  state: GameState;
  controller: GameController;
  onClose: () => void;
}

/** Bottom sheet with the automatic press, hiring, upgrades and pricing. Tapping outside closes it. */
export function ShopSheet({ balance, state, controller, onClose }: ShopSheetProps) {
  return (
    <div class="sheet-backdrop" onClick={onClose}>
      <section
        class="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-title"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <header class="sheet-header">
          <h2 id="shop-title">{t('menu.shop_title')}</h2>
          <button type="button" class="round-btn" aria-label={t('menu.close')} onClick={onClose}>
            ✕
          </button>
        </header>
        <AutoPressCard balance={balance} state={state} controller={controller} />
        <ActionPanel balance={balance} state={state} controller={controller} />
      </section>
    </div>
  );
}
