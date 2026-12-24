/**
 * 推文操作栏
 * 抽屉里的原帖与每条回复共用同一套按钮。
 * 原页还有官方按钮时点击它；没有时派发 X 推文实体的 like / bookmark。
 * 普通转发派发同一实体的 retweet / unretweet，不打开新页面。
 * 回复打开当前页的官方编辑框，不代为发布。
 */

import React, { useSyncExternalStore } from 'react';
import { reaxper } from 'reaxes-react';
import { showToast } from '../../services/toast.service';
import { ParsedTweet } from '../../core/tweet-parser';
import { language, t } from '../../i18n';
import { activateNative, useNativeActions } from './native-actions';
import { openOfficialQuote, openOfficialReply } from './official-reply';
import { watchPostedReply } from './posted-reply-watch';
import { postActions, readPost, togglePostAction, type PostAction } from '../../platform/x/post-actions';
import { RepostMenu } from './RepostMenu';
import { isTweetActionAllowed } from './action-availability';
import { getCurrentUserId } from '../../platform/x/auth';

const formatCount = (value: number): string => {
   return new Intl.NumberFormat(language(), { notation: 'compact', maximumFractionDigits: 1 }).format(value);
};

const ICONS = {
   reply:
      'M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 3.37 2.77 6.08 6.138 6.01l.351-.01h1.761v2.3l5.087-2.81c1.951-1.08 3.163-3.13 3.163-5.36 0-3.39-2.744-6.13-6.129-6.13H9.756z',
   retweet:
      'M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z',
   like:
      'M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z',
   liked: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54z',
   views:
      'M8.75 21V3h2v18h-2zM18 21V8.5h2V21h-2zM4 21l.004-10h2L6 21H4zm9.248 0v-7h2v7h-2z',
   bookmark:
      'M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z',
   bookmarked: 'M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5z',
   share:
      'M12 2.59l5.7 5.7-1.41 1.42L13 6.41V16h-2V6.41l-3.3 3.3-1.41-1.42L12 2.59zM21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2z',
};

const Icon = ({ name }: { name: keyof typeof ICONS }) => (
   <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d={ICONS[name]} fill="currentColor" />
   </svg>
);

interface TweetActionsProps {
   tweet: ParsedTweet;
   compact?: boolean;
}

const postSnapshots = new Map<string, ReturnType<typeof readPost>>();
const samePost = (prev: ReturnType<typeof readPost>, next: ReturnType<typeof readPost>) =>
   prev?.favorited === next?.favorited && prev?.bookmarked === next?.bookmarked && prev?.favoriteCount === next?.favoriteCount
   && prev?.retweeted === next?.retweeted && prev?.retweetCount === next?.retweetCount && (prev === undefined) === (next === undefined);

const usePostState = (id: string) => useSyncExternalStore(subscribePost, () => {
   const next = readPost(id);
   const prev = postSnapshots.get(id);
   if ((prev !== undefined && samePost(prev, next)) || (prev === undefined && next === undefined)) return prev;
   postSnapshots.set(id, next);
   return next;
});

const postListeners = new Set<() => void>();
let unsubscribePost: (() => void) | undefined;

const subscribePost = (listener: () => void) => {
   postListeners.add(listener);
   if (!unsubscribePost) {
      try { unsubscribePost = postActionsSubscribe(); }
      catch { unsubscribePost = () => undefined; }
   }
   return () => {
      postListeners.delete(listener);
      if (postListeners.size) return;
      unsubscribePost?.();
      unsubscribePost = undefined;
      postSnapshots.clear();
   };
};

const postActionsSubscribe = () => postActions().subscribe(() => postListeners.forEach(notify => notify()));

export const TweetActions = reaxper(({ tweet, compact = false }: TweetActionsProps) => {
   const native = useNativeActions(tweet.id);
   const viewerId = getCurrentUserId();
   const canReply = isTweetActionAllowed(tweet, 'reply', viewerId, native);
   const canQuote = isTweetActionAllowed(tweet, 'quote', viewerId, native);
   const canRetweet = isTweetActionAllowed(tweet, 'retweet', viewerId, native);
   const canLike = isTweetActionAllowed(tweet, 'like', viewerId, native);
   const canBookmark = isTweetActionAllowed(tweet, 'bookmark', viewerId, native);
   const entity = usePostState(tweet.id);
   const liked = native?.like ? native.liked : entity ? entity.favorited : tweet.favorited;
   const likes = native?.like || !entity || entity.favoriteCount === undefined
      ? Math.max(0, tweet.likes + Number(liked) - Number(tweet.favorited))
      : Math.max(0, entity.favoriteCount);
   const bookmarked = native?.bookmarkButton ? native.bookmarked : entity ? entity.bookmarked : tweet.bookmarked;
   const retweeted = entity ? entity.retweeted : tweet.retweeted;
   const retweets = entity && entity.retweetCount !== undefined
      ? Math.max(0, entity.retweetCount)
      : Math.max(0, tweet.retweetCount + Number(retweeted) - Number(tweet.retweeted));
   const reply = () => {
      if (!canReply) return;
      const opened = openOfficialReply(tweet);
      if (opened === 'opened') watchPostedReply(tweet.id);
      else if (opened === 'unavailable') showToast(t('failed', { action: t('reply') }));
   };
   const quote = () => {
      if (!canQuote) return;
      if (openOfficialQuote(tweet.id) === 'unavailable') showToast(t('failed', { action: t('quoteAction') }));
   };
   const actionLabel = (action: PostAction) => t(action === 'retweet' ? 'repost' : action);
   const toggle = (action: PostAction) => {
      if (!isTweetActionAllowed(tweet, action, viewerId, native)) return;
      void togglePostAction(tweet.id, action).catch(error => {
         showToast(t('failed', { action: actionLabel(action) }), error instanceof Error ? error.message : '');
      });
   };

   const share = async (): Promise<void> => {
      const url = `https://x.com/${tweet.handle}/status/${tweet.id}`;
      try {
         await navigator.clipboard.writeText(url);
         showToast(t('copied'), url);
      } catch {
         showToast(t('failed', { action: t('share') }), url);
      }
   };

   return (
      <div className="tn-actions" data-compact={compact ? 'true' : 'false'}>
         <button
            type="button"
            className="tn-action"
            aria-label={t('reply')}
            title={t('reply')}
            disabled={!canReply}
            onClick={reply}
         >
            <span className="tn-action-ring">
               <Icon name="reply" />
            </span>
            {tweet.replyCount > 0 && <span className="tn-action-count">{formatCount(tweet.replyCount)}</span>}
         </button>

         <RepostMenu active={retweeted} canRepost={canRetweet} canQuote={canQuote} onRepost={() => toggle('retweet')} onQuote={quote}>
            <span className="tn-action-ring">
               <Icon name="retweet" />
            </span>
            {retweets > 0 && <span className="tn-action-count">{formatCount(retweets)}</span>}
         </RepostMenu>

         <button
            type="button"
            className="tn-action"
            data-tone="like"
            data-active={liked ? 'true' : 'false'}
            aria-label={t('like')}
            aria-pressed={liked}
            data-action-source={native?.like ? 'native-button' : 'entity'}
            title={t('like')}
            disabled={!canLike}
            onClick={() => native?.like ? activateNative(native.like, tweet.id) : toggle('like')}
         >
            <span className="tn-action-ring">
               <Icon name={liked ? 'liked' : 'like'} />
            </span>
            <span className="tn-action-count tn-like-count">
               <span aria-hidden="true" className="tn-count-reserve">{formatCount(Math.max(0, likes + (liked ? -1 : 1)))}</span>
               <span>{likes > 0 ? formatCount(likes) : ''}</span>
            </span>
         </button>

         {tweet.views > 0 && (
            <span className="tn-action tn-action-static" aria-label={t('views')}>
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
            data-action-source={native?.bookmarkButton ? 'native-button' : 'entity'}
            data-active={bookmarked ? 'true' : 'false'}
            aria-label={t('bookmark')}
            title={t('bookmark')}
            disabled={!canBookmark}
            aria-pressed={bookmarked}
            onClick={() => native?.bookmarkButton ? activateNative(native.bookmarkButton, tweet.id) : toggle('bookmark')}
         >
            <span className="tn-action-ring">
               <Icon name={bookmarked ? 'bookmarked' : 'bookmark'} />
            </span>
         </button>

         <button type="button" className="tn-action" aria-label={t('copyLink')} title={t('copyLink')} onClick={share}>
            <span className="tn-action-ring">
               <Icon name="share" />
            </span>
         </button>

      </div>
   );
});
