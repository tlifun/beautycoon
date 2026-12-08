import { useEffect, useState } from 'preact/hooks';
import type { OfflineResult } from '../core/offline';
import { t } from '../i18n';
import type { EventBus } from '../shared/EventBus';
import { GameEvent } from '../shared/keys';
import { useToast } from './toast/useToast';

export type Sheet = 'shop' | 'press' | null;

/** Which sheet, popup and toast are showing, driven by player taps and by bus events. */
export function useOverlays(bus: EventBus, initialOffline: OfflineResult | null) {
  const [offline, setOffline] = useState(initialOffline);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [chapterClear, setChapterClear] = useState(false);
  const [toast, showToast] = useToast();

  useEffect(() => {
    const off = [
      bus.on(GameEvent.OfflineReady, setOffline),
      bus.on(GameEvent.PressOpenRequested, () => {
        setSheet('press');
      }),
      bus.on(GameEvent.ChapterCompleted, () => {
        setSheet(null);
        setChapterClear(true);
      }),
      bus.on(GameEvent.Gathered, ({ accepted }) => {
        if (!accepted) showToast(t('ingredient.bag_full'));
      }),
    ];
    return () => {
      off.forEach((unsubscribe) => {
        unsubscribe();
      });
    };
  }, [bus, showToast]);

  return { offline, setOffline, sheet, setSheet, chapterClear, setChapterClear, toast, showToast };
}
