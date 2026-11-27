/**
 * 关注关系单一事实源
 * 页面上任何入口（悬浮卡、Who to follow、徽章自身）改变关注状态时，
 * 都先写入这里，再由订阅者同步到所有可见位置。
 */

import { twitterAPI, UserProfile } from './api.service';

export interface RelationshipState {
   userId: string;
   following: boolean;
   followedBy: boolean;
   blocking: boolean;
   blockedBy: boolean;
}

type RelationshipListener = (handle: string, state: RelationshipState) => void;

const stateMap = new Map<string, RelationshipState>();
const listeners = new Set<RelationshipListener>();
const confirmTimers = new Map<string, number>();

const normalize = (handle: string): string => handle.trim().toLowerCase().replace(/^@/, '');

const emit = (key: string): void => {
   const value = stateMap.get(key);
   if (!value) return;
   listeners.forEach(listener => {
      try {
         listener(key, value);
      } catch (error) {
         console.error('[Twitter Ninja] 关系订阅回调异常:', error);
      }
   });
};

const write = (handle: string, value: RelationshipState, notify: boolean): void => {
   const key = normalize(handle);
   if (!key) return;
   stateMap.set(key, value);
   if (notify) emit(key);
};

export const relationshipStore = {
   get(handle: string): RelationshipState | null {
      return stateMap.get(normalize(handle)) ?? null;
   },

   /** 静默写入：用于资料接口回填，不触发重绘 */
   hydrate(handle: string, profile: UserProfile): void {
      const key = normalize(handle);
      const current = stateMap.get(key);
      write(
         key,
         {
            userId: current?.userId || profile.userId,
            following: profile.following,
            followedBy: profile.followedBy,
            blocking: profile.blocking,
            blockedBy: profile.blockedBy,
         },
         false,
      );
   },

   patch(handle: string, partial: Partial<RelationshipState>): void {
      const key = normalize(handle);
      const current = stateMap.get(key) ?? {
         userId: '',
         following: false,
         followedBy: false,
         blocking: false,
         blockedBy: false,
      };
      write(key, { ...current, ...partial }, true);
   },

   subscribe(listener: RelationshipListener): () => void {
      listeners.add(listener);
      return () => {
         listeners.delete(listener);
      };
   },
};

const extractHandle = (card: HTMLElement): string => {
   const anchors = Array.from(card.querySelectorAll('a[href^="/"]')) as HTMLAnchorElement[];
   const handleAnchor = anchors.find(anchor => (anchor.textContent ?? '').trim().startsWith('@'));
   const target = handleAnchor ?? anchors[0];
   const href = target?.getAttribute('href') ?? '';
   const matched = href.match(/^\/([A-Za-z0-9_]{1,20})(?:$|[/?])/);
   return matched?.[1] ?? '';
};

const confirmLater = (handle: string): void => {
   const key = normalize(handle);
   const previous = confirmTimers.get(key);
   if (previous) window.clearTimeout(previous);

   confirmTimers.set(
      key,
      window.setTimeout(async () => {
         confirmTimers.delete(key);
         const profile = await twitterAPI.refreshProfile(key);
         if (!profile) return;
         relationshipStore.patch(key, {
            userId: profile.userId,
            following: profile.following,
            followedBy: profile.followedBy,
            blocking: profile.blocking,
            blockedBy: profile.blockedBy,
         });
      }, 1400),
   );
};

let installed = false;

interface PendingUnfollow {
   handle: string;
   userId: string;
   at: number;
}

const PENDING_TTL = 30_000;
let pendingUnfollow: PendingUnfollow | null = null;

const handleConfirmSheet = (target: HTMLElement): boolean => {
   if (target.closest('[data-testid="confirmationSheetCancel"]')) {
      pendingUnfollow = null;
      return true;
   }
   if (!target.closest('[data-testid="confirmationSheetConfirm"]')) return false;

   const pending = pendingUnfollow;
   pendingUnfollow = null;
   if (!pending || Date.now() - pending.at > PENDING_TTL) return true;

   relationshipStore.patch(pending.handle, { userId: pending.userId, following: false });
   twitterAPI.patchProfile(pending.handle, { following: false });
   confirmLater(pending.handle);
   return true;
};

/**
 * 监听 X 原生关注按钮（悬浮卡 / 推荐用户 / 个人页）。
 * 不拦截默认行为，只做状态镜像。取消关注需等确认框点击确认后才落地。
 */
export const installRelationshipObserver = (): void => {
   if (installed) return;
   installed = true;

   document.addEventListener(
      'click',
      event => {
         const target = event.target as HTMLElement | null;
         if (!target || typeof target.closest !== 'function') return;

         if (handleConfirmSheet(target)) return;

         const button = target.closest('[data-testid$="-follow"], [data-testid$="-unfollow"]') as HTMLElement | null;
         if (!button) return;

         const testid = button.getAttribute('data-testid') ?? '';
         const matched = testid.match(/^(\d+)-(un)?follow$/);
         if (!matched) return;

         const card = button.closest('[data-testid="HoverCard"], [data-testid="UserCell"]') as HTMLElement | null;
         const scope = card ?? button.parentElement;
         if (!scope) return;

         const handle = extractHandle(scope);
         if (!handle) return;

         if (matched[2]) {
            pendingUnfollow = { handle, userId: matched[1], at: Date.now() };
            confirmLater(handle);
            return;
         }

         relationshipStore.patch(handle, {
            userId: matched[1],
            following: true,
         });
         twitterAPI.patchProfile(handle, { following: true });
         confirmLater(handle);
      },
      true,
   );
};

export const refreshRelationshipFromProfile = (profile: UserProfile): void => {
   relationshipStore.hydrate(profile.handle, profile);
};
