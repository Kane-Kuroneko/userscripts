import { getCurrentUserId } from './auth';
import { runtime } from './page-bridge';
import { scriptDispatch } from './runtime-catalog';

export function xActionError(action: string, cause: unknown) {
   const error = cause as { status?: number; statusCode?: number; code?: number; message?: string; errors?: { code?: number; message?: string }[]; response?: { status?: number; data?: { errors?: { code?: number; message?: string }[] } } } | null;
   const detail = error?.errors?.[0] ?? error?.response?.data?.errors?.[0];
   const status = error?.status ?? error?.statusCode ?? error?.response?.status;
   const code = detail?.code ?? error?.code;
   const message = detail?.message ?? error?.message ?? (typeof cause === 'string' ? cause : '');
   return Error([action, status && `HTTP ${status}`, code && `X ${code}`, message.slice(0, 250)].filter(Boolean).join(' · '));
}

export function blockActions() {
   const found = runtime();
   const { store } = found;
   if (!found.catalog.users || found.catalog.ambiguous.includes('users')) throw Error('X block actions unavailable');
   const users = found.catalog.users.slot === 'root'
      ? found.load(/^\d+$/.test(found.catalog.users.id) ? Number(found.catalog.users.id) : found.catalog.users.id)
      : found.load(/^\d+$/.test(found.catalog.users.id) ? Number(found.catalog.users.id) : found.catalog.users.id)?.[found.catalog.users.slot];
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
         if (read(id) === undefined) {
            try { await scriptDispatch(store, users.fetchOneIfNeeded(id)); }
            catch (error) { throw xActionError('X · user lookup', error); }
         }
         const previous = read(id);
         if (previous === undefined || getCurrentUserId() !== viewer || !valid()) throw Error('X block target unavailable');
         if (previous !== blocked) {
            try { await scriptDispatch(store, blocked ? users.block(id, {}) : users.unblock(id, {})); }
            catch (error) { throw xActionError(blocked ? 'X · block' : 'X · unblock', error); }
         }
         return read(id) === blocked;
      },
   };
}

export async function setUserBlocked(id: string, blocked: boolean, valid: () => boolean = () => true) {
   return blockActions().set(id, blocked, valid);
}
