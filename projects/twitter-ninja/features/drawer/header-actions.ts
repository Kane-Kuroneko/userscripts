import { closestQuote } from './tweet-target';

export function headerActionStart(article: Element, caret: Element): Element {
   const grok = Array.from(article.querySelectorAll('[aria-label*="grok" i]')).find(node => !closestQuote(node) && !node.closest('[role="group"]'));
   if (!grok) return caret;
   let start = grok;
   while (start.parentElement && !start.parentElement.contains(caret)) start = start.parentElement;
   return start !== article && article.contains(start) ? start : caret;
}
