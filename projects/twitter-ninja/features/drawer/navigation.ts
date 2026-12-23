import { galleryClickTarget, officialMediaControl } from '../gallery/media';
import { openGalleryFrom, quotedIdFromStatus } from '../gallery/open';
import { reaxel_Gallery } from '../gallery/reaxel';
import { onReadingSurface, readerShortcut, visibleContent } from '../../platform/x/surface';
import { reaxel_Settings } from '../../state/settings';
import { reaxel_Drawer } from './reaxel';
import { articleId, closestQuote, keepsTimelineClick, quotedId } from './tweet-target';

export function installDrawerNavigation() {
   let path = location.pathname + location.search;
   const onClick = (event: MouseEvent) => {
      if (!reaxel_Settings.store.enableDrawerView || !onReadingSurface() || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element) || window.getSelection()?.toString()) return;
      const article = target.closest('main article[data-testid="tweet"]');
      if (!(article instanceof HTMLElement) || !visibleContent(target) || keepsTimelineClick(target)) return;
      if (article.querySelector('[data-testid="previewInterstitial"]')) return;
      const media = galleryClickTarget(target);
      if (media) {
         const opened = openGalleryFrom(target, true);
         if (!opened) return;
         event.preventDefault();
         event.stopPropagation();
         reaxel_Drawer.open(opened.tweetId, opened.article ?? undefined);
         return;
      }
      if (officialMediaControl(target)) return;
      const quote = closestQuote(target);
      const anchor = target.closest('a[href]');
      // The timestamp remains a native permalink, including when no snapshot is available.
      if (anchor && anchor !== quote) return;
      const parentId = articleId(article);
      const id = quote ? quotedId(quote) || quotedIdFromStatus(parentId) : parentId;
      if (!reaxel_Drawer.open(id, quote ? undefined : article)) return;
      event.preventDefault();
      event.stopPropagation();
   };
   const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.repeat || !reaxel_Drawer.store.pages.length || reaxel_Gallery.store.opened || !readerShortcut(event)) return;
      event.preventDefault();
      event.stopPropagation();
      reaxel_Drawer.close();
   };
   const options = { capture: true };
   document.addEventListener('click', onClick, options);
   document.addEventListener('keydown', onKey, options);
   window.addEventListener('pagehide', reaxel_Drawer.close, options);
   return (active: boolean, contentChanged: boolean) => {
      const next = location.pathname + location.search;
      const changed = path !== next;
      path = next;
      if (!active || changed || !reaxel_Settings.store.enableDrawerView) {
         reaxel_Drawer.close();
         return;
      }
      if (!contentChanged) return;
      if (reaxel_Drawer.store.pages.length) {
         reaxel_Drawer.refreshReplies();
      }
   };
}
