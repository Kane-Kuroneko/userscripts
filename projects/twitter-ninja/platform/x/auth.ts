import { pageContext } from './page-runtime';

export const getCurrentUserId = (): string => {
   try {
      const state = pageContext().store.getState() as { session?: { user_id?: string } };
      const id = state.session?.user_id ?? '';
      return /^\d+$/.test(id) ? String(id) : '';
   } catch {
      return '';
   }
};

export const getCurrentScreenName = (): string => {
   const link =
      (document.querySelector('a[data-testid="AppTabBar_Profile_Link"]') as HTMLAnchorElement | null) ??
      (document.querySelector('a[aria-label="Profile"][href^="/"]') as HTMLAnchorElement | null);
   const href = link?.getAttribute('href') ?? '';
   return href.replace(/^\//, '').split(/[/?]/)[0];
};
