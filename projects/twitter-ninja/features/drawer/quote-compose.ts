import { t } from '../../i18n';
import { showToast } from '../../services/toast.service';
import { articleId, closestQuote } from './tweet-target';

export const quoteHref = (id: string, handle: string) => `https://x.com/${handle ? encodeURIComponent(handle) : 'i/web'}/status/${id}#tn-quote`;

export const openRequestedQuote = () => {
   const id = location.pathname.match(/\/status\/(\d+)\/?$/)?.[1];
   if (!id || location.hash !== '#tn-quote') return;
   history.replaceState(history.state, '', location.pathname + location.search);
   let requested = false;
   const stop = () => {
      observer.disconnect();
      clearTimeout(timeout);
      window.removeEventListener('pointerdown', stop, true);
      window.removeEventListener('keydown', stop, true);
   };
   const advance = () => {
      if (!location.pathname.endsWith(`/status/${id}`)) return stop();
      if (!requested) {
         const article = Array.from(document.querySelectorAll<HTMLElement>('article[data-testid="tweet"]')).find(node => !node.closest('#twitter-ninja-root') && articleId(node) === id);
         const button = Array.from(article?.querySelectorAll<HTMLButtonElement>('button[data-testid="retweet"], button[data-testid="unretweet"]') ?? []).find(node => !closestQuote(node) && !node.disabled);
         if (!button || document.querySelector('[role="menu"]')) return;
         requested = true;
         button.click();
      }
      const quote = document.querySelector<HTMLAnchorElement>('[role="menu"] a[role="menuitem"][href="/compose/post"]');
      if (quote) { stop(); quote.click(); }
   };
   const observer = new MutationObserver(advance);
   const timeout = window.setTimeout(() => { stop(); showToast(t('failed', { action: t('quoteAction') })); }, 15000);
   observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'href', 'data-testid'] });
   window.addEventListener('pointerdown', stop, true);
   window.addEventListener('keydown', stop, true);
   advance();
};
