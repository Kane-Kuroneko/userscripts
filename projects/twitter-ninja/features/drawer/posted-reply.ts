/**
 * 官方编辑框发送成功后，只把当前账号刚发出的回复插进抽屉。
 * 回复这一层的楼主时放在评论区顶部；回复某条评论时放在那条评论下面。
 * 新帖来自页面实体表；脚本不重新请求会话，也不代为发帖。
 */

import { ParsedReply, verifiedKind, type TweetMedia, type TweetMediaKind } from '../../core/tweet-parser';

interface HydratedUser {
   id_str?: string;
   name?: string;
   screen_name?: string;
   description?: string;
   profile_image_url_https?: string;
   verified?: boolean;
   is_blue_verified?: boolean;
   verified_type?: string;
   following?: boolean;
   followed_by?: boolean;
   blocking?: boolean;
   blocked_by?: boolean;
}

interface HydratedMedia {
   type?: string;
   media_url_https?: string;
   original_info?: { width?: number; height?: number };
   video_info?: { variants?: { content_type?: string; url?: string; bitrate?: number }[] };
}

export interface HydratedTweet {
   id_str?: string;
   full_text?: string;
   text?: string;
   created_at?: string;
   display_text_range?: number[];
   user?: HydratedUser;
   in_reply_to_status_id_str?: string;
   in_reply_to_screen_name?: string;
   favorite_count?: number;
   reply_count?: number;
   retweet_count?: number;
   views?: { count?: string | number };
   favorited?: boolean;
   retweeted?: boolean;
   bookmarked?: boolean;
   extended_entities?: { media?: HydratedMedia[] };
   entities?: { media?: HydratedMedia[] };
   note_tweet?: { text?: string; note_tweet_results?: { result?: { text?: string } } };
}

const visibleText = (tweet: HydratedTweet): string => {
   const note = tweet.note_tweet?.text ?? tweet.note_tweet?.note_tweet_results?.result?.text;
   if (typeof note === 'string' && note.trim()) return note;
   const text = tweet.full_text ?? tweet.text ?? '';
   const range = tweet.display_text_range;
   if (!Array.isArray(range) || range.length !== 2 || !range.every(item => Number.isSafeInteger(item))) return text;
   const [start, end] = range;
   const characters = Array.from(text);
   return start >= 0 && start <= end && end <= characters.length ? characters.slice(start, end).join('') : text;
};

const mediaKind = (type: string | undefined): TweetMediaKind => type === 'video' ? 'video' : type === 'animated_gif' ? 'gif' : 'photo';

const mediaOf = (tweet: HydratedTweet): TweetMedia[] => {
   const items = tweet.extended_entities?.media ?? tweet.entities?.media ?? [];
   if (!Array.isArray(items)) return [];
   return items.flatMap((item): TweetMedia[] => {
      const url = item.media_url_https ?? '';
      if (!url) return [];
      const video = item.video_info?.variants
         ?.filter(variant => variant.content_type === 'video/mp4' && variant.url)
         .sort((left, right) => (right.bitrate ?? 0) - (left.bitrate ?? 0))[0];
      return [{
         kind: mediaKind(item.type),
         url: video?.url ?? url,
         poster: item.type === 'photo' ? '' : url,
         width: item.original_info?.width ?? 0,
         height: item.original_info?.height ?? 0,
      }];
   });
};

export function postedReplyFromHydrated(tweet: HydratedTweet, viewerId: string, parents: ReadonlySet<string>): ParsedReply | null {
   const id = tweet.id_str ?? '';
   const parentId = tweet.in_reply_to_status_id_str ?? '';
   if (!/^\d+$/.test(id) || !/^\d+$/.test(viewerId) || tweet.user?.id_str !== viewerId || !parents.has(parentId)) return null;
   return {
      id,
      authorId: viewerId,
      authorBlocked: false,
      authorMuted: false,
      userId: viewerId,
      name: tweet.user?.name ?? '',
      handle: tweet.user?.screen_name ?? '',
      bio: tweet.user?.description ?? '',
      avatar: tweet.user?.profile_image_url_https ?? '',
      verified: verifiedKind(tweet.user),
      following: tweet.user?.following === true,
      followedBy: tweet.user?.followed_by === true,
      blocking: tweet.user?.blocking === true,
      blockedBy: tweet.user?.blocked_by === true,
      text: visibleText(tweet),
      createdAt: tweet.created_at ?? '',
      likes: tweet.favorite_count ?? 0,
      replyCount: tweet.reply_count ?? 0,
      retweetCount: tweet.retweet_count ?? 0,
      views: typeof tweet.views?.count === 'number' ? tweet.views.count : Number(tweet.views?.count ?? 0) || 0,
      favorited: tweet.favorited === true,
      retweeted: tweet.retweeted === true,
      bookmarked: tweet.bookmarked === true,
      media: mediaOf(tweet),
      inReplyToId: parentId,
      inReplyToHandle: tweet.in_reply_to_screen_name ?? '',
      quote: null,
      depth: 0,
   };
}

const TWITTER_EPOCH = 1288834974657n;

export function statusCreatedAt(id: string): number | undefined {
   if (!/^\d+$/.test(id)) return;
   return Number((BigInt(id) >> 22n) + TWITTER_EPOCH);
}

const insertPostedReply = (replies: readonly ParsedReply[], reply: ParsedReply, focalId: string): ParsedReply[] => {
   const without = replies.filter(item => item.id !== reply.id);
   if (reply.inReplyToId === focalId) return [{ ...reply, depth: 0 }, ...without];
   const parentIndex = without.findIndex(item => item.id === reply.inReplyToId);
   if (parentIndex < 0) return [...without, { ...reply, depth: 1 }];
   const next = [...without];
   next.splice(parentIndex + 1, 0, { ...reply, depth: 1 });
   return next;
};

export function placePostedReplies(posted: readonly ParsedReply[], replies: readonly ParsedReply[], focalId: string): ParsedReply[] {
   if (!posted.length) return [...replies];
   const ids = new Set(posted.map(reply => reply.id));
   const ordered = [...posted].sort((left, right) => left.id < right.id ? -1 : left.id > right.id ? 1 : 0);
   return ordered.reduce((list, reply) => insertPostedReply(list, reply, focalId), replies.filter(reply => !ids.has(reply.id)));
}

export const tweetEntities = (state: unknown): Record<string, unknown> | undefined => {
   const tweets = (state as { entities?: { tweets?: { entities?: Record<string, unknown> } } })?.entities?.tweets?.entities;
   return tweets && typeof tweets === 'object' ? tweets : undefined;
};
