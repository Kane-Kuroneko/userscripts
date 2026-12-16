import { galleryClickTarget, officialMediaControl } from '../gallery/media';
import { openGalleryFrom } from '../gallery/open';
import { reaxel_Gallery } from '../gallery/reaxel';
import { consumeComposeReturn } from './official-reply';
import { noteComposeClosed, stopPostedReplyWatch } from './posted-reply-watch';
import { reaxel_Drawer } from './reaxel';
import { articleId, closestQuote, quotedId, statusId } from './tweet-target';

export function installDrawerNavigation() {
   const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element) || target.closest('#twitter-ninja-root')) return;
      const media = galleryClickTarget(target);
      if (media) {
         const opened = openGalleryFrom(target);
         if (!opened) return;
         event.preventDefault();
         event.stopPropagation();
         reaxel_Drawer.open(opened.tweetId, opened.article ?? undefined, opened.quoteOf || undefined);
         return;
      }
      if (officialMediaControl(target) || target.closest('[data-testid="card.wrapper"], [data-testid="reply"], [data-testid="retweet"], [data-testid="like"], [data-testid="bookmark"], [data-testid="caret"]')) return;
      if (window.getSelection()?.toString()) return;
      const article = target.closest('article');
      if (!article) return;
      const quote = closestQuote(target);
      const anchor = target.closest('a[href]');
      const linkedId = statusId(anchor);
      if (anchor && !linkedId) return;
      const parentId = articleId(article);
      const id = linkedId || (quote ? quotedId(quote) : parentId);
      if (!id && !(quote && parentId)) return;
      event.preventDefault();
      event.stopPropagation();
      reaxel_Drawer.open(id, !quote && id === parentId ? article : undefined, quote ? parentId : undefined);
   };
   const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !reaxel_Drawer.store.depth || document.querySelector('.tn-panel-layer') || reaxel_Gallery.store.opened) return;
      if (Array.from(document.querySelectorAll('#layers [role="menu"], #layers [aria-modal="true"], #layers [data-testid="sheetDialog"]')).some(node => !node.closest('#twitter-ninja-root'))) return;
      event.preventDefault();
      event.stopPropagation();
      reaxel_Drawer.close();
   };
   const controller = new AbortController();
   const options = { capture: true, signal: controller.signal };
   document.addEventListener('click', onClick, options);
   document.addEventListener('keydown', onKey, options);
   const leavePage = () => {
      if (consumeComposeReturn(`${location.pathname}${location.search}`)) {
         noteComposeClosed();
         return;
      }
      stopPostedReplyWatch();
      reaxel_Gallery.close();
      reaxel_Drawer.close();
   };
   window.addEventListener('popstate', leavePage, options);
   return () => { controller.abort(); reaxel_Drawer.close(); };
}
