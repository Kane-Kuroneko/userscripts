/**
 * 资料和关注走 X 用户实体自己的 thunk。
 * follow(id, extra) 会读取 extra.promotedContent，因此至少传 {}。
 * 受保护账号由官方 follow 写入 follow_request_sent。脚本不拼 GraphQL，也不 POST friendships。
 */

import type { UserProfile } from '../../services/api.service';
import { xActionError } from './block-actions';
import { runtime } from './page-bridge';
import { moduleFromCatalog, scriptDispatch } from './runtime-catalog';

interface UserRecord {
   id_str?: string;
   screen_name?: string;
   name?: string;
   description?: string;
   profile_image_url_https?: string;
   following?: boolean;
   follow_request_sent?: boolean;
   followed_by?: boolean;
   blocking?: boolean;
   blocked_by?: boolean;
   protected?: boolean;
   followers_count?: number;
   friends_count?: number;
   verified?: boolean;
   is_blue_verified?: boolean;
   withheld_in_countries?: unknown;
   withheld_scope?: unknown;
}

interface UsersModule {
   select: (state: unknown, id: string) => UserRecord | undefined;
   selectByScreenName: (state: unknown, name: string) => UserRecord | undefined;
   fetchOneByScreenNameIfNeeded: (name: string) => unknown;
   fetchOneIfNeeded: (id: string) => unknown;
   follow: (id: string, extra: Record<string, unknown>) => unknown;
   unfollow: (id: string, extra: Record<string, unknown>) => unknown;
   cancelPendingFollow: (id: string, extra: Record<string, unknown>) => unknown;
}

const USER_ACTION_METHODS = ['select', 'selectByScreenName', 'fetchOneByScreenNameIfNeeded', 'fetchOneIfNeeded', 'follow', 'unfollow', 'cancelPendingFollow'] as const;

function userActions() {
   const found = runtime();
   if (found.catalog.ambiguous.includes('users')) throw Error('X follow actions unavailable');
   const users = moduleFromCatalog(found.load, found.catalog.users, 'follow') as UsersModule;
   if (!USER_ACTION_METHODS.every(key => typeof users?.[key] === 'function')) throw Error('X follow actions unavailable');
   return { store: found.store, users };
}

export function profileFromUser(user: UserRecord | undefined): UserProfile | null {
   if (!user?.id_str || typeof user.screen_name !== 'string' || !user.screen_name) return null;
   const countries = user.withheld_in_countries;
   return {
      userId: String(user.id_str),
      name: typeof user.name === 'string' && user.name ? user.name : user.screen_name,
      handle: user.screen_name,
      bio: typeof user.description === 'string' ? user.description : '',
      avatar: typeof user.profile_image_url_https === 'string' ? user.profile_image_url_https : '',
      following: user.following === true,
      followingKnown: typeof user.following === 'boolean',
      followedBy: user.followed_by === true,
      blocking: user.blocking === true,
      blockedBy: user.blocked_by === true,
      followersCount: typeof user.followers_count === 'number' ? user.followers_count : undefined,
      followingCount: typeof user.friends_count === 'number' ? user.friends_count : undefined,
      protected: user.protected === true,
      withheld: (Array.isArray(countries) && countries.length > 0) || Boolean(user.withheld_scope),
      verified: user.verified === true || user.is_blue_verified === true,
      followRequested: user.follow_request_sent === true,
   };
}

// 时间线装饰只读取页面已有实体，滚动时不派发用户查询。
export function loadedUserByScreenName(handle: string): UserProfile | null {
   try {
      const { store, users } = userActions();
      const key = handle.toLowerCase();
      const user = users.selectByScreenName(store.getState(), key);
      return user?.screen_name?.toLowerCase() === key ? profileFromUser(user) : null;
   } catch {
      return null;
   }
}

export async function loadUserByScreenName(screenName: string): Promise<UserProfile | null> {
   const key = screenName.replace(/^@/, '').trim();
   if (!key) return null;
   const { store, users } = userActions();
   try { await scriptDispatch(store, users.fetchOneByScreenNameIfNeeded(key)); }
   catch (error) { throw xActionError('X · user lookup', error); }
   return profileFromUser(users.selectByScreenName(store.getState(), key));
}

export async function setUserFollowing(userId: string, following: boolean): Promise<{ following: boolean; requested: boolean }> {
   if (!/^\d+$/.test(userId)) throw Error('Invalid follow target');
   const { store, users } = userActions();
   if (users.select(store.getState(), userId)?.id_str !== userId) {
      try { await scriptDispatch(store, users.fetchOneIfNeeded(userId)); }
      catch (error) { throw xActionError('X · user lookup', error); }
   }
   const before = users.select(store.getState(), userId);
   if (before?.id_str !== userId) throw Error('X follow target unavailable');
   try {
      const action = following
         ? users.follow(userId, {})
         : before.follow_request_sent === true
            ? users.cancelPendingFollow(userId, {})
            : users.unfollow(userId, {});
      await scriptDispatch(store, action);
   } catch (error) {
      throw xActionError('X · follow', error);
   }
   const after = users.select(store.getState(), userId);
   const requested = after?.follow_request_sent === true;
   const followed = after?.following === true;
   if (following ? followed || requested : !followed && !requested) return { following: followed, requested };
   throw Error('X · follow');
}
