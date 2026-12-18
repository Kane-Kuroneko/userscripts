import { describeConversation } from './conversation-timeline';
import { assertCatalogReady, runtime } from './page-bridge';

export async function verifyArchitecture(focalTweetId?: string) {
   try {
      const { buildId, catalog } = runtime();
      assertCatalogReady(catalog);
      return {
         ready: 'ok',
         buildId,
         moduleCount: catalog.moduleCount,
         users: catalog.users,
         entities: catalog.entities,
         conversationModule: catalog.conversation,
         searchModule: catalog.search,
         ambiguous: catalog.ambiguous,
         conversation: focalTweetId ? describeConversation(focalTweetId) : null,
      };
   } catch (error) {
      return { error: error instanceof Error ? error.message : 'failed' };
   }
}
