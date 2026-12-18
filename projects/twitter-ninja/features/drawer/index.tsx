import { onReadingSurface, visibleContent } from '../../platform/x/surface';
import React from 'react';
import { createReaxable } from 'reaxes';
import { reaxper } from 'reaxes-react';
import { articleId, closestQuote } from './tweet-target';
import { readHandle } from '../signature/mount';
import { reaxel_Settings } from '../../state/settings';
import { isDarkTheme } from '../../core/theme';
import { t } from '../../i18n';
import './style.less';

interface Post {
   id: string;
   handle: string;
   text: string;
}

const reader = createReaxable({ path: '', posts: [] as Post[] });
const close = () => reader.setState({ path: '', posts: [] });
const selector = 'article[data-testid="tweet"]';

function ownField(article: HTMLElement, testId: string) {
   return Array.from(article.querySelectorAll<HTMLElement>('[data-testid="' + testId + '"]'))
      .find(node => node.closest('article') === article && !closestQuote(node) && visibleContent(node));
}

function readPost(article: HTMLElement): Post | null {
   const id = articleId(article);
   const name = ownField(article, 'User-Name');
   const body = ownField(article, 'tweetText');
   if (!id || !name || !body) return null;
   const handle = readHandle(name);
   const text = body.innerText?.trim();
   return handle && text ? { id, handle, text } : null;
}

function open(article: HTMLElement) {
   if (!onReadingSurface() || !article.isConnected || !reaxel_Settings.store.enableDrawerView) return;
   const selected = readPost(article);
   if (!selected) return;
   const posts = [selected];
   const column = article.closest('main [data-testid="primaryColumn"]');
   // On a status page only, snapshot the rendered column. X may also include related posts.
   if (column && statusIdFromPath() === selected.id) {
      const seen = new Set([selected.id]);
      for (const item of column.querySelectorAll<HTMLElement>(selector)) {
         if (!(article.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
         const post = readPost(item);
         if (!post || seen.has(post.id)) continue;
         posts.push(post);
         seen.add(post.id);
      }
   }
   reader.setState({ path: location.pathname + location.search, posts });
}

function statusIdFromPath() {
   return location.pathname.match(/^\/(?:\w+|i\/web)\/status\/(\d+)\/?$/)?.[1];
}

export function installReader() {
   window.addEventListener('pagehide', close);
   return (active: boolean) => {
      const enabled = active && reaxel_Settings.store.enableDrawerView;
      if (reader.store.path && (!enabled || reader.store.path !== location.pathname + location.search)) close();
      const live = new Set<Element>();
      if (enabled) {
         for (const article of document.querySelectorAll<HTMLElement>(selector)) {
            const group = article.querySelector('[data-testid="reply"]')?.closest('[role="group"]');
            if (!group || group.closest('article') !== article || !articleId(article) || !ownField(article, 'tweetText')) continue;
            let button = group.querySelector<HTMLButtonElement>('.tn-read');
            if (!button) {
               button = document.createElement('button');
               button.type = 'button';
               button.className = 'tn-read';
               button.addEventListener('click', event => {
                  event.preventDefault();
                  event.stopPropagation();
                  const current = button?.closest<HTMLElement>(selector);
                  if (current) open(current);
               });
               group.append(button);
            }
            button.title = 'Twitter Ninja · ' + t('drawer');
            button.setAttribute('aria-label', button.title);
            live.add(button);
         }
      }
      document.querySelectorAll('.tn-read').forEach(button => {
         if (!live.has(button)) button.remove();
      });
   };
}

export const Drawer = reaxper(() => {
   const { posts } = reader.store;
   if (!posts.length) return null;
   return <aside key={posts[0].id} id="twitter-ninja-drawer" data-side={reaxel_Settings.store.drawerPosition}
      data-dark={isDarkTheme()} aria-label={t('drawer')} onKeyDown={event => {
         if (event.key === 'Escape') close();
      }}>
      <header><strong className="tn-drawer-title">{t('drawer')}</strong>
         <button type="button" autoFocus onClick={close} aria-label={t('close')}>✕</button>
      </header>
      {posts.map((post, index) => <section key={post.id}>
         {index === 1 && <h3>{t('onPage')}</h3>}
         <strong>@{post.handle}</strong>
         <p dir="auto">{post.text}</p>
         <a href={'/' + post.handle + '/status/' + post.id}>{t('openOnX')} ↗</a>
      </section>)}
   </aside>;
});
