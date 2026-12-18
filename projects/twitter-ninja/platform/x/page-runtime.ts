/** A read-only view of user records X has already rendered into its page store. */
interface User {
   screen_name?: string;
   description?: string;
   following?: boolean;
   followed_by?: boolean;
   blocking?: boolean;
   blocked_by?: boolean;
}

type Users = Record<string, User>;
interface Provider {
   memoizedProps?: { value?: { store?: {
      getState(): { entities?: { users?: { entities?: Users } } };
   } } };
   return?: Provider;
}

export function loadedUsers() {
   const profiles = new Map<string, User>();
   const source = document.querySelector('main');
   if (!source) return profiles;
   try {
      const key = Object.keys(source).find(name => name.startsWith('__reactFiber$'));
      if (!key) return profiles;
      let owner: Provider | undefined = Reflect.get(source, key);
      while (owner) {
         const store = owner.memoizedProps?.value?.store;
         const users = store?.getState?.()?.entities?.users?.entities;
         if (users) {
            for (const user of Object.values(users)) {
               if (typeof user?.screen_name === 'string') profiles.set(user.screen_name.toLowerCase(), user);
            }
            break;
         }
         owner = owner.return;
      }
   } catch {
      profiles.clear();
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
