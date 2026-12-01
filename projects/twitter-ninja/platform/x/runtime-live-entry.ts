import { describeConversation, loadConversationReplies } from './conversation-timeline';
import { assertCatalogReady, releaseRuntimeClient, runtime } from './page-bridge';
import {
   runAsScript,
   scriptDepth,
   scriptDispatch,
   selfCheckChunkHook,
   takeCallMarks,
   wrapGraphQL,
} from './runtime-catalog';

export async function verifyArchitecture(focalTweetId?: string) {
   const focal = focalTweetId || location.pathname.match(/\/status\/(\d+)/)?.[1] || '';
   const found = runtime();
   const rawClient = found.client;
   const graphQLLength = Function.prototype.toString.call(rawClient.graphQL).length;
   const operations: Record<string, string | null> = {};
   for (const name of ['TweetDetail', 'FavoriteTweet', 'SearchTimeline']) {
      operations[name] = found.catalog.operations.get(name)?.queryId ?? null;
   }
   let ready = 'ok';
   try { assertCatalogReady(found.catalog); }
   catch (error) { ready = error instanceof Error ? error.message : 'failed'; }

   const saved = found.client.graphQL;
   let zone: { origin: 'script' | 'official'; name?: string }[] = [];
   try {
      found.client.graphQL = ((operation: { operationName?: string }) => operation?.operationName ?? '') as typeof found.client.graphQL;
      wrapGraphQL(found.client);
      takeCallMarks();
      found.client.graphQL({ operationName: 'Outside' });
      runAsScript(() => found.client.graphQL({ operationName: 'Inside' }));
      zone = takeCallMarks();
   } finally {
      found.client.graphQL = saved;
   }

   let outsideDepth = -1;
   let insideDepth = -1;
   found.store.dispatch(() => { outsideDepth = scriptDepth(); });
   scriptDispatch(found.store, () => { insideDepth = scriptDepth(); });

   let conversationResult: unknown = null;
   if (focal) {
      try {
         const before = describeConversation(focal);
      const loaded = before.atBottom ? null : await loadConversationReplies(focal, 2);
         const after = describeConversation(focal);
         conversationResult = {
            before,
            loaded,
            after,
            unchanged: before.entryCount === after.entryCount && before.replyIds.join() === after.replyIds.join(),
         };
      } catch (error) {
         conversationResult = { error: error instanceof Error ? error.message : 'failed' };
      }
   }

   return {
      buildId: found.buildId,
      moduleCount: found.catalog.moduleCount,
      operationCount: found.catalog.operations.size,
      operations,
      users: found.catalog.users ?? null,
      entities: found.catalog.entities ?? null,
      conversationModule: found.catalog.conversation ?? null,
      ambiguous: found.catalog.ambiguous,
      ready,
      graphQLLength,
      zone,
      outsideDepth,
      insideDepth,
      hook: selfCheckChunkHook(),
      conversation: conversationResult,
   };
}

export async function verifyAndRelease(focalTweetId?: string) {
   try { return await verifyArchitecture(focalTweetId); }
   catch (error) { return { error: error instanceof Error ? error.message : 'failed' }; }
   finally {
      try { releaseRuntimeClient(); }
      catch { /* 页面上还没有官方客户端时，探测本身会先返回错误 */ }
   }
}

declare const globalThis: { __tnVerifyArchitecture?: typeof verifyAndRelease };
globalThis.__tnVerifyArchitecture = verifyAndRelease;
