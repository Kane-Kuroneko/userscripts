/**
 * 抽屉状态机
 * 采用 DOM 嫁接渲染原帖（保留媒体与引用卡），评论走 TweetDetail。
 */

import { createReaxable, reaxel } from 'reaxes';
import { useMatchDomain } from '#generic-svc/utils/useMatchDomain';
import { twitterAPI, TweetDetailResult } from '../../services/api.service';
import { reaxel_Settings } from '../../services/settings.service';
import { ParsedReply, ParsedTweet } from '../../core/tweet-parser';

interface DrawerState {
   opened: boolean;
   tweetId: string;
   graftVersion: number;
   focal: ParsedTweet | null;
   replies: ParsedReply[];
   cursor: string;
   hasMore: boolean;
   loading: boolean;
   loadingMore: boolean;
   error: string;
}

let graftedNode: HTMLElement | null = null;
let previousOverflow = '';
let scrollLocked = false;
let requestToken = 0;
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

export const reaxel_Drawer = reaxel(() => {
   const { store, setState } = createReaxable<DrawerState>({
      opened: false,
      tweetId: '',
      graftVersion: 0,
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

   const reset = (): void => {
      requestToken += 1;
      graftedNode = null;
      seenCursors.clear();
      buffered = null;
      setState({
         opened: false,
         tweetId: '',
         graftVersion: 0,
         focal: null,
         replies: [],
         cursor: '',
         hasMore: false,
         loading: false,
         loadingMore: false,
         error: '',
      });
   };

   const close = (): void => {
      reset();
      unlockScroll();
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
            error: result.error || '评论加载失败',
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
         setState({ error: next.error || '下一页加载失败' });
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

   const open = (tweetId: string, article: HTMLElement): void => {
      if (!reaxel_Settings.store.enableDrawerView) return;

      graftedNode = cloneArticle(article);
      requestToken += 1;
      seenCursors.clear();
      buffered = null;

      setState({
         opened: true,
         tweetId,
         graftVersion: store.graftVersion + 1,
         focal: null,
         replies: [],
         cursor: '',
         hasMore: false,
         loading: true,
         loadingMore: false,
         error: '',
      });

      lockScroll();
      void loadPage(tweetId, '');
   };

   const loadMore = (): void => {
      if (!store.opened || store.loading || store.loadingMore) return;
      if (!store.cursor) return;
      void loadPage(store.tweetId, store.cursor);
   };

   const reload = (): void => {
      if (!store.opened || !store.tweetId) return;
      requestToken += 1;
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
      void loadPage(store.tweetId, '');
   };

   const shouldSkipTarget = (target: HTMLElement): boolean => {
      if (!target || typeof target.closest !== 'function') return true;
      if (target.closest('#twitter-ninja-drawer, #twitter-ninja-root')) return true;
      if (
         target.closest(
            'button, [role="button"], [data-testid="reply"], [data-testid="retweet"], [data-testid="like"], [data-testid="bookmark"], [data-testid="caret"], [data-testid="card.wrapper"], [data-testid="quoteTweet"]',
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

      const anchor = target.closest('a[href]') as HTMLAnchorElement | null;
      if (anchor) {
         const href = anchor.getAttribute('href') ?? '';
         if (!href.includes('/status/')) return;
      }

      const article = target.closest('article[data-testid="tweet"], article') as HTMLElement | null;
      if (!article) return;

      const statusAnchor =
         (anchor && anchor.getAttribute('href')?.includes('/status/') ? anchor : null) ??
         (article.querySelector('a[href*="/status/"]') as HTMLAnchorElement | null);
      const matched = (statusAnchor?.getAttribute('href') ?? '').match(/\/status\/(\d+)/);
      if (!matched) return;

      event.preventDefault();
      event.stopPropagation();
      open(matched[1], article);
   };

   const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      if (!store.opened) return;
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
         if (store.opened) close();
      });
   };

   const init = (): void => {
      void useMatchDomain({ hosts: ['x.com', 'twitter.com'] }, install);
   };

   return {
      store,
      setState,
      init,
      open,
      close,
      loadMore,
      reload,
      getGraftedNode: (): HTMLElement | null => graftedNode,
   };
});
