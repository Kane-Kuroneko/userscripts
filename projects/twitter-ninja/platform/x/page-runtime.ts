import type { HydratedTweet } from '../../core/tweet-parser';

type User = NonNullable<HydratedTweet['user']>;
export type PageTweet = Omit<HydratedTweet, 'user'> & { user?: User | string };
export interface LoadedEntities {
   users?: { entities?: Record<string, User> };
   tweets?: { entities?: Record<string, PageTweet> };
}
interface Provider {
   memoizedProps?: { value?: { store?: {
      getState(): { entities?: LoadedEntities };
   } } };
   return?: Provider;
}

export function loadedEntities(): LoadedEntities | undefined {
   const source = document.querySelector('main');
   if (!source) return;
   try {
      const key = Object.keys(source).find(name => name.startsWith('__reactFiber$'));
      if (!key) return;
      let owner: Provider | undefined = Reflect.get(source, key);
      while (owner) {
         const store = owner.memoizedProps?.value?.store;
         const entities = store?.getState?.()?.entities;
         if (entities) return entities;
         owner = owner.return;
      }
   } catch { /* X may replace its provider during navigation. */ }
}

export function loadedUsers() {
   const profiles = new Map<string, User>();
   for (const user of Object.values(loadedEntities()?.users?.entities ?? {})) {
      if (typeof user?.screen_name === 'string') profiles.set(user.screen_name.toLowerCase(), user);
   }
   return profiles;
}

export function relation(user: User) {
   if (user.blocking === true) return 'blocked';
   if (user.blocked_by === true) return 'blocksYou';
   if (user.following === true && user.followed_by === true) return 'mutual';
   if (user.following === true) return 'following';
   if (user.followed_by === true) return 'followsYou';
}
