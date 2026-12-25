import { useSyncExternalStore } from 'react';
import { articleId, closestQuote } from './tweet-target';
import type { NativeActionState } from './action-availability';

const likeSelector = 'button:is([data-testid="like"], [data-testid="unlike"])';
const bookmarkSelector = 'button:is([data-testid="bookmark"], [data-testid="removeBookmark"])';
const replySelector = '[data-testid="reply"]';
const retweetSelector = '[data-testid="retweet"], [data-testid="unretweet"]';
const articleSelector = 'article[data-testid="tweet"]';
const watchedSelector = `${articleSelector}, ${replySelector}, ${retweetSelector}, ${likeSelector}, ${bookmarkSelector}, time`;

const listeners = new Set<() => void>();
let observer: MutationObserver | undefined;
let scheduled = false;

function allowed(node: HTMLElement | undefined): boolean | undefined {
   if (!node) return undefined;
   return !(node instanceof HTMLButtonElement && node.disabled) && node.getAttribute('aria-disabled') !== 'true';
}

const read = (article: HTMLElement): NativeActionState & { like?: HTMLButtonElement; bookmarkButton?: HTMLButtonElement; liked: boolean; bookmarked: boolean } => {
   const node = (selector: string) => Array.from(article.querySelectorAll<HTMLElement>(selector))
      .find(node => node.closest('article') === article && !closestQuote(node));
   const reply = node(replySelector);
   const retweet = node(retweetSelector);
   const like = node(likeSelector) as HTMLButtonElement | undefined;
   const bookmarkButton = node(bookmarkSelector) as HTMLButtonElement | undefined;
   const retweetAllowed = allowed(retweet);
   return {
      sourceFound: true,
      replyAllowed: allowed(reply),
      quoteAllowed: retweetAllowed,
      retweetAllowed,
      likeAllowed: allowed(like),
      bookmarkAllowed: allowed(bookmarkButton),
      like,
      bookmarkButton,
      liked: like?.dataset.testid === 'unlike',
      bookmarked: bookmarkButton?.dataset.testid === 'removeBookmark',
   };
};

let indexed: Map<string, ReturnType<typeof read>> | undefined;

const refresh = () => {
   const next = new Map<string, ReturnType<typeof read>>();
   for (const article of Array.from(document.querySelectorAll<HTMLElement>(articleSelector))) {
      if (article.closest('#twitter-ninja-root')) continue;
      const id = articleId(article);
      if (!id || next.has(id)) continue;
      const buttons = read(article);
      const prev = indexed?.get(id);
      const same = prev && prev.like === buttons.like && prev.liked === buttons.liked
         && prev.bookmarkButton === buttons.bookmarkButton && prev.bookmarked === buttons.bookmarked
         && prev.replyAllowed === buttons.replyAllowed && prev.retweetAllowed === buttons.retweetAllowed
         && prev.likeAllowed === buttons.likeAllowed && prev.bookmarkAllowed === buttons.bookmarkAllowed;
      next.set(id, same ? prev : buttons);
   }
   indexed = next;
   listeners.forEach(notify => notify());
};

const subscribe = (notify: () => void) => {
   listeners.add(notify);
   if (!observer) {
      observer = new MutationObserver(records => {
         if (scheduled || !records.some(record => {
            const target = record.target;
            if (!(target instanceof Element) || target.closest('#twitter-ninja-root')) return false;
            if (record.type === 'attributes') return target.matches(watchedSelector) || (target.matches('a') && !!target.querySelector('time'));
            return [...Array.from(record.addedNodes), ...Array.from(record.removedNodes)].some(node =>
               node instanceof Element && (node.matches(watchedSelector) || !!node.querySelector(watchedSelector)));
         })) return;
         scheduled = true;
         queueMicrotask(() => { scheduled = false; if (observer) refresh(); });
      });
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-testid', 'href', 'disabled', 'aria-disabled'] });
      refresh();
   }
   return () => {
      listeners.delete(notify);
      if (listeners.size) return;
      observer?.disconnect();
      observer = undefined;
      indexed = undefined;
   };
};

export const useNativeActions = (id: string) => useSyncExternalStore(subscribe, () => {
   // 首次提交前所有回复共享一次扫描。订阅时再核对渲染期间发生的变化。
   if (!indexed) refresh();
   return indexed?.get(id);
});

export const activateNative = (button: HTMLButtonElement | undefined, id: string) => {
   const article = button?.closest<HTMLElement>(articleSelector);
   if (button?.isConnected && article && !article.closest('#twitter-ninja-root') && articleId(article) === id) button.click();
};
