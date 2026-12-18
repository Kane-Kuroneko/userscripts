import { isQuoteCard } from '../drawer/tweet-target';
import { mediaCluster } from '../gallery/media';

export function savePlace(box: Element): 'top' | 'bottom' {
   return box.querySelector('video, [data-testid="videoPlayer"], [data-testid="videoComponent"], [data-testid="playButton"]') ? 'top' : 'bottom';
}

export function saveScopes(root: ParentNode = document): Element[] {
   const list: Element[] = [];
   root.querySelectorAll('article[data-testid="tweet"]').forEach(article => {
      const quotes = new Set<Element>();
      article.querySelectorAll('[data-testid="quoteTweet"], div[role="link"]').forEach(quote => {
         if (quote.closest('article') === article && isQuoteCard(quote)) quotes.add(quote);
      });
      quotes.forEach(quote => list.push(quote));
      list.push(article);
   });
   return list;
}

export { mediaCluster };
