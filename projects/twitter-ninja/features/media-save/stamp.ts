/**
 * 文件名用的作者和发帖日期。优先看这一侧的名字和时间，没有再看抽屉里已经解析的帖子。
 */

import { reaxel_Drawer } from '../drawer/reaxel';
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

export function stampFor(tweetId: string, scope?: Element | null): MediaStamp {
   if (scope) {
      const fromDom = stampFromScope(scope);
      if (fromDom.name !== 'post' || fromDom.handle !== 'user') return fromDom;
   }
   if (/^\d+$/.test(tweetId)) {
      for (const page of reaxel_Drawer.pages) {
         const focal = page.store.focal;
         if (focal?.id === tweetId) return stampFromParts(focal.name, focal.handle, focal.createdAt);
         const reply = page.store.replies.find(item => item.id === tweetId);
         if (reply) return stampFromParts(reply.name, reply.handle, reply.createdAt);
      }
      const link = document.querySelector(`a[href*="/status/${tweetId}"]`);
      const found = link ? quoteCardOf(link) ?? link.closest('article') : null;
      if (found) return stampFromScope(found);
   }
   return scope ? stampFromScope(scope) : stampFromParts('', '', '');
}
