import { getCurrentUserId } from './auth';
import { pageContext, pageModules } from './page-runtime';

export function blockActions() {
   const { store } = pageContext();
   const users = pageModules()(41738)?.Ay;
   if (!['select', 'fetchOneIfNeeded', 'block', 'unblock'].every(key => typeof users?.[key] === 'function')) throw Error('X block actions unavailable');
   const read = (id: string): boolean | undefined => {
      const user = users.select(store.getState(), id);
      return user?.id_str === id && typeof user.blocking === 'boolean' ? user.blocking : undefined;
   };
   return {
      read,
      readMuted(id: string): boolean | undefined {
         const user = users.select(store.getState(), id);
         return user?.id_str === id && typeof user.muting === 'boolean' ? user.muting : undefined;
      },
      subscribe: store.subscribe as (notify: () => void) => () => void,
      async set(id: string, blocked: boolean, valid: () => boolean) {
         const viewer = getCurrentUserId();
         if (!viewer || id === viewer || !/^\d+$/.test(id)) throw Error('Invalid block target');
         if (read(id) === undefined) await store.dispatch(users.fetchOneIfNeeded(id));
         const previous = read(id);
         if (previous === undefined || getCurrentUserId() !== viewer || !valid()) throw Error('X block target unavailable');
         if (previous !== blocked) await store.dispatch(blocked ? users.block(id, {}) : users.unblock(id, {}));
         return read(id) === blocked;
      },
   };
}
