/**
 * 隐藏内容展开
 */

import { reaxel_Settings } from '../../state/settings';
import { t } from '../../i18n';

const MARK = 'data-tn-hidden';
let observer: MutationObserver | null = null;
let scheduled = false;

const reveal = (notice: HTMLElement): void => {
   const nativeShow = Array.from(notice.querySelectorAll<HTMLElement>('button:not(.tn-reveal), [role="button"]:not(.tn-reveal)')).find(button =>
      /^(?:(?:show|view|ver|mostrar|voir|afficher|anzeigen|ansehen|exibir)(?:\s|$)|查看|显示|表示|보기|게시물 보기)/i.test(button.textContent?.trim() ?? ''),
   );
   if (nativeShow) {
      nativeShow.click();
      return;
   }
   notice.querySelectorAll<HTMLElement>('[style*="display: none"]').forEach(node => {
      node.style.display = '';
   });
   notice.querySelectorAll<HTMLElement>('[style*="filter: blur"]').forEach(node => {
      node.style.filter = '';
   });
};

const scan = (): void => {
   if (!reaxel_Settings.store.showHiddenContent) return;

   document.querySelectorAll<HTMLElement>('[data-testid="placementTracking"]').forEach(element => {
      if (element.getAttribute(MARK)) return;
      const text = element.textContent ?? '';
      if (!/blocked|muted|unavailable|屏蔽|静音|不可用|ブロック|ミュート|表示できません|차단|뮤트|볼 수 없|bloquead|silenciad|no disponible|bloqué|masqué|indisponible|blockiert|stummgeschaltet|nicht verfügbar|indisponível/i.test(text)) return;
      const container = element.closest('article') ?? element.closest('[data-testid="cellInnerDiv"]');
      if (!(container instanceof HTMLElement)) return;
      element.setAttribute(MARK, 'done');

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tn-reveal';
      button.textContent = t('reveal');
      button.addEventListener('click', () => {
         reveal(element);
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

export function translateRevealButtons() {
   document.querySelectorAll('.tn-reveal').forEach(button => { button.textContent = t('reveal'); });
}

export const stopHiddenContent = (): void => {
   if (!observer) return;
   observer?.disconnect();
   observer = null;
   document.querySelectorAll(`[${MARK}]`).forEach(notice => {
      notice.querySelector('.tn-reveal')?.remove();
      notice.removeAttribute(MARK);
   });
};
