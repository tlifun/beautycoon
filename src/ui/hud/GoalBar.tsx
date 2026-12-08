import { ChapterStep, type ChapterProgress } from '../../core/chapter';
import type { Balance } from '../../data/balanceSchema';
import { t } from '../../i18n';
import { percent } from '../formatters';

interface GoalBarProps {
  balance: Balance;
  chapter: ChapterProgress;
  /** Lifetime ingredients gathered, for the first step's "3/10" label. */
  gathered: number;
}

function stepLabel({ balance, chapter, gathered }: GoalBarProps): string {
  switch (chapter.step) {
    case ChapterStep.Gather:
      return t('chapter.gather', { count: gathered, goal: balance.chapter.gatherGoal });
    case ChapterStep.Press:
      return t('chapter.press');
    case ChapterStep.AutoPress:
      return t('chapter.auto_press', { percent: percent(chapter.fraction) });
    case ChapterStep.Done:
      return t('chapter.done');
  }
}

/** Chapter goal strip under the wallets: current step, its progress, and "step n/3". */
export function GoalBar(props: GoalBarProps) {
  const { chapter } = props;
  const value = percent(chapter.fraction);
  return (
    <div
      class="goal"
      role="progressbar"
      aria-valuenow={Number(value)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={t('chapter.title')}
    >
      <span class="goal-step" aria-hidden="true">
        {chapter.index}/{chapter.total}
      </span>
      <div class="goal-track">
        <div class="goal-fill" style={{ width: `${value}%` }} />
        <span class="goal-label">{stepLabel(props)}</span>
      </div>
      <span class="goal-icon" aria-hidden="true">
        ⚙️
      </span>
    </div>
  );
}
