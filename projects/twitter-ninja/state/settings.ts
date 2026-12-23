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
   collapseDiscover: boolean;
   showBlockedMutedReplies: boolean;

   rememberDownloads: boolean;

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
   collapseDiscover: true,
   showBlockedMutedReplies: false,

   rememberDownloads: true,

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
            delete parsed.downloadFolder;
            setState({
               ...DEFAULT_SETTINGS,
               ...parsed,
               language: locales.includes(parsed?.language) ? parsed.language : 'auto',
               rememberDownloads: parsed?.rememberDownloads !== false,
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
