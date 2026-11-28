import { useSyncExternalStore } from 'react';
import { twitterAPI } from '../../services/api.service';
import { showToast } from '../../services/toast.service';
import { t } from '../../i18n';

interface ToggleIntent {
   confirmed: boolean;
   desired: boolean;
   saving: boolean;
}

const intents = new Map<string, ToggleIntent>();
const listeners = new Set<() => void>();
const publish = () => listeners.forEach(notify => notify());
const subscribe = (notify: () => void) => {
   listeners.add(notify);
   return () => { listeners.delete(notify); };
};

type Action = 'like' | 'bookmark';

const flush = async (action: Action, id: string, intent: ToggleIntent) => {
   if (intent.saving) return;
   intent.saving = true;
   try {
      while (intent.desired !== intent.confirmed) {
         const target = intent.desired;
         const result = await (action === 'like' ? twitterAPI.setFavorite(id, target) : twitterAPI.setBookmark(id, target));
         if (!result.ok) throw new Error(result.error);
         intent.confirmed = target;
      }
   } catch (error) {
      if (intent.desired !== intent.confirmed) {
         intent.desired = intent.confirmed;
         publish();
         showToast(t('failed', { action: t(action) }), String(error));
      }
   } finally {
      intent.saving = false;
      if (intents.size > 200) {
         for (const [key, entry] of intents) {
            if (intents.size <= 200) break;
            if (!entry.saving && entry !== intent) intents.delete(key);
         }
      }
   }
};

export const useOptimisticAction = (action: Action, id: string, initial: boolean) => {
   const key = `${action}:${id}`;
   const active = useSyncExternalStore(subscribe, () => intents.get(key)?.desired ?? initial);
   const toggle = () => {
      const intent = intents.get(key) ?? { confirmed: initial, desired: initial, saving: false };
      intents.set(key, intent);
      intent.desired = !intent.desired;
      publish();
      void flush(action, id, intent);
   };
   return { active, toggle };
};
