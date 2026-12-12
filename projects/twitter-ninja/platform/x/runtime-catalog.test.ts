import assert from 'node:assert/strict';
import test from 'node:test';
import {
   catalogForBuild,
   factoryFromCatalog,
   installChunkHook,
   operationModule,
   readApiClient,
   readBuildId,
   resetRuntimeCatalog,
   runAsScript,
   scanCatalog,
   scriptDepth,
   scriptDispatch,
   selfCheckChunkHook,
   takeCallMarks,
   wrapGraphQL,
   type ModuleLoad,
} from './runtime-catalog';
import { describeConversation, loadConversationReplies, type ConversationDeps } from './conversation-timeline';

function loadFrom(cache: Record<string, { exports?: unknown }>): ModuleLoad {
   const load = ((id: number | string) => cache[String(id)]?.exports) as ModuleLoad;
   load.c = cache;
   return load;
}

function conversationFactory() {
   return function openConversation() {
      return 'FETCH_PERMALINK_CONVERSATION_GRAPHQL fetchTweetDetail';
   };
}

test('build id follows main.js and drops a bad sentry id', () => {
   assert.equal(readBuildId({
      scriptUrls: [
         'https://abs.twimg.com/responsive-web/client-web/vendor.4f2a6192272d3930a.js',
         'https://abs.twimg.com/responsive-web/client-web/main.b886f4ed06b9dde1a.js',
      ],
      sentryRelease: 'deb8735ea79da7a7ef2b2c271aa7a279956b4f0c',
   }), 'b886f4ed06b9dde1a:deb8735ea79da7a7ef2b2c271aa7a279956b4f0c');
   assert.equal(readBuildId({
      scriptUrls: ['https://abs.twimg.com/responsive-web/client-web/main.b886f4ed.js?x=1'],
      sentryRelease: 'not-a-release',
   }), 'b886f4ed');
   assert.equal(readBuildId({ scriptUrls: ['https://abs.twimg.com/responsive-web/client-web/vendor.4f2a6192272d3930a.js'] }), null);
});

test('scan names operations and method bags, and refuses duplicates', () => {
   const catalog = scanCatalog(loadFrom({
      11: { exports: { operationName: 'TweetDetail', queryId: 'secret', operationType: 'query', metadata: { featureSwitches: ['timeline_flag'], fieldToggles: ['withPayments'] } } },
      12: { exports: { operationName: 'FavoriteTweet', queryId: 'secret', operationType: 'mutation' } },
      13: { exports: { operationName: 'TweetDetail', queryId: 'other', operationType: 'query' } },
      21: { exports: { Ay: { block() {}, unblock() {}, follow() {}, select() {}, fetchOneIfNeeded() {}, selectViewerUser() {} } } },
      22: { exports: { A: { like() {}, unlike() {}, bookmark() {}, retweet() {}, fetchOneIfNeeded() {}, selectHydrated() {} } } },
      23: { exports: { Ay: conversationFactory() } },
      24: { exports: { Ay: { block() {}, unblock() {}, follow() {}, select() {}, fetchOneIfNeeded() {}, selectViewerUser() {} } } },
   }));
   assert.equal(catalog.operations.has('TweetDetail'), false);
   assert.equal(catalog.operations.get('FavoriteTweet')?.id, '12');
   assert.equal(catalog.operations.get('FavoriteTweet')?.queryId, 'secret');
   assert.equal(catalog.users, undefined);
   assert.deepEqual(catalog.entities, { id: '22', slot: 'A' });
   assert.deepEqual(catalog.conversation, { id: '23', slot: 'Ay' });
   assert.ok(catalog.ambiguous.includes('operation:TweetDetail'));
   assert.ok(catalog.ambiguous.includes('users'));
   assert.throws(() => operationModule(catalog, 'TweetDetail'), /unavailable/);
   assert.throws(() => factoryFromCatalog(loadFrom({}), { ...catalog, conversation: undefined }), /unavailable/);
});

test('operation references retain official GraphQL metadata', () => {
   const catalog = scanCatalog(loadFrom({
      1: { exports: { operationName: 'TweetDetail', queryId: 'q', operationType: 'query', metadata: { featureSwitches: ['timeline_flag'], fieldToggles: ['withPayments'] } } },
   }));
   assert.deepEqual(catalog.operations.get('TweetDetail')?.metadata, {
      featureSwitches: ['timeline_flag'],
      fieldToggles: ['withPayments'],
   });
});

test('catalog cache is keyed by build id and module count', () => {
   resetRuntimeCatalog();
   const first = loadFrom({ 1: { exports: { operationName: 'TweetDetail', queryId: 'a', operationType: 'query' } } });
   const cached = catalogForBuild('build-a', first);
   assert.equal(catalogForBuild('build-a', first), cached);
   const grown = loadFrom({
      1: { exports: { operationName: 'TweetDetail', queryId: 'a', operationType: 'query' } },
      2: { exports: { operationName: 'FavoriteTweet', queryId: 'b', operationType: 'mutation' } },
   });
   const rescanned = catalogForBuild('build-a', grown);
   assert.notEqual(rescanned, cached);
   assert.equal(rescanned.operations.get('FavoriteTweet')?.id, '2');
   const other = catalogForBuild('build-b', first);
   assert.equal(other.buildId, 'build-b');
   assert.equal(other.operations.has('FavoriteTweet'), false);

   first.c!['1'] = { exports: { operationName: 'SearchTimeline', queryId: 'changed', operationType: 'query' } };
   const changed = catalogForBuild('build-a', first);
   assert.equal(changed.operations.get('SearchTimeline')?.queryId, 'changed');
});

test('known followers module is recognized from its action text', () => {
   const catalog = scanCatalog(loadFrom({
      9: { exports: {
         fetch(id: string) { return `FETCH_KNOWN_FOLLOWERS ${id} fetchFollowersYouFollow`; },
         list() { return 'profile_image_url_https'; },
         count() { return 'knownFollowersCount'; },
      } },
   }));
   assert.deepEqual(catalog.knownFollowers, { id: '9', slot: 'root' });
});

test('catalog records the actual export slot for user actions', () => {
   const users = { block() {}, unblock() {}, follow() {}, select() {}, fetchOneIfNeeded() {}, selectViewerUser() {} };
   const catalog = scanCatalog(loadFrom({ 41: { exports: { A: users } } }));
   assert.deepEqual(catalog.users, { id: '41', slot: 'A' });
});

test('chunk hook survives the official push assignment and captures require', () => {
   const checked = selfCheckChunkHook();
   assert.deepEqual(checked, { late: false, captured: true, parentCalls: 1, length: 1, operationId: '7' });
   const existing: unknown[] = [];
   const host = { webpackChunk_twitter_responsive_web: existing };
   const late = installChunkHook(host);
   assert.equal(late.late, true);
   assert.equal(late.chunks, existing);
});

test('chunk hook follows a later webpack array replacement', () => {
   const host: Record<string, unknown> = {};
   const hook = installChunkHook(host);
   const replacement: unknown[] = [];
   host.webpackChunk_twitter_responsive_web = replacement;
   const chunks = host.webpackChunk_twitter_responsive_web as { push: Function };
   const require = Object.assign(() => undefined, { c: {} as Record<string, { exports?: unknown }> });
   chunks.push = (chunk: any) => {
      chunk[1].x({ exports: {} }, {}, require);
      return Array.prototype.push.call(replacement, chunk);
   };
   chunks.push([[1], { x(module: any) { module.exports.operationName = 'SearchTimeline'; module.exports.queryId = 'q'; } }]);
   assert.equal(hook.chunks, replacement);
   assert.equal(hook.require, require);
});

test('graphql marks script calls and leaves official calls unmarked', async () => {
   resetRuntimeCatalog();
   const client = {
      graphQL(operation: { operationName?: string }) { return operation.operationName; },
   };
   wrapGraphQL(client);
   client.graphQL({ operationName: 'FavoriteTweet' });
   runAsScript(() => client.graphQL({ operationName: 'TweetDetail' }));
   assert.deepEqual(takeCallMarks(), [
      { origin: 'official', name: 'FavoriteTweet' },
      { origin: 'script', name: 'TweetDetail' },
   ]);
   const store = {
      dispatch(action: unknown) {
         return typeof action === 'function' ? (action as () => unknown)() : action;
      },
   };
   let outside = -1;
   let inside = -1;
   store.dispatch(() => { outside = scriptDepth(); });
   scriptDispatch(store, () => { inside = scriptDepth(); });
   assert.equal(outside, 0);
   assert.equal(inside, 1);
   let later = 'official';
   await runAsScript(() => Promise.resolve().then(() => {
      later = 'script';
      client.graphQL({ operationName: 'TweetDetail' });
   }));
   assert.equal(later, 'script');
   assert.equal(scriptDepth(), 0);
   assert.deepEqual(takeCallMarks(), [{ origin: 'script', name: 'TweetDetail' }]);
   assert.throws(() => runAsScript(() => { throw Error('zone'); }), /zone/);
   assert.equal(scriptDepth(), 0);
});

test('missing api client fails closed', () => {
   assert.throws(() => readApiClient({ dispatch: () => ({}) }), /unavailable/);
   const client = readApiClient({
      dispatch: () => ({ api: { apiClient: { graphQL() { return 'ok'; } } } }),
   });
   assert.equal(client.graphQL({ operationName: 'TweetDetail' }), 'ok');
});

test('finished conversation does not fetch the bottom cursor', async () => {
   const cursor = { type: 'timelineCursor', entryId: 'cursor-bottom-1', content: { cursorType: 'Bottom', value: 'token' } };
   const entries = [
      { type: 'tweet', entryId: 'tweet-1', content: { id: '1' } },
      { type: 'tweet', entryId: 'tweetdetailrelatedtweets-9', content: { id: '9' } },
      cursor,
   ];
   let fetched = 0;
   const deps: ConversationDeps = {
      store: {
         getState: () => ({}),
         dispatch: action => (typeof action === 'function' ? (action as () => unknown)() : action),
      },
      open: () => ({
         timelineId: 'conversation-1',
         fetchCursor: () => { fetched += 1; return () => undefined; },
         selectEntries: () => entries,
         selectTimeline: () => ({ terminatedStatus: { atBottom: true } }),
      }),
   };
   const before = describeConversation('1', deps);
   const loaded = await loadConversationReplies('1', 4, deps);
   assert.equal(fetched, 0);
   assert.deepEqual(loaded.pages, []);
   assert.deepEqual(loaded.replyIds, []);
   assert.equal(before.entryCount, 3);
   assert.equal(before.kinds.cursor, 1);
   assert.equal(before.atBottom, true);
});

test('open conversation stops after a cursor adds no tweets', async () => {
   const entries = [
      { type: 'tweet', entryId: 'tweet-1', content: { id: '1' } },
      { type: 'timelineCursor', entryId: 'cursor-show-1', content: { cursorType: 'ShowMoreThreads', value: 'more' } },
   ];
   let fetched = 0;
   const deps: ConversationDeps = {
      store: {
         getState: () => ({}),
         dispatch: action => (typeof action === 'function' ? (action as () => unknown)() : action),
      },
      open: () => ({
         timelineId: 'conversation-1',
         fetchCursor: () => () => { fetched += 1; },
         selectEntries: () => entries,
         selectTimeline: () => ({ terminatedStatus: { atBottom: false } }),
      }),
   };
   const loaded = await loadConversationReplies('1', 4, deps);
   assert.equal(fetched, 1);
   assert.deepEqual(loaded.pages, [{ cursorType: 'ShowMoreThreads', added: 0 }]);
});

test('a cursor that adds a reply is followed once', async () => {
   let entries = [
      { type: 'tweet', entryId: 'tweet-1', content: { id: '1' } },
      { type: 'timelineCursor', entryId: 'cursor-show-1', content: { cursorType: 'ShowMoreThreads', value: 'more' } },
   ];
   let fetched = 0;
   const loaded = await loadConversationReplies('1', 4, {
      store: {
         getState: () => ({}),
         dispatch: action => (typeof action === 'function' ? (action as () => unknown)() : action),
      },
      open: () => ({
         timelineId: 'conversation-1',
         fetchCursor: () => () => {
            fetched += 1;
            entries = [
               { type: 'tweet', entryId: 'tweet-1', content: { id: '1' } },
               { type: 'tweet', entryId: 'tweet-2', content: { id: '2' } },
            ];
         },
         selectEntries: () => entries,
         selectTimeline: () => ({ terminatedStatus: { atBottom: false } }),
      }),
   });
   assert.equal(fetched, 1);
   assert.deepEqual(loaded.pages, [{ cursorType: 'ShowMoreThreads', added: 1 }]);
   assert.deepEqual(loaded.replyIds, ['2']);
});

test('conversation factory must carry both official marks', () => {
   const good = function good() { return 'FETCH_PERMALINK_CONVERSATION_GRAPHQL fetchTweetDetail'; };
   const partial = function partial() { return 'FETCH_PERMALINK_CONVERSATION_GRAPHQL'; };
   const load = loadFrom({
      5: { exports: { Ay: good } },
      6: { exports: { Ay: partial } },
   });
   const catalog = scanCatalog(load);
   assert.deepEqual(catalog.conversation, { id: '5', slot: 'Ay' });
   assert.equal(factoryFromCatalog(load, catalog), good);
});
