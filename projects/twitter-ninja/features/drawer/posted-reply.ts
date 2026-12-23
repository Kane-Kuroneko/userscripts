/**
 * 官方编辑框发送成功后，只把当前账号刚发出的回复插进抽屉。
 * 回复这一层的楼主时放在评论区顶部；回复某条评论时放在那条评论下面。
 * 新帖来自页面实体表；脚本不重新请求会话，也不代为发帖。
 */

import { parseHydratedTweet, type ParsedReply, type HydratedTweet } from '../../core/tweet-parser';
export { tweetEntities, type HydratedTweet } from '../../core/tweet-parser';

export function postedReplyFromHydrated(tweet: HydratedTweet, viewerId: string, parents: ReadonlySet<string>): ParsedReply | null {
   const id = tweet.id_str ?? '';
   const parentId = tweet.in_reply_to_status_id_str ?? '';
   if (!/^\d+$/.test(id) || !/^\d+$/.test(viewerId) || tweet.user?.id_str !== viewerId || !parents.has(parentId)) return null;
   const parsed = parseHydratedTweet(tweet);
   return parsed ? { ...parsed, depth: 0 } : null;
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
