/**
 * 抽屉里没有官方按钮时，点赞和收藏走 X 推文实体自己的 thunk。
 * like(id) 由实体模块生成，内部再调用 withEndpoint().like；脚本不拼 GraphQL。
 */

import { xActionError } from './block-actions';
import { runtime } from './page-bridge';
import { moduleFromCatalog, scriptDispatch } from './runtime-catalog';

export type PostAction = 'like' | 'bookmark';

export interface PostState {
   favorited: boolean;
   bookmarked: boolean;
   favoriteCount: number | undefined;
}

interface TweetRecord {
   id_str?: string;
   favorited?: boolean;
   bookmarked?: boolean;
   favorite_count?: number;
}

interface TweetEntities {
   select?: (state: unknown, id: string) => TweetRecord | undefined;
   selectHydrated: (state: unknown, id: string) => TweetRecord | undefined;
   fetchOneIfNeeded: (id: string) => unknown;
   like: (id: string) => unknown;
   unlike: (id: string) => unknown;
   bookmark: (id: string) => unknown;
   unbookmark: (id: string) => unknown;
}

interface PostActionApi {
   buildId: string;
   store: { getState: () => unknown; dispatch: (action: unknown) => unknown; subscribe: (notify: () => void) => () => void };
   read: (id: string) => PostState | undefined;
   ensure: (id: string) => Promise<unknown>;
   commit: (id: string, action: PostAction, current: PostState) => Promise<unknown>;
   subscribe: (notify: () => void) => () => void;
}

const REQUIRED = ['selectHydrated', 'fetchOneIfNeeded', 'like', 'unlike', 'bookmark', 'unbookmark'] as const;
const pending = new Map<string, Promise<void>>();
let cached: PostActionApi | undefined;

export function postActions(): PostActionApi {
   const found = runtime();
   if (cached && cached.store === found.store && cached.buildId === found.buildId) return cached;
   if (!found.catalog.entities || found.catalog.ambiguous.includes('entities')) throw Error('X entity actions unavailable');
   const entities = moduleFromCatalog(found.load, found.catalog.entities, 'entity actions') as TweetEntities;
   if (!REQUIRED.every(key => typeof entities?.[key] === 'function')) throw Error('X entity actions unavailable');
   const select = typeof entities.select === 'function' ? entities.select : entities.selectHydrated;
   const read = (id: string): PostState | undefined => {
      const tweet = select(found.store.getState(), id);
      if (!tweet || tweet.id_str !== id) return undefined;
      return {
         favorited: tweet.favorited === true,
         bookmarked: tweet.bookmarked === true,
         favoriteCount: typeof tweet.favorite_count === 'number' && Number.isFinite(tweet.favorite_count) ? tweet.favorite_count : undefined,
      };
   };
   const created: PostActionApi = {
      buildId: found.buildId,
      store: found.store,
      read,
      subscribe: found.store.subscribe,
      ensure(id) {
         if (read(id)) return Promise.resolve();
         return Promise.resolve(scriptDispatch(found.store, entities.fetchOneIfNeeded(id)));
      },
      commit(id, action, current) {
         const active = action === 'like' ? current.favorited : current.bookmarked;
         const method = action === 'like'
            ? (active ? entities.unlike : entities.like)
            : (active ? entities.unbookmark : entities.bookmark);
         return Promise.resolve(scriptDispatch(found.store, method(id)));
      },
   };
   cached = created;
   return created;
}

export function readPost(id: string): PostState | undefined {
   try { return postActions().read(id); }
   catch { return undefined; }
}

const commitAction = async (actions: PostActionApi, id: string, action: PostAction) => {
   let current = actions.read(id);
   if (!current) {
      try { await actions.ensure(id); }
      catch (error) { throw xActionError('X · post lookup', error); }
      current = actions.read(id);
   }
   if (!current) throw Error('X post unavailable');
   try { await actions.commit(id, action, current); }
   catch (error) { throw xActionError(action === 'like' ? 'X · like' : 'X · bookmark', error); }
};

export function togglePostAction(id: string, action: PostAction): Promise<void> {
   if (!/^\d+$/.test(id)) return Promise.reject(Error('X post unavailable'));
   const actions = postActions();
   if (actions.read(id)) return commitAction(actions, id, action);
   const previous = pending.get(id) ?? Promise.resolve();
   const next = previous.catch(() => undefined).then(() => commitAction(actions, id, action));
   pending.set(id, next);
   void next.finally(() => { if (pending.get(id) === next) pending.delete(id); });
   return next;
}
