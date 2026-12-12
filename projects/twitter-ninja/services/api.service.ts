/**
 * X 站内接口封装。
 * 评论仍走页面里登记过的 TweetDetail。用户资料不在这里发请求。
 */

import { graphqlRequest } from '../platform/x/graphql';
import { loadUserByScreenName } from '../platform/x/follow-actions';
import { parseTweetDetail, ParsedConversation } from '../core/tweet-parser';

export interface UserProfile {
   userId: string;
   name: string;
   handle: string;
   bio: string;
   avatar: string;
   following: boolean;
   followingKnown: boolean;
   followedBy: boolean;
   blocking: boolean;
   blockedBy: boolean;
   followersCount?: number;
   protected?: boolean;
   withheld?: boolean;
   followingCount?: number;
   verified?: boolean;
   followRequested?: boolean;
}

export interface TweetDetailResult extends ParsedConversation {
   ok: boolean;
   status: number;
   error: string;
}


const PROFILE_TTL = 5 * 60 * 1000;

class XApiService {
   private profileCache = new Map<string, { at: number; value: UserProfile | null }>();
   private profileInFlight = new Map<string, Promise<UserProfile | null>>();
   private lastRequestAt = 0;
   private minInterval = 220;

   private async throttle(): Promise<void> {
      const wait = this.minInterval - (Date.now() - this.lastRequestAt);
      if (wait > 0) {
         await new Promise(resolve => setTimeout(resolve, wait));
      }
      this.lastRequestAt = Date.now();
   }

   async getTweetDetail(tweetId: string, cursor = '', knownReplyIds: readonly string[] = []): Promise<TweetDetailResult> {
      await this.throttle();

      const variables: Record<string, unknown> = {
         focalTweetId: tweetId,
         with_rux_injections: false,
         includePromotedContent: true,
         withCommunity: true,
         withQuickPromoteEligibilityTweetFields: true,
         withBirdwatchNotes: true,
         withVoice: true,
         rankingMode: 'Relevance',
      };
      if (cursor) {
         variables.cursor = cursor;
      }

      const result = await graphqlRequest<any>('TweetDetail', variables);

      if (!result.ok || !result.data) {
         return { ok: false, status: result.status, error: result.error, focal: null, replies: [], bottomCursor: '' };
      }

      const parsed = parseTweetDetail(result.data, tweetId, knownReplyIds);
      return { ok: true, status: result.status, error: '', ...parsed };
   }

   async getUserProfile(screenName: string): Promise<UserProfile | null> {
      const key = screenName.toLowerCase().replace(/^@/, '');
      if (!key) return null;

      const cached = this.profileCache.get(key);
      if (cached && Date.now() - cached.at < PROFILE_TTL) {
         return cached.value;
      }

      const pending = this.profileInFlight.get(key);
      if (pending) return pending;

      const request = (async (): Promise<UserProfile | null> => {
         await this.throttle();
         return loadUserByScreenName(key);
      })().catch(() => null);

      this.profileInFlight.set(key, request);
      try {
         const value = await request;
         this.profileCache.set(key, { at: Date.now(), value });
         return value;
      } finally {
         this.profileInFlight.delete(key);
      }
   }

   async getUserTweets(userId: string, count = 20): Promise<any[]> {
      await this.throttle();
      const result = await graphqlRequest<any>('UserTweets', {
         userId,
         count,
         includePromotedContent: false,
         withQuickPromoteEligibilityTweetFields: false,
         withVoice: false,
         withV2Timeline: true,
      });

      if (!result.ok || !result.data) return [];

      const timeline =
         result.data?.data?.user?.result?.timeline_v2?.timeline ??
         result.data?.data?.user?.result?.timeline?.timeline;
      const tweets: any[] = [];

      for (const instruction of timeline?.instructions ?? []) {
         for (const entry of instruction?.entries ?? []) {
            const tweet = entry?.content?.itemContent?.tweet_results?.result;
            if (tweet) tweets.push(tweet.tweet ?? tweet);
         }
      }
      return tweets;
   }

   /** 悬浮卡内直接关注后，让徽章与缓存立即对齐 */
   patchProfile(screenName: string, partial: Partial<UserProfile>): void {
      const key = screenName.toLowerCase().replace(/^@/, '');
      const cached = this.profileCache.get(key);
      if (!cached?.value) return;
      this.profileCache.set(key, {
         at: cached.at,
         value: { ...cached.value, ...partial, handle: cached.value.handle || screenName },
      });
   }

   clearProfileCache(): void {
      this.profileCache.clear();
   }
}

export const twitterAPI = new XApiService();
