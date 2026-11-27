/**
 * 推文操作栏
 * 抽屉里的原帖与每条回复共用同一套按钮，状态与 X 的 GraphQL mutation 对齐。
 */

import React, { useEffect, useRef, useState } from 'react';
import { twitterAPI } from '../../services/api.service';
import { showToast } from '../../services/toast.service';
import { ParsedTweet } from '../../core/tweet-parser';

const formatCount = (value: number): string => {
   if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
   if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
   return String(value);
};

const ICONS = {
   reply:
      'M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 3.37 2.77 6.08 6.138 6.01l.351-.01h1.761v2.3l5.087-2.81c1.951-1.08 3.163-3.13 3.163-5.36 0-3.39-2.744-6.13-6.129-6.13H9.756z',
   retweet:
      'M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z',
   like:
      'M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z',
   views:
      'M8.75 21V3h2v18h-2zM18 21V8.5h2V21h-2zM4 21l.004-10h2L6 21H4zm9.248 0v-7h2v7h-2z',
   bookmark:
      'M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z',
   share:
      'M12 2.59l5.7 5.7-1.41 1.42L13 6.41V16h-2V6.41l-3.3 3.3-1.41-1.42L12 2.59zM21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2z',
   grok: 'M12 2.4l2.1 7.5 7.5 2.1-7.5 2.1-2.1 7.5-2.1-7.5L2.4 12l7.5-2.1L12 2.4z',
};

const Icon = ({ name }: { name: keyof typeof ICONS }) => (
   <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d={ICONS[name]} fill="currentColor" />
   </svg>
);

interface TweetActionsProps {
   tweet: ParsedTweet;
   onReply?: () => void;
   compact?: boolean;
}

export const TweetActions = ({ tweet, onReply, compact = false }: TweetActionsProps) => {
   const [liked, setLiked] = useState(tweet.favorited);
   const [likes, setLikes] = useState(tweet.likes);
   const [retweeted, setRetweeted] = useState(tweet.retweeted);
   const [retweets, setRetweets] = useState(tweet.retweetCount);
   const [bookmarked, setBookmarked] = useState(tweet.bookmarked);
   const [pending, setPending] = useState('');

   const toggleLike = async (): Promise<void> => {
      if (pending) return;
      const next = !liked;
      setLiked(next);
      setLikes(value => Math.max(0, value + (next ? 1 : -1)));
      setPending('like');
      const result = await twitterAPI.setFavorite(tweet.id, next);
      setPending('');
      if (!result.ok) {
         setLiked(!next);
         setLikes(value => Math.max(0, value + (next ? -1 : 1)));
         showToast(next ? '点赞失败' : '取消点赞失败', result.error);
      }
   };

   const toggleRetweet = async (): Promise<void> => {
      if (pending) return;
      const next = !retweeted;
      setRetweeted(next);
      setRetweets(value => Math.max(0, value + (next ? 1 : -1)));
      setPending('retweet');
      const result = await twitterAPI.setRetweet(tweet.id, next);
      setPending('');
      if (!result.ok) {
         setRetweeted(!next);
         setRetweets(value => Math.max(0, value + (next ? -1 : 1)));
         showToast(next ? '转发失败' : '取消转发失败', result.error);
      } else if (next) {
         showToast('已转发', `@${tweet.handle} 的推文`);
      }
   };

   const toggleBookmark = async (): Promise<void> => {
      if (pending) return;
      const next = !bookmarked;
      setBookmarked(next);
      setPending('bookmark');
      const result = await twitterAPI.setBookmark(tweet.id, next);
      setPending('');
      if (!result.ok) {
         setBookmarked(!next);
         showToast(next ? '收藏失败' : '取消收藏失败', result.error);
      } else {
         showToast(next ? '已加入书签' : '已移出书签');
      }
   };

   const share = async (): Promise<void> => {
      const url = `https://x.com/${tweet.handle}/status/${tweet.id}`;
      try {
         await navigator.clipboard.writeText(url);
         showToast('链接已复制', url);
      } catch {
         showToast('复制失败', url);
      }
   };

   const analyze = (): void => {
      const url = `https://x.com/i/grok?text=${encodeURIComponent(`分析这条推文：${tweet.text}`)}`;
      window.open(url, '_blank', 'noopener');
   };

   return (
      <div className="tn-actions" data-compact={compact ? 'true' : 'false'}>
         <button
            type="button"
            className="tn-action"
            aria-label="Reply"
            onClick={() => onReply?.()}
            disabled={!onReply}
         >
            <span className="tn-action-ring">
               <Icon name="reply" />
            </span>
            {tweet.replyCount > 0 && <span className="tn-action-count">{formatCount(tweet.replyCount)}</span>}
         </button>

         <button
            type="button"
            className="tn-action"
            data-tone="retweet"
            data-active={retweeted ? 'true' : 'false'}
            aria-label="Repost"
            onClick={toggleRetweet}
         >
            <span className="tn-action-ring">
               <Icon name="retweet" />
            </span>
            {retweets > 0 && <span className="tn-action-count">{formatCount(retweets)}</span>}
         </button>

         <button
            type="button"
            className="tn-action"
            data-tone="like"
            data-active={liked ? 'true' : 'false'}
            aria-label="Like"
            onClick={toggleLike}
         >
            <span className="tn-action-ring">
               <Icon name="like" />
            </span>
            {likes > 0 && <span className="tn-action-count">{formatCount(likes)}</span>}
         </button>

         {tweet.views > 0 && (
            <span className="tn-action tn-action-static" aria-label="Views">
               <span className="tn-action-ring">
                  <Icon name="views" />
               </span>
               <span className="tn-action-count">{formatCount(tweet.views)}</span>
            </span>
         )}

         <button
            type="button"
            className="tn-action"
            data-tone="bookmark"
            data-active={bookmarked ? 'true' : 'false'}
            aria-label="Bookmark"
            onClick={toggleBookmark}
         >
            <span className="tn-action-ring">
               <Icon name="bookmark" />
            </span>
         </button>

         <button type="button" className="tn-action" aria-label="Share" onClick={share}>
            <span className="tn-action-ring">
               <Icon name="share" />
            </span>
         </button>

         <button type="button" className="tn-action" data-tone="grok" aria-label="Analyze with Grok" onClick={analyze}>
            <span className="tn-action-ring">
               <Icon name="grok" />
            </span>
         </button>
      </div>
   );
};

interface ReplyComposerProps {
   tweet: ParsedTweet;
   onClose: () => void;
   onPosted?: () => void;
}

export const ReplyComposer = ({ tweet, onClose, onPosted }: ReplyComposerProps) => {
   const [text, setText] = useState('');
   const [busy, setBusy] = useState(false);
   const inputRef = useRef<HTMLTextAreaElement>(null);

   useEffect(() => {
      inputRef.current?.focus();
   }, []);

   const submit = async (): Promise<void> => {
      const content = text.trim();
      if (!content || busy) return;

      setBusy(true);
      const result = await twitterAPI.replyToTweet(tweet.id, content);
      setBusy(false);

      if (!result.ok) {
         showToast('回复失败', result.error);
         return;
      }

      setText('');
      showToast('回复已发送', `回复 @${tweet.handle}`);
      onPosted?.();
   };

   const remaining = 280 - text.length;

   return (
      <div className="tn-composer">
         <img className="tn-avatar tn-avatar-sm" src={tweet.avatar || undefined} alt="" />
         <div className="tn-composer-main">
            <textarea
               ref={inputRef}
               className="tn-composer-input"
               value={text}
               maxLength={280}
               rows={2}
               placeholder={`Reply to @${tweet.handle}`}
               onChange={event => setText(event.target.value)}
               onKeyDown={event => {
                  if (event.key === 'Escape') {
                     event.stopPropagation();
                     onClose();
                  }
                  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                     void submit();
                  }
               }}
            />
            <div className="tn-composer-bar">
               <span className="tn-composer-count" data-low={remaining < 20 ? 'true' : 'false'}>
                  {remaining}
               </span>
               <div className="tn-composer-buttons">
                  <button type="button" className="tn-btn-ghost" onClick={onClose}>
                     Cancel
                  </button>
                  <button type="button" className="tn-btn-primary" disabled={!text.trim() || busy} onClick={submit}>
                     {busy ? 'Posting…' : 'Reply'}
                  </button>
               </div>
            </div>
         </div>
      </div>
   );
};
