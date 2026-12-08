import type { GameController } from '../../app/GameController';
import { autoPressCost, autoPressUnlocked } from '../../core/chapter';
import type { GameState } from '../../core/state';
import type { Balance } from '../../data/balanceSchema';
import { t } from '../../i18n';
import { ActionButton } from '../actions/ActionButton';
import { money } from '../formatters';

interface AutoPressCardProps {
  balance: Balance;
  state: GameState;
  controller: GameController;
}

/** Shop entry for the automatic press, the chapter 1 goal. */
export function AutoPressCard({ balance, state, controller }: AutoPressCardProps) {
  const cost = autoPressCost(balance);
  const owned = state.autoPressOwned;
  const unlocked = autoPressUnlocked(balance, state);
  return (
    <div class="actions auto-press-card">
      <ActionButton
        title={`⚙️ ${t('chapter.auto_press_name')}`}
        description={
          owned
            ? t('chapter.owned')
            : !unlocked
              ? t('chapter.locked')
              : t('chapter.auto_press_desc', { seconds: balance.autoPress.intervalSeconds })
        }
        cost={owned ? null : money(cost)}
        enabled={unlocked && state.gold.gte(cost)}
        onPress={() => {
          controller.buyAutoPress();
        }}
      />
    </div>
  );
}
