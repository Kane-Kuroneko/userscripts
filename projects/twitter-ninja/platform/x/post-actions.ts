import { getPageClient } from './web-client';

export type PostAction = 'CreateBookmark' | 'DeleteBookmark' | 'CreateRetweet' | 'DeleteRetweet';

const queryIds: Record<PostAction, string> = {
   CreateBookmark: 'aoDbu3RHznuiSkQ9aNM67Q',
   DeleteBookmark: 'Wlmlj2-xzyS1GN3a6cj-mQ',
   CreateRetweet: 'mbRO74GrOvSfRcJnlMapnQ',
   DeleteRetweet: 'ZyZigVsNiFO6v1dEks1eWg',
};

interface WebClient {
   graphQL: (operation: { operationName: PostAction; operationType: 'mutation'; queryId: string }, variables: Record<string, string>, invalid: (errors: unknown[], data?: Receipt) => boolean) => Promise<Receipt>;
}

type Receipt = {
   tweet_bookmark_put?: unknown;
   tweet_bookmark_delete?: unknown;
   create_retweet?: { retweet_results?: { result?: unknown } };
   unretweet?: { source_tweet_results?: { result?: unknown } };
};

export function confirmsPostAction(operation: PostAction, receipt?: Receipt | null): boolean {
   switch (operation) {
      case 'CreateBookmark': return receipt?.tweet_bookmark_put === 'Done';
      case 'DeleteBookmark': return receipt?.tweet_bookmark_delete === 'Done';
      case 'CreateRetweet': return Boolean(receipt?.create_retweet?.retweet_results?.result);
      case 'DeleteRetweet': return Boolean(receipt?.unretweet?.source_tweet_results?.result);
   }
}

export async function sendPostAction(operation: PostAction, id: string): Promise<boolean> {
   if (!/^\d+$/.test(id)) throw Error('Invalid post ID');
   const client = getPageClient<WebClient>('graphQL');
   if (!client) throw Error('X web client unavailable');
   const variables: Record<string, string> = operation === 'DeleteRetweet' ? { source_tweet_id: id } : { tweet_id: id };
   const data = await client.graphQL({ operationName: operation, operationType: 'mutation', queryId: queryIds[operation] }, variables,
      (errors, receipt) => Boolean(errors?.length) || !confirmsPostAction(operation, receipt));
   return confirmsPostAction(operation, data);
}
