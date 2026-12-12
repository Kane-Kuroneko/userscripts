/**
 * 克隆不会带走 React 监听。自动翻译按钮留在克隆里，点击转给时间线上仍挂载的官方按钮。
 * 英文文案来自当前构建的 i18n/en 包（Show original、Translate post 等）。
 * 其他界面语言没有稳定的 data-testid，只认紧挨在 tweetText 后面、且不含媒体的那一排按钮。
 */

const OFFICIAL_LABELS = new Set([
   'Show translation',
   'Translate post',
   'Hide translated post',
   'Show original',
   'Show translated post',
   'Translating...',
   'Translated by Grok',
   'Translated by Google',
   'Translated by Papago',
   'Translated by X',
   'Translated by',
   'Translation:',
   'About automatic translation',
   'Unable to fetch translation',
]);

const ACTION_TESTID = /^(reply|like|unlike|retweet|unretweet|bookmark|removeBookmark|caret)$/;

interface Binding {
   source: HTMLElement;
   originalRoot: HTMLElement;
   index: number;
}

const links = new WeakMap<Element, Binding>();

const labelOf = (node: Element) => (node.getAttribute('aria-label') || node.textContent || '').replace(/\s+/g, ' ').trim();

const matchesOfficial = (text: string) => OFFICIAL_LABELS.has(text) || text.startsWith('Translated from ');

const nearestTweetText = (control: Element): HTMLElement | null => {
   const scope = control.closest('article');
   if (!scope) return null;
   let found: HTMLElement | null = null;
   for (const text of Array.from(scope.querySelectorAll<HTMLElement>('[data-testid="tweetText"]'))) {
      if (text.compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING) found = text;
      else break;
   }
   return found;
};

const isTranslationButton = (node: Element): node is HTMLElement => {
   if (!(node instanceof HTMLElement) || !node.matches('button, [role="button"]')) return false;
   if (node.closest('[data-testid="videoPlayer"], video, [data-testid="tweetPhoto"], [data-testid="card.wrapper"]')) return false;
   const testid = node.getAttribute('data-testid') || '';
   if (ACTION_TESTID.test(testid) || testid === 'tweet-text-show-more-link') return false;
   if (/grok/i.test(node.getAttribute('aria-label') || '')) return false;
   const text = labelOf(node);
   if (!text || text.length > 180) return false;
   if (matchesOfficial(text)) return true;
   const tweetText = nearestTweetText(node);
   const row = tweetText?.nextElementSibling;
   return !!row && !row.querySelector('video, [data-testid="videoPlayer"], [data-testid="tweetPhoto"], [data-testid="card.wrapper"]') && row.contains(node);
};

const translationButtons = (root: ParentNode) => Array.from(root.querySelectorAll<HTMLElement>('button, [role="button"]')).filter(isTranslationButton);

export const bindGraftTranslation = (original: HTMLElement, clone: HTMLElement) => {
   const sources = translationButtons(original);
   translationButtons(clone).forEach((copy, index) => {
      const source = sources[index];
      if (!source) return;
      copy.setAttribute('data-tn-translation', '');
      links.set(copy, { source, originalRoot: original, index });
   });
};

const liveSource = (copy: Element) => {
   const binding = links.get(copy);
   if (!binding) return undefined;
   if (binding.source.isConnected) return binding.source;
   const next = translationButtons(binding.originalRoot)[binding.index];
   if (!next?.isConnected) return undefined;
   binding.source = next;
   return next;
};

export const activateGraftTranslation = (copy: Element) => {
   const source = liveSource(copy);
   if (!source) return false;
   const copyText = nearestTweetText(copy);
   const apply = () => {
      const current = liveSource(copy);
      const sourceText = current ? nearestTweetText(current) : null;
      if (sourceText && copyText?.isConnected && copyText.innerHTML !== sourceText.innerHTML) copyText.innerHTML = sourceText.innerHTML;
      if (!current || !copy.isConnected || current.textContent === copy.textContent) return;
      const label = current.getAttribute('aria-label');
      if (label) copy.setAttribute('aria-label', label);
      else copy.removeAttribute('aria-label');
      copy.replaceChildren(...Array.from(current.childNodes, node => node.cloneNode(true)));
   };
   source.click();
   apply();
   const scope = source.closest('article') ?? source.parentElement;
   if (!scope) return true;
   const observer = new MutationObserver(apply);
   observer.observe(scope, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label'] });
   window.setTimeout(() => observer.disconnect(), 4000);
   return true;
};
