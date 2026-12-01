import { runtime } from './page-bridge';
import { factoryFromCatalog, scriptDispatch } from './runtime-catalog';

const MORE_CURSORS = new Set(['ShowMore', 'ShowMoreThreads', 'ShowMoreThreadsPrompt', 'Bottom']);

interface Entry {
   type?: string;
   entryId?: string;
   content?: {
      id?: string;
      cursorType?: string;
      value?: string;
      items?: Entry[];
   };
}

interface TimelineState {
   terminatedStatus?: { atBottom?: boolean };
}

interface Timeline {
   timelineId: string;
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

function liveDeps(): ConversationDeps {
   const found = runtime();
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
      if (entry.entryId?.startsWith('tweetdetailrelatedtweets')) return false;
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
