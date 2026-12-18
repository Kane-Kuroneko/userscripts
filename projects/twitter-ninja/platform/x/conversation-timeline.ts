import { connectedReplies, parseHydratedTweet, tweetEntities, type HydratedTweet, type ParsedConversation, type ParsedReply } from '../../core/tweet-parser';
import { getCurrentUserId } from './auth';
import { runtime } from './page-bridge';
import { pageContext } from './page-runtime';
import { factoryFromCatalog, moduleFromCatalog, scriptDispatch } from './runtime-catalog';

const MORE_CURSORS = new Set(['ShowMore', 'ShowMoreThreads', 'ShowMoreThreadsPrompt', 'Bottom']);

interface Entry {
   type?: string;
   entryId?: string;
   content?: {
      id?: string;
      cursorType?: string;
      value?: string;
      items?: Entry[];
      promotedMetadata?: unknown;
      displayType?: string;
   };
}

interface TimelineState {
   terminatedStatus?: { atBottom?: boolean };
}

interface Timeline {
   timelineId: string;
   fetchInitial?: () => unknown;
   fetchCursor: (entry: Entry, options?: { count?: number }) => unknown;
   selectEntries: (state: unknown) => Entry[] | undefined;
   selectTimeline: (state: unknown) => TimelineState | undefined;
}

export interface ConversationPage {
   cursorType: string;
   added: number;
}

export interface ConversationReplies {
   timelineId: string;
   ids: string[];
   replyIds: string[];
   pages: ConversationPage[];
}

export interface ConversationSnapshot {
   timelineId: string;
   atBottom: boolean;
   entryCount: number;
   kinds: Record<string, number>;
   replyIds: string[];
}

export interface ConversationDeps {
   store: { getState: () => unknown; dispatch: (action: unknown) => unknown };
   open: (focalTweetId: string) => Timeline;
}

function liveDeps(found = runtime()): ConversationDeps {
   const timelines = new Map<string, Timeline>();
   return {
      store: found.store,
      open: focalTweetId => {
         const cached = timelines.get(focalTweetId);
         if (cached) return cached;
         const created = factoryFromCatalog(found.load, found.catalog)({
            focalTweetId,
            withReplies: true,
            rankingMode: 'Relevance',
         }) as Timeline;
         timelines.set(focalTweetId, created);
         return created;
      },
   };
}

function timelineFor(focalTweetId: string, deps: ConversationDeps): Timeline {
   const created = deps.open(focalTweetId);
   if (
      !created
      || created.timelineId !== `conversation-${focalTweetId}`
      || typeof created.fetchCursor !== 'function'
      || typeof created.selectEntries !== 'function'
      || typeof created.selectTimeline !== 'function'
   ) throw Error('X conversation timeline unavailable');
   return created;
}

function walk(entries: readonly Entry[] | undefined, visit: (entry: Entry) => boolean | void) {
   const seen = new Set<Entry>();
   const enter = (entry: Entry | undefined) => {
      if (!entry || seen.has(entry)) return;
      seen.add(entry);
      if (visit(entry) === false) return;
      entry.content?.items?.forEach(enter);
   };
   entries?.forEach(enter);
}

function cursors(entries: readonly Entry[] | undefined, atBottom: boolean): Entry[] {
   const found: Entry[] = [];
   walk(entries, entry => {
      if (entry.entryId?.startsWith('tweetdetailrelatedtweets')) return false;
      const cursorType = entry.type === 'timelineCursor' ? entry.content?.cursorType : undefined;
      if (!cursorType || !MORE_CURSORS.has(cursorType) || !entry.content?.value) return;
      if (cursorType === 'Bottom' && atBottom) return;
      found.push(entry);
   });
   return found.sort((a, b) => Number(a.content?.cursorType === 'Bottom') - Number(b.content?.cursorType === 'Bottom'));
}

function tweetIds(entries: readonly Entry[] | undefined): string[] {
   const ids: string[] = [];
   walk(entries, entry => {
      if (entry.entryId?.startsWith('tweetdetailrelatedtweets') || entry.content?.promotedMetadata) return false;
      if (entry.type === 'tweet' && entry.content?.id) ids.push(entry.content.id);
   });
   return ids;
}

function entryKind(entry: Entry) {
   if (entry.entryId?.startsWith('tweetdetailrelatedtweets')) return 'related';
   if (entry.entryId?.startsWith('cursor')) return 'cursor';
   if (entry.entryId?.startsWith('conversationthread')) return 'thread';
   if (entry.type === 'tweet') return 'tweet';
   return entry.type ?? 'other';
}

export function describeConversation(focalTweetId: string, deps?: ConversationDeps): ConversationSnapshot {
   if (!/^\d+$/.test(focalTweetId)) throw Error('Invalid conversation id');
   const resolved = deps ?? liveDeps();
   const timeline = timelineFor(focalTweetId, resolved);
   const state = resolved.store.getState();
   const entries = timeline.selectEntries(state) ?? [];
   const kinds: Record<string, number> = {};
   for (const entry of entries) {
      const kind = entryKind(entry);
      kinds[kind] = (kinds[kind] ?? 0) + 1;
   }
   const ids = tweetIds(entries);
   return {
      timelineId: timeline.timelineId,
      atBottom: timeline.selectTimeline(state)?.terminatedStatus?.atBottom === true,
      entryCount: entries.length,
      kinds,
      replyIds: ids.filter(id => id !== focalTweetId),
   };
}

export async function loadConversationReplies(focalTweetId: string, maxPages = 8, deps?: ConversationDeps): Promise<ConversationReplies> {
   if (!/^\d+$/.test(focalTweetId)) throw Error('Invalid conversation id');
   const resolved = deps ?? liveDeps();
   const timeline = timelineFor(focalTweetId, resolved);
   const seen = new Set<string>();
   const pages: ConversationPage[] = [];
   for (let page = 0; page < maxPages; page += 1) {
      const state = resolved.store.getState();
      const before = timeline.selectEntries(state) ?? [];
      const atBottom = timeline.selectTimeline(state)?.terminatedStatus?.atBottom === true;
      const cursor = cursors(before, atBottom).find(entry => {
         const value = entry.content?.value;
         return !!value && !seen.has(value);
      });
      const cursorType = cursor?.content?.cursorType;
      const token = cursor?.content?.value;
      if (!cursor || !cursorType || !token) break;
      seen.add(token);
      const beforeIds = new Set(tweetIds(before));
      await scriptDispatch(resolved.store, timeline.fetchCursor(cursor, { count: 40 }));
      const added = tweetIds(timeline.selectEntries(resolved.store.getState())).filter(id => !beforeIds.has(id)).length;
      pages.push({ cursorType, added });
      if (added === 0) break;
   }
   const ids = tweetIds(timeline.selectEntries(resolved.store.getState()));
   return {
      timelineId: timeline.timelineId,
      ids,
      replyIds: ids.filter(id => id !== focalTweetId),
      pages,
   };
}

interface TweetSelector {
   selectHydrated: (state: unknown, id: string) => HydratedTweet | undefined;
}

function searchFor(id: string, found: ReturnType<typeof runtime>): Timeline {
   const create = moduleFromCatalog(found.load, found.catalog.search, 'search timeline');
   const query = 'conversation_id:' + id;
   const timeline = create({ query, searchMode: 'live', searchTimelinesGraphQLEnabled: true });
   if (timeline?.timelineId !== 'gql-search-' + query + '-live') throw Error('X search timeline unavailable');
   return timeline;
}

// 只派发 X 的整页加载动作，翻页必须匹配当前时间线里真实存在的游标条目。
export async function readTimelinePage(kind: 'conversation' | 'search', id: string, cursor: string, known: readonly string[] = []): Promise<ParsedConversation> {
   if (!/^\d+$/.test(id)) throw Error('Invalid conversation id');
   const viewer = getCurrentUserId();
   if (!viewer) throw Error('X account unavailable');
   const found = runtime();
   const { store } = found;
   const timeline = kind === 'conversation' ? timelineFor(id, liveDeps(found)) : searchFor(id, found);
   const entities = moduleFromCatalog(found.load, found.catalog.entities, 'tweets') as TweetSelector;
   const available = (state: unknown) => cursors(timeline.selectEntries(state), timeline.selectTimeline(state)?.terminatedStatus?.atBottom === true);
   const before = store.getState();
   if (cursor) {
      const entry = available(before).find(item => item.content?.value === cursor);
      if (entry) await scriptDispatch(store, timeline.fetchCursor(entry));
   } else if (!timeline.selectEntries(before)?.length) {
      if (!timeline.fetchInitial) throw Error('X timeline unavailable');
      await scriptDispatch(store, timeline.fetchInitial());
   }
   if (viewer !== getCurrentUserId() || store !== pageContext().store) throw Error('X account changed');
   const state = store.getState();
   const entries = timeline.selectEntries(state);
   if (!entries) throw Error('X timeline unavailable');
   const select = (key: string) => entities.selectHydrated(state, key);
   const focal = kind === 'conversation' ? parseHydratedTweet(select(id) ?? {}) : null;
   const replies: ParsedReply[] = [];
   const roots = new Set<string>();
   const seen = new Set([id, ...known]);
   walk(entries, entry => {
      if (entry.entryId?.startsWith('tweetdetailrelatedtweets') || entry.content?.promotedMetadata) return false;
      const key = entry.content?.id;
      if (entry.type !== 'tweet' || !key || seen.has(key)) return;
      const tweet = select(key);
      if (tweet?.id_str !== key || !tweet.in_reply_to_status_id_str) return;
      const parsed = parseHydratedTweet(tweet);
      if (!parsed) return;
      if (tweet.conversation_id_str === id) roots.add(key);
      if (kind === 'search' && (!roots.has(key) || !(parsed.authorBlocked || parsed.authorMuted))) return;
      seen.add(key);
      const depth = parsed.inReplyToId === id || entry.content?.displayType === 'SelfThread' ? 0 : 1;
      replies.push({ ...parsed, depth });
   });
   const next = available(state).find(item => item.content?.value !== cursor);
   return { focal, replies: connectedReplies(replies, id, known, roots), bottomCursor: next?.content?.value ?? '' };
}

export function recentAuthorPosts(userId: string, count: number) {
   const found = runtime();
   const state = found.store.getState();
   const tweets = tweetEntities(state) ?? {};
   const entities = moduleFromCatalog(found.load, found.catalog.entities, 'tweets') as TweetSelector;
   const posts: { text: string; timestamp: string }[] = [];
   const ids = Object.keys(tweets).filter(id => {
      const raw = tweets[id] as { user?: string | { id_str?: string } } | undefined;
      const author = typeof raw?.user === 'string' ? raw.user : raw?.user?.id_str;
      return author === userId;
   }).sort((a, b) => b.length - a.length || b.localeCompare(a));
   for (const id of ids) {
      const tweet = entities.selectHydrated(state, id);
      if (tweet?.user?.id_str !== userId || tweet.retweeted_status) continue;
      const post = parseHydratedTweet(tweet);
      if (post?.text) posts.push({ text: post.text, timestamp: post.createdAt });
      if (posts.length >= count) break;
   }
   return posts;
}
