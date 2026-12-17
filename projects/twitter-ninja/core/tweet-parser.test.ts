import assert from 'node:assert/strict';
import test from 'node:test';
import { parseTweetDetail } from './tweet-parser';

test('TweetDetail parser reads the official GraphQL response envelope', () => {
   const focalId = '100';
   const tweet = (id: string, parentId?: string) => ({
      rest_id: id,
      legacy: {
         conversation_id_str: focalId,
         ...(parentId ? { in_reply_to_status_id_str: parentId } : {}),
      },
   });
   const result = parseTweetDetail({
      data: {
         threaded_conversation_with_injections_v2: {
            instructions: [{
               entries: [
                  { entryId: 'tweet-100', content: { itemContent: { itemType: 'TimelineTweet', tweet_results: { result: tweet(focalId) } } } },
                  { entryId: 'conversationthread-101', content: { items: [{ item: { itemContent: { itemType: 'TimelineTweet', tweet_results: { result: tweet('101', focalId) } } } }] } },
                  { entryId: 'cursor-bottom', content: { cursorType: 'Bottom', value: 'next' } },
               ],
            }],
         },
      },
   }, focalId);
   assert.equal(result.focal?.id, focalId);
   assert.deepEqual(result.replies.map(reply => reply.id), ['101']);
   assert.equal(result.bottomCursor, 'next');
});

test('a nested quote keeps the quoted author when the user has no legacy object', () => {
   const user = (name: string, handle: string, extra: Record<string, unknown>) => ({
      __typename: 'User',
      rest_id: extra.id,
      is_blue_verified: extra.blue,
      verification: extra.verification,
      profile_bio: { description: extra.bio },
      relationship_perspectives: extra.relationship,
      core: { name, screen_name: handle },
      avatar: { image_url: extra.avatar },
   });
   const tweet = {
      __typename: 'Tweet',
      rest_id: '1',
      core: { user_results: { result: user('Javier Milei', 'JMilei', {
         id: '10', blue: true, bio: 'Economista', avatar: 'https://img/milei.jpg',
         verification: { verified: false, verified_type: 'Government' },
         relationship: { following: false, followed_by: false, blocking: false },
      }) } },
      legacy: { full_text: 'outer', quoted_status_id_str: '2' },
      quoted_status_result: { result: {
         __typename: 'Tweet',
         rest_id: '2',
         core: { user_results: { result: user('Elon Musk', 'elonmusk', {
            id: '20', blue: true, bio: 'https://t.co/x', avatar: 'https://img/elon.jpg',
            verification: { verified: false },
            relationship: { following: true, followed_by: false },
         }) } },
         legacy: { full_text: 'inner' },
      } },
   };
   const result = parseTweetDetail({
      data: { threaded_conversation_with_injections_v2: { instructions: [{ entries: [
         { content: { itemContent: { itemType: 'TimelineTweet', tweet_results: { result: tweet } } } },
      ] }] } },
   }, '1');
   assert.equal(result.focal?.name, 'Javier Milei');
   assert.equal(result.focal?.bio, 'Economista');
   assert.equal(result.focal?.verified, 'government');
   assert.equal(result.focal?.userId, '10');
   assert.equal(result.focal?.quote?.name, 'Elon Musk');
   assert.equal(result.focal?.quote?.handle, 'elonmusk');
   assert.equal(result.focal?.quote?.bio, 'https://t.co/x');
   assert.equal(result.focal?.quote?.verified, 'blue');
   assert.equal(result.focal?.quote?.following, true);
   assert.equal(result.focal?.quote?.userId, '20');
});
