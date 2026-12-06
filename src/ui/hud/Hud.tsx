import type Decimal from 'break_eternity.js';
import { t } from '../../i18n';
import { money, percent } from '../formatters';

interface HudProps {
  gold: Decimal;
  income: Decimal;
  progress: number;
}

export function Hud({ gold, income, progress }: HudProps) {
  return (
    <header class="hud">
      <div class="hud-stage">{t('hud.stage_name')}</div>
      <div class="hud-gold">
        <span class="coin" aria-hidden="true" />
        <span class="hud-gold-value">{money(gold)}</span>
      </div>
      <div class="hud-income">{t('hud.income', { amount: money(income) })}</div>
      <div
        class="goal"
        role="progressbar"
        aria-valuenow={Math.round(progress * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div class="goal-fill" style={{ width: `${percent(progress)}%` }} />
        <span class="goal-label">
          {progress >= 1 ? t('hud.goal_done') : t('hud.goal', { percent: percent(progress) })}
        </span>
      </div>
    </header>
  );
}
