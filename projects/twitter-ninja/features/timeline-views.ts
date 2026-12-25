import { tweetEntities } from '../core/tweet-parser';
import { language, t } from '../i18n';
import { pageContext } from '../platform/x/page-runtime';
import { articleId, closestQuote } from './drawer/tweet-target';

export const viewsPath = 'M8.75 21V3h2v18h-2zM18 21V8.5h2V21h-2zM4 21l.004-10h2L6 21H4zm9.248 0v-7h2v7h-2z';

type Tweets = Record<string, { id_str?: string; views?: { count?: number | string; state?: string } }>;
type Store = ReturnType<typeof pageContext>['store'];

function loadedTweets(store: Store) {
   return tweetEntities(store.getState()) as Tweets | undefined;
}

function createCounter() {
   const counter = document.createElement('span');
   counter.className = 'tn-timeline-views';
   counter.setAttribute('role', 'img');
   counter.addEventListener('click', event => event.stopPropagation());
   const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
   icon.setAttribute('viewBox', '0 0 24 24');
   icon.setAttribute('aria-hidden', 'true');
   const path = document.createElementNS(icon.namespaceURI, 'path');
   path.setAttribute('d', viewsPath);
   icon.append(path);
   counter.append(icon, document.createTextNode(''));
   return counter;
}

// 只读时间线已经加载的实体。缺少计数或已有官方统计入口时让出位置。
export function installTimelineViews() {
   let store: Store | undefined;
   let tweets: Tweets | undefined;
   let unsubscribe: (() => void) | undefined;
   let frame = 0;
   const schedule = () => {
      if (!frame) frame = requestAnimationFrame(scan);
   };
   function scan() {
      frame = 0;
      let current: Store | undefined;
      try { current = pageContext().store; } catch { /* X may still be mounting. */ }
      if (current !== store) {
         unsubscribe?.();
         store = current;
         unsubscribe = store?.subscribe(() => {
            if (store && loadedTweets(store) !== tweets) schedule();
         });
      }
      tweets = store && loadedTweets(store);
      const locale = language();
      let compact: Intl.NumberFormat | undefined;
      let full: Intl.NumberFormat | undefined;
      for (const article of document.querySelectorAll<HTMLElement>('article[data-testid="tweet"]')) {
         if (article.closest('#twitter-ninja-root')) continue;
         const counter = article.querySelector<HTMLElement>('.tn-timeline-views');
         const id = articleId(article);
         const tweet = tweets?.[id];
         const views = tweet?.views;
         const count = typeof views?.count === 'string' && views.count.trim() ? Number(views.count) : views?.count;
         if (!id || tweet?.id_str !== id || views?.state !== 'EnabledWithCount'
            || typeof count !== 'number' || !Number.isSafeInteger(count) || count < 0) {
            counter?.remove();
            continue;
         }
         const like = article.querySelector('[role="group"] :is([data-testid="like"], [data-testid="unlike"])');
         const group = like?.closest('[role="group"]');
         if (!like || !group || closestQuote(group) || article.querySelector('a[href*="/analytics"], [data-testid="viewCount"]')) {
            counter?.remove();
            continue;
         }
         let slot = like;
         while (slot.parentElement && slot.parentElement !== group) slot = slot.parentElement;
         const node = counter ?? createCounter();
         const key = locale + ':' + count;
         if (node.dataset.views !== key) {
            compact ??= new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 });
            full ??= new Intl.NumberFormat(locale);
            const label = full.format(count) + ' · ' + t('views');
            node.dataset.views = key;
            node.title = label;
            node.setAttribute('aria-label', label);
            node.lastChild!.nodeValue = compact.format(count);
         }
         if (slot.nextElementSibling !== node) slot.after(node);
      }
   }
   const observer = new MutationObserver(records => {
      if (frame) return;
      for (const record of records) {
         const target = record.target;
         if (!(target instanceof Element) || target.closest('#twitter-ninja-root')) continue;
         if (target.closest('article[data-testid="tweet"]')) return schedule();
         for (const child of record.addedNodes) {
            if (child instanceof Element && child.id !== 'twitter-ninja-root'
               && (child.matches('article') || child.querySelector('article'))) return schedule();
         }
      }
   });
   observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['href', 'data-testid'] });
   schedule();
   return schedule;
}
