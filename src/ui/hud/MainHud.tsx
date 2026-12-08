import type Decimal from 'break_eternity.js';
import { chapterProgress } from '../../core/chapter';
import type { GameState } from '../../core/state';
import type { Balance } from '../../data/balanceSchema';
import { t } from '../../i18n';
import { BottomBar } from '../menu/BottomBar';
import { BagRow } from '../press/BagRow';
import { SideButtons } from './SideButtons';
import { TopBar } from './TopBar';

/** Stage 1 is the only space so far; later stages come with the factory update. */
const CURRENT_STAGE = 1;
/** Gems (paid currency) arrive with in-app purchases; shown as 0 until then. */
const GEMS_PLACEHOLDER = 0;

interface MainHudProps {
  balance: Balance;
  state: GameState;
  income: Decimal;
  onShop: () => void;
  onPress: () => void;
  onSoon: () => void;
}

/** Everything drawn over the map while no sheet is open: wallets, goal, bag, shortcuts, menu. */
export function MainHud({ balance, state, income, onShop, onPress, onSoon }: MainHudProps) {
  return (
    <>
      <TopBar
        stage={CURRENT_STAGE}
        gold={state.gold}
        gems={GEMS_PLACEHOLDER}
        income={income}
        balance={balance}
        chapter={chapterProgress(balance, state)}
        gathered={state.totalGathered}
        onSoon={onSoon}
      />
      <div class="hud-bag">
        <BagRow bag={state.ingredients} stock={state.stockUnits} />
      </div>
      <SideButtons onSoon={onSoon} />
      <div class="tap-hint">{t('office.tap_hint')}</div>
      <BottomBar onShop={onShop} onPress={onPress} onSoon={onSoon} />
    </>
  );
}
