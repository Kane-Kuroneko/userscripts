import { useSyncExternalStore } from 'react';
import { twitterAPI } from '../../services/api.service';
import { showToast } from '../../services/toast.service';
import { t } from '../../i18n';

interface LikeIntent {
   confirmed: boolean;
   desired: boolean;
   saving: boolean;
}

const intents = new Map<string, LikeIntent>();
const listeners = new Set<() => void>();
const publish = () => listeners.forEach(notify => notify());
const subscribe = (notify: () => void) => {
   listeners.add(notify);
   return () => { listeners.delete(notify); };
};

const flush = async (id: string, intent: LikeIntent) => {
   if (intent.saving) return;
   intent.saving = true;
   try {
      while (intent.desired !== intent.confirmed) {
         const target = intent.desired;
         const result = await twitterAPI.setFavorite(id, target);
         if (!result.ok) throw new Error(result.error);
         intent.confirmed = target;
      }
   } catch (error) {
      if (intent.desired !== intent.confirmed) {
         intent.desired = intent.confirmed;
         publish();
         showToast(t('failed', { action: t('like') }), String(error));
      }
   } finally {
      intent.saving = false;
      if (intents.size > 200) {
         for (const [key, entry] of intents) {
            if (intents.size <= 200) break;
            if (!entry.saving && key !== id) intents.delete(key);
         }
      }
   }
};

export const useReplyLike = (id: string, initial: boolean) => {
   const liked = useSyncExternalStore(subscribe, () => intents.get(id)?.desired ?? initial);
   const toggle = () => {
      const intent = intents.get(id) ?? { confirmed: initial, desired: initial, saving: false };
      intents.set(id, intent);
      intent.desired = !intent.desired;
      publish();
      void flush(id, intent);
   };
   return { liked, toggle };
};
