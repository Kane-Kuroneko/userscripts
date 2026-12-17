/**
 * TweetDetail 响应解析
 * X 的会话结构有两层：TimelineTimelineItem 单条，TimelineTimelineModule 成串。
 * 评论区全部落在 module 的 content.items[] 里，只读 itemContent 会得到空列表。
 */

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
}

export interface ParsedReply extends ParsedTweet {
   depth: number;
}

export interface ParsedConversation {
   focal: ParsedTweet | null;
   replies: ParsedReply[];
   bottomCursor: string;
}

const unwrapTweetResult = (result: any): any | null => {
   if (!result || typeof result !== 'object') return null;
   if (result.__typename === 'TweetWithVisibilityResults') {
      return result.tweet ?? null;
   }
   if (result.__typename === 'TweetTombstone' || result.__typename === 'TweetUnavailable') {
      return null;
   }
   return result;
};

const pickText = (result: any): string => {
   const note = result?.note_tweet?.note_tweet_results?.result?.text;
   if (typeof note === 'string' && note.trim().length > 0) return note;
   const text = result?.legacy?.full_text ?? '';
   const range = result?.legacy?.display_text_range;
   if (!Array.isArray(range) || range.length !== 2 || !range.every(Number.isSafeInteger)) return text;
   const [start, end] = range;
   const characters = Array.from(text as string);
   return start >= 0 && start <= end && end <= characters.length ? characters.slice(start, end).join('') : text;
};

const emptyAuthor = (): TweetAuthor => ({
   userId: '',
   name: '',
   handle: '',
   bio: '',
   avatar: '',
   verified: '',
   following: false,
   followedBy: false,
   blocking: false,
   blockedBy: false,
});

const pickUser = (result: any): TweetAuthor => {
   const user = result?.core?.user_results?.result;
   if (!user || typeof user !== 'object') return emptyAuthor();
   const legacy = user.legacy ?? {};
   const perspectives = user.relationship_perspectives ?? {};
   const flag = (key: string) => (perspectives[key] ?? legacy[key]) === true;
   return {
      userId: String(user.rest_id ?? legacy.id_str ?? legacy.user_id_str ?? ''),
      name: user.core?.name ?? legacy.name ?? '',
      handle: user.core?.screen_name ?? legacy.screen_name ?? '',
      avatar: legacy.profile_image_url_https ?? user.avatar?.image_url ?? '',
      bio: user.profile_bio?.description ?? legacy.description ?? '',
      verified: verifiedKind(user, legacy),
      following: flag('following'),
      followedBy: flag('followed_by'),
      blocking: flag('blocking'),
      blockedBy: flag('blocked_by'),
   };
};

const pickMedia = (result: any): TweetMedia[] => {
   const groups =
      result?.legacy?.extended_entities?.media ??
      result?.legacy?.entities?.media ??
      [];
   if (!Array.isArray(groups)) return [];

   return groups
      .map((item: any): TweetMedia => {
         const width = item?.original_info?.width ?? 0;
         const height = item?.original_info?.height ?? 0;
         if (item?.type === 'video' || item?.type === 'animated_gif') {
            const variants: any[] = Array.isArray(item?.video_info?.variants) ? item.video_info.variants : [];
            const best = variants
               .filter(variant => variant?.content_type === 'video/mp4' && typeof variant?.url === 'string')
               .sort((left, right) => (right.bitrate ?? 0) - (left.bitrate ?? 0))[0];
            return {
               kind: item.type === 'animated_gif' ? 'gif' : 'video',
               url: best?.url ?? item?.media_url_https ?? '',
               poster: item?.media_url_https ?? '',
               width,
               height,
            };
         }
         return {
            kind: 'photo',
            url: item?.media_url_https ?? '',
            poster: '',
            width,
            height,
         };
      })
      .filter(media => media.url.length > 0);
};

const pickCount = (value: unknown): number => {
   if (typeof value === 'number' && Number.isFinite(value)) return value;
   if (typeof value === 'string') {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : 0;
   }
   return 0;
};

export const parseTweetResult = (rawResult: any): ParsedTweet | null => {
   const tweet = unwrapTweetResult(rawResult);
   if (!tweet?.rest_id) return null;

   const legacy = tweet.legacy ?? {};
   const author = tweet.core?.user_results?.result;
   const user = pickUser(tweet);
   const quoted = unwrapTweetResult(tweet.quoted_status_result?.result);
   const quoteId = quoted?.rest_id ?? legacy.quoted_status_id_str;

   return {
      id: String(tweet.rest_id),
      authorId: user.userId || String(legacy.user_id_str ?? ''),
      authorBlocked: (author?.relationship_perspectives?.blocking ?? author?.legacy?.blocking) === true,
      authorMuted: (author?.relationship_perspectives?.muting ?? author?.legacy?.muting) === true,
      ...user,
      quote: /^\d+$/.test(String(quoteId))
         ? { id: String(quoteId), ...pickUser(quoted), text: pickText(quoted) }
         : null,
      text: pickText(tweet),
      createdAt: legacy.created_at ?? '',
      likes: legacy.favorite_count ?? 0,
      replyCount: legacy.reply_count ?? 0,
      retweetCount: legacy.retweet_count ?? 0,
      views: pickCount(legacy.ext_views?.count ?? tweet.views?.count),
      favorited: Boolean(legacy.favorited),
      retweeted: Boolean(legacy.retweeted),
      bookmarked: Boolean(legacy.bookmarked),
      media: pickMedia(tweet),
      inReplyToId: legacy.in_reply_to_status_id_str ?? '',
      inReplyToHandle: legacy.in_reply_to_screen_name ?? '',
   };
};

export const parseTweetDetail = (json: any, focalId: string, knownReplyIds: readonly string[] = []): ParsedConversation => {
   const instructions: any[] =
      json?.data?.threaded_conversation_with_injections_v2?.instructions ??
      json?.data?.threaded_conversation_with_injections?.instructions ??
      [];

   let focal: ParsedTweet | null = null;
   let bottomCursor = '';
   let moreCursor = '';
   const replies: ParsedReply[] = [];
   const seen = new Set<string>();
   const rootReplies = new Set<string>();

   const pushItemContent = (itemContent: any, depth: number): void => {
      const type = itemContent?.__typename ?? itemContent?.itemType;
      const tombstone = type === 'TimelineTombstone';
      if (!tombstone && type !== 'TimelineTweet') return;
      const item = tombstone ? itemContent.tombstonedTweet : itemContent;
      if (!item || item.promotedMetadata || itemContent.promotedMetadata) return;
      const parsed = parseTweetResult(item.tweet_results?.result);
      if (!parsed) return;
      if (tombstone && (!parsed.authorBlocked && !parsed.authorMuted || itemContent.tombstoneDisplayType === 'NonCompliant')) return;

      if (parsed.id === focalId) {
         if (!focal) focal = parsed;
         return;
      }
      if (seen.has(parsed.id)) return;
      seen.add(parsed.id);
      const source = unwrapTweetResult(item.tweet_results?.result);
      if (parsed.inReplyToId && source?.legacy?.conversation_id_str === focalId) rootReplies.add(parsed.id);

      /* SelfThread 是作者自己在原帖下的续写，按顶层展示 */
      const finalDepth = item.tweetDisplayType === 'SelfThread' ? 0 : depth;
      replies.push({ ...parsed, depth: finalDepth });
   };

   for (const instruction of instructions) {
      for (const entry of instruction?.entries ?? []) {
         const content = entry?.content;
         if (!content) continue;

         if (content.cursorType) {
            if (typeof content.value === 'string') {
               if (content.cursorType === 'Bottom') bottomCursor = content.value;
               /* 会话折叠时 X 只给 ShowMoreThreads，同样用 cursor 变量继续翻页 */
               if (content.cursorType === 'ShowMoreThreads') moreCursor = content.value;
            }
            continue;
         }

         if (content.itemContent) {
            pushItemContent(content.itemContent, 0);
         }

         if (Array.isArray(content.items)) {
            content.items.forEach((item: any, index: number) => {
               pushItemContent(item?.item?.itemContent, index === 0 ? 0 : 1);
            });
         }
      }

      for (const moduleItem of instruction?.moduleItems ?? []) {
         pushItemContent(moduleItem?.item?.itemContent, 0);
      }
   }

   const byId = new Map(replies.map(reply => [reply.id, reply]));
   const connected = new Set([focalId, ...knownReplyIds]);
   const visibleReplies = replies.filter(reply => {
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

   return { focal, replies: visibleReplies, bottomCursor: bottomCursor || moreCursor };
};

export function parseReplySearch(data: any, id: string) {
   const instructions = data?.search_by_raw_query?.search_timeline?.timeline?.instructions;
   if (!Array.isArray(instructions)) throw Error('Missing search timeline');
   const replies: ParsedReply[] = [];
   let next = '';
   let items = 0;
   const add = (item: any) => {
      if (item?.itemType !== 'TimelineTweet' || item.promotedMetadata) return;
      items++;
      const tweet = unwrapTweetResult(item.tweet_results?.result);
      if (tweet?.legacy?.conversation_id_str !== id || !tweet.legacy.in_reply_to_status_id_str || tweet.rest_id === id) return;
      const parsed = parseTweetResult(tweet);
      if (parsed && (parsed.authorBlocked || parsed.authorMuted)) replies.push({ ...parsed, depth: parsed.inReplyToId === id ? 0 : 1 });
   };
   for (const instruction of instructions) {
      for (const { content } of instruction.entries ?? []) {
         if (content?.cursorType === 'Bottom') next = content.value;
         add(content?.itemContent);
         for (const entry of content?.items ?? []) add(entry.item?.itemContent);
      }
   }
   return { replies, next: items ? next : '' };
}
