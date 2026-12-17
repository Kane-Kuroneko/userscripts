/**
 * 抽屉状态机
 * 采用 DOM 嫁接渲染原帖（保留媒体与引用卡），评论走 TweetDetail。
 */

import { createReaxable } from 'reaxes';
import { twitterAPI, TweetDetailResult } from '../../services/api.service';
import { ParsedReply, ParsedTweet } from '../../core/tweet-parser';
import { placePostedReplies } from './posted-reply';
import { bindGraftAuthors } from './Author';
import { bindGraftTranslation } from './graft-translation';
import { closestQuote } from './tweet-target';
import { t } from '../../i18n';

interface DrawerState {
   tweetId: string;
   focal: ParsedTweet | null;
   replies: ParsedReply[];
   cursor: string;
   hasMore: boolean;
   loading: boolean;
   loadingMore: boolean;
   error: string;
}

const cloneArticle = (article: HTMLElement) => {
   const wrapper = document.createElement('div');
   wrapper.className = 'tn-graft';

   const clone = article.cloneNode(true) as HTMLElement;
   const outer = (selector: string) => Array.from(clone.querySelectorAll<HTMLElement>(selector)).find(node => !closestQuote(node));
   const initialBio = outer('[data-tn-timeline-bio]')?.textContent ?? '';
   clone.querySelectorAll('.tn-badge, [data-tn-timeline-bio], .tn-reveal, .tn-timeline-block, .tn-save-host').forEach(node => node.remove());
   for (const mark of ['data-tn-badge', 'data-tn-signature', 'data-tn-hidden']) {
      clone.querySelectorAll(`[${mark}]`).forEach(node => node.removeAttribute(mark));
   }
   clone.removeAttribute('id');
   clone.removeAttribute('tabindex');
   clone.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
   /* 操作栏的 React 监听不会跟着克隆走，整组交给 TweetActions。翻译按钮留着，稍后绑回官方按钮。 */
   clone.querySelectorAll('[role="group"]').forEach(group => {
      if (group.querySelector('[data-testid="reply"], [data-testid="like"], [data-testid="retweet"]')) {
         group.remove();
      }
   });
   clone.querySelectorAll('a[href$="/analytics"]').forEach(node => node.remove());
   clone.querySelectorAll('a[href]').forEach(node => {
      node.setAttribute('tabindex', '-1');
      node.setAttribute('rel', 'noopener noreferrer');
   });
   clone.querySelectorAll('video').forEach(node => {
      node.removeAttribute('autoplay');
      node.setAttribute('muted', 'true');
   });

   bindGraftAuthors(clone);
   const caret = outer('[data-testid="caret"]');
   const grok = outer('button[aria-label*="grok" i], [role="button"][aria-label*="grok" i]');
   const tools = document.createElement('span');
   tools.className = 'tn-graft-tools';
   const anchor = caret ?? grok;
   const name = outer('[data-testid="User-Name"]');
   const bio = document.createElement('div');
   bio.className = 'tn-graft-bio';
   if (name) {
      const identity = document.createElement('div');
      identity.className = 'tn-author-info';
      name.replaceWith(identity);
      identity.append(name, bio);
   }
   if (caret && grok) grok.remove();
   if (anchor) anchor.replaceWith(tools);
   bindGraftTranslation(article, clone);
   wrapper.appendChild(clone);
   return { element: wrapper, tools: anchor ? tools : null, bio: name ? bio : null, initialBio };
};

export const createPage = (initialId: string, article?: HTMLElement, quoteOf?: string) => {
   const slots = article ? cloneArticle(article) : null;
   const graft = slots?.element ?? null;
   let requestToken = 0;
   const { store, setState } = createReaxable<DrawerState>({
      tweetId: initialId,
      focal: null,
      replies: [],
      cursor: '',
      hasMore: false,
      loading: false,
      loadingMore: false,
      error: '',
   });
   const seenCursors = new Set<string>();
   const postedReplies: ParsedReply[] = [];
   let disposed = false;
   let buffered: TweetDetailResult | null = null;

   const withPosted = (replies: ParsedReply[]) => {
      const merged = placePostedReplies(postedReplies, replies, store.focal?.id || store.tweetId);
      const counts = new Map(store.replies.map(reply => [reply.id, reply.replyCount]));
      if (store.focal) counts.set(store.focal.id, store.focal.replyCount);
      return merged.map(reply => {
         const previous = counts.get(reply.id);
         return previous === undefined ? reply : { ...reply, replyCount: Math.max(reply.replyCount, previous) };
      });
   };

   const keptFocal = (incoming: ParsedTweet | null) => {
      if (!incoming) return store.focal;
      if (!store.focal || store.focal.id !== incoming.id) return incoming;
      return { ...incoming, replyCount: Math.max(incoming.replyCount, store.focal.replyCount) };
   };

   const loadPage = async (tweetId: string, cursor: string): Promise<void> => {
      const token = (requestToken += 1);
      const isFirstPage = cursor.length === 0;

      setState(isFirstPage ? { loading: true, error: '' } : { loadingMore: true, error: '' });

      const result = (!isFirstPage && buffered) || await twitterAPI.getTweetDetail(tweetId, cursor, store.replies.map(reply => reply.id));
      if (token !== requestToken || store.tweetId !== tweetId) return;
      buffered = null;

      if (!result.ok) {
         setState({
            loading: false,
            loadingMore: false,
            error: result.error || t('failed', { action: t('replies') }),
         });
         return;
      }

      const nextReplies = isFirstPage
         ? result.replies
         : [...store.replies, ...result.replies.filter(reply => !store.replies.some(item => item.id === reply.id))];
      const addedCount = isFirstPage ? result.replies.length : nextReplies.length - store.replies.length;
      const nextCursor = result.bottomCursor;
      const cursorAdvanced =
         Boolean(nextCursor) && nextCursor !== cursor && !seenCursors.has(nextCursor) && addedCount > 0;

      if (cursor) seenCursors.add(cursor);

      setState({
         focal: keptFocal(result.focal ?? store.focal),
         replies: withPosted(nextReplies),
         cursor: cursorAdvanced ? nextCursor : '',
         hasMore: false,
         loading: false,
         loadingMore: false,
         error: '',
      });
      if (!cursorAdvanced || nextReplies.length >= 800) return;
      const ids = nextReplies.map(reply => reply.id);
      const next = await twitterAPI.getTweetDetail(tweetId, nextCursor, ids);
      if (token !== requestToken || store.tweetId !== tweetId) return;
      if (!next.ok) {
         setState({ error: next.error || t('failed', { action: t('more') }) });
         return;
      }
      const seenIds = new Set(ids);
      if (!next.replies.some(reply => !seenIds.has(reply.id))) {
         setState({ cursor: '' });
         return;
      }
      buffered = next;
      setState({ hasMore: true });
   };

   const loadMore = (): void => {
      if (store.loading || store.loadingMore) return;
      if (!store.cursor) return;
      void loadPage(store.tweetId, store.cursor);
   };

   const reload = async (): Promise<void> => {
      const token = ++requestToken;
      seenCursors.clear();
      buffered = null;
      setState({
         replies: [],
         cursor: '',
         hasMore: false,
         loading: true,
         loadingMore: false,
         error: '',
      });
      if (!store.tweetId && quoteOf) {
         const parent = await twitterAPI.getTweetDetail(quoteOf);
         if (requestToken !== token) return;
         const id = parent.focal?.quote?.id;
         if (!id || id === quoteOf) {
            setState({ loading: false, error: parent.error || t('unavailable') });
            return;
         }
         setState({ tweetId: id });
      }
      await loadPage(store.tweetId, '');
   };

   const prependReply = (reply: ParsedReply, parentId: string) => {
      if (disposed || postedReplies.some(item => item.id === reply.id)) return;
      postedReplies.push(reply);
      const focal = store.focal?.id === parentId ? { ...store.focal, replyCount: store.focal.replyCount + 1 } : store.focal;
      const replies = withPosted(store.replies).map(item => item.id === parentId ? { ...item, replyCount: item.replyCount + 1 } : item);
      setState({ focal, replies });
   };

   void reload();
   return { store, graft, slots, loadMore, reload, prependReply, dispose: () => { disposed = true; requestToken++; } };
};

export type DrawerPage = ReturnType<typeof createPage>;
