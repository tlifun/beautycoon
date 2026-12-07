import { t } from '../../i18n';
import { percent } from '../formatters';

interface GoalBarProps {
  /** 0..1 progress toward moving to the next space. */
  progress: number;
}

export function GoalBar({ progress }: GoalBarProps) {
  const value = percent(progress);
  return (
    <div
      class="goal"
      role="progressbar"
      aria-valuenow={Number(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span class="goal-icon" aria-hidden="true">
        🧪
      </span>
      <div class="goal-track">
        <div class="goal-fill" style={{ width: `${value}%` }} />
        <span class="goal-label">
          {progress >= 1 ? t('hud.goal_done') : t('hud.goal', { percent: value })}
        </span>
      </div>
      <span class="goal-icon" aria-hidden="true">
        🏭
      </span>
    </div>
  );
}
