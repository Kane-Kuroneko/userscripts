/**
 * 抽屉视图
 * 原帖保留 X 的真实 DOM（媒体、引用卡、富文本），操作栏由 React 接管；
 * 回复区用解析后的数据渲染等价富文本，避免克隆不存在的节点。
 */

import React, { useEffect, useRef, useState } from 'react';
import { reaxper } from 'reaxes-react';
import { reaxel_Drawer } from './reaxel';
import { reaxel_Settings } from '../../services/settings.service';
import { ParsedReply, ParsedTweet, TweetMedia } from '../../core/tweet-parser';
import { isDarkTheme } from '../../core/theme';
import { ReplyComposer, TweetActions } from './TweetActions';
import './style.less';

const formatRelativeTime = (createdAt: string): string => {
   const ts = Date.parse(createdAt);
   if (Number.isNaN(ts)) return '';
   const diff = Math.max(0, Date.now() - ts);
   const minute = 60 * 1000;
   const hour = 60 * minute;
   const day = 24 * hour;

   if (diff < minute) return 'now';
   if (diff < hour) return `${Math.floor(diff / minute)}m`;
   if (diff < day) return `${Math.floor(diff / hour)}h`;
   if (diff < 7 * day) return `${Math.floor(diff / day)}d`;
   return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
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
                  <a key={index} href={`/${part.slice(1)}`}>
                     {part}
                  </a>
               );
            }
            if (/^#/.test(part)) {
               return (
                  <a key={index} href={`/hashtag/${encodeURIComponent(part.slice(1))}`}>
                     {part}
                  </a>
               );
            }
            return <React.Fragment key={index}>{part}</React.Fragment>;
         })}
      </div>
   );
};

const MediaStrip = ({ media }: { media: TweetMedia[] }) => {
   if (media.length === 0) return null;
   return (
      <div className="tn-media" data-count={Math.min(media.length, 4)}>
         {media.slice(0, 4).map((item, index) =>
            item.kind === 'photo' ? (
               <img
                  key={`${item.url}-${index}`}
                  src={item.url}
                  alt=""
                  loading="lazy"
                  style={media.length === 1 && item.width > 0 && item.height > 0
                     ? { aspectRatio: `${item.width} / ${item.height}` }
                     : undefined}
               />
            ) : (
               <video key={`${item.url}-${index}`} src={item.url} poster={item.poster} controls preload="none" />
            ),
         )}
      </div>
   );
};

const FocalCard = ({ tweet }: { tweet: ParsedTweet }) => (
   <article className="tn-focal">
      <header className="tn-focal-head">
         <img className="tn-avatar" src={tweet.avatar || undefined} alt="" loading="lazy" />
         <div className="tn-focal-id">
            <span className="tn-name">{tweet.name}</span>
            <span className="tn-handle">@{tweet.handle}</span>
         </div>
      </header>
      <RichText text={tweet.text} />
      <MediaStrip media={tweet.media} />
   </article>
);

interface ReplyRowProps {
   reply: ParsedReply;
   composing: boolean;
   onToggleCompose: () => void;
   onPosted: () => void;
}

const ReplyRow = ({ reply, composing, onToggleCompose, onPosted }: ReplyRowProps) => (
   <article className="tn-reply" data-depth={reply.depth}>
      <img className="tn-avatar" src={reply.avatar || undefined} alt="" loading="lazy" />
      <div className="tn-reply-body">
         <header className="tn-reply-head">
            <span className="tn-name">{reply.name}</span>
            <span className="tn-handle">@{reply.handle}</span>
            <span className="tn-time">{formatRelativeTime(reply.createdAt)}</span>
         </header>
         <RichText text={reply.text} />
         <MediaStrip media={reply.media} />
         <TweetActions tweet={reply} compact onReply={onToggleCompose} />
         {composing && <ReplyComposer tweet={reply} onClose={onToggleCompose} onPosted={onPosted} />}
      </div>
   </article>
);

export const Drawer = reaxper(() => {
   const drawer = reaxel_Drawer;
   const { opened, tweetId, replies, loading, loadingMore, error, hasMore, focal, graftVersion } = drawer.store;
   const { drawerPosition } = reaxel_Settings.store;
   const graftRef = useRef<HTMLDivElement>(null);
   const contentRef = useRef<HTMLDivElement>(null);
   const [composerFor, setComposerFor] = useState('');

   useEffect(() => {
      if (!graftRef.current) return;
      const node = drawer.getGraftedNode();
      graftRef.current.replaceChildren(node ?? '');
      if (contentRef.current) contentRef.current.scrollTop = 0;
   }, [graftVersion]);

   useEffect(() => {
      setComposerFor('');
   }, [tweetId]);

   useEffect(() => {
      if (!opened) return;
      const onKeyDown = (event: KeyboardEvent) => {
         if (event.key === 'Escape' && !composerFor) drawer.close();
      };
      document.addEventListener('keydown', onKeyDown);
      return () => document.removeEventListener('keydown', onKeyDown);
   }, [opened, composerFor]);

   const handleContentClick = (event: React.MouseEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement;
      if (!target || typeof target.closest !== 'function') return;
      if (target.closest('.tn-composer')) return;
      if (target.closest('[data-testid="videoPlayer"], video, [data-testid="videoComponent"]')) return;

      const anchor = target.closest('a[href]') as HTMLAnchorElement | null;
      if (anchor) {
         event.preventDefault();
         event.stopPropagation();
         const href = anchor.href;
         drawer.close();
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

   if (!opened) return null;

   return (
      <div
         className="tn-drawer-layer"
         data-position={drawerPosition}
         data-open="true"
         data-theme={isDarkTheme() ? 'dark' : 'light'}
      >
         <div className="tn-drawer-mask" onClick={() => drawer.close()} />
         <aside id="twitter-ninja-drawer" role="dialog" aria-modal="true" aria-label="Post detail">
            <header className="tn-drawer-header">
               <button className="tn-drawer-close" type="button" aria-label="Close" onClick={() => drawer.close()}>
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                     <path
                        d="M10.59 12L4.54 5.96l1.42-1.42L12 10.59l6.04-6.05 1.42 1.42L13.41 12l6.05 6.04-1.42 1.42L12 13.41l-6.04 6.05-1.42-1.42L10.59 12z"
                        fill="currentColor"
                     />
                  </svg>
               </button>
               <div className="tn-drawer-title">Post</div>
               <a
                  className="tn-drawer-open"
                  href={`https://x.com/i/web/status/${tweetId}`}
                  target="_blank"
                  rel="noopener noreferrer"
               >
                  Open on X
               </a>
            </header>

            <div className="tn-drawer-content" ref={contentRef} onClick={handleContentClick}>
               <div className="tn-drawer-graft" ref={graftRef} />
               {graftVersion === 0 && focal && <FocalCard tweet={focal} />}

               {focal && (
                  <div className="tn-focal-footer">
                     <TweetActions tweet={focal} onReply={() => setComposerFor(tweetId)} />
                     {composerFor === tweetId && (
                        <ReplyComposer
                           tweet={focal}
                           onClose={() => setComposerFor('')}
                           onPosted={() => {
                              setComposerFor('');
                              drawer.reload();
                           }}
                        />
                     )}
                  </div>
               )}

               <section className="tn-replies">
                  <header className="tn-replies-title">
                     <span>Replies</span>
                     {replies.length > 0 && <span className="tn-replies-count">{replies.length}</span>}
                  </header>

                  {loading && (
                     <div className="tn-replies-state">
                        <span className="tn-spinner" />
                        <span>Loading replies…</span>
                     </div>
                  )}

                  {!loading && error && (
                     <div className="tn-replies-state tn-replies-error">
                        <span>{error}</span>
                        <button type="button" onClick={() => drawer.loadMore()}>
                           Retry
                        </button>
                     </div>
                  )}

                  {!loading && !error && replies.length === 0 && (
                     <div className="tn-replies-state">
                        <span>No replies yet.</span>
                     </div>
                  )}

                  {replies.map(reply => (
                     <ReplyRow
                        key={reply.id}
                        reply={reply}
                        composing={composerFor === reply.id}
                        onToggleCompose={() => setComposerFor(value => (value === reply.id ? '' : reply.id))}
                        onPosted={() => {
                           setComposerFor('');
                           drawer.reload();
                        }}
                     />
                  ))}

                  {!loading && !loadingMore && hasMore && replies.length > 0 && (
                     <button className="tn-load-more" type="button" onClick={() => drawer.loadMore()}>
                        Load more replies
                     </button>
                  )}

                  {loadingMore && (
                     <div className="tn-replies-state">
                        <span className="tn-spinner" />
                        <span>Loading more…</span>
                     </div>
                  )}
               </section>
            </div>
         </aside>
      </div>
   );
});
