import { twitterAPI, UserProfile } from './api.service';

export type RelationshipState = Pick<UserProfile, 'userId' | 'following' | 'followedBy' | 'blocking' | 'blockedBy'>;

const nativeStates = new Map<string, { userId: string; following: boolean; observedAt: number }>();
const listeners = new Set<(handle: string) => void>();
const selector = 'button[data-testid$="-follow"], button[data-testid$="-unfollow"]';
let observer: MutationObserver | undefined;

export const relationshipStore = {
   resolve(handle: string, profile: UserProfile): RelationshipState {
      const native = nativeStates.get(handle.toLowerCase());
      return native && native.userId === profile.userId && Date.now() - native.observedAt < 300_000
         ? { ...profile, following: native.following }
         : profile;
   },
   subscribe(listener: (handle: string) => void): () => void {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
   },
   read(handle: string): { userId: string; following: boolean } | undefined {
      const native = nativeStates.get(handle.toLowerCase());
      if (!native || Date.now() - native.observedAt >= 300_000) return;
      return { userId: native.userId, following: native.following };
   },
   update(handle: string, userId: string, following: boolean): void {
      const key = handle.toLowerCase();
      const previous = nativeStates.get(key);
      nativeStates.set(key, { userId, following, observedAt: Date.now() });
      twitterAPI.patchProfile(key, { following, followingKnown: true });
      if (previous?.following !== following || previous.userId !== userId) listeners.forEach(listener => listener(key));
   },
};

const mirror = (button: Element): void => {
   if (button.closest('#twitter-ninja-root')) return;
   const match = button.getAttribute('data-testid')?.match(/^(\d+)-(follow|unfollow)$/);
   const scope = button.closest('[data-testid="HoverCard"], [data-testid="UserCell"]');
   const handle = (button.getAttribute('aria-label')?.match(/@(\w{1,20})\b/)?.[1] ??
      scope?.querySelector('[data-testid^="UserAvatar-Container-"]')?.getAttribute('data-testid')?.slice('UserAvatar-Container-'.length))?.toLowerCase();
   if (!match || !handle || !button.isConnected) return;
   relationshipStore.update(handle, match[1], match[2] === 'unfollow');
};

const scan = (node: Node): void => {
   if (!(node instanceof Element)) return;
   if (node.matches(selector)) mirror(node);
   node.querySelectorAll(selector).forEach(mirror);
};

export const installRelationshipObserver = (): void => {
   if (observer) return;
   observer = new MutationObserver(records => {
      for (const record of records) {
         if (record.type === 'attributes') {
            if (record.target instanceof Element && record.target.matches(selector)) mirror(record.target);
         } else record.addedNodes.forEach(scan);
      }
   });
   observer.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-testid', 'aria-label'] });
   if (document.documentElement) scan(document.documentElement);
};
