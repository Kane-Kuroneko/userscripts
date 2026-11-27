/**
 * 隐藏内容展开
 */

import { reaxel_Settings } from '../../services/settings.service';

const MARK = 'data-tn-hidden';
let observer: MutationObserver | null = null;
let scheduled = false;

const reveal = (container: HTMLElement): void => {
   const nativeShow = Array.from(container.querySelectorAll('[role="button"]')).find(button =>
      /show|view/i.test(button.textContent ?? ''),
   ) as HTMLElement | undefined;
   if (nativeShow) {
      nativeShow.click();
      return;
   }
   container.querySelectorAll<HTMLElement>('[style*="display: none"]').forEach(node => {
      node.style.display = '';
   });
   container.querySelectorAll<HTMLElement>('[style*="filter: blur"]').forEach(node => {
      node.style.filter = '';
   });
};

const scan = (): void => {
   if (!reaxel_Settings.store.showHiddenContent) return;

   document.querySelectorAll<HTMLElement>('[data-testid="placementTracking"]').forEach(element => {
      if (element.getAttribute(MARK)) return;
      const text = element.textContent ?? '';
      if (!/blocked|muted|unavailable/i.test(text)) return;
      element.setAttribute(MARK, 'done');

      const container = element.closest('article') ?? element.closest('[data-testid="cellInnerDiv"]');
      if (!(container instanceof HTMLElement)) return;
      if (container.querySelector('.tn-reveal')) return;

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tn-reveal';
      button.textContent = 'Show hidden content';
      button.addEventListener('click', () => {
         reveal(container);
         button.remove();
      });
      element.appendChild(button);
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

export const initHiddenContent = (): void => {
   if (observer) return;
   scan();
   observer = new MutationObserver(scheduleScan);
   observer.observe(document.body, { childList: true, subtree: true });
};

export const stopHiddenContent = (): void => {
   observer?.disconnect();
   observer = null;
};
