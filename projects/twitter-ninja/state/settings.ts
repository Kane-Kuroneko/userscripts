import { createReaxable, reaxel } from 'reaxes';
import { locales, type Locale } from '../i18n/catalog';

export interface TwitterNinjaSettings {
   language: 'auto' | Locale;
   showFollowStatus: boolean;
   showUserSignature: boolean;
   enableDrawerView: boolean;
   drawerPosition: 'left' | 'right';
   rememberDownloads: boolean;
}

const STORAGE_KEY = 'twitter-ninja-settings';

export const DEFAULT_SETTINGS: TwitterNinjaSettings = {
   language: 'auto',
   showFollowStatus: true,
   showUserSignature: true,
   enableDrawerView: true,
   drawerPosition: 'right',
   rememberDownloads: true,
};

export const reaxel_Settings = reaxel(() => {
   const { store, setState } = createReaxable<TwitterNinjaSettings>(DEFAULT_SETTINGS);
   let previousBlocks: string[] = [];
   let saving = Promise.resolve();

   const load = async (): Promise<void> => {
      try {
         const stored = await GM.getValue<string | null>(STORAGE_KEY, null);
         if (typeof stored === 'string' && stored.length > 0) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed?.localBlockList)) {
               previousBlocks = parsed.localBlockList.filter((id: unknown) => typeof id === 'string');
            }
            setState({
               language: locales.includes(parsed?.language) ? parsed.language : 'auto',
               drawerPosition: parsed?.drawerPosition === 'left' ? 'left' : 'right',
               showFollowStatus: parsed?.showFollowStatus !== false,
               showUserSignature: parsed?.showUserSignature !== false,
               enableDrawerView: parsed?.enableDrawerView !== false,
               rememberDownloads: parsed?.rememberDownloads !== false,
            });
         }
      } catch (error) {
         console.error('[Twitter Ninja] 设置读取失败:', error);
      }
   };

   const update = (partial: Partial<TwitterNinjaSettings>): void => {
      setState(partial);
      const value = JSON.stringify({ ...store, localBlockList: previousBlocks });
      saving = saving.then(() => GM.setValue(STORAGE_KEY, value)).catch(error => {
         console.error('[Twitter Ninja] 设置保存失败:', error);
      });
   };

   return { store, load, update, reset: () => update(DEFAULT_SETTINGS) };
});
