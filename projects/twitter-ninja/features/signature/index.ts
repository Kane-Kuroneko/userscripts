/**
 * 签名展示：在用户名行下方追加个人简介
 */

import { loadedUserByScreenName } from '../../platform/x/follow-actions';
import { reaxel_Settings } from '../../state/settings';
import { mountBio, readHandle } from './mount';

const MARK = 'data-tn-signature';
let observer: MutationObserver | null = null;
let scheduled = false;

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
      const profile = loadedUserByScreenName(handle);
      if (!profile) return;
      node.setAttribute(MARK, 'done');
      if (profile.bio) mountBio(node, profile.bio);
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
