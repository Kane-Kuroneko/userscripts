/**
 * 编辑框打开期间订阅页面 store。
 * 只收下当前账号回复本次父帖的新实体。回复楼主放到评论区顶部，回复某条评论则放在那条下面。
 */

import { getCurrentUserId } from '../../platform/x/auth';
import { runtime } from '../../platform/x/page-bridge';
import { moduleFromCatalog } from '../../platform/x/runtime-catalog';
import { postedReplyFromHydrated, statusCreatedAt, tweetEntities, type HydratedTweet } from './posted-reply';
import { reaxel_Drawer } from './reaxel';

interface TweetReader {
   selectHydrated: (state: unknown, id: string) => HydratedTweet | undefined;
}

let stopWatch: (() => void) | undefined;
let safetyTimer: number | undefined;
let graceTimer: number | undefined;

export function stopPostedReplyWatch(): void {
   const stop = stopWatch;
   stopWatch = undefined;
   if (safetyTimer) window.clearTimeout(safetyTimer);
   if (graceTimer) window.clearTimeout(graceTimer);
   safetyTimer = undefined;
   graceTimer = undefined;
   stop?.();
}

export function noteComposeClosed(): void {
   if (!stopWatch || graceTimer) return;
   if (safetyTimer) window.clearTimeout(safetyTimer);
   safetyTimer = undefined;
   graceTimer = window.setTimeout(stopPostedReplyWatch, 1500);
}

const revealPostedReply = (id: string) => {
   requestAnimationFrame(() => {
      document.querySelector(`#twitter-ninja-drawer a[href="/i/web/status/${id}"]`)?.closest('.tn-reply')?.scrollIntoView({ block: 'nearest' });
   });
};

export function watchPostedReply(parentId: string): void {
   if (!/^\d+$/.test(parentId)) return;
   stopPostedReplyWatch();
   let found: ReturnType<typeof runtime>;
   try { found = runtime(); }
   catch { return; }
   if (!found.catalog.entities || found.catalog.ambiguous.includes('entities')) return;
   const entities = moduleFromCatalog(found.load, found.catalog.entities, 'entity actions') as TweetReader;
   if (typeof entities?.selectHydrated !== 'function') return;
   const viewerId = getCurrentUserId();
   if (!/^\d+$/.test(viewerId)) return;
   const parents = new Set([parentId]);
   const openedAt = Date.now();
   let current = tweetEntities(found.store.getState());
   const seen = new Set(Object.keys(current ?? {}));
   let stopped = false;
   const unsubscribe = found.store.subscribe(() => {
      if (stopped) return;
      const next = tweetEntities(found.store.getState());
      if (!next || next === current) return;
      current = next;
      const fresh = Object.keys(next).filter(id => !seen.has(id)).sort();
      for (const id of fresh) {
         const createdAt = statusCreatedAt(id);
         if (createdAt !== undefined && createdAt < openedAt - 15000) {
            seen.add(id);
            continue;
         }
         const hydrated = entities.selectHydrated(found.store.getState(), id);
         if (!hydrated?.id_str || !hydrated.user?.id_str) continue;
         seen.add(id);
         const reply = postedReplyFromHydrated(hydrated, viewerId, parents);
         if (!reply) continue;
         parents.add(reply.id);
         reaxel_Drawer.prependPosted(parentId, reply);
         revealPostedReply(reply.id);
      }
   });
   const stop = () => {
      if (stopped) return;
      stopped = true;
      unsubscribe();
   };
   stopWatch = stop;
   safetyTimer = window.setTimeout(stopPostedReplyWatch, 120000);
}
