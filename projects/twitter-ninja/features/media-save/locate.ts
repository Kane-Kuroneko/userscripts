/**
 * 时间线上每一组媒体的保存目标。
 * 引用卡单独成组。链接卡片没有帖子媒体，不在这里。
 */

import { articleId, isQuoteCard, quotedId } from '../drawer/tweet-target';
import { completeSlides, quotedIdFromStatus } from '../gallery/open';
import { collectSlides, firstMediaStatusId, mediaCluster, type GallerySlide } from '../gallery/media';
import type { MediaStamp } from './name';
import { stampFromScope } from './stamp';

export interface SavePack {
   tweetId: string;
   slides: GallerySlide[];
   stamp?: MediaStamp;
}

export function saveScopeId(scope: Element): string {
   if (isQuoteCard(scope)) return quotedId(scope) || firstMediaStatusId(scope);
   const article = scope.closest('article');
   return firstMediaStatusId(scope) || (article instanceof HTMLElement ? articleId(article) : '');
}

export function savePlace(box: Element): 'top' | 'bottom' {
   return box.querySelector('video, [data-testid="videoPlayer"], [data-testid="videoComponent"], [data-testid="playButton"]') ? 'top' : 'bottom';
}

export async function loadScopeSlides(scope: Element): Promise<SavePack> {
   const slides = collectSlides(scope);
   const tweetId = await resolveScopeId(scope);
   return { tweetId, slides: await completeSlides(tweetId, slides), stamp: stampFromScope(scope) };
}

async function resolveScopeId(scope: Element): Promise<string> {
   if (!isQuoteCard(scope)) return saveScopeId(scope);
   const linked = quotedId(scope);
   if (linked) return linked;
   const article = scope.closest('article');
   const outer = article instanceof HTMLElement ? articleId(article) : '';
   if (outer) {
      const quoted = await quotedIdFromStatus(outer);
      if (quoted) return quoted;
   }
   return firstMediaStatusId(scope);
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
