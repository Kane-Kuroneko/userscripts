import { createReaxable, reaxel } from 'reaxes';
import { reaxel_Gallery } from '../gallery/reaxel';
import { createPage, type DrawerPage } from './page';
import { reaxel_Settings } from '../../state/settings';

export const reaxel_Drawer = reaxel(() => {
   const pages: DrawerPage[] = [];
   const { store, setState } = createReaxable({ depth: 0, closing: false });

   const close = () => {
      reaxel_Gallery.close();
      if (store.depth && !store.closing) setState({ closing: true });
   };
   const finishClose = () => {
      if (!store.closing) return;
      pages.length = 0;
      setState({ depth: 0, closing: false });
   };
   const open = (id: string, article?: HTMLElement) => {
      if (store.closing || !reaxel_Settings.store.enableDrawerView || !/^\d+$/.test(id)) return false;
      if (pages[pages.length - 1]?.tweetId === id) return true;
      const page = createPage(id, article);
      if (!page) return false;
      if (reaxel_Gallery.store.tweetId !== id) reaxel_Gallery.close();
      pages.push(page);
      setState({ depth: pages.length });
      return true;
   };
   const back = () => {
      if (store.closing) return;
      if (store.depth <= 1) return close();
      reaxel_Gallery.close();
      pages.pop();
      setState({ depth: pages.length });
   };
   return { store, pages, open, close, finishClose, back };
});
