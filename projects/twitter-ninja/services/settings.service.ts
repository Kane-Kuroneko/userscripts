/**
 * 设置存储
 * reaxel 供 React 订阅，settingsManager 供非 React 模块调用。
 */

import { createStore } from '../core/store';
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
   drawerPosition: 'left' | 'right';
   showHiddenContent: boolean;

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
   drawerPosition: 'right',
   showHiddenContent: false,

   localBlockList: [],
   requestDelay: 1000,
};

type SettingsListener = (settings: TwitterNinjaSettings) => void;

export const reaxel_Settings = (() => {
   const { store, setState, useStore } = createStore(DEFAULT_SETTINGS);
   const listeners = new Set<SettingsListener>();

   const snapshot = (): TwitterNinjaSettings => ({ ...store });

   const notify = (): void => {
      const current = snapshot();
      listeners.forEach(listener => listener(current));
   };

   const persist = async (value: TwitterNinjaSettings): Promise<void> => {
      try {
         await GM.setValue(STORAGE_KEY, JSON.stringify(value));
      } catch (error) {
         console.error('[Twitter Ninja] 设置保存失败:', error);
      }
   };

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
      notify();
   };

   const update = (partial: Partial<TwitterNinjaSettings>): void => {
      setState(partial);
      void persist(snapshot());
      notify();
   };

   const onChange = (listener: SettingsListener): (() => void) => {
      listeners.add(listener);
      return () => {
         listeners.delete(listener);
      };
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
      useStore,
      setState,
      load,
      update,
      onChange,
      addToBlockList,
      removeFromBlockList,
      isInBlockList,
   };
})();

export const settingsManager = {
   getSettings: (): TwitterNinjaSettings => ({ ...reaxel_Settings.store }),
   loadSettings: (): Promise<void> => reaxel_Settings.load(),
   updateSettings: (partial: Partial<TwitterNinjaSettings>): void => reaxel_Settings.update(partial),
   onSettingsChange: (listener: SettingsListener): (() => void) => reaxel_Settings.onChange(listener),
   addToBlockList: (userId: string): void => reaxel_Settings.addToBlockList(userId),
   removeFromBlockList: (userId: string): void => reaxel_Settings.removeFromBlockList(userId),
   isInBlockList: (userId: string): boolean => reaxel_Settings.isInBlockList(userId),
};
