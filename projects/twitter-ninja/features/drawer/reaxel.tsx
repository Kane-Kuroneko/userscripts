/**
 * 抽屉状态机
 * 采用 DOM 嫁接渲染原帖（保留媒体与引用卡），评论走 TweetDetail。
 */

import { createStore } from '../../core/store';
import { twitterAPI, TweetDetailResult } from '../../services/api.service';
import { reaxel_Settings } from '../../services/settings.service';
import { ParsedReply, ParsedTweet } from '../../core/tweet-parser';
import { articleId, closestQuote, quotedId, statusId } from './tweet-target';
import { bindGraftAuthors } from './Author';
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

let previousOverflow = '';
let scrollLocked = false;
let installed = false;

const cloneArticle = (article: HTMLElement): HTMLElement => {
   const wrapper = document.createElement('div');
   wrapper.className = 'tn-graft';

   const clone = article.cloneNode(true) as HTMLElement;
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
   wrapper.appendChild(clone);
   return wrapper;
};

const lockScroll = (): void => {
   if (scrollLocked) return;
   previousOverflow = document.documentElement.style.overflow;
   document.documentElement.style.overflow = 'hidden';
   scrollLocked = true;
};

const unlockScroll = (): void => {
   if (!scrollLocked) return;
   document.documentElement.style.overflow = previousOverflow;
   previousOverflow = '';
   scrollLocked = false;
};

const createPage = (initialId: string, article?: HTMLElement, quoteOf?: string) => {
   const graft = article ? cloneArticle(article) : null;
   let requestToken = 0;
   const { store, setState, useStore } = createStore<DrawerState>({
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
   return { store, useStore, graft, loadMore, reload, dispose: () => { requestToken++; } };
};

export type DrawerPage = ReturnType<typeof createPage>;

export const reaxel_Drawer = (() => {
   const pages: DrawerPage[] = [];
   const { store, setState, useStore } = createStore({ depth: 0 });

   const close = (): void => {
      pages.splice(0).forEach(page => page.dispose());
      setState({ depth: 0 });
      unlockScroll();
   };

   const open = (id: string, article?: HTMLElement, quoteOf?: string): void => {
      if (!reaxel_Settings.store.enableDrawerView || (!id && !quoteOf)) return;
      if (id && pages[pages.length - 1]?.store.tweetId === id) return;
      pages.push(createPage(id, article, quoteOf));
      setState({ depth: pages.length });
      lockScroll();
   };

   const back = (): void => {
      if (pages.length <= 1) return close();
      pages.pop()?.dispose();
      setState({ depth: pages.length });
   };

   const shouldSkipTarget = (target: HTMLElement): boolean => {
      if (!target || typeof target.closest !== 'function') return true;
      if (target.closest('#twitter-ninja-drawer, #twitter-ninja-root')) return true;
      if (
         target.closest(
            'button, [role="button"], [data-testid="reply"], [data-testid="retweet"], [data-testid="like"], [data-testid="bookmark"], [data-testid="caret"], [data-testid="card.wrapper"]',
         )
      ) {
         return true;
      }
      if (
         target.closest(
            'video, [data-testid="videoPlayer"], [data-testid="videoComponent"], [data-testid="tweetPhoto"]',
         )
      ) {
         return true;
      }
      return false;
   };

   const handleDocumentClick = (event: MouseEvent): void => {
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!reaxel_Settings.store.enableDrawerView) return;

      const target = event.target as HTMLElement | null;
      if (!target || shouldSkipTarget(target)) return;

      const selection = window.getSelection();
      if (selection && selection.toString().length > 0) return;

      const article = target.closest('article[data-testid="tweet"], article') as HTMLElement | null;
      if (!article) return;
      const quote = closestQuote(target);
      const anchor = target.closest('a[href]');
      const linkedId = statusId(anchor);
      if (anchor && !linkedId) return;
      const parentId = articleId(article);
      const id = linkedId || (quote ? quotedId(quote) : parentId);
      if (!id && !(quote && parentId)) return;

      event.preventDefault();
      event.stopPropagation();
      open(id, !quote && id === parentId ? article : undefined, quote ? parentId : undefined);
   };

   const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      if (!store.depth) return;
      event.preventDefault();
      event.stopPropagation();
      close();
   };

   const install = (): void => {
      if (installed) return;
      installed = true;

      document.addEventListener('click', handleDocumentClick, true);
      document.addEventListener('keydown', handleKeyDown, true);
      window.addEventListener('popstate', () => {
         if (store.depth) close();
      });
   };

   const init = (): void => {
      if (['x.com', 'twitter.com'].includes(location.hostname)) install();
   };

   return {
      store,
      pages,
      useStore,
      init,
      open,
      close,
      back,
   };
})();
