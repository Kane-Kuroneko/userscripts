import { createReaxable, reaxel } from 'reaxes';
import { locales, type Locale } from '../i18n/catalog';
import { buildHeaders, getCurrentUserId } from '../platform/x/auth';

type Gate = 'checking' | 'locked' | 'allowed' | 'error';
const gate = createReaxable({ viewer: '', status: 'checking' as Gate });
export const searchGate = gate.store;
let attempt = 0;
let writing = '';

export async function checkSearchFilter(disable = false) {
   const viewer = getCurrentUserId();
   if (writing && writing === viewer) return;
   if (disable && (searchGate.status !== 'locked' || searchGate.viewer !== viewer)) return;
   const ticket = ++attempt;
   if (disable) writing = viewer;
   gate.setState({ viewer, status: 'checking' });
   const valid = () => ticket === attempt && getCurrentUserId() === viewer;
   try {
      if (!/^\d+$/.test(viewer)) throw Error();
      const path = `/i/api/1.1/strato/column/User/${viewer}/search/searchSafety`;
      const read = async () => {
         const response = await fetch(`${path}Readonly`, { headers: buildHeaders(), cache: 'no-store', signal: AbortSignal.timeout(10000) });
         if (!response.ok) throw Error();
         const data = await response.json();
         if (typeof data?.optInBlocking !== 'boolean') throw Error();
         return data;
      };
      let data = await read();
      if (disable && valid() && data.optInBlocking) {
         if (typeof data.optInFiltering !== 'boolean') throw Error();
         const response = await fetch(path, { method: 'POST', headers: buildHeaders({ json: true }), body: JSON.stringify({ ...data, optInBlocking: false }), signal: AbortSignal.timeout(10000) });
         if (!response.ok) throw Error();
         data = await read();
         if (data.optInBlocking) throw Error();
      }
      if (valid()) gate.setState({ status: data.optInBlocking ? 'locked' : 'allowed' });
   } catch {
      if (valid()) gate.setState({ status: 'error' });
   } finally {
      if (disable && writing === viewer) writing = '';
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
