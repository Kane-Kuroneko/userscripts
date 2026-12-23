/**
 * 抽屉里的回复打开当前页的官方编辑框。
 * 只调用带 goBackThroughModals 的 history.push，进入 /compose/post。
 * 填写、上传和发布都留在官方编辑框里，脚本不派发发帖。
 */

import { getCurrentUserId } from '../../platform/x/auth';
import { runtime } from '../../platform/x/page-bridge';
import { moduleFromCatalog } from '../../platform/x/runtime-catalog';

export interface ReplyTweet {
   id: string;
   authorId: string;
   inReplyToId: string;
}

export interface StoredTweet {
   id_str?: string;
   user?: { id_str?: string };
   self_thread?: unknown;
   in_reply_to_status_id_str?: string;
   retweeted_status?: StoredTweet;
}

export interface ComposeLocation {
   pathname: '/compose/post';
   state: { inReplyToStatusId: string; isSelfThreadReply: boolean } | { quotedStatus: StoredTweet };
}

export interface ComposeHistory {
   push: (next: ComposeLocation | { pathname: '/settings/search' }) => void;
   replace: (next: ComposeLocation) => void;
   goBackThroughModals: () => void;
   location: { pathname: string };
}

interface Fiber {
   child?: Fiber | null;
   sibling?: Fiber | null;
   return?: Fiber | null;
   memoizedProps?: { history?: unknown };
}

let composeReturn = '';
let pushing = false;

export function resetComposeGuard(): void {
   composeReturn = '';
   pushing = false;
}

export function armComposeReturn(path: string): void {
   composeReturn = path;
}

export function consumeComposeReturn(nextUrl: string): boolean {
   const armed = composeReturn;
   composeReturn = '';
   pushing = false;
   return armed !== '' && armed === nextUrl;
}

export function isComposeHistory(value: unknown): value is ComposeHistory {
   if (!value || typeof value !== 'object') return false;
   const history = value as ComposeHistory;
   return typeof history.push === 'function'
      && typeof history.replace === 'function'
      && typeof history.goBackThroughModals === 'function'
      && typeof history.location?.pathname === 'string';
}

export function replyComposeLocation(id: string, selfThread: boolean): ComposeLocation {
   return {
      pathname: '/compose/post',
      state: { inReplyToStatusId: id, isSelfThreadReply: selfThread },
   };
}

/** 官方引用菜单把实体放进 state.quotedStatus。转推外壳改引用内层帖。 */
export function quoteComposeLocation(status: StoredTweet): ComposeLocation {
   return {
      pathname: '/compose/post',
      state: { quotedStatus: status.retweeted_status ?? status },
   };
}

export function isSelfThreadReply(target: { authorId: string; inReplyToId: string; selfThread: boolean }, viewerId: string): boolean {
   return viewerId !== '' && target.authorId === viewerId && (target.selfThread || target.inReplyToId === '');
}

export function replyTarget(tweet: ReplyTweet, stored?: StoredTweet): { authorId: string; inReplyToId: string; selfThread: boolean } {
   const source = stored?.id_str === tweet.id
      ? stored
      : stored?.retweeted_status?.id_str === tweet.id
         ? stored.retweeted_status
         : undefined;
   if (!source) return { authorId: tweet.authorId, inReplyToId: tweet.inReplyToId, selfThread: false };
   const inReplyToId = Object.prototype.hasOwnProperty.call(source, 'in_reply_to_status_id_str')
      ? String(source.in_reply_to_status_id_str ?? '')
      : tweet.inReplyToId;
   return {
      authorId: source.user?.id_str || tweet.authorId,
      inReplyToId,
      selfThread: !!source.self_thread,
   };
}

export function findComposeHistory(root: Fiber | null | undefined, here: string): ComposeHistory | undefined {
   let fiber = root ?? undefined;
   const seen = new Set<Fiber>();
   let steps = 0;
   while (fiber && steps < 2500) {
      if (seen.has(fiber)) return;
      seen.add(fiber);
      steps += 1;
      const history = fiber.memoizedProps?.history;
      if (isComposeHistory(history) && history.location.pathname === here) return history;
      if (fiber.child) {
         fiber = fiber.child;
         continue;
      }
      while (fiber && !fiber.sibling) fiber = fiber.return ?? undefined;
      fiber = fiber?.sibling ?? undefined;
   }
}

function ancestorHistory(start: Fiber | undefined, here: string): ComposeHistory | undefined {
   for (let fiber = start, depth = 0; fiber && depth < 80; depth += 1, fiber = fiber.return ?? undefined) {
      const history = fiber.memoizedProps?.history;
      if (isComposeHistory(history) && history.location.pathname === here) return history;
   }
}

function fiberOf(node: Element | null): Fiber | undefined {
   if (!node) return;
   const key = Object.keys(node).find(name => name.startsWith('__reactFiber$') || name.startsWith('__reactContainer$'));
   if (!key) return;
   const value = Reflect.get(node, key) as (Fiber & { current?: Fiber }) | undefined;
   return value?.current ?? value;
}

export function pageComposeHistory(): ComposeHistory | undefined {
   const here = location.pathname;
   const main = document.querySelector('#react-root main') ?? document.querySelector('main');
   return ancestorHistory(fiberOf(main), here) ?? findComposeHistory(fiberOf(document.querySelector('#react-root')), here);
}

function storedTweet(id: string): StoredTweet | undefined {
   try {
      const found = runtime();
      if (!found.catalog.entities || found.catalog.ambiguous.includes('entities')) return;
      const entities = moduleFromCatalog(found.load, found.catalog.entities, 'entity actions') as {
         selectHydrated: (state: unknown, tweetId: string) => StoredTweet | undefined;
      };
      const tweet = entities.selectHydrated(found.store.getState(), id);
      if (tweet?.id_str === id || tweet?.retweeted_status?.id_str === id) return tweet;
   } catch {
      return;
   }
}

export type ReplyOpen = 'opened' | 'busy' | 'unavailable';

function pushCompose(next: ComposeLocation): ReplyOpen {
   if (pushing || location.pathname === '/compose/post') return 'busy';
   const history = pageComposeHistory();
   if (!history) return 'unavailable';
   pushing = true;
   armComposeReturn(`${location.pathname}${location.search}`);
   try {
      history.push(next);
   } catch {
      pushing = false;
      composeReturn = '';
      return 'unavailable';
   }
   pushing = false;
   if (location.pathname !== '/compose/post') {
      composeReturn = '';
      return 'unavailable';
   }
   return 'opened';
}

export function openOfficialReply(tweet: ReplyTweet): ReplyOpen {
   if (!/^\d+$/.test(tweet.id)) return 'unavailable';
   const target = replyTarget(tweet, storedTweet(tweet.id));
   return pushCompose(replyComposeLocation(tweet.id, isSelfThreadReply(target, getCurrentUserId())));
}

export function openOfficialQuote(id: string): ReplyOpen {
   if (!/^\d+$/.test(id)) return 'unavailable';
   const stored = storedTweet(id);
   const status = stored?.id_str === id || stored?.retweeted_status?.id_str === id ? stored : undefined;
   if (!status) return 'unavailable';
   return pushCompose(quoteComposeLocation(status));
}
