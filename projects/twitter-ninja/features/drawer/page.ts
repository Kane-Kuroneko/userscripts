/**
 * 抽屉状态机
 * 采用 DOM 嫁接渲染原帖（保留媒体与引用卡），评论走 TweetDetail。
 */

import { createReaxable } from 'reaxes';
import { twitterAPI, TweetDetailResult } from '../../services/api.service';
import { ParsedReply, ParsedTweet } from '../../core/tweet-parser';
import { bindGraftAuthors } from './Author';
import { closestQuote } from './tweet-target';
import { headerActionStart } from './header-actions';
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

const cloneArticle = (article: HTMLElement): HTMLElement => {
   const wrapper = document.createElement('div');
   wrapper.className = 'tn-graft';

   const clone = article.cloneNode(true) as HTMLElement;
   clone.querySelectorAll('.tn-badge, [data-tn-timeline-bio], .tn-reveal, .tn-timeline-block').forEach(node => node.remove());
   for (const mark of ['data-tn-badge', 'data-tn-signature', 'data-tn-hidden']) {
      clone.querySelectorAll(`[${mark}]`).forEach(node => node.removeAttribute(mark));
   }
   clone.removeAttribute('id');
   clone.removeAttribute('tabindex');
   clone.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
   /* 克隆后的按钮没有 React 事件，留着只会误导用户；操作栏统一由 TweetActions 承担 */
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
   const caret = Array.from(clone.querySelectorAll('[data-testid="caret"]')).find(node => !closestQuote(node));
   if (caret) {
      const more = document.createElement('span');
      more.className = 'tn-graft-more-slot';
      const block = document.createElement('span');
      block.className = 'tn-graft-block-slot';
      headerActionStart(clone, caret).before(block);
      caret.replaceWith(more);
   }
   wrapper.appendChild(clone);
   return wrapper;
};

export const createPage = (initialId: string, article?: HTMLElement, quoteOf?: string) => {
   const graft = article ? cloneArticle(article) : null;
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
   let buffered: TweetDetailResult | null = null;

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
         focal: result.focal ?? store.focal,
         replies: nextReplies,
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

   void reload();
   return { store, graft, loadMore, reload, dispose: () => { requestToken++; } };
};

export type DrawerPage = ReturnType<typeof createPage>;
