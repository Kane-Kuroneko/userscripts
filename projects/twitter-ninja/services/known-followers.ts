import { getCurrentUserId } from '../platform/x/auth';
import { getPageClient } from '../platform/x/web-client';

export interface KnownFollowers {
   users: { name: string; avatar: string }[];
   total: number;
}

const cache = new Map<string, { expires: number; result: Promise<KnownFollowers | null> }>();

interface Endpoint {
   get(path: string, params: Record<string, string | boolean | number>, options: object): Promise<{
      users?: { name?: string; profile_image_url_https?: string }[]; total_count?: number;
   }>;
}

export function getKnownFollowers(userId: string): Promise<KnownFollowers | null> {
   if (!/^\d+$/.test(userId)) return Promise.resolve(null);
   const key = `${getCurrentUserId()}:${userId}`;
   const cached = cache.get(key);
   if (cached && cached.expires > Date.now()) return cached.result;
   const client = getPageClient<Endpoint>('get');
   if (!client) return Promise.resolve(null);
   const result = client.get('friends/following/list', {
      include_profile_interstitial_type: 1, include_blocking: 1, include_blocked_by: 1, include_followed_by: 1,
      include_want_retweets: 1, include_mute_edge: 1, include_can_dm: 1, include_can_media_tag: 1,
      include_ext_is_blue_verified: 1, include_ext_verified_type: 1, include_ext_profile_image_shape: 1,
      skip_status: 1, cursor: -1, user_id: userId, count: 3, with_total_count: true,
   }, {})
      .then(data => {
         if (!Array.isArray(data?.users) || typeof data.total_count !== 'number') throw Error('Missing follower context');
         const users: KnownFollowers['users'] = [];
         for (const user of data.users.slice(0, 3)) {
            if (!user?.name || !user.profile_image_url_https) continue;
            users.push({ name: user.name, avatar: user.profile_image_url_https });
         }
         return { users, total: Math.max(0, data.total_count - (data.users.length - users.length)) };
      }).catch(() => {
         cache.delete(key);
         return null;
      });
   cache.set(key, { expires: Date.now() + 300_000, result });
   if (cache.size > 100) cache.delete(cache.keys().next().value!);
   return result;
}
