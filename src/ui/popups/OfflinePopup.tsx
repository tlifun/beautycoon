import type { OfflineResult } from '../../core/offline';
import { t } from '../../i18n';
import { duration, money } from '../formatters';

interface OfflinePopupProps {
  reward: OfflineResult;
  onClaim: () => void;
}

export function OfflinePopup({ reward, onClaim }: OfflinePopupProps) {
  return (
    <div class="backdrop" role="dialog" aria-modal="true" aria-labelledby="offline-title">
      <div class="popup">
        <h2 id="offline-title">{t('offline.title')}</h2>
        <div class="popup-art" aria-hidden="true">
          <span class="coin big" />
        </div>
        <p>
          {t('offline.body', { duration: duration(reward.seconds), amount: money(reward.gold) })}
        </p>
        <button type="button" class="primary" onClick={onClaim}>
          {t('offline.claim')}
        </button>
        <button type="button" class="secondary" disabled>
          {t('offline.claim_double')}
        </button>
      </div>
    </div>
  );
}
