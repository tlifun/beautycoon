import { t } from '../../i18n';

interface ChapterPopupProps {
  onClose: () => void;
}

/** Celebration shown once when the automatic press is bought (chapter 1 clear). */
export function ChapterPopup({ onClose }: ChapterPopupProps) {
  return (
    <div class="backdrop" role="dialog" aria-modal="true" aria-labelledby="chapter-title">
      <div class="popup">
        <h2 id="chapter-title">{t('chapter.clear_title')}</h2>
        <div class="popup-art chapter-art" aria-hidden="true">
          🎉⚙️🧴
        </div>
        <p>{t('chapter.clear_body')}</p>
        <button type="button" class="primary" onClick={onClose}>
          {t('chapter.clear_ok')}
        </button>
      </div>
    </div>
  );
}
