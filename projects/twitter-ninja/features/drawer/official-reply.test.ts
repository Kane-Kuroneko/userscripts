import assert from 'node:assert/strict';
import test from 'node:test';
import {
   armComposeReturn,
   consumeComposeReturn,
   findComposeHistory,
   isComposeHistory,
   isSelfThreadReply,
   replyComposeLocation,
   replyTarget,
   resetComposeGuard,
   type ComposeHistory,
} from './official-reply';

const history = (pathname: string): ComposeHistory => ({
   push() {},
   replace() {},
   goBackThroughModals() {},
   location: { pathname },
});

test('a reply opens the official composer for that status id', () => {
   assert.deepEqual(replyComposeLocation('2131684490506580020', false), {
      pathname: '/compose/post',
      state: { inReplyToStatusId: '2131684490506580020', isSelfThreadReply: false },
   });
});

test('self-thread matches the official author and reply check', () => {
   const viewer = '42';
   assert.equal(isSelfThreadReply({ authorId: '7', inReplyToId: '', selfThread: true }, viewer), false);
   assert.equal(isSelfThreadReply({ authorId: viewer, inReplyToId: '', selfThread: false }, viewer), true);
   assert.equal(isSelfThreadReply({ authorId: viewer, inReplyToId: '9', selfThread: true }, viewer), true);
   assert.equal(isSelfThreadReply({ authorId: viewer, inReplyToId: '9', selfThread: false }, viewer), false);
   assert.equal(isSelfThreadReply({ authorId: viewer, inReplyToId: '', selfThread: false }, ''), false);
});

test('a stored tweet supplies self-thread only when it is the clicked status', () => {
   const tweet = { id: '5', authorId: '42', inReplyToId: '4' };
   assert.deepEqual(replyTarget(tweet), { authorId: '42', inReplyToId: '4', selfThread: false });
   assert.deepEqual(replyTarget(tweet, { id_str: '8', user: { id_str: '1' }, self_thread: { id_str: '1' } }), {
      authorId: '42', inReplyToId: '4', selfThread: false,
   });
   assert.deepEqual(replyTarget(tweet, {
      id_str: '5', user: { id_str: '42' }, self_thread: { id_str: '5' }, in_reply_to_status_id_str: '4',
   }), { authorId: '42', inReplyToId: '4', selfThread: true });
   assert.deepEqual(replyTarget(tweet, { id_str: '9', retweeted_status: { id_str: '5', in_reply_to_status_id_str: '' } }), {
      authorId: '42', inReplyToId: '', selfThread: false,
   });
});

test('history must be the modal wrapper for the current path', () => {
   assert.equal(isComposeHistory({ push() {}, location: { pathname: '/home' } }), false);
   const child = { memoizedProps: { history: history('/home') } };
   const root = { memoizedProps: { history: history('/other') }, child };
   assert.equal(findComposeHistory(root, '/home'), child.memoizedProps.history);
   assert.equal(findComposeHistory({ child: null }, '/home'), undefined);
   const loop: { child?: object; memoizedProps?: object } = {};
   loop.child = loop;
   assert.equal(findComposeHistory(loop, '/home'), undefined);
});

test('closing the composer returns to the same page without dismissing the drawer', () => {
   resetComposeGuard();
   assert.equal(consumeComposeReturn('/home'), false);
   armComposeReturn('/home');
   assert.equal(consumeComposeReturn('/home'), true);
   assert.equal(consumeComposeReturn('/home'), false);
   armComposeReturn('/home');
   assert.equal(consumeComposeReturn('/explore'), false);
   resetComposeGuard();
});
