import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { twitterAPI, UserProfile } from '../../services/api.service';
import { relationshipStore } from '../../services/relationship.service';
import { showToast } from '../../services/toast.service';
import { getCurrentScreenName } from '../../core/x-auth';
import { TweetAuthor } from '../../core/tweet-parser';
import type { DrawerPage } from './reaxel';

const profileLink = { target: '_blank', rel: 'noopener noreferrer' };

const Profile = ({ handle, author }: { handle: string; author?: TweetAuthor }) => {
   const [profile, setProfile] = useState<UserProfile | null>(null);
   const [pending, setPending] = useState(false);
   const [loaded, setLoaded] = useState(false);
   useEffect(() => {
      let alive = true;
      const refresh = async () => {
         const result = await twitterAPI.getUserProfile(handle);
         if (!alive) return;
         setProfile(result && { ...result, ...relationshipStore.resolve(handle, result) });
         setLoaded(true);
      };
      void refresh();
      const unsubscribe = relationshipStore.subscribe(key => {
         if (key === handle.toLowerCase()) void refresh();
      });
      return () => { alive = false; unsubscribe(); };
   }, [handle]);

   const toggle = async () => {
      if (!profile || pending || profile.followRequested) return;
      if (profile.following && !window.confirm(`Unfollow @${handle}?`)) return;
      setPending(true);
      try {
         const result = await twitterAPI.setFollowing(profile.userId, !profile.following);
         twitterAPI.patchProfile(handle, { followRequested: result.requested });
         relationshipStore.update(handle, profile.userId, result.following);
         setProfile({ ...profile, following: result.following, followRequested: result.requested });
      } catch (error) {
         showToast('关注状态未更新', error instanceof Error ? error.message : String(error));
      } finally {
         setPending(false);
      }
   };
   const href = `/${handle}`;
   const avatar = profile?.avatar || author?.avatar;
   return <>
      <div className="tn-hover-top">
         <a href={href} {...profileLink} aria-label={`@${handle}`}><img className="tn-avatar" src={avatar || undefined} alt="" /></a>
         {profile && !profile.blocking && !profile.blockedBy && getCurrentScreenName().toLowerCase() !== handle.toLowerCase() && (
            <button type="button" disabled={pending || profile.followRequested} data-following={profile.following} onClick={toggle}>
               {profile.followRequested ? 'Requested' : profile.following ? 'Following' : 'Follow'}
            </button>
         )}
      </div>
      <a className="tn-hover-name" href={href} {...profileLink}>{profile?.name || author?.name || handle}{profile?.verified && <span aria-label="Verified account"> ✓</span>}</a>
      <a className="tn-handle" href={href} {...profileLink}>@{handle}</a>
      {profile?.followedBy && <small>Follows you</small>}
      <div className="tn-hover-bio">{profile?.bio || author?.bio}</div>
      <div className="tn-hover-stats">
         {profile?.followingCount != null && <a href={`${href}/following`} {...profileLink}><b>{profile.followingCount.toLocaleString()}</b> Following</a>}
         {profile?.followersCount != null && <a href={`${href}/verified_followers`} {...profileLink}><b>{profile.followersCount.toLocaleString()}</b> Followers</a>}
         {loaded && !profile && <a href={href} {...profileLink}>View profile on X</a>}
      </div>
   </>;
};

export const AuthorHoverCard = ({ page }: { page: DrawerPage }) => {
   const host = useRef<HTMLDivElement>(null);
   const [anchor, setAnchor] = useState<HTMLAnchorElement | null>(null);
   useEffect(() => {
      const drawer = host.current?.closest('aside');
      if (!drawer) return;
      let timer = 0;
      let current: HTMLAnchorElement | null = null;
      const clear = () => window.clearTimeout(timer);
      const close = () => { clear(); current = null; setAnchor(null); };
      const move = (target: EventTarget | null) => {
         clear();
         if (target instanceof Node && host.current?.contains(target)) return;
         const next = target instanceof Element ? target.closest<HTMLAnchorElement>('a[data-tn-avatar]') : null;
         if (!next || !drawer.contains(next)) {
            timer = window.setTimeout(close, 180);
         } else if (next !== current) {
            timer = window.setTimeout(() => { current = next; setAnchor(next); }, 350);
         }
      };
      const enter = (event: PointerEvent | FocusEvent) => {
         if ('pointerType' in event && event.pointerType === 'touch') return;
         move(event.target);
      };
      const leave = (event: PointerEvent | FocusEvent) => move(event.relatedTarget);
      const escape = (event: KeyboardEvent) => {
         if (event.key !== 'Escape' || !current) return;
         event.preventDefault();
         event.stopPropagation();
         close();
      };
      const scroll = (event: Event) => { if (!(event.target instanceof Node && host.current?.contains(event.target))) close(); };
      drawer.addEventListener('pointerover', enter);
      drawer.addEventListener('pointerout', leave);
      drawer.addEventListener('focusin', enter);
      drawer.addEventListener('focusout', leave);
      drawer.addEventListener('scroll', scroll, true);
      window.addEventListener('keydown', escape, true);
      window.addEventListener('resize', close);
      return () => {
         clear();
         drawer.removeEventListener('pointerover', enter);
         drawer.removeEventListener('pointerout', leave);
         drawer.removeEventListener('focusin', enter);
         drawer.removeEventListener('focusout', leave);
         drawer.removeEventListener('scroll', scroll, true);
         window.removeEventListener('keydown', escape, true);
         window.removeEventListener('resize', close);
      };
   }, []);
   useLayoutEffect(() => {
      const card = host.current;
      if (!card || !anchor) return;
      const position = () => {
         const rect = anchor.getBoundingClientRect();
         card.style.left = `${Math.max(8, Math.min(innerWidth - card.offsetWidth - 8, rect.left + rect.width / 2 - card.offsetWidth / 2))}px`;
         const below = rect.bottom + 4;
         card.style.top = `${Math.max(8, below + card.offsetHeight <= innerHeight - 8 ? below : rect.top - card.offsetHeight - 4)}px`;
      };
      position();
      const observer = new ResizeObserver(position);
      observer.observe(card);
      return () => observer.disconnect();
   }, [anchor]);
   const handle = anchor?.dataset.tnAvatar;
   const { focal, replies } = page.store;
   const author = handle && [focal, focal?.quote, ...replies, ...replies.map(reply => reply.quote)].find(item => item?.handle.toLowerCase() === handle.toLowerCase());
   return <div ref={host} hidden={!handle} role="dialog" aria-label={`Profile: @${handle || ''}`} className="tn-hover-card">
      {handle && <Profile key={handle} handle={handle} author={author || undefined} />}
   </div>;
};
