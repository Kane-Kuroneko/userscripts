import React from 'react';
import { TweetAuthor } from '../../core/tweet-parser';

const profilePath = (handle: string) => /^\w{1,20}$/.test(handle) ? `/${handle}` : undefined;

export const AuthorAvatar = ({ author }: { author: TweetAuthor }) => {
   const image = <img className="tn-avatar" src={author.avatar || undefined} loading="lazy" alt="" />;
   const href = profilePath(author.handle);
   if (!href) return image;
   return (
      <a className="tn-avatar-link" data-tn-avatar={author.handle} href={href} target="_blank" rel="noopener noreferrer" aria-label={`@${author.handle}`}>
         {image}
      </a>
   );
};

export const AuthorName = ({ author, handle = false }: { author: TweetAuthor; handle?: boolean }) => {
   const href = profilePath(author.handle);
   const label = handle ? (href && `@${author.handle}`) : author.name || author.handle;
   const className = handle ? 'tn-handle' : 'tn-name';
   return href ? <a className={`tn-profile ${className}`} href={href} target="_blank" rel="noopener noreferrer">{label}</a> : <span className={className}>{label}</span>;
};

export const bindGraftAuthors = (graft: HTMLElement): void => {
   for (const avatar of Array.from(graft.querySelectorAll<HTMLElement>('[data-testid="Tweet-User-Avatar"]'))) {
      const box = avatar.closest('[data-testid="quoteTweet"], div[role="link"]');
      const name = (box ?? graft).querySelector('[data-testid="User-Name"]');
      const container = avatar.querySelector('[data-testid^="UserAvatar-Container-"]');
      const handle = container?.getAttribute('data-testid')?.slice('UserAvatar-Container-'.length) ?? '';
      const href = profilePath(handle) ?? avatar.querySelector<HTMLAnchorElement>('a[href]')?.pathname;
      if (!href || !/^\/\w{1,20}$/.test(href)) continue;

      const configure = (anchor: HTMLAnchorElement) => {
         anchor.setAttribute('data-tn-profile', '');
         anchor.href = href;
         anchor.target = '_blank';
         anchor.rel = 'noopener noreferrer';
         anchor.tabIndex = 0;
         anchor.removeAttribute('aria-hidden');
      };
      const wrap = (node: Element) => {
         const anchor = document.createElement('a');
         configure(anchor);
         anchor.className = 'tn-profile';
         node.replaceWith(anchor);
         anchor.append(node);
         return anchor;
      };
      const avatarLink = avatar.querySelector<HTMLAnchorElement>('a[href]') ?? wrap(avatar);
      configure(avatarLink);
      avatarLink.dataset.tnAvatar = href.slice(1);
      avatarLink.setAttribute('aria-label', `@${href.slice(1)}`);
      if (!name) continue;
      const links = Array.from(name.querySelectorAll<HTMLAnchorElement>('a[href]')).filter(link => link.pathname.toLowerCase() === href.toLowerCase());
      links.forEach(configure);
      if (!links.length && box) {
         const display = name.firstElementChild;
         if (display && !display.querySelector('time, a')) wrap(display);
         const tag = Array.from(name.querySelectorAll('span')).find(node => !node.childElementCount && node.textContent?.toLowerCase() === `@${href.slice(1).toLowerCase()}`);
         if (tag && !tag.closest('a')) wrap(tag);
      }
   }
};
