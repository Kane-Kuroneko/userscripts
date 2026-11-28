/**
 * 签名展示：在用户名行下方追加个人简介
 */

import { twitterAPI } from '../../services/api.service';
import { reaxel_Settings } from '../../state/settings';

const MARK = 'data-tn-signature';
let observer: MutationObserver | null = null;
let scheduled = false;

const pickHandle = (cell: HTMLElement): string => {
   const links = Array.from(cell.querySelectorAll('a[href^="/"]')) as HTMLAnchorElement[];
   for (const link of links) {
      const matched = (link.getAttribute('href') ?? '').match(/^\/([A-Za-z0-9_]{1,20})(?:$|\?)/);
      if (matched) return matched[1];
   }
   return '';
};

const apply = async (cell: HTMLElement, handle: string): Promise<void> => {
   const profile = await twitterAPI.getUserProfile(handle);
   if (!cell.isConnected || !profile?.bio || !reaxel_Settings.store.showUserSignature || pickHandle(cell) !== handle) return;
   if (cell.closest('article')?.querySelector('.tn-signature')) return;

   /* 向上找到纵向 flex 容器，保证签名独占一行，不挤进横向用户名行 */
   let container: HTMLElement | null = cell.parentElement;
   while (container && container !== document.body) {
      if (getComputedStyle(container).flexDirection === 'column') break;
      container = container.parentElement;
   }
   if (!container || container === document.body) return;

   const branch = Array.from(container.children).find(child => child.contains(cell));
   if (!branch) return;

   const signature = document.createElement('div');
   signature.className = 'tn-signature';
   signature.dataset.tnTimelineBio = '';
   signature.textContent = profile.bio;
   signature.title = profile.bio;

   container.insertBefore(signature, branch.nextSibling);
};

const scan = (): void => {
   if (!reaxel_Settings.store.showUserSignature) return;
   document.querySelectorAll('[data-testid="User-Name"]').forEach(node => {
      if (!(node instanceof HTMLElement)) return;
      if (node.closest('#twitter-ninja-drawer')) return;
      if (node.getAttribute(MARK)) return;
      const handle = pickHandle(node);
      if (!handle) {
         node.setAttribute(MARK, 'no-user');
         return;
      }
      node.setAttribute(MARK, 'pending');
      void apply(node, handle);
   });
};

const scheduleScan = (): void => {
   if (scheduled) return;
   scheduled = true;
   requestAnimationFrame(() => {
      scheduled = false;
      scan();
   });
};

export const initSignature = (): void => {
   if (observer) return;
   scan();
   observer = new MutationObserver(scheduleScan);
   observer.observe(document.body, { childList: true, subtree: true });
};

export const stopSignature = (): void => {
   observer?.disconnect();
   observer = null;
   document.querySelectorAll('[data-tn-timeline-bio]').forEach(node => node.remove());
   document.querySelectorAll(`[${MARK}]`).forEach(node => node.removeAttribute(MARK));
};
