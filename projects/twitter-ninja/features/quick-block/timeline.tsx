import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QuickBlock, type BlockTarget } from '../drawer/ItemTools';
import { articleId, closestQuote } from '../drawer/tweet-target';
import { headerActionStart } from '../drawer/header-actions';
import { getCurrentUserId } from '../../platform/x/auth';

interface TweetOwner {
   return?: TweetOwner;
   memoizedProps?: { tweet?: { id_str?: string; user?: { id_str?: string; screen_name?: string; blocking?: boolean } } };
}

function targetOf(caret: Element, id: string): BlockTarget | undefined {
   const key = Object.keys(caret).find(name => name.startsWith('__reactFiber$'));
   let owner: TweetOwner | undefined = key ? Reflect.get(caret, key) : undefined;
   while (owner) {
      const tweet = owner.memoizedProps?.tweet;
      if (tweet?.id_str === id && tweet.user?.id_str && tweet.user.screen_name) {
         return { authorId: tweet.user.id_str, handle: tweet.user.screen_name, authorBlocked: !!tweet.user.blocking };
      }
      owner = owner.return;
   }
}

export function installTimelineBlock() {
   const mounts = new Map<Element, { host: HTMLElement; root: Root; target: BlockTarget }>();
   let frame = 0;
   const scan = () => {
      frame = 0;
      for (const [caret, mount] of mounts) {
         if (!caret.isConnected || !mount.host.isConnected) { mount.root.unmount(); mount.host.remove(); mounts.delete(caret); }
      }
      document.querySelectorAll('article[data-testid="tweet"] [data-testid="caret"]').forEach(caret => {
         if (caret.closest('#twitter-ninja-root') || closestQuote(caret)) return;
         const article = caret.closest('article')!;
         const id = articleId(article);
         const target = id ? targetOf(caret, id) : undefined;
         const mount = mounts.get(caret);
         if (!target || target.authorId === getCurrentUserId()) {
            if (mount) { mount.root.unmount(); mount.host.remove(); mounts.delete(caret); }
            return;
         }
         if (mount && mount.target.authorId === target.authorId && mount.target.handle === target.handle && mount.target.authorBlocked === target.authorBlocked) return;
         const host = mount?.host ?? document.createElement('span');
         if (!mount) { host.className = 'tn-timeline-block'; headerActionStart(article, caret).before(host); }
         const root = mount?.root ?? createRoot(host);
         mounts.set(caret, { host, root, target });
         root.render(<QuickBlock key={target.authorId} tweet={target} validate={() => targetOf(caret, articleId(article))?.authorId === target.authorId} />);
      });
   };
   const observer = new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(scan); });
   scan();
   observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['href', 'data-testid'] });
   return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      mounts.forEach(({ root, host }) => { root.unmount(); host.remove(); });
      mounts.clear();
   };
}
