/**
 * X 站内接口封装
 * TweetDetail 取评论，UserByScreenName 同时给出用户资料与关注关系。
 */

import { buildHeaders, getCsrfToken, getCurrentScreenName, getCurrentUserId } from '../core/x-auth';
import { graphqlMutation, graphqlRequest } from '../core/x-graphql';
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

/* CreateTweet mutation 必须带完整 feature 列表，缺失会被服务端拒绝 */
const CREATE_TWEET_FEATURES: Record<string, boolean> = {
   premium_content_api_read_enabled: true,
   communities_web_enable_tweet_community_results_fetch: true,
   c9s_tweet_anatomy_moderator_badge_enabled: true,
   responsive_web_grok_analyze_button_fetch_trends_enabled: true,
   responsive_web_grok_analyze_post_followups_enabled: true,
   rweb_cashtags_composer_attachment_enabled: true,
   responsive_web_jetfuel_frame: true,
   rweb_sports_post_context_enabled: true,
   x_elections_post_context_enabled: true,
   responsive_web_grok_share_attachment_enabled: true,
   responsive_web_grok_annotations_enabled: true,
   responsive_web_edit_tweet_api_enabled: true,
   rweb_conversational_replies_downvote_enabled: true,
   graphql_is_translatable_rweb_tweet_is_translatable_enabled: true,
   view_counts_everywhere_api_enabled: true,
   longform_notetweets_consumption_enabled: true,
   responsive_web_twitter_article_tweet_consumption_enabled: true,
   content_disclosure_indicator_enabled: true,
   content_disclosure_ai_generated_indicator_enabled: true,
   responsive_web_grok_show_grok_translated_post: true,
   responsive_web_grok_analysis_button_from_backend: true,
   post_ctas_fetch_enabled: true,
   longform_notetweets_rich_text_read_enabled: true,
   longform_notetweets_inline_media_enabled: true,
   profile_label_improvements_pcf_label_in_post_enabled: true,
   responsive_web_profile_redirect_enabled: true,
   rweb_tipjar_consumption_enabled: true,
   verified_phone_label_enabled: true,
   responsive_web_nested_quote_preview_enabled: true,
   articles_preview_enabled: true,
   rweb_cashtags_enabled: true,
   responsive_web_grok_community_note_auto_translation_is_enabled: true,
   freedom_of_speech_not_reach_fetch_enabled: true,
   standardized_nudges_misinfo: true,
   tweet_with_visibility_results_prefer_gql_limited_actions_policy_enabled: true,
   responsive_web_grok_image_annotation_enabled: true,
   responsive_web_grok_imagine_annotation_enabled: true,
   responsive_web_made_on_x_label_enabled: true,
   responsive_web_graphql_timeline_navigation_enabled: true,
};

export interface UserProfile {
   userId: string;
   name: string;
   handle: string;
   bio: string;
   avatar: string;
   following: boolean;
   followedBy: boolean;
   blocking: boolean;
   blockedBy: boolean;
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

   async getTweetDetail(tweetId: string, cursor = ''): Promise<TweetDetailResult> {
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

      const parsed = parseTweetDetail(result.data, tweetId);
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
            followedBy: pick('followed_by'),
            blocking: pick('blocking'),
            blockedBy: pick('blocked_by'),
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

   async setRetweet(tweetId: string, active: boolean): Promise<TweetActionResult> {
      const variables = active
         ? { tweet_id: tweetId, dark_request: false }
         : { source_tweet_id: tweetId, dark_request: false };
      return this.runMutation(active ? 'CreateRetweet' : 'DeleteRetweet', variables);
   }

   async setBookmark(tweetId: string, active: boolean): Promise<TweetActionResult> {
      return this.runMutation(active ? 'CreateBookmark' : 'DeleteBookmark', { tweet_id: tweetId });
   }

   async replyToTweet(tweetId: string, text: string): Promise<TweetActionResult> {
      return this.runMutation(
         'CreateTweet',
         {
            tweet_text: text,
            reply: { in_reply_to_tweet_id: tweetId, exclude_reply_user_ids: [] },
            dark_request: false,
            media: { media_entities: [], possibly_sensitive: false },
            semantic_annotation_ids: [],
         },
         { features: CREATE_TWEET_FEATURES },
      );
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
         return { ok: false, error: message || `${operationName} 被拒绝` };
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
      await this.throttle();
      if (!getCsrfToken()) {
         console.warn('[Twitter Ninja] 缺少 csrf token，动作已取消');
         return false;
      }
      try {
         const response = await fetch(url, {
            method: 'POST',
            headers: buildHeaders({ json: true }),
            credentials: 'include',
            body: JSON.stringify({ user_id: userId }),
         });
         if (!response.ok) {
            console.warn('[Twitter Ninja] 动作失败:', url, response.status);
         }
         return response.ok;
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
