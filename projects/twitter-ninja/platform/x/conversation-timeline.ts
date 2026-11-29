import { pageContext, pageModules } from './page-runtime';

const CONVERSATION_MODULE = 927741;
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

interface Timeline {
   timelineId: string;
   fetchCursor: (entry: Entry, options?: { count?: number }) => unknown;
   selectEntries: (state: unknown) => Entry[] | undefined;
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

function timelineFor(focalTweetId: string): Timeline {
   const created = pageModules()(CONVERSATION_MODULE)?.Ay?.({
      focalTweetId,
      withReplies: true,
      rankingMode: 'Relevance',
   });
   if (
      !created
      || created.timelineId !== `conversation-${focalTweetId}`
      || typeof created.fetchCursor !== 'function'
      || typeof created.selectEntries !== 'function'
   ) throw Error('X conversation timeline unavailable');
   return created;
}

function walk(entries: readonly Entry[] | undefined, visit: (entry: Entry) => void) {
   const seen = new Set<Entry>();
   const enter = (entry: Entry | undefined) => {
      if (!entry || seen.has(entry)) return;
      seen.add(entry);
      visit(entry);
      entry.content?.items?.forEach(enter);
   };
   entries?.forEach(enter);
}

function cursors(entries: readonly Entry[] | undefined): Entry[] {
   const found: Entry[] = [];
   walk(entries, entry => {
      const cursorType = entry.type === 'timelineCursor' ? entry.content?.cursorType : undefined;
      if (cursorType && MORE_CURSORS.has(cursorType) && entry.content?.value) found.push(entry);
   });
   return found.sort((a, b) => Number(a.content?.cursorType === 'Bottom') - Number(b.content?.cursorType === 'Bottom'));
}

function tweetIds(entries: readonly Entry[] | undefined): string[] {
   const ids: string[] = [];
   walk(entries, entry => {
      if (entry.type === 'tweet' && entry.content?.id) ids.push(entry.content.id);
   });
   return ids;
}

export async function loadConversationReplies(focalTweetId: string, maxPages = 8): Promise<ConversationReplies> {
   if (!/^\d+$/.test(focalTweetId)) throw Error('Invalid conversation id');
   const { store } = pageContext();
   const timeline = timelineFor(focalTweetId);
   const seen = new Set<string>();
   const pages: ConversationPage[] = [];
   for (let page = 0; page < maxPages; page += 1) {
      const before = timeline.selectEntries(store.getState()) ?? [];
      const cursor = cursors(before).find(entry => {
         const value = entry.content?.value;
         return !!value && !seen.has(value);
      });
      const cursorType = cursor?.content?.cursorType;
      const token = cursor?.content?.value;
      if (!cursor || !cursorType || !token) break;
      seen.add(token);
      const beforeIds = new Set(tweetIds(before));
      await store.dispatch(timeline.fetchCursor(cursor, { count: 40 }));
      const afterIds = tweetIds(timeline.selectEntries(store.getState()));
      pages.push({ cursorType, added: afterIds.filter(id => !beforeIds.has(id)).length });
   }
   const ids = tweetIds(timeline.selectEntries(store.getState()));
   return {
      timelineId: timeline.timelineId,
      ids,
      replyIds: ids.filter(id => id !== focalTweetId),
      pages,
   };
}
