/**
 * 点开帖子里的图片或视频，只打开脚本画廊，不进入 X 的 /photo 路由。
 * 视频没有直链时，再读已经在 store 里的实体；没有则让官方 fetchOneIfNeeded 补一次。
 */

import { articleId, quotedId } from '../drawer/tweet-target';
import { moduleFromCatalog } from '../../platform/x/runtime-catalog';
import { runtime } from '../../platform/x/page-bridge';
import { postActions } from '../../platform/x/post-actions';
import { canSave, collectSlides, indexInScope, mergeSlides, slidesFromEntity, tweetIdFromHref, type GallerySlide } from './media';
import { reaxel_Gallery } from './reaxel';

export interface OpenedMedia {
   tweetId: string;
   quoteOf: string;
   article: HTMLElement | null;
}

export function openGalleryFrom(target: Element): OpenedMedia | null {
   const quote = target.closest('[data-testid="quoteTweet"]');
   const article = target.closest('article');
   const scope = quote ?? article;
   if (!scope) return null;
   const slides = collectSlides(scope);
   if (!slides.length) return null;
   const parentId = article instanceof HTMLElement ? articleId(article) : '';
   const linked = tweetIdFromHref(target.closest('a[href]')?.getAttribute('href') ?? '');
   const tweetId = linked || (quote instanceof HTMLElement ? quotedId(quote) : parentId);
   const token = reaxel_Gallery.open(slides, indexInScope(scope, target), tweetId);
   if (token && slides.some(slide => slide.kind !== 'photo' && !canSave(slide))) void enrich(token, tweetId, slides);
   return {
      tweetId,
      quoteOf: quote && parentId && parentId !== tweetId ? parentId : '',
      article: !quote && article instanceof HTMLElement && tweetId === parentId ? article : null,
   };
}

async function enrich(token: number, tweetId: string, slides: GallerySlide[]) {
   if (!/^\d+$/.test(tweetId)) return;
   let merged = mergeSlides(slides, readEntitySlides(tweetId));
   if (merged.some(slide => slide.kind !== 'photo' && !canSave(slide))) {
      try {
         await postActions().ensure(tweetId);
         merged = mergeSlides(slides, readEntitySlides(tweetId));
      } catch { /* 画廊继续显示封面 */ }
   }
   reaxel_Gallery.replace(token, merged);
}

function readEntitySlides(tweetId: string): GallerySlide[] {
   try {
      const found = runtime();
      if (!found.catalog.entities || found.catalog.ambiguous.includes('entities')) return [];
      const entities = moduleFromCatalog(found.load, found.catalog.entities, 'entity actions') as {
         selectHydrated?: (state: unknown, id: string) => unknown;
         select?: (state: unknown, id: string) => unknown;
      };
      const select = entities.selectHydrated ?? entities.select;
      return select ? slidesFromEntity(select(found.store.getState(), tweetId)) : [];
   } catch {
      return [];
   }
}
