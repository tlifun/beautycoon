import { useEffect, useRef, useState } from 'preact/hooks';
import type { Grade } from '../../core/press';
import { needlePosition } from '../../core/press';
import type { Balance, Recipe } from '../../data/balanceSchema';
import { t } from '../../i18n';
import { percent } from '../formatters';
import { PressOutcome } from './PressOutcome';

interface PressGameProps {
  balance: Balance;
  recipe: Recipe;
  canRepeat: boolean;
  /** Stops the needle at `position` (0..1); returns the grade, or null if it could not press. */
  onPress: (position: number) => Grade | null;
  onAgain: () => void;
  onBack: () => void;
}

/** Zone [start, width] in % of the gauge for a half-width around the centre. */
function zone(halfWidth: number): { left: string; width: string } {
  return { left: `${percent(0.5 - halfWidth)}%`, width: `${percent(halfWidth * 2)}%` };
}

/** Timing mini-game: a needle sweeps across the gauge and the player stops it near the centre. */
export function PressGame({
  balance,
  recipe,
  canRepeat,
  onPress,
  onAgain,
  onBack,
}: PressGameProps) {
  const [position, setPosition] = useState(0);
  /** 'failed' when the ingredients were gone by the time the player pressed (e.g. auto press took them). */
  const [grade, setGrade] = useState<Grade | 'failed' | null>(null);
  const started = useRef(performance.now());
  const latest = useRef(0);
  /** Locks at the first touch so two quick touches can't press two batches. */
  const pressed = useRef(false);

  useEffect(() => {
    if (grade !== null) return;
    let frame = requestAnimationFrame(function step(now) {
      latest.current = needlePosition(balance, (now - started.current) / 1000);
      setPosition(latest.current);
      frame = requestAnimationFrame(step);
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [balance, grade]);

  const stop = () => {
    if (pressed.current) return;
    pressed.current = true;
    const result = onPress(latest.current);
    setGrade(result ?? 'failed');
  };

  return (
    <div class="press-game">
      <span class="action-title">{t(`recipe.${recipe.id}`)}</span>
      <p class="action-desc">{t('press.how')}</p>
      <div class="gauge" aria-hidden="true">
        <div class="gauge-zone good" style={zone(balance.press.good.halfWidth)} />
        <div class="gauge-zone perfect" style={zone(balance.press.perfect.halfWidth)} />
        <div class="gauge-needle" style={{ left: `${(position * 100).toFixed(1)}%` }} />
      </div>
      {grade === null ? (
        <button type="button" class="primary press-push" onPointerDown={stop}>
          {t('press.push')}
        </button>
      ) : (
        <PressOutcome
          balance={balance}
          grade={grade}
          canRepeat={canRepeat}
          onAgain={onAgain}
          onBack={onBack}
        />
      )}
    </div>
  );
}
