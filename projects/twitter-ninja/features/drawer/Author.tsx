import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { reaxper } from 'reaxes-react';
import { TweetAuthor } from '../../core/tweet-parser';
import { relationshipLabel } from '../follow-badge';
import { getCurrentUserId } from '../../platform/x/auth';
import { blockActions } from '../../platform/x/block-actions';
import { relationshipStore } from '../../services/relationship.service';
import { reaxel_Settings } from '../../state/settings';
import { t } from '../../i18n';
import { isDarkTheme } from '../../core/theme';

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

const VERIFIED_PATH = 'M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z';

export const VerifiedMark = ({ author }: { author: TweetAuthor }) => author.verified ? (
   <svg className="tn-verified" data-kind={author.verified} viewBox="0 0 22 22" aria-label={t('verified')} role="img">
      <path d={VERIFIED_PATH} />
   </svg>
) : null;

const noSubscription = () => () => {};

const nativeFollowing = (author: TweetAuthor): boolean | undefined => {
   const native = relationshipStore.read(author.handle);
   return native && (!author.userId || native.userId === author.userId) ? native.following : undefined;
};

const FollowBadge = reaxper(({ author }: { author: TweetAuthor }) => {
   const [override, setOverride] = useState<boolean | undefined>(() => nativeFollowing(author));
   useEffect(() => relationshipStore.subscribe(key => {
      if (key === author.handle.toLowerCase()) setOverride(nativeFollowing(author));
   }), [author.handle, author.userId]);
   let actions: ReturnType<typeof blockActions> | undefined;
   try { actions = blockActions(); } catch { /* X 还没挂上用户模块时先用帖子里的关系。 */ }
   const liveBlock = useSyncExternalStore(actions?.subscribe ?? noSubscription, () => author.userId ? actions?.read(author.userId) : undefined);
   if (!reaxel_Settings.store.showFollowStatus || !author.handle || (author.userId && author.userId === getCurrentUserId())) return null;
   const described = relationshipLabel({
      following: override ?? author.following,
      followedBy: author.followedBy,
      blocking: liveBlock ?? author.blocking,
      blockedBy: author.blockedBy,
   });
   if (!described) return null;
   return <span className="tn-badge" data-kind={described.kind} data-theme={isDarkTheme() ? 'dark' : 'light'} title={`Twitter Ninja · @${author.handle} · ${described.text}`}>
      <span className="tn-badge-label">{described.text}</span>
   </span>;
});

export const AuthorIdentity = reaxper(({ author, trailing }: { author: TweetAuthor; trailing?: React.ReactNode }) => (
   <div className="tn-author-info">
      <div className="tn-author-line">
         {author.name && <AuthorName author={author} />}
         <VerifiedMark author={author} />
         <AuthorName author={author} handle />
         <FollowBadge author={author} />
         {trailing}
      </div>
      {reaxel_Settings.store.showUserSignature && author.bio ? <div className="tn-signature" title={author.bio}>{author.bio}</div> : null}
   </div>
));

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
