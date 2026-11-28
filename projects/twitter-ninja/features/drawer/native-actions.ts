import { useSyncExternalStore } from 'react';
import { articleId, closestQuote } from './tweet-target';

const likeSelector = 'button:is([data-testid="like"], [data-testid="unlike"])';
const bookmarkSelector = 'button:is([data-testid="bookmark"], [data-testid="removeBookmark"])';
const articleSelector = 'article[data-testid="tweet"]';
const watchedSelector = `${articleSelector}, ${likeSelector}, ${bookmarkSelector}, time`;

const listeners = new Set<() => void>();
let observer: MutationObserver | undefined;
let scheduled = false;

const read = (article: HTMLElement) => {
   const button = (selector: string) => Array.from(article.querySelectorAll<HTMLButtonElement>(selector))
      .find(node => node.closest('article') === article && !closestQuote(node));
   const like = button(likeSelector);
   const bookmark = button(bookmarkSelector);
   return { like, liked: like?.dataset.testid === 'unlike', bookmark, bookmarked: bookmark?.dataset.testid === 'removeBookmark' };
};

let indexed = new Map<string, ReturnType<typeof read>>();

const refresh = () => {
   const next = new Map<string, ReturnType<typeof read>>();
   for (const article of Array.from(document.querySelectorAll<HTMLElement>(articleSelector))) {
      if (article.closest('#twitter-ninja-root')) continue;
      const id = articleId(article);
      if (!id || next.has(id)) continue;
      const buttons = read(article);
      const prev = indexed.get(id);
      next.set(id, prev && prev.like === buttons.like && prev.liked === buttons.liked && prev.bookmark === buttons.bookmark && prev.bookmarked === buttons.bookmarked ? prev : buttons);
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
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-testid', 'href'] });
      refresh();
   }
   return () => {
      listeners.delete(notify);
      if (listeners.size) return;
      observer?.disconnect();
      observer = undefined;
      indexed.clear();
   };
};

export const useNativeActions = (id: string) => useSyncExternalStore(subscribe, () => indexed.get(id));

export const activateNative = (button: HTMLButtonElement | undefined, id: string) => {
   const article = button?.closest<HTMLElement>(articleSelector);
   if (button?.isConnected && article && !article.closest('#twitter-ninja-root') && articleId(article) === id) button.click();
};
