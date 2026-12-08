import type Decimal from 'break_eternity.js';
import type { ChapterProgress } from '../../core/chapter';
import type { Balance } from '../../data/balanceSchema';
import { t } from '../../i18n';
import { money } from '../formatters';
import { GoalBar } from './GoalBar';

interface TopBarProps {
  stage: number;
  gold: Decimal;
  gems: number;
  income: Decimal;
  balance: Balance;
  chapter: ChapterProgress;
  gathered: number;
  onSoon: () => void;
}

/** Top HUD: company stage badge, gold and gem wallets, income per second and the chapter goal. */
export function TopBar(props: TopBarProps) {
  const { stage, gold, gems, income, onSoon } = props;
  return (
    <header class="topbar">
      <div class="topbar-row">
        <div class="stage-badge" aria-label={t('hud.stage_label', { stage })}>
          <span class="stage-number">{stage}</span>
        </div>
        <div class="wallet wallet-gold">
          <span class="coin" aria-hidden="true" />
          <span class="wallet-value">{money(gold)}</span>
        </div>
        <div class="wallet wallet-gem">
          <span class="gem" aria-hidden="true" />
          <span class="wallet-value">{money(gems)}</span>
          <button type="button" class="wallet-plus" aria-label={t('hud.gem_shop')} onClick={onSoon}>
            +
          </button>
        </div>
      </div>
      <div class="topbar-row topbar-sub">
        <div class="income-chip">
          <span aria-hidden="true">📈</span>
          {t('hud.income', { amount: money(income) })}
        </div>
        <button type="button" class="round-btn" aria-label={t('hud.settings')} onClick={onSoon}>
          ⚙️
        </button>
      </div>
      <GoalBar balance={props.balance} chapter={props.chapter} gathered={props.gathered} />
    </header>
  );
}
