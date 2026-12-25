import { parseHydratedTweet, tweetEntities, type HydratedTweet } from '../../core/tweet-parser';
import { runtime } from '../../platform/x/page-bridge';
import { moduleFromCatalog } from '../../platform/x/runtime-catalog';

interface TweetSelector {
   selectHydrated: (state: unknown, id: string) => HydratedTweet | undefined;
}

export function recentAuthorPosts(userId: string, count: number) {
   const found = runtime();
   const state = found.store.getState();
   const tweets = tweetEntities(state) ?? {};
   const entities = moduleFromCatalog(found.load, found.catalog.entities, 'tweets') as TweetSelector;
   const posts: { text: string; timestamp: string }[] = [];
   const ids = Object.keys(tweets).filter(id => {
      const raw = tweets[id] as { user?: string | { id_str?: string } } | undefined;
      const author = typeof raw?.user === 'string' ? raw.user : raw?.user?.id_str;
      return author === userId;
   }).sort((a, b) => b.length - a.length || b.localeCompare(a));
   for (const id of ids) {
      const tweet = entities.selectHydrated(state, id);
      if (tweet?.user?.id_str !== userId || tweet.retweeted_status) continue;
      const post = parseHydratedTweet(tweet);
      if (post?.text) posts.push({ text: post.text, timestamp: post.createdAt });
      if (posts.length >= count) break;
   }
   return posts;
}
