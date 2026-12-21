/**
 * 轻量提示条
 * DOM 直接挂到 body，避免和 React 树的生命周期耦合。
 */

import { randomMs } from '../core/timing';

let container: HTMLElement | null = null;

const ensureContainer = (): HTMLElement => {
   if (container?.isConnected) return container;
   container = document.createElement('div');
   container.className = 'tn-toast-stack';
   container.id = 'twitter-ninja-toasts';
   document.body.appendChild(container);
   return container;
};

export const showToast = (title: string, detail = '', timeout = randomMs(3800, 4600)): void => {
   if (!document.body) return;

   const host = ensureContainer();
   const node = document.createElement('div');
   node.className = 'tn-toast';

   const strong = document.createElement('strong');
   strong.textContent = title;
   node.appendChild(strong);

   if (detail) {
      const span = document.createElement('span');
      span.textContent = detail;
      node.appendChild(span);
   }

   host.appendChild(node);
   window.setTimeout(() => node.remove(), timeout);
};
