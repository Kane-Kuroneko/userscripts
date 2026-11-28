import { createReaxable, reaxel } from 'reaxes';
import { createPage, type DrawerPage } from './page';
import { reaxel_Settings } from '../../state/settings';

export const reaxel_Drawer = reaxel(() => {
   const pages: DrawerPage[] = [];
   const { store, setState } = createReaxable({ depth: 0 });

   const close = () => {
      pages.splice(0).forEach(page => page.dispose());
      setState({ depth: 0 });
   };
   const open = (id: string, article?: HTMLElement, quoteOf?: string) => {
      if (!reaxel_Settings.store.enableDrawerView || (!id && !quoteOf)) return;
      if (id && pages[pages.length - 1]?.store.tweetId === id) return;
      pages.push(createPage(id, article, quoteOf));
      setState({ depth: pages.length });
   };
   const back = () => {
      pages.pop()?.dispose();
      setState({ depth: pages.length });
   };
   return { store, pages, open, close, back };
});
