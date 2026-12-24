// 从 X 网页端已加载的帖子实体生成抽屉和回复共用的数据。

export type TweetMediaKind = 'photo' | 'video' | 'gif';

export interface TweetMedia {
   kind: TweetMediaKind;
   url: string;
   poster: string;
   width: number;
   height: number;
}

export type VerifiedKind = '' | 'blue' | 'business' | 'government';

export interface TweetAuthor {
   userId: string;
   name: string;
   handle: string;
   bio: string;
   avatar: string;
   verified: VerifiedKind;
   following: boolean;
   followedBy: boolean;
   blocking: boolean;
   blockedBy: boolean;
}

export const verifiedKind = (
   user?: { is_blue_verified?: boolean; verified?: boolean; verified_type?: string; verification?: { verified?: boolean; verified_type?: string } },
   legacy?: { verified?: boolean; verified_type?: string },
): VerifiedKind => {
   const raw = String(user?.verification?.verified_type ?? user?.verified_type ?? legacy?.verified_type ?? '').toLowerCase();
   const blue = user?.is_blue_verified === true || user?.verification?.verified === true || user?.verified === true || legacy?.verified === true;
   if (raw === 'government') return 'government';
   if (raw === 'business') return 'business';
   if (blue || raw === 'blue') return 'blue';
   return '';
};

export interface ParsedTweet extends TweetAuthor {
   id: string;
   authorId: string;
   authorBlocked: boolean;
   authorMuted: boolean;
   text: string;
   createdAt: string;
   likes: number;
   replyCount: number;
   retweetCount: number;
   views: number;
   favorited: boolean;
   retweeted: boolean;
   bookmarked: boolean;
   media: TweetMedia[];
   inReplyToId: string;
   inReplyToHandle: string;
   quote: (TweetAuthor & { id: string; text: string }) | null;
   limitedActions?: string[];
   replySettings?: string;
   mentionedUserIds?: string[];
}

export interface ParsedReply extends ParsedTweet {
   depth: number;
}

export interface ParsedConversation {
   focal: ParsedTweet | null;
   replies: ParsedReply[];
   bottomCursor: string;
}

export function connectedReplies(replies: ParsedReply[], focalId: string, knownReplyIds: readonly string[], rootReplies: Set<string>) {
   const byId = new Map(replies.map(reply => [reply.id, reply]));
   const connected = new Set([focalId, ...knownReplyIds]);
   return replies.filter(reply => {
      if (rootReplies.has(reply.id)) return true;
      const chain = new Set<string>();
      let parentId = reply.inReplyToId;
      while (parentId && !chain.has(parentId)) {
         if (connected.has(parentId)) {
            connected.add(reply.id);
            return true;
         }
         chain.add(parentId);
         parentId = byId.get(parentId)?.inReplyToId ?? '';
      }
      return false;
   });

}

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
   muting?: boolean;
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
   quoted_status?: HydratedTweet | string;
   quoted_status_id_str?: string;
   conversation_id_str?: string;
   retweeted_status?: HydratedTweet;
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
   entities?: { media?: HydratedMedia[]; user_mentions?: { id_str?: string; id?: string }[] };
   note_tweet?: { text?: string; note_tweet_results?: { result?: { text?: string } } };
   limited_actions?: string[] | string;
   reply_settings?: string;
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

function hydratedAuthor(tweet: HydratedTweet): TweetAuthor {
   return {
      userId: tweet.user?.id_str ?? '',
      name: tweet.user?.name ?? '',
      handle: tweet.user?.screen_name ?? '',
      bio: tweet.user?.description ?? '',
      avatar: tweet.user?.profile_image_url_https ?? '',
      verified: verifiedKind(tweet.user),
      following: tweet.user?.following === true,
      followedBy: tweet.user?.followed_by === true,
      blocking: tweet.user?.blocking === true,
      blockedBy: tweet.user?.blocked_by === true,
   };
}

export function parseHydratedTweet(tweet: HydratedTweet): ParsedTweet | null {
   const id = tweet.id_str;
   if (!id) return null;
   const quote = tweet.quoted_status && typeof tweet.quoted_status === 'object' ? tweet.quoted_status : {};
   const quoteId = quote.id_str ?? tweet.quoted_status_id_str ?? (typeof tweet.quoted_status === 'string' ? tweet.quoted_status : undefined);
   return {
      id,
      authorId: tweet.user?.id_str ?? '',
      authorBlocked: tweet.user?.blocking === true,
      authorMuted: tweet.user?.muting === true,
      ...hydratedAuthor(tweet),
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
      inReplyToId: tweet.in_reply_to_status_id_str ?? '',
      inReplyToHandle: tweet.in_reply_to_screen_name ?? '',
      limitedActions: Array.isArray(tweet.limited_actions) ? tweet.limited_actions.filter((value): value is string => typeof value === 'string') : typeof tweet.limited_actions === 'string' ? [tweet.limited_actions] : [],
      replySettings: tweet.reply_settings ?? '',
      mentionedUserIds: tweet.entities?.user_mentions?.map(user => user.id_str ?? user.id ?? '').filter(Boolean) ?? [],
      quote: quoteId ? { ...hydratedAuthor(quote), id: quoteId, text: visibleText(quote) } : null,
   };
}

export const tweetEntities = (state: unknown): Record<string, unknown> | undefined => {
   const tweets = (state as { entities?: { tweets?: { entities?: Record<string, unknown> } } })?.entities?.tweets?.entities;
   return tweets && typeof tweets === 'object' ? tweets : undefined;
};
