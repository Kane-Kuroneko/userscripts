import { readTimelinePage, recentAuthorPosts } from '../platform/x/conversation-timeline';
import { getCurrentUserId } from '../platform/x/auth';
import { loadUserByScreenName } from '../platform/x/follow-actions';
import type { ParsedConversation } from '../core/tweet-parser';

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

export const reserveRequestStartAt = (now: number, lastScheduledAt: number, interval: number): number =>
   Math.max(now, lastScheduledAt + interval);

const PROFILE_TTL = 5 * 60 * 1000;

class XApiService {
   private profileCache = new Map<string, { at: number; value: UserProfile | null }>();
   private profileInFlight = new Map<string, Promise<UserProfile | null>>();
   private lastRequestAt = 0;
   private minInterval = 220;

   private async throttle(): Promise<void> {
      const now = Date.now();
      const scheduledAt = reserveRequestStartAt(now, this.lastRequestAt, this.minInterval);
      this.lastRequestAt = scheduledAt;
      const wait = scheduledAt - now;
      if (wait > 0) {
         await new Promise(resolve => setTimeout(resolve, wait));
      }
   }

   async getTweetDetail(tweetId: string, cursor = '', knownReplyIds: readonly string[] = []): Promise<TweetDetailResult> {
      const viewer = getCurrentUserId();
      await this.throttle();
      try {
         if (viewer !== getCurrentUserId()) throw Error('X account changed');
         const page = await readTimelinePage('conversation', tweetId, cursor, knownReplyIds);
         return { ok: true, status: 200, error: '', ...page };
      } catch (error) {
         return { ok: false, status: 0, error: String(error), focal: null, replies: [], bottomCursor: '' };
      }
   }

   async getUserProfile(screenName: string): Promise<UserProfile | null> {
      const handle = screenName.toLowerCase().replace(/^@/, '');
      const viewer = getCurrentUserId();
      const key = viewer + ':' + handle;
      if (!viewer || !handle) return null;

      const cached = this.profileCache.get(key);
      if (cached && Date.now() - cached.at < PROFILE_TTL) {
         return cached.value;
      }

      const pending = this.profileInFlight.get(key);
      if (pending) return pending;

      const request = (async (): Promise<UserProfile | null> => {
         await this.throttle();
         return viewer === getCurrentUserId() ? loadUserByScreenName(handle) : null;
      })().catch(() => null);

      this.profileInFlight.set(key, request);
      try {
         const value = await request;
         if (viewer !== getCurrentUserId()) return null;
         if (value) this.profileCache.set(key, { at: Date.now(), value });
         return value;
      } finally {
         this.profileInFlight.delete(key);
      }
   }

   getUserTweets(userId: string, count = 20) {
      return recentAuthorPosts(userId, count);
   }

   /** 悬浮卡内直接关注后，让徽章与缓存立即对齐 */
   patchProfile(screenName: string, partial: Partial<UserProfile>): void {
      const handle = screenName.toLowerCase().replace(/^@/, '');
      const viewer = getCurrentUserId();
      const key = viewer + ':' + handle;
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
