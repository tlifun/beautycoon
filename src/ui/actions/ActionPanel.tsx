import type { GameController } from '../../app/GameController';
import { priceFactor, soldFraction } from '../../core/economy';
import type { GameState } from '../../core/state';
import { UpgradeKind, hireCost, upgradeCost } from '../../core/upgrades';
import type { Balance } from '../../data/balanceSchema';
import { t } from '../../i18n';
import { money, percent } from '../formatters';
import { ActionButton } from './ActionButton';
import { PriceControl } from './PriceControl';

interface ActionPanelProps {
  balance: Balance;
  state: GameState;
  controller: GameController;
}

export function ActionPanel({ balance, state, controller }: ActionPanelProps) {
  const hire = hireCost(balance, state);
  const equipment = upgradeCost(balance, state, UpgradeKind.Equipment);
  const marketing = upgradeCost(balance, state, UpgradeKind.Marketing);
  const { equipment: eq, marketing: mk } = balance.upgrades;

  return (
    <section class="panel">
      <PriceControl
        level={state.priceLevel}
        minLevel={balance.price.minLevel}
        maxLevel={balance.price.maxLevel}
        factor={priceFactor(balance, state.priceLevel).toFixed(2)}
        soldPercent={percent(soldFraction(balance, state.priceLevel, state.marketingLevel))}
        onChange={(delta) => {
          controller.changePrice(delta);
        }}
      />
      <div class="actions">
        <ActionButton
          title={t('actions.hire')}
          description={
            hire === null
              ? t('actions.hire_full')
              : t('actions.hire_desc', { count: state.workers, max: balance.workers.max })
          }
          cost={hire === null ? null : money(hire)}
          enabled={hire !== null && state.gold.gte(hire)}
          onPress={() => {
            controller.hire();
          }}
        />
        <ActionButton
          title={t('actions.equipment')}
          description={t('actions.equipment_desc', {
            level: state.equipmentLevel,
            bonus: percent(state.equipmentLevel * eq.bonusPerLevel),
          })}
          cost={money(equipment)}
          enabled={state.gold.gte(equipment)}
          onPress={() => {
            controller.upgrade(UpgradeKind.Equipment);
          }}
        />
        <ActionButton
          title={t('actions.marketing')}
          description={t('actions.marketing_desc', {
            level: state.marketingLevel,
            bonus: percent(state.marketingLevel * mk.bonusPerLevel),
          })}
          cost={money(marketing)}
          enabled={state.gold.gte(marketing)}
          onPress={() => {
            controller.upgrade(UpgradeKind.Marketing);
          }}
        />
      </div>
    </section>
  );
}
