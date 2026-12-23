/**
 * 共同关注走 X 的 FETCH_KNOWN_FOLLOWERS thunk。
 * 导出函数名会随构建变化，只按函数体里的官方标记识别。
 */

import { runtime } from '../platform/x/page-bridge';
import { moduleFromCatalog, scriptDispatch } from '../platform/x/runtime-catalog';

export interface KnownFollowers {
   users: { name: string; avatar: string }[];
   total: number;
}

interface UserRow {
   name?: string;
   profile_image_url_https?: string;
}

function sourceOf(fn: Function) {
   try { return Function.prototype.toString.call(fn); }
   catch { return ''; }
}

function knownActions() {
   const found = runtime();
   if (!found.catalog.knownFollowers || found.catalog.ambiguous.includes('knownFollowers')) throw Error('X known followers unavailable');
   const bag = moduleFromCatalog(found.load, found.catalog.knownFollowers, 'known followers');
   if (!bag || typeof bag !== 'object') throw Error('X known followers unavailable');
   const fns = Object.values(bag as Record<string, unknown>).filter((item): item is Function => typeof item === 'function');
   const loadFollowers = fns.find(fn => {
      const source = sourceOf(fn);
      return source.includes('FETCH_KNOWN_FOLLOWERS') && source.includes('fetchFollowersYouFollow');
   });
   const list = fns.find(fn => fn !== loadFollowers && sourceOf(fn).includes('profile_image_url_https'));
   const count = fns.find(fn => fn !== loadFollowers && fn !== list && sourceOf(fn).includes('knownFollowersCount'));
   if (!loadFollowers || !list || !count) throw Error('X known followers unavailable');
   return { store: found.store, loadFollowers, list, count };
}

export async function getKnownFollowers(userId: string): Promise<KnownFollowers | null> {
   if (!/^\d+$/.test(userId)) return null;
   try {
      const { store, loadFollowers, list, count } = knownActions();
      await scriptDispatch(store, loadFollowers(userId));
      const total = count(store.getState(), userId);
      const rows = list(store.getState(), userId) as UserRow[] | undefined;
      if (typeof total !== 'number' || total <= 0 || !Array.isArray(rows)) return null;
      const users: KnownFollowers['users'] = [];
      for (const user of rows) {
         if (!user?.name || !user.profile_image_url_https) continue;
         users.push({ name: user.name, avatar: user.profile_image_url_https });
         if (users.length === 3) break;
      }
      return users.length ? { users, total } : null;
   } catch {
      return null;
   }
}
