import { useEffect, useState } from 'preact/hooks';
import type { GameController } from '../app/GameController';
import { stageProgress } from '../core/economy';
import type { Balance } from '../data/balanceSchema';
import { t } from '../i18n';
import type { EventBus } from '../shared/EventBus';
import { GameEvent } from '../shared/keys';
import { SideButtons } from './hud/SideButtons';
import { TopBar } from './hud/TopBar';
import { BottomBar } from './menu/BottomBar';
import { ShopSheet } from './menu/ShopSheet';
import { OfflinePopup } from './popups/OfflinePopup';
import { Toast } from './toast/Toast';
import { useToast } from './toast/useToast';
import { useGameState } from './useGameState';

/** Stage 1 is the only space so far; later stages come with the factory update. */
const CURRENT_STAGE = 1;
/** Gems (paid currency) arrive with in-app purchases; shown as 0 until then. */
const GEMS_PLACEHOLDER = 0;

interface AppProps {
  balance: Balance;
  controller: GameController;
  bus: EventBus;
}

export function App({ balance, controller, bus }: AppProps) {
  const state = useGameState(controller, bus);
  const [offline, setOffline] = useState(controller.offlineReward);
  const [shopOpen, setShopOpen] = useState(false);
  const [toast, showToast] = useToast();
  useEffect(() => bus.on(GameEvent.OfflineReady, setOffline), [bus]);
  const soon = () => {
    showToast(t('common.coming_soon'));
  };

  return (
    <div class="ui">
      <TopBar
        stage={CURRENT_STAGE}
        gold={state.gold}
        gems={GEMS_PLACEHOLDER}
        income={controller.incomePerSecond()}
        progress={stageProgress(balance, state)}
        onSoon={soon}
      />
      <SideButtons onSoon={soon} />
      <div class="tap-hint">{t('office.tap_hint')}</div>
      <BottomBar
        onShop={() => {
          setShopOpen(true);
        }}
        onSoon={soon}
      />
      {toast !== null && <Toast message={toast} />}
      {shopOpen && (
        <ShopSheet
          balance={balance}
          state={state}
          controller={controller}
          onClose={() => {
            setShopOpen(false);
          }}
        />
      )}
      {offline && (
        <OfflinePopup
          reward={offline}
          onClaim={() => {
            controller.acknowledgeOffline();
            setOffline(null);
          }}
        />
      )}
    </div>
  );
}
