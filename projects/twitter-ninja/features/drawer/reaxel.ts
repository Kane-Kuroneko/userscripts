import { createReaxable, reaxel } from 'reaxes';
import { reaxel_Gallery } from '../gallery/reaxel';
import { createPage, readReplies, type DrawerPage } from './page';
import { reaxel_Settings } from '../../state/settings';

export const reaxel_Drawer = reaxel(() => {
   const { store, setState } = createReaxable({ pages: [] as DrawerPage[], closing: false });

   const close = () => {
      reaxel_Gallery.close();
      if (store.pages.length && !store.closing) setState({ closing: true });
   };
   const finishClose = () => {
      if (!store.closing) return;
      setState({ pages: [], closing: false });
   };
   const open = (id: string, article?: HTMLElement) => {
      if (store.closing || !reaxel_Settings.store.enableDrawerView || !/^\d+$/.test(id)) return false;
      const { pages } = store;
      if (pages[pages.length - 1]?.tweetId === id) return true;
      const page = createPage(id, article);
      if (!page) return false;
      if (reaxel_Gallery.store.tweetId !== id) reaxel_Gallery.close();
      setState({ pages: [...pages, page] });
      return true;
   };
   const refreshReplies = () => {
      const { pages, closing } = store;
      const page = pages[pages.length - 1];
      if (!page || closing) return;
      const replies = readReplies(page.tweetId);
      if (replies.length === page.replies.length && replies.every((reply, i) => {
         const previous = page.replies[i];
         return reply.id === previous.id && reply.inReplyToId === previous.inReplyToId && reply.text === previous.text;
      })) return;
      setState({ pages: [...pages.slice(0, -1), { ...page, replies }] });
   };
   const back = () => {
      if (store.closing) return;
      if (store.pages.length <= 1) return close();
      reaxel_Gallery.close();
      setState({ pages: store.pages.slice(0, -1) });
      refreshReplies();
   };
   return { store, open, close, finishClose, back, refreshReplies };
});
