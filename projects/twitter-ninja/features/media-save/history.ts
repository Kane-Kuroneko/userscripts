/**
 * 记下已经保存过的媒体号。关掉记录后不再新增，已经记下的仍用于标记按钮。
 */

import { createReaxable, reaxel } from 'reaxes';
import { reaxel_Settings } from '../../state/settings';

const KEY = 'twitter-ninja-download-history';
const LIMIT = 4000;

export const downloadHistory = reaxel(() => {
   const { store, setState } = createReaxable({ ids: [] as string[] });

   const write = (ids: string[]) => {
      const next = ids.slice(-LIMIT);
      setState({ ids: next });
      void GM.setValue(KEY, JSON.stringify(next)).catch(error => {
         console.error('[Twitter Ninja] 下载记录保存失败:', error);
      });
   };

   const load = async () => {
      try {
         const stored = await GM.getValue<string>(KEY, '[]');
         const parsed = JSON.parse(stored);
         const saved = Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string' && id.length > 0) : [];
         const ids: string[] = [];
         for (const id of [...saved, ...store.ids]) if (!ids.includes(id)) ids.push(id);
         const next = ids.slice(-LIMIT);
         setState({ ids: next });
         if (store.ids.length) void GM.setValue(KEY, JSON.stringify(next));
      } catch (error) {
         console.error('[Twitter Ninja] 下载记录读取失败:', error);
         setState({ ids: [] });
      }
   };

   const remember = (ids: readonly string[]) => {
      if (!reaxel_Settings.store.rememberDownloads) return;
      const next = [...store.ids];
      for (const id of ids) if (id && !next.includes(id)) next.push(id);
      if (next.length === store.ids.length) return;
      write(next);
   };

   const clear = () => write([]);

   return { store, load, remember, clear };
});
