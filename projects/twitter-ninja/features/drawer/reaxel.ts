import { createReaxable, reaxel } from 'reaxes';
import type { ParsedReply } from '../../core/tweet-parser';
import { reaxel_Gallery } from '../gallery/reaxel';
import { createPage, type DrawerPage } from './page';
import { reaxel_Settings } from '../../state/settings';

export const reaxel_Drawer = reaxel(() => {
   const pages: DrawerPage[] = [];
   const { store, setState } = createReaxable({
      depth: 0,
      closing: false,
      navigation: undefined as 'forward' | 'back' | undefined,
   });

   const close = () => {
      reaxel_Gallery.close();
      if (store.depth && !store.closing) setState({ closing: true });
   };
   const finishClose = () => {
      if (!store.closing) return;
      pages.splice(0).forEach(page => page.dispose());
      setState({ depth: 0, closing: false, navigation: undefined });
   };
   const open = (id: string, article?: HTMLElement, quoteOf?: string) => {
      if (store.closing || !reaxel_Settings.store.enableDrawerView || (!id && !quoteOf)) return;
      if (id && pages[pages.length - 1]?.store.tweetId === id) return;
      pages.push(createPage(id, article, quoteOf));
      setState({ depth: pages.length, navigation: pages.length > 1 ? 'forward' : undefined });
   };
   const back = () => {
      if (store.closing) return;
      if (store.depth <= 1) return close();
      pages.pop()?.dispose();
      setState({ depth: pages.length, navigation: 'back' });
   };
   const prependPosted = (parentId: string, reply: ParsedReply) => {
      if (store.closing) return;
      const page = [...pages].reverse().find(item =>
         item.store.tweetId === parentId
         || item.store.focal?.id === parentId
         || item.store.replies.some(existing => existing.id === parentId),
      );
      page?.prependReply(reply, parentId);
   };
   return { store, pages, open, close, finishClose, back, prependPosted };
});
