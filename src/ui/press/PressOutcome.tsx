import { gradeMultiplier, type Grade } from '../../core/press';
import type { Balance } from '../../data/balanceSchema';
import { t } from '../../i18n';

interface PressOutcomeProps {
  balance: Balance;
  /** 'failed' when the ingredients were gone by the time the player pressed. */
  grade: Grade | 'failed';
  canRepeat: boolean;
  onAgain: () => void;
  onBack: () => void;
}

/** Result of one hand press: the quality grade (or why it failed) and what to do next. */
export function PressOutcome({ balance, grade, canRepeat, onAgain, onBack }: PressOutcomeProps) {
  return (
    <div class="press-result">
      {grade === 'failed' ? (
        <strong class="grade grade-miss">{t('press.failed')}</strong>
      ) : (
        <>
          <strong class={`grade grade-${grade}`}>
            {t(`press.grade_${grade}`, { mult: gradeMultiplier(balance, grade) })}
          </strong>
          <span>{t('press.made', { count: balance.press.unitsPerBatch })}</span>
        </>
      )}
      <div class="press-buttons">
        <button type="button" class="secondary" onClick={onBack}>
          {t('press.back')}
        </button>
        <button type="button" class="primary" disabled={!canRepeat} onClick={onAgain}>
          {t('press.again')}
        </button>
      </div>
    </div>
  );
}
