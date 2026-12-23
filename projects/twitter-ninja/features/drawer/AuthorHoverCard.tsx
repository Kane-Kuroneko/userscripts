import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { twitterAPI, UserProfile } from '../../services/api.service';
import { setUserFollowing } from '../../platform/x/follow-actions';
import { relationshipStore } from '../../services/relationship.service';
import { showToast } from '../../services/toast.service';
import { getKnownFollowers, type KnownFollowers } from '../../services/known-followers';
import { getCurrentScreenName, getCurrentUserId } from '../../platform/x/auth';
import { TweetAuthor } from '../../core/tweet-parser';
import { reaxper } from 'reaxes-react';
import type { DrawerPage } from './page';
import { language, t } from '../../i18n';

const profileLink = { target: '_blank', rel: 'noopener noreferrer' };

const KnownFollowerRow = reaxper(({ userId, href }: { userId: string; href: string }) => {
   const [group, setGroup] = useState<KnownFollowers | null>(null);
   useEffect(() => {
      let active = true;
      void getKnownFollowers(userId).then(result => { if (active) setGroup(result); });
      return () => { active = false; };
   }, [userId]);
   if (!group?.total || !group.users.length) return null;
   const labels = group.users.slice(0, group.total > 3 ? 2 : group.total).map(user => user.name);
   if (group.total > 3) labels.push(t('otherFollowers', { n: (group.total - 2).toLocaleString(language()) }));
   return <a className="tn-known-followers" href={`${href}/followers_you_follow`} {...profileLink} aria-label={t('knownFollowers')}>
      <span className="tn-known-avatars" aria-hidden="true">{group.users.map((user, index) => <img key={index} style={{ zIndex: group.users.length - index }} src={user.avatar} alt="" />)}</span>
      <span>{t('followedByNames', { names: new Intl.ListFormat(language(), { type: 'conjunction' }).format(labels) })}</span>
   </a>;
});

const Bio = ({ text }: { text: string }) => <>{text.split(/(https?:\/\/[^\s<>]+|@[A-Za-z0-9_]{1,20}|#[\p{L}\p{N}_]+)/gu).map((part, index) => {
   const href = /^https?:\/\//.test(part) ? part : part.startsWith('@') ? `/${part.slice(1)}` : part.startsWith('#') ? `/hashtag/${encodeURIComponent(part.slice(1))}` : null;
   return href ? <a key={index} href={href} {...profileLink}>{part}</a> : part;
})}</>;

const Profile = reaxper(({ handle, author }: { handle: string; author?: TweetAuthor }) => {
   const [profile, setProfile] = useState<UserProfile | null>(null);
   const [intent, setIntent] = useState<'following' | 'requested' | 'follow' | null>(null);
   const busy = useRef(false);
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
      if (!profile || busy.current || profile.followRequested) return;
      busy.current = true;
      const next = !profile.following;
      setIntent(next ? (profile.protected ? 'requested' : 'following') : 'follow');
      try {
         const result = await setUserFollowing(profile.userId, next);
         twitterAPI.patchProfile(handle, { following: result.following, followingKnown: true, followRequested: result.requested });
         relationshipStore.update(handle, profile.userId, result.following);
         setProfile(current => current && { ...current, following: result.following, followingKnown: true, followRequested: result.requested });
      } catch (error) {
         showToast(t('failed', { action: t('follow') }), error instanceof Error ? error.message : String(error));
      } finally {
         busy.current = false;
         setIntent(null);
      }
   };
   const href = `/${handle}`;
   const avatar = profile?.avatar || author?.avatar;
   const viewer = getCurrentUserId();
   const followLabel = intent ?? (profile?.followRequested ? 'requested' : profile?.following ? 'following' : 'follow');
   return <>
      <div className="tn-hover-top">
         <a href={href} {...profileLink} aria-label={`@${handle}`}><img className="tn-avatar" src={avatar || undefined} alt="" /></a>
         {profile && !profile.blocking && !profile.blockedBy && getCurrentScreenName().toLowerCase() !== handle.toLowerCase() && (
            <button type="button" aria-disabled={intent !== null || profile.followRequested} aria-busy={intent !== null} data-following={followLabel === 'following'} onClick={toggle}>
               {t(followLabel)}
            </button>
         )}
      </div>
      <a className="tn-hover-name" href={href} {...profileLink}>{profile?.name || author?.name || handle}{profile?.verified && <span aria-label={t('verified')}> ✓</span>}</a>
      <a className="tn-handle" href={href} {...profileLink}>@{handle}</a>
      {profile?.followedBy && <small>{t('followsYou')}</small>}
      <div className="tn-hover-bio"><Bio text={profile?.bio || author?.bio || ''} /></div>
      <div className="tn-hover-stats">
         {profile?.followingCount != null && <a href={`${href}/following`} {...profileLink}><b>{profile.followingCount.toLocaleString(language())}</b> {t('following')}</a>}
         {profile?.followersCount != null && <a href={`${href}/verified_followers`} {...profileLink}><b>{profile.followersCount.toLocaleString(language())}</b> {t('followers')}</a>}
         {loaded && !profile && <a href={href} {...profileLink}>{t('viewProfile')}</a>}
      </div>
      {viewer && profile && viewer !== profile.userId && !profile.blockedBy && !profile.blocking && !profile.withheld &&
         (profile.following || profile.protected === false) && <KnownFollowerRow key={profile.userId} userId={profile.userId} href={href} />}
      <a className="tn-summary-link" href={`/i/grok?text=${encodeURIComponent(`${t('profileSummary')}: @${handle}`)}`} {...profileLink}>{t('profileSummary')} · Grok</a>
   </>;
});

export const AuthorHoverCard = reaxper(({ page }: { page: DrawerPage }) => {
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
            timer = window.setTimeout(() => {
               if (host.current?.matches(':hover, :focus-within')) return;
               close();
            }, 220);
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
      const scroll = (event: Event) => {
         if (host.current?.matches(':focus-within') || (event.target instanceof Node && host.current?.contains(event.target))) return;
         close();
      };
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
   return <div ref={host} hidden={!handle} role="dialog" aria-label={`${t('profile')}: @${handle || ''}`} className="tn-hover-card">
      {handle && <Profile key={handle} handle={handle} author={author || undefined} />}
   </div>;
});
