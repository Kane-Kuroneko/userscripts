import { createReaxable, reaxel } from 'reaxes';
import { locales, type Locale } from '../i18n/catalog';

export interface TwitterNinjaSettings {
   language: 'auto' | Locale;
   autoBlockEnabled: boolean;
   autoBlockMutualBlockers: boolean;

   aiEnabled: boolean;
   aiEndpoint: string;
   aiModel: string;
   aiAutoEvaluate: boolean;
   aiBlockThreshold: number;

   showFollowStatus: boolean;
   showUserSignature: boolean;
   enableDrawerView: boolean;
   showQuickBlock: boolean;
   drawerPosition: 'left' | 'right';
   showHiddenContent: boolean;
   showBlockedMutedReplies: boolean;

   localBlockList: string[];
   requestDelay: number;
}

const STORAGE_KEY = 'twitter-ninja-settings';

export const DEFAULT_SETTINGS: TwitterNinjaSettings = {
   language: 'auto',
   autoBlockEnabled: false,
   autoBlockMutualBlockers: true,

   aiEnabled: false,
   aiEndpoint: 'http://127.0.0.1:11434/v1/chat/completions',
   aiModel: 'llama3.2',
   aiAutoEvaluate: false,
   aiBlockThreshold: 75,

   showFollowStatus: true,
   showUserSignature: true,
   enableDrawerView: true,
   showQuickBlock: true,
   drawerPosition: 'right',
   showHiddenContent: false,
   showBlockedMutedReplies: false,

   localBlockList: [],
   requestDelay: 1000,
};

export const reaxel_Settings = reaxel(() => {
   const { store, setState } = createReaxable<TwitterNinjaSettings>(DEFAULT_SETTINGS);
   let saving = Promise.resolve();

   const load = async (): Promise<void> => {
      try {
         const stored = await GM.getValue<string | null>(STORAGE_KEY, null);
         if (typeof stored === 'string' && stored.length > 0) {
            const parsed = JSON.parse(stored);
            setState({ ...DEFAULT_SETTINGS, ...parsed, language: locales.includes(parsed?.language) ? parsed.language : 'auto' });
         }
      } catch (error) {
         console.error('[Twitter Ninja] 设置读取失败:', error);
      }
   };

   const update = (partial: Partial<TwitterNinjaSettings>): void => {
      setState(partial);
      const value = JSON.stringify(store);
      saving = saving.then(() => GM.setValue(STORAGE_KEY, value)).catch(error => {
         console.error('[Twitter Ninja] 设置保存失败:', error);
      });
   };

   const addToBlockList = (userId: string): void => {
      if (store.localBlockList.includes(userId)) return;
      update({ localBlockList: [...store.localBlockList, userId] });
   };

   const removeFromBlockList = (userId: string): void => {
      update({ localBlockList: store.localBlockList.filter(id => id !== userId) });
   };

   const isInBlockList = (userId: string): boolean => store.localBlockList.includes(userId);

   return {
      store,
      load,
      update,
      addToBlockList,
      removeFromBlockList,
      isInBlockList,
   };
});
