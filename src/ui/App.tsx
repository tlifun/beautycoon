import { useState } from 'preact/hooks';
import type { GameController } from '../app/GameController';
import { stageProgress } from '../core/economy';
import type { Balance } from '../data/balanceSchema';
import { t } from '../i18n';
import type { EventBus } from '../shared/EventBus';
import { ActionPanel } from './actions/ActionPanel';
import { Hud } from './hud/Hud';
import { OfflinePopup } from './popups/OfflinePopup';
import { useGameState } from './useGameState';

interface AppProps {
  balance: Balance;
  controller: GameController;
  bus: EventBus;
}

export function App({ balance, controller, bus }: AppProps) {
  const state = useGameState(controller, bus);
  const [offline, setOffline] = useState(controller.offlineReward);

  return (
    <div class="ui">
      <Hud
        gold={state.gold}
        income={controller.incomePerSecond()}
        progress={stageProgress(balance, state)}
      />
      <div class="tap-hint">{t('office.tap_hint')}</div>
      <ActionPanel balance={balance} state={state} controller={controller} />
      {offline && (
        <OfflinePopup
          reward={offline}
          onClaim={() => {
            controller.claimOffline(1);
            setOffline(null);
          }}
        />
      )}
    </div>
  );
}
