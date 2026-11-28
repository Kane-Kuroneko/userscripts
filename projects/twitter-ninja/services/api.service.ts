import { t } from '../i18n';
/**
 * X 站内接口封装
 * TweetDetail 取评论，UserByScreenName 同时给出用户资料与关注关系。
 */

import { buildHeaders, getCsrfToken, getCurrentScreenName, getCurrentUserId } from '../platform/x/auth';
import { graphqlMutation, graphqlRequest } from '../platform/x/graphql';
import { sendPostAction, type PostAction } from '../platform/x/post-actions';
import { parseTweetDetail, ParsedConversation } from '../core/tweet-parser';

const TWEET_DETAIL_FEATURES = {
   rweb_video_screen_enabled: false,
   rweb_cashtags_enabled: true,
   profile_label_improvements_pcf_label_in_post_enabled: true,
   responsive_web_profile_redirect_enabled: true,
   rweb_tipjar_consumption_enabled: false,
   verified_phone_label_enabled: false,
   creator_subscriptions_tweet_preview_api_enabled: true,
   responsive_web_graphql_timeline_navigation_enabled: true,
   premium_content_api_read_enabled: false,
   communities_web_enable_tweet_community_results_fetch: true,
   c9s_tweet_anatomy_moderator_badge_enabled: true,
   responsive_web_grok_analyze_button_fetch_trends_enabled: false,
   responsive_web_grok_analyze_post_followups_enabled: true,
   rweb_cashtags_composer_attachment_enabled: true,
   responsive_web_jetfuel_frame: true,
   rweb_sports_post_context_enabled: false,
   x_elections_post_context_enabled: true,
   responsive_web_grok_share_attachment_enabled: true,
   responsive_web_grok_annotations_enabled: true,
   articles_preview_enabled: true,
   responsive_web_edit_tweet_api_enabled: true,
   rweb_conversational_replies_downvote_enabled: false,
   graphql_is_translatable_rweb_tweet_is_translatable_enabled: true,
   view_counts_everywhere_api_enabled: true,
   longform_notetweets_consumption_enabled: true,
   responsive_web_twitter_article_tweet_consumption_enabled: true,
   content_disclosure_indicator_enabled: true,
   content_disclosure_ai_generated_indicator_enabled: true,
   responsive_web_grok_show_grok_translated_post: true,
   responsive_web_grok_analysis_button_from_backend: true,
   post_ctas_fetch_enabled: true,
   freedom_of_speech_not_reach_fetch_enabled: true,
   standardized_nudges_misinfo: true,
   tweet_with_visibility_results_prefer_gql_limited_actions_policy_enabled: true,
   longform_notetweets_rich_text_read_enabled: true,
   longform_notetweets_inline_media_enabled: false,
   responsive_web_nested_quote_preview_enabled: true,
   responsive_web_grok_image_annotation_enabled: true,
   responsive_web_grok_imagine_annotation_enabled: true,
   responsive_web_made_on_x_label_enabled: false,
   responsive_web_grok_community_note_auto_translation_is_enabled: true,
   responsive_web_enhance_cards_enabled: false,
};

const TWEET_DETAIL_FIELD_TOGGLES = {
   withPayments: false,
   withDmBlocks: false,
   withArticleRichContentState: true,
   withArticlePlainText: false,
   withArticleSummaryText: true,
   withArticleVoiceOver: true,
   withGrokAnalyze: false,
   withDisallowedReplyControls: false,
};

const USER_BY_SCREEN_NAME_FEATURES = {
   hidden_profile_likes_enabled: true,
   responsive_web_graphql_exclude_directive_enabled: true,
   verified_phone_label_enabled: false,
   subscriptions_verification_info_verified_since_enabled: true,
   highlights_tweets_tab_ui_enabled: true,
   responsive_web_twitter_article_notes_tab_enabled: true,
   subscriptions_verification_info_is_identity_verified_enabled: true,
};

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

export interface TweetActionResult {
   ok: boolean;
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

      const result = await graphqlRequest<any>('TweetDetail', variables, {
         features: TWEET_DETAIL_FEATURES,
         fieldToggles: TWEET_DETAIL_FIELD_TOGGLES,
      });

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
            { features: USER_BY_SCREEN_NAME_FEATURES },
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

   async setFavorite(tweetId: string, active: boolean): Promise<TweetActionResult> {
      return this.runMutation(active ? 'FavoriteTweet' : 'UnfavoriteTweet', { tweet_id: tweetId, dark_request: false });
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

   async setRetweet(tweetId: string, active: boolean): Promise<TweetActionResult> {
      return this.runPostAction(active ? 'CreateRetweet' : 'DeleteRetweet', tweetId);
   }

   async setBookmark(tweetId: string, active: boolean): Promise<TweetActionResult> {
      return this.runPostAction(active ? 'CreateBookmark' : 'DeleteBookmark', tweetId);
   }

   private async runPostAction(operation: PostAction, tweetId: string): Promise<TweetActionResult> {
      try {
         const confirmed = await sendPostAction(operation, tweetId);
         return { ok: confirmed, error: confirmed ? '' : t('unconfirmedAction', { action: operation }) };
      } catch (error) {
         return { ok: false, error: String(error) };
      }
   }

   private async runMutation(
      operationName: string,
      variables: Record<string, unknown>,
      options?: { features?: Record<string, unknown> },
   ): Promise<TweetActionResult> {
      await this.throttle();

      const result = await graphqlMutation<{ data?: Record<string, unknown>; errors?: Array<{ message?: string }> }>(
         operationName,
         variables,
         options,
      );

      if (!result.ok) {
         console.warn('[Twitter Ninja] mutation 失败:', operationName, result.status, result.error);
         return { ok: false, error: result.error };
      }

      if (Array.isArray(result.data?.errors) && result.data.errors.length > 0) {
         const message = result.data.errors.map(item => item?.message ?? '').filter(Boolean).join('; ');
         return { ok: false, error: message || t('failed', { action: operationName }) };
      }

      return { ok: true, error: '' };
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

   async blockUser(userId: string): Promise<boolean> {
      return this.postAction('https://x.com/i/api/1.1/blocks/create.json', userId);
   }

   async unblockUser(userId: string): Promise<boolean> {
      return this.postAction('https://x.com/i/api/1.1/blocks/destroy.json', userId);
   }

   private async postAction(url: string, userId: string): Promise<boolean> {
      if (!/^\d+$/.test(userId) || userId === getCurrentUserId()) return false;
      await this.throttle();
      if (!getCsrfToken()) {
         console.warn('[Twitter Ninja] 缺少 csrf token，动作已取消');
         return false;
      }
      try {
         const response = await fetch(url, {
            method: 'POST',
            headers: buildHeaders(),
            credentials: 'include',
            body: new URLSearchParams({ user_id: userId }),
         });
         if (!response.ok) {
            console.warn('[Twitter Ninja] 动作失败:', url, response.status);
         }
         if (!response.ok) return false;
         const user = await response.json();
         return user?.id_str === userId && !user.errors?.length;
      } catch (error) {
         console.error('[Twitter Ninja] 动作异常:', error);
         return false;
      }
   }

   clearProfileCache(): void {
      this.profileCache.clear();
   }
}

export const twitterAPI = new XApiService();
