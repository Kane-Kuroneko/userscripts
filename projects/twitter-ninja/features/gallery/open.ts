import { articleId, quoteCardOf, quotedId } from '../drawer/tweet-target';
import { loadedEntities } from '../../platform/x/page-runtime';
import { hasMediaUrl, collectSlides, indexInScope, mergeSlides, nestedStatusId, quotedStatusId, slidesFromEntity, tweetIdFromHref, type GallerySlide } from './media';
import { continuationTime } from './playback';
import { reaxel_Gallery } from './reaxel';

export interface OpenedMedia {
   tweetId: string;
   article: HTMLElement | null;
}

export function openGalleryFrom(target: Element, dismissDrawer = false): OpenedMedia | null {
   const quote = quoteCardOf(target);
   const article = target.closest('article');
   const scope = quote ?? article;
   if (!scope) return null;
   const slides = collectSlides(scope);
   if (!slides.length) return null;
   const resumeAt = continuationFrom(target);
   const parentId = article instanceof HTMLElement ? articleId(article) : '';
   const linked = tweetIdFromHref(target.closest('a[href]')?.getAttribute('href') ?? '');
   const fromQuote = quote ? quotedId(quote) : '';
   const tweetId = quote ? fromQuote || linked || quotedIdFromStatus(parentId) : linked || parentId;
   const ready = completeSlides(tweetId, slides);
   const index = indexInScope(scope, target);
   if (!ready[index] || !hasMediaUrl(ready[index])) return null;
   reaxel_Gallery.open(ready, index, tweetId, resumeAt, dismissDrawer);
   return {
      tweetId,
      article: !quote && article instanceof HTMLElement && tweetId === parentId ? article : null,
   };
}

function continuationFrom(target: Element): number {
   const host = target.closest('[data-testid="videoPlayer"], [data-testid="videoComponent"], video');
   const video = host instanceof HTMLVideoElement ? host : host?.querySelector('video');
   return video instanceof HTMLVideoElement ? continuationTime(video.currentTime, video.duration) : 0;
}

function needsFile(slides: readonly GallerySlide[]) {
   return slides.some(slide => slide.kind !== 'photo' && !hasMediaUrl(slide));
}

/** Read the loaded MP4 variants only when the visible group lacks a file. */
export function completeSlides(tweetId: string, slides: readonly GallerySlide[]): GallerySlide[] {
   if (!needsFile(slides) || !/^\d+$/.test(tweetId)) return [...slides];
   const incoming = readEntitySlides(tweetId);
   if (incoming.length !== slides.length) return [...slides];
   return mergeSlides(slides, incoming);
}

/** 引用卡没有永久链接时，被引用的帖子号在外层帖实体上。 */
export function quotedIdFromStatus(tweetId: string): string {
   return quotedStatusId(selectTweet(tweetId));
}

function selectTweet(tweetId: string) {
   if (/^\d+$/.test(tweetId)) return loadedEntities()?.tweets?.entities?.[tweetId];
}

function readEntitySlides(tweetId: string): GallerySlide[] {
   try {
      const selected = selectTweet(tweetId);
      const slides = slidesFromEntity(selected);
      if (slides.some(slide => slide.kind !== 'photo' && hasMediaUrl(slide))) return slides;
      const nested = nestedStatusId(selected);
      if (!nested || nested === tweetId) return slides;
      const inner = slidesFromEntity(selectTweet(nested));
      return inner.length ? inner : slides;
   } catch {
      return [];
   }
}
