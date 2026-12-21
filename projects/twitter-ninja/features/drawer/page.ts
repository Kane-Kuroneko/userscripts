import { connectedReplies, parseHydratedTweet, type ParsedReply } from '../../core/tweet-parser';
import { loadedEntities, type PageTweet, type LoadedEntities } from '../../platform/x/page-runtime';
import { visibleContent } from '../../platform/x/surface';
import { readHandle } from '../signature/mount';
import { collectSlides } from '../gallery/media';
import { articleId, closestQuote } from './tweet-target';

function fromArticle(article: HTMLElement, id: string, entities?: LoadedEntities) {
   const own = (selector: string) => Array.from(article.querySelectorAll<HTMLElement>(selector))
      .find(node => !closestQuote(node) && visibleContent(node));
   const identity = own('[data-testid="User-Name"]');
   const handle = identity ? readHandle(identity) : '';
   const user = handle && Object.values(entities?.users?.entities ?? {}).find(item =>
      item?.screen_name?.toLowerCase() === handle.toLowerCase());
   const post = parseHydratedTweet({
      id_str: id,
      user: user || { screen_name: handle },
      full_text: own('[data-testid="tweetText"]')?.innerText?.trim(),
      created_at: own('time')?.getAttribute('datetime') ?? '',
   });
   if (!post) return null;
   post.media = collectSlides(article).map(slide => ({
      kind: slide.kind, url: slide.downloadUrl || slide.full || slide.thumb,
      poster: slide.thumb, width: slide.width, height: slide.height, alt: slide.alt,
   }));
   return post.text || post.media.length ? post : null;
}

function hydrated(tweet: PageTweet, entities: LoadedEntities) {
   const userId = typeof tweet.user === 'string' ? tweet.user : tweet.user_id_str;
   const user = (userId && entities.users?.entities?.[userId]) || (typeof tweet.user === 'object' ? tweet.user : undefined);
   return { ...tweet, user };
}

/** Resolve only already loaded records. A missing parent cannot establish a reply chain. */
export function createPage(tweetId: string, source?: HTMLElement) {
   const entities = loadedEntities();
   const tweets = entities?.tweets?.entities ?? {};
   const read = (id: string) => {
      const tweet = tweets[id];
      if (!entities || tweet?.id_str !== id) return null;
      const resolved = hydrated(tweet, entities);
      const quoteId = typeof tweet.quoted_status === 'string' ? tweet.quoted_status : tweet.quoted_status_id_str;
      if (quoteId && tweets[quoteId]?.id_str === quoteId) resolved.quoted_status = hydrated(tweets[quoteId], entities);
      return parseHydratedTweet(resolved);
   };
   const article = source && articleId(source) === tweetId ? source : undefined;
   let focal = read(tweetId);
   if (article && (!focal || !focal.handle || !focal.text)) {
      const rendered = fromArticle(article, tweetId, entities);
      if (!focal) focal = rendered ?? null;
      else if (rendered) {
         focal.handle ||= rendered.handle;
         focal.name ||= rendered.name;
         focal.bio ||= rendered.bio;
         focal.text ||= rendered.text;
         if (!focal.media.length) focal.media = rendered.media;
      }
   }
   if (!focal || (!focal.text && !focal.media.length && !focal.quote)) return null;
   const candidates: ParsedReply[] = [];
   const ids = new Set<string>();
   // Keep page order and exclude hidden rows, recommendations and unrelated conversations.
   for (const row of document.querySelectorAll<HTMLElement>('main article[data-testid="tweet"]')) {
      const id = articleId(row);
      if (!id || id === tweetId || ids.has(id) || !visibleContent(row)) continue;
      if (row.querySelector('[data-testid="previewInterstitial"]')) continue;
      const tweet = read(id);
      if (!tweet?.inReplyToId || tweet.authorBlocked || tweet.authorMuted) continue;
      candidates.push({ ...tweet, depth: tweet.inReplyToId === tweetId ? 0 : 1 });
      ids.add(id);
   }
   const replies = connectedReplies(candidates, tweetId, [], new Set());
   return { tweetId, focal, replies };
}

export type DrawerPage = NonNullable<ReturnType<typeof createPage>>;
