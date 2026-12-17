/**
 * 点开帖子里的图片或视频，只打开脚本画廊，不进入 X 的 /photo 路由。
 * 视频没有直链时，再读已经在 store 里的实体；没有则让官方 fetchOneIfNeeded 补一次。
 */

import { articleId, quotedId } from '../drawer/tweet-target';
import { moduleFromCatalog } from '../../platform/x/runtime-catalog';
import { runtime } from '../../platform/x/page-bridge';
import { postActions } from '../../platform/x/post-actions';
import { canSave, collectSlides, indexInScope, mergeSlides, nestedStatusId, slidesFromEntity, tweetIdFromHref, type GallerySlide } from './media';
import { continuationTime } from './playback';
import { reaxel_Gallery } from './reaxel';

export interface OpenedMedia {
   tweetId: string;
   quoteOf: string;
   article: HTMLElement | null;
}

export function openGalleryFrom(target: Element, dismissDrawer = false): OpenedMedia | null {
   const quote = target.closest('[data-testid="quoteTweet"]');
   const article = target.closest('article');
   const scope = quote ?? article;
   if (!scope) return null;
   const slides = collectSlides(scope);
   if (!slides.length) return null;
   const resumeAt = continuationFrom(target);
   scope.querySelectorAll('video').forEach(video => video.pause());
   const parentId = article instanceof HTMLElement ? articleId(article) : '';
   const linked = tweetIdFromHref(target.closest('a[href]')?.getAttribute('href') ?? '');
   const tweetId = linked || (quote instanceof HTMLElement ? quotedId(quote) : parentId);
   const token = reaxel_Gallery.open(slides, indexInScope(scope, target), tweetId, resumeAt, dismissDrawer);
   if (token && slides.some(slide => slide.kind !== 'photo' && !canSave(slide))) void enrich(token, tweetId, slides);
   return {
      tweetId,
      quoteOf: quote && parentId && parentId !== tweetId ? parentId : '',
      article: !quote && article instanceof HTMLElement && tweetId === parentId ? article : null,
   };
}

function continuationFrom(target: Element): number {
   const host = target.closest('[data-testid="videoPlayer"], [data-testid="videoComponent"], video');
   const video = host instanceof HTMLVideoElement ? host : host?.querySelector('video');
   return video instanceof HTMLVideoElement ? continuationTime(video.currentTime, video.duration) : 0;
}

function needsFile(slides: readonly GallerySlide[]) {
   return slides.some(slide => slide.kind !== 'photo' && !canSave(slide));
}

async function enrich(token: number, tweetId: string, slides: GallerySlide[]) {
   if (!/^\d+$/.test(tweetId)) return;
   let merged = mergeSlides(slides, readEntitySlides(tweetId));
   if (needsFile(merged)) {
      try {
         const actions = postActions();
         await actions.ensure(tweetId);
         const nested = nestedStatusId(selectTweet(tweetId));
         if (nested && nested !== tweetId) await actions.ensure(nested);
         merged = mergeSlides(slides, readEntitySlides(tweetId));
      } catch { /* 画廊继续显示封面 */ }
   }
   reaxel_Gallery.replace(token, merged);
}

function selectTweet(tweetId: string): unknown {
   const found = runtime();
   if (!found.catalog.entities || found.catalog.ambiguous.includes('entities')) return null;
   const entities = moduleFromCatalog(found.load, found.catalog.entities, 'entity actions') as {
      selectHydrated?: (state: unknown, id: string) => unknown;
      select?: (state: unknown, id: string) => unknown;
   };
   const select = entities.selectHydrated ?? entities.select;
   return select ? select(found.store.getState(), tweetId) : null;
}

function readEntitySlides(tweetId: string): GallerySlide[] {
   try {
      const selected = selectTweet(tweetId);
      const slides = slidesFromEntity(selected);
      if (slides.some(slide => slide.kind !== 'photo' && canSave(slide))) return slides;
      const nested = nestedStatusId(selected);
      if (!nested || nested === tweetId) return slides;
      const inner = slidesFromEntity(selectTweet(nested));
      return inner.length ? inner : slides;
   } catch {
      return [];
   }
}
