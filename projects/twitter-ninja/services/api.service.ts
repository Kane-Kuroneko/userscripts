import { t } from '../i18n';
/**
 * X 站内接口封装
 * TweetDetail 取评论，UserByScreenName 同时给出用户资料与关注关系。
 */

import { buildHeaders, getCsrfToken, getCurrentScreenName, getCurrentUserId } from '../platform/x/auth';
import { graphqlRequest } from '../platform/x/graphql';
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
         const result = await graphqlRequest<any>(
            'UserByScreenName',
            { screen_name: key, withSafetyModeUserFields: true },
         );

         if (!result.ok || !result.data) {
            console.warn('[Twitter Ninja] UserByScreenName 失败:', result.status, result.error);
            return this.fetchRelationshipFallback(key);
         }

         const user = result.data?.data?.user?.result;
         const legacy = user?.legacy ?? {};
         if (!user?.rest_id) {
            return this.fetchRelationshipFallback(key);
         }

         const perspectives = user?.relationship_perspectives ?? {};
         const pick = (field: string): boolean => Boolean(perspectives?.[field] ?? legacy?.[field]);

         return {
            userId: String(user.rest_id),
            name: user?.core?.name ?? legacy?.name ?? key,
            handle: user?.core?.screen_name ?? legacy?.screen_name ?? key,
            bio: user?.profile_bio?.description ?? legacy?.description ?? '',
            avatar: user?.avatar?.image_url ?? legacy?.profile_image_url_https ?? '',
            following: pick('following'),
            followingKnown: typeof (perspectives.following ?? legacy.following) === 'boolean',
            followedBy: pick('followed_by'),
            blocking: pick('blocking'),
            blockedBy: pick('blocked_by'),
            followersCount: user.relationship_counts?.followers ?? legacy.followers_count,
            protected: Boolean(user.privacy?.protected ?? legacy.protected),
            withheld: Boolean(user.withheld_in_countries?.length || legacy.withheld_in_countries?.length || user.__typename === 'UserUnavailable'),
            followingCount: user.relationship_counts?.following ?? legacy.friends_count,
            verified: Boolean(user.is_blue_verified || legacy.verified),
            followRequested: pick('follow_request_sent'),
         };
      })();

      this.profileInFlight.set(key, request);
      try {
         const value = await request;
         this.profileCache.set(key, { at: Date.now(), value });
         return value;
      } finally {
         this.profileInFlight.delete(key);
      }
   }

   /**
    * UserByScreenName 拿不到时退回 v1.1，仅用于补全关系字段。
    */
   private async fetchRelationshipFallback(screenName: string): Promise<UserProfile | null> {
      const sourceId = getCurrentUserId();
      if (!sourceId) return null;

      const sourceName = getCurrentScreenName();
      const params = new URLSearchParams();
      if (sourceName) {
         params.set('source_screen_name', sourceName);
         params.set('target_screen_name', screenName);
      } else {
         params.set('source_id', sourceId);
         params.set('target_screen_name', screenName);
      }

      try {
         const response = await fetch(
            `https://x.com/i/api/1.1/friendships/show.json?${params.toString()}`,
            { headers: buildHeaders(), credentials: 'include' },
         );
         if (!response.ok) {
            console.warn('[Twitter Ninja] friendships/show 失败:', response.status);
            return null;
         }
         const data = await response.json();
         const source = data?.relationship?.source ?? {};
         const target = data?.relationship?.target ?? {};
         return {
            userId: String(target.id ?? ''),
            name: target.name ?? screenName,
            handle: target.screen_name ?? screenName,
            bio: '',
            avatar: '',
            following: Boolean(source.following),
            followingKnown: typeof source.following === 'boolean',
            followedBy: Boolean(source.followed_by),
            blocking: Boolean(source.blocking),
            blockedBy: Boolean(source.blocked_by),
         };
      } catch (error) {
         console.warn('[Twitter Ninja] 关系查询异常:', error);
         return null;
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

   async setFollowing(userId: string, following: boolean, handle: string): Promise<{ following: boolean; requested: boolean }> {
      if (!/^\d+$/.test(userId) || !getCsrfToken()) throw new Error(t('signIn'));
      const response = await fetch(`/i/api/1.1/friendships/${following ? 'create' : 'destroy'}.json`, {
         method: 'POST',
         headers: buildHeaders(),
         credentials: 'same-origin',
         body: new URLSearchParams({ user_id: userId, include_following: '1', include_follow_request_sent: '1' }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.errors?.length) {
         throw new Error(data?.errors?.[0]?.message || `${t('failed', { action: t('follow') })} · HTTP ${response.status}`);
      }
      if (String(data?.id_str) === userId && (data.following === following || (following && data.follow_request_sent === true))) {
         return { following: data.following === true, requested: data.follow_request_sent === true };
      }
      const fresh = await this.refreshProfile(handle);
      if (fresh?.userId === userId && ((fresh.followingKnown && fresh.following === following) || (following && fresh.followRequested))) {
         return { following: fresh.following, requested: fresh.followRequested === true };
      }
      throw new Error(t('failed', { action: t('follow') }));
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

   async refreshProfile(screenName: string): Promise<UserProfile | null> {
      const key = screenName.toLowerCase().replace(/^@/, '');
      const pending = this.profileInFlight.get(key);
      if (pending) await pending.catch(() => null);
      this.profileCache.delete(key);
      return this.getUserProfile(key);
   }

   clearProfileCache(): void {
      this.profileCache.clear();
   }
}

export const twitterAPI = new XApiService();
