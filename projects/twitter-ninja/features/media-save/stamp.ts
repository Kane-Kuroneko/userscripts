import { quoteCardOf } from '../drawer/tweet-target';
import { dayStamp, displayNameFromLeaves, todayStamp, type MediaStamp } from './name';

export function stampFromParts(name: string, handle: string, createdAt: string): MediaStamp {
   const cleanHandle = handle.trim().replace(/^@/, '');
   return {
      name: name.trim() || cleanHandle || 'post',
      handle: cleanHandle || 'user',
      date: dayStamp(createdAt) || todayStamp(),
   };
}

function owned(scope: Element, selector: string): Element[] {
   return [...scope.querySelectorAll(selector)].filter(node => {
      const card = quoteCardOf(node);
      return !card || card === scope || !scope.contains(card);
   });
}

export function stampFromScope(scope: Element): MediaStamp {
   const box = owned(scope, '[data-testid="User-Name"]')[0];
   let name = '';
   let handle = '';
   if (box) {
      const leaves = [...box.querySelectorAll('span')].filter(span => !span.querySelector('span')).map(span => span.textContent ?? '');
      const read = displayNameFromLeaves(leaves);
      name = read.name;
      handle = read.handle;
      if (!handle) {
         const link = [...box.querySelectorAll('a[href]')].find(node => /^\/[\w]+\/?$/.test(node.getAttribute('href') ?? ''));
         handle = (link?.getAttribute('href') ?? '').replace(/\//g, '');
      }
   }
   const posted = owned(scope, 'time[datetime]')[0]?.getAttribute('datetime') ?? '';
   return stampFromParts(name, handle, posted);
}
