import type { ParsedTweet } from '../../core/tweet-parser';

export type TweetAction = 'reply' | 'quote' | 'retweet' | 'like' | 'bookmark';

export interface NativeActionState {
   sourceFound: boolean;
   replyAllowed?: boolean;
   quoteAllowed?: boolean;
   retweetAllowed?: boolean;
   likeAllowed?: boolean;
   bookmarkAllowed?: boolean;
}

const blockedByLimitedAction = (tweet: ParsedTweet, action: TweetAction) => {
   const terms = (tweet.limitedActions ?? []).map(value => value.toLowerCase().replace(/[^a-z]/g, ''));
   const patterns: Record<TweetAction, RegExp> = {
      reply: /reply|repl|comment/,
      quote: /quote/,
      retweet: /retweet|repost/,
      like: /like|favorite/,
      bookmark: /bookmark|save/,
   };
   return terms.some(term => patterns[action].test(term));
};

function replySettingAllows(tweet: ParsedTweet, viewerId: string): boolean {
   const setting = (tweet.replySettings ?? '').toLowerCase().replace(/[^a-z]/g, '');
   if (!setting || setting === 'everyone' || setting === 'all') return true;
   if (setting === 'following') return tweet.following;
   if (setting === 'mentionedusers' || setting === 'mentioned') return Boolean(viewerId && tweet.mentionedUserIds?.includes(viewerId));
   return false;
}

export function isTweetActionAllowed(
   tweet: ParsedTweet,
   action: TweetAction,
   viewerId = '',
   native?: NativeActionState,
): boolean {
   if (blockedByLimitedAction(tweet, action)) return false;
   if (action === 'reply' && !replySettingAllows(tweet, viewerId)) return false;
   if (!native?.sourceFound) return true;
   if (action === 'reply') return native.replyAllowed === true;
   if (action === 'quote') return native.quoteAllowed === true;
   if (action === 'retweet') return native.retweetAllowed === true;
   if (action === 'like') return native.likeAllowed === true;
   return native.bookmarkAllowed !== false;
}
