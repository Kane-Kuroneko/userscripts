/**
 * 签名展示：在用户名行下方追加个人简介
 */

import { twitterAPI } from '../../services/api.service';
import { reaxel_Settings } from '../../state/settings';
import { mountBio, readHandle } from './mount';

const MARK = 'data-tn-signature';
let observer: MutationObserver | null = null;
let scheduled = false;

const apply = async (cell: HTMLElement, handle: string): Promise<void> => {
   const profile = await twitterAPI.getUserProfile(handle);
   if (!cell.isConnected || !profile?.bio || !reaxel_Settings.store.showUserSignature || readHandle(cell) !== handle) return;
   mountBio(cell, profile.bio);
};

const scan = (): void => {
   if (!reaxel_Settings.store.showUserSignature) return;
   document.querySelectorAll('[data-testid="User-Name"]').forEach(node => {
      if (!(node instanceof HTMLElement)) return;
      if (node.closest('#twitter-ninja-drawer')) return;
      if (node.getAttribute(MARK)) return;
      const handle = readHandle(node);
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
