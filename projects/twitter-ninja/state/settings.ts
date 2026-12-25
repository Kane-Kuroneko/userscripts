import { createReaxable, reaxel } from 'reaxes';
import { locales, type Locale } from '../i18n/catalog';
import { getCurrentUserId } from '../platform/x/auth';
import { pageContext } from '../platform/x/page-runtime';

type Gate = 'unknown' | 'locked' | 'allowed';
const gate = createReaxable({ viewer: '', status: 'unknown' as Gate });
export const searchGate = gate.store;
let watched: ReturnType<typeof pageContext>['store'] | undefined;
let unsubscribe: (() => void) | undefined;
const settingsOwner = new WeakMap<object, string>();

export function checkSearchFilter() {
   try {
      const { store } = pageContext();
      const sync = () => {
         const state = store.getState() as {
            session?: { user_id?: string };
            safeSearch?: { fetchStatus?: string; searchSettings?: { optInBlocking?: boolean } };
         };
         const viewer = String(state.session?.user_id ?? '');
         const settings = state.safeSearch?.searchSettings;
         // 页面切换账号时，旧的设置对象有时会比 session 多保留一个更新周期。
         if (viewer && settings && !settingsOwner.has(settings)) settingsOwner.set(settings, viewer);
         const flag = settings && settingsOwner.get(settings) === viewer && state.safeSearch?.fetchStatus === 'loaded'
            ? settings.optInBlocking : undefined;
         const status = typeof flag === 'boolean' ? (flag ? 'locked' : 'allowed') : 'unknown';
         if (searchGate.viewer !== viewer || searchGate.status !== status) gate.setState({ viewer, status });
      };
      if (watched !== store) {
         unsubscribe?.();
         unsubscribe = store.subscribe(sync);
         watched = store;
      }
      sync();
   } catch {
      unsubscribe?.();
      watched = undefined;
      unsubscribe = undefined;
      gate.setState({ viewer: '', status: 'unknown' });
   }
}

export const canRevealReplies = () => searchGate.status === 'allowed' && searchGate.viewer === getCurrentUserId();

export interface TwitterNinjaSettings {
   language: 'auto' | Locale;
   showFollowStatus: boolean;
   showUserSignature: boolean;
   enableDrawerView: boolean;
   showQuickBlock: boolean;
   drawerPosition: 'left' | 'right';
   showHiddenContent: boolean;
   collapseDiscover: boolean;
   showBlockedMutedReplies: boolean;

   rememberDownloads: boolean;

   localBlockList: string[];
}

const STORAGE_KEY = 'twitter-ninja-settings';

export const DEFAULT_SETTINGS: TwitterNinjaSettings = {
   language: 'auto',
   showFollowStatus: true,
   showUserSignature: true,
   enableDrawerView: true,
   showQuickBlock: true,
   drawerPosition: 'right',
   showHiddenContent: false,
   collapseDiscover: true,
   showBlockedMutedReplies: false,

   rememberDownloads: true,

   localBlockList: [],
};

export const reaxel_Settings = reaxel(() => {
   const { store, setState } = createReaxable<TwitterNinjaSettings>(DEFAULT_SETTINGS);
   let saving = Promise.resolve();

   const load = async (): Promise<void> => {
      try {
         const stored = await GM.getValue<string | null>(STORAGE_KEY, null);
         if (typeof stored === 'string' && stored.length > 0) {
            // 旧版配置只迁移正式版仍支持的字段。
            const parsed = Object.fromEntries(Object.entries(JSON.parse(stored)).filter(([key]) =>
               Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS, key),
            ));
            setState({
               ...DEFAULT_SETTINGS,
               ...parsed,
               language: locales.find(locale => locale === parsed.language) ?? 'auto',
               rememberDownloads: parsed.rememberDownloads !== false,
            });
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
      if (!store.localBlockList.includes(userId)) return;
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
