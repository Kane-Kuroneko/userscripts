import assert from 'node:assert/strict';
import test from 'node:test';
import { placePostedReplies, postedReplyFromHydrated, statusCreatedAt, type HydratedTweet } from './posted-reply';
import type { ParsedReply } from '../../core/tweet-parser';

const viewer = '42';
const parents = new Set(['100']);

const stored = (patch: Partial<HydratedTweet> = {}): HydratedTweet => ({
   id_str: '200',
   full_text: 'hello https://t.co/abc',
   display_text_range: [0, 5],
   created_at: 'Wed Dec 17 00:00:00 +0000 2026',
   user: { id_str: viewer, name: 'Ninja', screen_name: 'ninja', description: 'bio', profile_image_url_https: 'https://pbs.twimg.com/a.jpg' },
   in_reply_to_status_id_str: '100',
   in_reply_to_screen_name: 'parent',
   favorite_count: 0,
   reply_count: 0,
   retweet_count: 0,
   ...patch,
});

const row = (id: string, depth = 0, inReplyToId = 'focal'): ParsedReply => ({
   id, authorId: '7', authorBlocked: false, authorMuted: false, userId: '7', name: id, handle: id, bio: '', avatar: '',
   verified: '', following: false, followedBy: false, blocking: false, blockedBy: false,
   text: id, createdAt: '', likes: 0, replyCount: 0, retweetCount: 0, views: 0, favorited: false, retweeted: false,
   bookmarked: false, media: [], inReplyToId, inReplyToHandle: '', quote: null, depth,
});

test('a successful reply from the viewer is added for that parent', () => {
   const reply = postedReplyFromHydrated(stored(), viewer, parents);
   assert.equal(reply?.id, '200');
   assert.equal(reply?.text, 'hello');
   assert.equal(reply?.handle, 'ninja');
   assert.equal(reply?.depth, 0);
   assert.equal(reply?.inReplyToId, '100');
   assert.equal(postedReplyFromHydrated(stored({ user: { id_str: '9', screen_name: 'other' } }), viewer, parents), null);
   assert.equal(postedReplyFromHydrated(stored({ in_reply_to_status_id_str: '300' }), viewer, parents), null);
});

test('a long reply keeps the note text', () => {
   const reply = postedReplyFromHydrated(stored({ note_tweet: { text: 'long note' } }), viewer, parents);
   assert.equal(reply?.text, 'long note');
});

test('a status id carries its creation time', () => {
   assert.equal(statusCreatedAt('20'), 1288834974657);
   assert.equal(statusCreatedAt(String(1000n << 22n)), 1288834974657 + 1000);
   assert.equal(statusCreatedAt('abc'), undefined);
});

test('a reply to the post leads the list, and a reply to a comment stays under that comment', () => {
   const thread = [row('A', 0), row('A1', 1, 'A'), row('B', 0)];
   const spot = (replies: ParsedReply[]) => replies.map(reply => `${reply.id}:${reply.depth}`);
   assert.deepEqual(spot(placePostedReplies([row('900')], thread, 'focal')), ['900:0', 'A:0', 'A1:1', 'B:0']);
   assert.deepEqual(spot(placePostedReplies([row('901', 0, 'A')], thread, 'focal')), ['A:0', '901:1', 'A1:1', 'B:0']);
   assert.deepEqual(spot(placePostedReplies([row('902', 0, 'A1')], thread, 'focal')), ['A:0', 'A1:1', '902:1', 'B:0']);
   assert.deepEqual(placePostedReplies([row('901', 0, 'A'), row('800', 0, 'A')], thread, 'focal').map(reply => reply.id), ['A', '901', '800', 'A1', 'B']);
   assert.equal(placePostedReplies([row('900')], [row('900'), ...thread], 'focal').filter(reply => reply.id === '900').length, 1);
   assert.deepEqual(placePostedReplies([], [row('1')], 'focal').map(reply => reply.id), ['1']);
});
