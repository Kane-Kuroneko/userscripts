import assert from 'node:assert/strict';
import test from 'node:test';
import type { ParsedTweet } from '../../core/tweet-parser';
import { isTweetActionAllowed, type NativeActionState } from './action-availability';

const tweet = (values: Partial<ParsedTweet> = {}) => ({
   id: '1', authorId: '2', userId: '2', authorBlocked: false, authorMuted: false, name: '', handle: '', bio: '', avatar: '',
   verified: '', following: false, followedBy: false, blocking: false, blockedBy: false, text: '', createdAt: '', likes: 0,
   replyCount: 0, retweetCount: 0, views: 0, favorited: false, retweeted: false, bookmarked: false, media: [], inReplyToId: '',
   inReplyToHandle: '', quote: null, ...values,
} as ParsedTweet);

test('limited reply and like actions disable the corresponding drawer controls', () => {
   const post = tweet({ limitedActions: ['limited_replies', 'limited_likes'] });
   assert.equal(isTweetActionAllowed(post, 'reply'), false);
   assert.equal(isTweetActionAllowed(post, 'like'), false);
   assert.equal(isTweetActionAllowed(post, 'retweet'), true);
});

test('reply settings allow only the matching follower or mentioned user', () => {
   const following = tweet({ replySettings: 'following' });
   assert.equal(isTweetActionAllowed(following, 'reply'), false);
   assert.equal(isTweetActionAllowed(tweet({ ...following, following: true }), 'reply'), true);
   const mentioned = tweet({ replySettings: 'mentionedUsers', mentionedUserIds: ['9'] });
   assert.equal(isTweetActionAllowed(mentioned, 'reply', '8'), false);
   assert.equal(isTweetActionAllowed(mentioned, 'reply', '9'), true);
});

test('source timeline availability gates reply and other native interactions', () => {
   const post = tweet();
   const native: NativeActionState = { sourceFound: true, replyAllowed: false, quoteAllowed: false, retweetAllowed: true, likeAllowed: true };
   assert.equal(isTweetActionAllowed(post, 'reply', '', native), false);
   assert.equal(isTweetActionAllowed(post, 'quote', '', native), false);
   assert.equal(isTweetActionAllowed(post, 'retweet', '', native), true);
   assert.equal(isTweetActionAllowed(post, 'like', '', native), true);
});
