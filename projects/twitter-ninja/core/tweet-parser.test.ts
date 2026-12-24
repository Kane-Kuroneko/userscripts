import assert from 'node:assert/strict';
import test from 'node:test';
import { connectedReplies, parseHydratedTweet } from './tweet-parser';

test('only descendants of the focal post or a known previous reply appear', () => {
   const reply = (id: string, parent: string) => ({
      ...parseHydratedTweet({ id_str: id, in_reply_to_status_id_str: parent })!, depth: 0,
   });
   const replies = [reply('3', '2'), reply('2', '1'), reply('4', '9'), reply('5', '6'), reply('6', '5'), reply('7', '8')];
   const result = connectedReplies(replies, '1', ['9'], new Set());
   assert.deepEqual(result.map(item => item.id), ['3', '2', '4']);
});

test('a hydrated nested quote retains both authors and their relationship flags', () => {
   const focal = parseHydratedTweet({
      id_str: '1', full_text: 'outer',
      user: { id_str: '10', name: 'Javier Milei', verified_type: 'Government', description: 'Economista' },
      quoted_status: {
         id_str: '2', full_text: 'inner',
         user: { id_str: '20', name: 'Elon Musk', screen_name: 'elonmusk', is_blue_verified: true, following: true, description: 'https://t.co/x' },
      },
   });
   assert.equal(focal?.name, 'Javier Milei');
   assert.equal(focal?.bio, 'Economista');
   assert.equal(focal?.verified, 'government');
   assert.equal(focal?.userId, '10');
   assert.equal(focal?.quote?.name, 'Elon Musk');
   assert.equal(focal?.quote?.handle, 'elonmusk');
   assert.equal(focal?.quote?.bio, 'https://t.co/x');
   assert.equal(focal?.quote?.verified, 'blue');
   assert.equal(focal?.quote?.following, true);
   assert.equal(focal?.quote?.userId, '20');
});

test('reply restrictions and mentions are retained from the hydrated post', () => {
   const post = parseHydratedTweet({
      id_str: '3',
      reply_settings: 'mentionedUsers',
      limited_actions: ['limited_replies'],
      entities: { user_mentions: [{ id_str: '9' }] },
   });
   assert.equal(post?.replySettings, 'mentionedUsers');
   assert.deepEqual(post?.limitedActions, ['limited_replies']);
   assert.deepEqual(post?.mentionedUserIds, ['9']);
});
