import { visibleContent } from '../../platform/x/surface';
import { quoteCardOf } from '../drawer/tweet-target';

export type GalleryKind = 'photo' | 'video' | 'gif';

export interface GallerySlide {
   kind: GalleryKind;
   downloadUrl: string;
}

const MEDIA_QUERY = '[data-testid="tweetPhoto"], [data-testid="videoPlayer"], [data-testid="videoComponent"]';

export function canSave(slide: GallerySlide): boolean {
   try {
      const url = new URL(slide.downloadUrl);
      if (url.username || url.password || url.port || url.protocol !== 'https:') return false;
      if (slide.kind === 'photo') return url.hostname === 'pbs.twimg.com' && url.pathname.startsWith('/media/');
      return url.hostname === 'video.twimg.com' && url.pathname.toLowerCase().endsWith('.mp4');
   } catch {
      return false;
   }
}

export function fileExtension(url: string, kind: GalleryKind): string {
   try {
      const parsed = new URL(url);
      const format = parsed.searchParams.get('format');
      if (kind === 'video') return 'mp4';
      if (format && /^(jpe?g|png|webp|avif|gif)$/i.test(format)) return format.toLowerCase() === 'jpeg' ? 'jpg' : format.toLowerCase();
      const match = parsed.pathname.match(/\.([a-z0-9]{2,5})$/i);
      if (match && /^(jpe?g|png|webp|avif|gif)$/i.test(match[1])) return match[1].toLowerCase();
   } catch { /* 无扩展名时按种类命名 */ }
   return kind === 'photo' ? 'jpg' : 'mp4';
}

/** Never promote a preview to another rendition or resolve a stream outside the native player. */
export function collectSlides(scope: Element): GallerySlide[] {
   const slides: GallerySlide[] = [];
   for (const node of ownedMedia(scope)) {
      if (!visibleContent(node) || node.querySelector('[data-testid="previewInterstitial"]')) continue;
      const video = node.querySelector('video');
      if (video) {
         if (visibleContent(video) && !video.error && video.readyState >= 1) slides.push({ kind: 'video', downloadUrl: video.currentSrc });
         continue;
      }
      if (!node.matches('[data-testid="tweetPhoto"]') || node.querySelector('[data-testid="playButton"], [data-testid="videoPlayer"]')) continue;
      const image = node.querySelector('img');
      if (image?.complete && image.naturalWidth && visibleContent(image)) slides.push({ kind: 'photo', downloadUrl: image.currentSrc });
   }
   return slides.filter(canSave);
}

function ownedMedia(scope: Element): Element[] {
   const items = Array.from(scope.querySelectorAll(MEDIA_QUERY)).filter(node => {
      if (node.closest('[data-testid="card.wrapper"]') || node.closest('article') !== scope.closest('article')) return false;
      const quote = quoteCardOf(node);
      return !quote || quote === scope || !scope.contains(quote);
   });
   return items.filter(node => !items.some(other => other !== node && other.contains(node)));
}

/** 包住这一侧全部媒体、又不包正文和操作栏的那一层。保存按钮挂在这里。 */
export function mediaCluster(scope: Element): HTMLElement | null {
   const nodes = ownedMedia(scope).filter((node): node is HTMLElement => node instanceof HTMLElement);
   if (!nodes.length) return null;
   const text = Array.from(scope.querySelectorAll('[data-testid="tweetText"]')).find(node => (quoteCardOf(node) ?? node.closest('article')) === scope);
   let box: HTMLElement = nodes[0];
   let cursor = nodes[0].parentElement;
   while (cursor && cursor !== scope) {
      if (!nodes.every(node => cursor!.contains(node))) {
         cursor = cursor.parentElement;
         continue;
      }
      if ((text && cursor.contains(text)) || cursor.querySelector('[role="group"]')) break;
      box = cursor;
      cursor = cursor.parentElement;
   }
   return box;
}
