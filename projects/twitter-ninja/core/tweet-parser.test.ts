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
