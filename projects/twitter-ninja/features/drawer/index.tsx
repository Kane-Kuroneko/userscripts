/**
 * 抽屉视图
 * 原帖保留 X 的真实 DOM（媒体、引用卡、富文本）。克隆没有 React 监听：
 * 操作栏、引用、链接和翻译按钮由抽屉接管，翻译点击转回官方按钮。
 * 回复区用解析后的数据渲染等价富文本，避免克隆不存在的节点。
 */

import React, { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { reaxper } from 'reaxes-react';
import { reaxel_Drawer } from './reaxel';
import type { DrawerPage } from './page';
import { closestQuote, quotedId } from './tweet-target';
import { canRevealReplies, reaxel_Settings } from '../../state/settings';
import { reaxel_SettingsPanel } from '../settings/reaxel';
import { ParsedReply, ParsedTweet, TweetMedia } from '../../core/tweet-parser';
import { isDarkTheme } from '../../core/theme';
import { TweetActions } from './TweetActions';
import { activateGraftTranslation } from './graft-translation';
import { openPostInGrok } from './grok';
import { showToast } from '../../services/toast.service';
import { AuthorAvatar, AuthorIdentity } from './Author';
import { AuthorHoverCard } from './AuthorHoverCard';
import { ItemTools } from './ItemTools';
import { blockActions } from '../../platform/x/block-actions';
import { mergeReplies, SearchStatus, useReplySearch } from '../hidden-content/search-replies';
import { language, t } from '../../i18n';
import { galleryClickTarget, officialMediaControl, slidesFromParsed } from '../gallery/media';
import { MediaSave } from '../media-save/SaveButton';
import { stampFromParts } from '../media-save/stamp';
import { openGalleryFrom } from '../gallery/open';
import { reaxel_Gallery } from '../gallery/reaxel';
import { continuationTime } from '../gallery/playback';
import './style.less';

const formatRelativeTime = (createdAt: string): string => {
   const ts = Date.parse(createdAt);
   if (Number.isNaN(ts)) return '';
   const diff = Math.max(0, Date.now() - ts);
   const minute = 60 * 1000;
   const hour = 60 * minute;
   const day = 24 * hour;

   const relative = new Intl.RelativeTimeFormat(language(), { style: 'short', numeric: 'auto' });
   if (diff < minute) return relative.format(0, 'second');
   if (diff < hour) return relative.format(-Math.floor(diff / minute), 'minute');
   if (diff < day) return relative.format(-Math.floor(diff / hour), 'hour');
   if (diff < 7 * day) return relative.format(-Math.floor(diff / day), 'day');
   return new Date(ts).toLocaleDateString(language(), { month: 'short', day: 'numeric' });
};

const TOKEN_PATTERN = /(https?:\/\/[^\s]+|@[A-Za-z0-9_]{1,20}|#[^\s#]+)/g;

const RichText = ({ text }: { text: string }) => {
   if (!text) return null;
   const parts = text.split(TOKEN_PATTERN);

   return (
      <div className="tn-text">
         {parts.map((part, index) => {
            if (!part) return null;
            if (/^https?:\/\//.test(part)) {
               return (
                  <a key={index} href={part} target="_blank" rel="noopener noreferrer">
                     {part}
                  </a>
               );
            }
            if (/^@[A-Za-z0-9_]{1,20}$/.test(part)) {
               return (
                  <a key={index} href={`/${part.slice(1)}`} target="_blank" rel="noopener noreferrer">
                     {part}
                  </a>
               );
            }
            if (/^#/.test(part)) {
               return (
                  <a key={index} href={`/hashtag/${encodeURIComponent(part.slice(1))}`} target="_blank" rel="noopener noreferrer">
                     {part}
                  </a>
               );
            }
            return <React.Fragment key={index}>{part}</React.Fragment>;
         })}
      </div>
   );
};

const MediaStrip = ({ media, tweet }: { media: TweetMedia[]; tweet: Pick<ParsedTweet, 'id' | 'name' | 'handle' | 'createdAt'> }) => {
   if (media.length === 0) return null;
   const visible = media.slice(0, 4);
   const slides = slidesFromParsed(visible);
   const stamp = stampFromParts(tweet.name, tweet.handle, tweet.createdAt);
   const open = (index: number) => { if (slides.length) reaxel_Gallery.open(slides, index, tweet.id); };
   return (
      <div className="tn-media" data-count={Math.min(visible.length, 4)}>
         <MediaSave hint={slides.length} place={visible.some(item => item.kind !== 'photo') ? 'top' : 'bottom'} preview={() => slides} source={async () => ({ tweetId: tweet.id, slides, stamp })} />
         {visible.map((item, index) =>
            item.kind === 'photo' ? (
               <button key={`${item.url}-${index}`} type="button" className="tn-media-hit" aria-label={t('gallery')} onClick={event => {
                  event.preventDefault();
                  event.stopPropagation();
                  open(index);
               }}>
                  <img
                     src={item.url}
                     alt=""
                     draggable={false}
                     loading="lazy"
                     style={visible.length === 1 && item.width > 0 && item.height > 0
                        ? { aspectRatio: `${item.width} / ${item.height}` }
                        : undefined}
                  />
               </button>
            ) : (
               <button key={`${item.url}-${index}`} type="button" className="tn-media-hit" aria-label={t('play')} onClick={event => {
                  event.preventDefault();
                  event.stopPropagation();
                  const video = event.currentTarget.querySelector('video');
                  const at = video instanceof HTMLVideoElement ? continuationTime(video.currentTime, video.duration) : 0;
                  if (video instanceof HTMLVideoElement) video.pause();
                  if (slides.length) reaxel_Gallery.open(slides, index, tweet.id, at);
               }}>
                  {item.poster
                     ? <img src={item.poster} alt="" draggable={false} />
                     : <video src={item.url} poster={item.poster} muted playsInline preload="metadata" />}
               </button>
            ),
         )}
      </div>
   );
};

const QuoteCard = reaxper(({ quote }: Pick<ParsedTweet, 'quote'>) => quote && (
   <div className="tn-quote">
      {quote.handle && <div className="tn-quote-author"><AuthorAvatar author={quote} /><AuthorIdentity author={quote} /></div>}
      <a className="tn-quote-detail" href={`/i/web/status/${quote.id}`} aria-label={t('quote')} onClick={event => {
         if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
         event.preventDefault();
         reaxel_Drawer.open(quote.id);
      }}><span>{quote.text || t('quote')}</span></a>
   </div>
));

const Signature = reaxper(({ bio }: { bio: string }) =>
   reaxel_Settings.store.showUserSignature && bio ? <div className="tn-signature" title={bio}>{bio}</div> : null);

const FocalCard = ({ tweet }: { tweet: ParsedTweet | null }) => (
   <article className="tn-focal">
      <header className="tn-focal-head">
         {tweet && <AuthorAvatar author={tweet} />}
         {tweet ? <AuthorIdentity author={tweet} /> : <div className="tn-author-info" />}
         <ItemTools tweet={tweet} focal />
      </header>
      {tweet && <>
      <RichText text={tweet.text} />
      <MediaStrip media={tweet.media} tweet={tweet} />
      <QuoteCard quote={tweet.quote} /></>}
   </article>
);

const ReplyRow = reaxper(({ reply }: { reply: ParsedReply }) => (
   <article className="tn-reply" data-depth={reply.depth} onClick={event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (window.getSelection()?.toString() || !(event.target instanceof Element)) return;
      if (event.target.closest('a, button, video, audio, input, [role="button"], .tn-actions, .tn-quote')) return;
      reaxel_Drawer.open(reply.id);
   }}>
      <AuthorAvatar author={reply} />
      <div className="tn-reply-body">
         <header className="tn-reply-head">
            <AuthorIdentity author={reply} trailing={<a className="tn-time tn-profile" href={`/i/web/status/${reply.id}`} aria-label={`${t('reply')} · @${reply.handle}`} onClick={event => {
               if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
               event.preventDefault();
               reaxel_Drawer.open(reply.id);
            }}>{formatRelativeTime(reply.createdAt)}</a>} />
            <ItemTools tweet={reply} />
         </header>
         <RichText text={reply.text} />
         <MediaStrip media={reply.media} tweet={reply} />
         <QuoteCard quote={reply.quote} />
         <TweetActions tweet={reply} compact />
      </div>
   </article>
));

const GraftedPost = reaxper(({ page }: { page: DrawerPage }) => {
   const graftRef = useRef<HTMLDivElement>(null);
   const [expanded, setExpanded] = useState(false);
   const [slot, setSlot] = useState<HTMLElement | null>(null);
   const { focal } = page.store;
   const { slots } = page;
   const tools = <ItemTools tweet={focal} focal />;

   useLayoutEffect(() => {
      if (page.graft) graftRef.current?.replaceChildren(page.graft);
   }, [page]);

   useLayoutEffect(() => {
      if (!expanded || !focal?.text || !page.graft) return;
      const button = Array.from(page.graft.querySelectorAll('[data-testid="tweet-text-show-more-link"]')).find(node => !closestQuote(node));
      const preview = button?.parentElement?.querySelector('[data-testid="tweetText"]');
      if (!preview || !button) return;
      const host = document.createElement('div');
      preview.replaceWith(host);
      button.remove();
      setSlot(host);
   }, [page, expanded, focal?.text]);

   const handleContentClick = (event: React.MouseEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement;
      if (!target || typeof target.closest !== 'function') return;
      if (target.closest('.tn-item-tools, .tn-save')) return;
      if (target.closest('a[data-tn-profile]')) return;
      const deadPlay = target.closest('[data-testid="playButton"]');
      if (deadPlay) {
         event.preventDefault();
         event.stopPropagation();
         openGalleryFrom(deadPlay);
         return;
      }
      if (officialMediaControl(target)) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || window.getSelection()?.toString()) return;
      const media = galleryClickTarget(target);
      if (media) {
         event.preventDefault();
         event.stopPropagation();
         openGalleryFrom(target);
         return;
      }

      const translation = target.closest('[data-tn-translation]');
      if (translation) {
         event.preventDefault();
         event.stopPropagation();
         if (!activateGraftTranslation(translation)) showToast(t('unavailable'));
         return;
      }

      const box = closestQuote(target);
      if (target.closest('button[aria-label*="grok" i], [role="button"][aria-label*="grok" i]')) {
         event.preventDefault();
         const id = box ? focal?.quote?.id || quotedId(box) : page.store.tweetId;
         if (id) openPostInGrok(id);
         return;
      }
      if (box) {
         event.preventDefault();
         reaxel_Drawer.open(focal?.quote?.id || quotedId(box), undefined, page.store.tweetId);
         return;
      }
      if (target.closest('[data-testid="tweet-text-show-more-link"]')) {
         event.preventDefault();
         setExpanded(true);
         return;
      }

      const anchor = target.closest('a[href]') as HTMLAnchorElement | null;
      if (anchor) {
         event.preventDefault();
         event.stopPropagation();
         const href = anchor.href;
         reaxel_Drawer.close();
         if (href.includes('/status/') || href.includes('/i/web/status/')) {
            window.location.assign(href);
         } else {
            window.open(href, '_blank', 'noopener');
         }
         return;
      }

      if (target.closest('button, [role="button"]')) {
         event.preventDefault();
         event.stopPropagation();
      }
   };

   return (
      <div className="tn-drawer-graft" onClick={handleContentClick} onKeyDown={event => {
         if (event.key === 'Enter' && event.target instanceof HTMLElement && closestQuote(event.target) === event.target && !event.target.matches('a')) {
            event.preventDefault();
            event.target.click();
         }
      }}>
         <div ref={graftRef} />
         {slots?.tools ? createPortal(tools, slots.tools) : tools}
         {slots?.bio && createPortal(<Signature bio={focal?.bio || slots.initialBio} />, slots.bio)}
         {slot && focal && createPortal(<RichText text={focal.text} />, slot)}
      </div>
   );
});

const OpenOnX = reaxper(({ page }: { page: DrawerPage }) => {
   const { tweetId } = page.store;
   return tweetId ? <a className="tn-drawer-open" href={`https://x.com/i/web/status/${tweetId}`} target="_blank" rel="noopener noreferrer">{t('onX')}</a> : null;
});

export const Drawer = reaxper(() => {
   const drawer = reaxel_Drawer;
   const { depth, closing } = drawer.store;
   const { drawerPosition } = reaxel_Settings.store;
   const panelRef = useRef<HTMLElement>(null);
   const maskRef = useRef<HTMLDivElement>(null);
   const opened = depth > 0;
   const previousDepth = useRef(depth);
   useLayoutEffect(() => {
      const previous = previousDepth.current;
      previousDepth.current = depth;
      if (!previous || !depth || previous === depth || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const content = panelRef.current?.querySelector<HTMLElement>('.tn-drawer-content:not([hidden])');
      const animation = content?.animate([
         { transform: depth > previous ? 'translateX(12%)' : 'translateX(-12%)', opacity: 0.35 },
         { transform: 'translateX(0)', opacity: 1 },
      ], { duration: 220, easing: 'cubic-bezier(.22, .8, .3, 1)' });
      return () => animation?.cancel();
   }, [depth]);
   useLayoutEffect(() => {
      const root = panelRef.current?.closest('#twitter-ninja-root');
      const layers = document.querySelector('#react-root #layers');
      if (!opened || !root || !layers || root.parentElement === layers) return;
      const parent = root.parentElement;
      layers.prepend(root);
      return () => { parent?.appendChild(root); };
   }, [opened]);
   useLayoutEffect(() => {
      const panel = panelRef.current;
      const mask = maskRef.current;
      if (!closing || !panel || !mask) return;
      panel.inert = true;
      const style = getComputedStyle(panel);
      const timing = { duration: 200, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' } as const;
      const slide = panel.animate([{ transform: style.transform }, { transform: `translateX(${style.getPropertyValue('--tn-slide-start').trim()})` }], timing);
      const fade = mask.animate([{ opacity: getComputedStyle(mask).opacity }, { opacity: 0 }], timing);
      let active = true;
      void Promise.allSettled([slide.finished, fade.finished]).then(() => { if (active) drawer.finishClose(); });
      return () => { active = false; slide.cancel(); fade.cancel(); panel.inert = false; };
   }, [closing, drawer]);
   if (!depth) return null;

   return (
      <div
         className="tn-drawer-layer"
         data-position={drawerPosition}
         data-open={!closing}
         data-theme={isDarkTheme() ? 'dark' : 'light'}
      >
         <div className="tn-drawer-mask" ref={maskRef} onClick={drawer.close} />
         <aside id="twitter-ninja-drawer" ref={panelRef} role="dialog" aria-modal="true" aria-label={t('post')}>
            <header className="tn-drawer-header">
               <button className="tn-drawer-close" type="button" aria-label={t(depth > 1 ? 'back' : 'close')} onClick={drawer.back}>
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                     <path
                        d={depth > 1 ? 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20z' : 'M10.59 12L4.54 5.96l1.42-1.42L12 10.59l6.04-6.05 1.42 1.42L13.41 12l6.05 6.04-1.42 1.42L12 13.41l-6.04 6.05-1.42-1.42L10.59 12z'}
                        fill="currentColor"
                     />
                  </svg>
               </button>
               <div className="tn-drawer-title">{t('post')}</div>
               <button className="tn-drawer-close" type="button" aria-label={t('settings')} title={t('settings')} onClick={reaxel_SettingsPanel.open}>⚙</button>
               <OpenOnX page={drawer.pages[depth - 1]} />
            </header>

            {drawer.pages.map((page, index) => <PageContent key={index} page={page} active={index === depth - 1} />)}
            <AuthorHoverCard key={depth} page={drawer.pages[depth - 1]} />
         </aside>
      </div>
   );
});

const noSubscription = () => () => {};

const PageContent = reaxper(({ page, active }: { page: DrawerPage; active: boolean }) => {
   const { replies, loading, loadingMore, error, hasMore, focal } = page.store;
   const reveal = reaxel_Settings.store.showBlockedMutedReplies && canRevealReplies();
   const search = useReplySearch(page.store.tweetId, active);
   let relations: ReturnType<typeof blockActions> | undefined;
   if (!reveal && replies.length) {
      try { relations = blockActions(); } catch { /* Use relationship flags from the loaded author when the page store is unavailable. */ }
   }
   const visibility = useSyncExternalStore(relations?.subscribe ?? noSubscription, () => reveal ? '' : replies.map(reply =>
      (relations?.read(reply.authorId) ?? reply.authorBlocked) || (relations?.readMuted(reply.authorId) ?? reply.authorMuted) ? '0' : '1',
   ).join(''));
   const visibleReplies = reveal ? mergeReplies(replies, search?.store.replies) : replies.filter((_, index) => visibility[index] === '1');
   return (
      <div className="tn-drawer-content" hidden={!active}>
         {page.graft ? <GraftedPost page={page} /> : <FocalCard tweet={focal} />}
         {focal && <div className="tn-focal-footer"><TweetActions tweet={focal} /></div>}
         <section className="tn-replies">
            <header className="tn-replies-title">
               <span>{t('replies')}</span>
               {visibleReplies.length > 0 && <span className="tn-replies-count">{visibleReplies.length}</span>}
            </header>
            {loading && <div className="tn-replies-state"><span className="tn-spinner" />{t('loading')}</div>}
            {!loading && error && (
               <div className="tn-replies-state tn-replies-error">
                  <span>{error}</span>
                  <button type="button" className="tn-load-more" onClick={page.store.cursor ? page.loadMore : page.reload}>{t('retry')}</button>
               </div>
            )}
            {!loading && !error && !visibleReplies.length && (!search || search.store.started && !search.store.loading && !search.store.error && !search.store.cursor) && (
               <div className="tn-replies-state">{t(replies.length ? 'filteredReplies' : page.graft || focal ? 'empty' : 'unavailable')}</div>
            )}
            {visibleReplies.map(reply => <ReplyRow key={reply.id} reply={reply} />)}
            <SearchStatus search={search} />
            {!loading && !loadingMore && hasMore && replies.length > 0 && (
               <button className="tn-load-more" type="button" onClick={page.loadMore}>{t('more')}</button>
            )}
            {loadingMore && <div className="tn-replies-state"><span className="tn-spinner" />{t('loading')}</div>}
         </section>
      </div>
   );
});
