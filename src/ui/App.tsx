import type { GameController } from '../app/GameController';
import type { Balance } from '../data/balanceSchema';
import { t } from '../i18n';
import type { EventBus } from '../shared/EventBus';
import { MainHud } from './hud/MainHud';
import { ShopSheet } from './menu/ShopSheet';
import { ChapterPopup } from './popups/ChapterPopup';
import { OfflinePopup } from './popups/OfflinePopup';
import { PressSheet } from './press/PressSheet';
import { Toast } from './toast/Toast';
import { useGameState } from './useGameState';
import { useOverlays } from './useOverlays';

interface AppProps {
  balance: Balance;
  controller: GameController;
  bus: EventBus;
}

export function App({ balance, controller, bus }: AppProps) {
  const state = useGameState(controller, bus);
  const { offline, setOffline, sheet, setSheet, chapterClear, setChapterClear, toast, showToast } =
    useOverlays(bus, controller.offlineReward);
  const soon = () => {
    showToast(t('common.coming_soon'));
  };
  const close = () => {
    setSheet(null);
  };

  return (
    <div class="ui">
      <MainHud
        balance={balance}
        state={state}
        income={controller.incomePerSecond()}
        onShop={() => {
          setSheet('shop');
        }}
        onPress={() => {
          setSheet('press');
        }}
        onSoon={soon}
      />
      {toast !== null && <Toast message={toast} />}
      {sheet === 'shop' && (
        <ShopSheet balance={balance} state={state} controller={controller} onClose={close} />
      )}
      {sheet === 'press' && (
        <PressSheet balance={balance} state={state} controller={controller} onClose={close} />
      )}
      {chapterClear && (
        <ChapterPopup
          onClose={() => {
            setChapterClear(false);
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
