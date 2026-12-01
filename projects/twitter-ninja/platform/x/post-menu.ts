import type React from 'react';
import type { Root } from 'react-dom/client';
import { getCurrentUserId } from './auth';
import { pageContext } from './page-runtime';
import { moduleFromCatalog, scriptDispatch } from './runtime-catalog';
import { runtime } from './page-bridge';

const pending = new WeakMap<object, Map<string, Promise<unknown>>>();

interface EntityModule {
   selectHydrated: (state: unknown, id: string) => { id_str?: string; user?: { id_str?: string }; conversation_id_str?: string; in_reply_to_status_id_str?: string; community_id_str?: string; hasModeratedReplies?: boolean } | undefined;
   fetchOneIfNeeded: (id: string) => unknown;
}

function loadOnce(store: object, key: string, fetch: () => unknown) {
   const requests = pending.get(store) ?? new Map<string, Promise<unknown>>();
   pending.set(store, requests);
   let request = requests.get(key);
   if (!request) {
      request = Promise.resolve().then(fetch).finally(() => requests.delete(key));
      requests.set(key, request);
   }
   return request;
}

export function isPostMenuCached(id: string, authorId: string) {
   const found = runtime();
   const { store } = found;
   const entities = moduleFromCatalog(found.load, found.catalog.entities, 'entity actions') as EntityModule;
   const state = store.getState();
   const tweet = entities.selectHydrated(state, id);
   const rootId = tweet?.conversation_id_str;
   return tweet?.id_str === id && tweet.user?.id_str === authorId && (!getCurrentUserId() || !rootId || rootId === id || !!entities.selectHydrated(state, rootId)?.user?.id_str);
}

export async function mountPostMenu(host: HTMLElement, id: string, authorId: string, focal: boolean, signal: AbortSignal, onReady: (button: HTMLButtonElement) => void, onError: (reason?: unknown) => void) {
   const found = runtime();
   const load = found.load;
   const react = moduleFromCatalog(load, found.catalog.react, 'React') as typeof React;
   const renderer = moduleFromCatalog(load, found.catalog.renderer, 'React renderer') as { createRoot(node: HTMLElement, options: object): Root };
   const Menu = moduleFromCatalog(load, found.catalog.menu, 'post menu') as React.ComponentType<Record<string, unknown>>;
   const entities = moduleFromCatalog(load, found.catalog.entities, 'entity actions') as EntityModule;
   const pinned = found.catalog.pinned ? moduleFromCatalog(load, found.catalog.pinned, 'pinned selector') as { bo?: (state: unknown, id: string) => unknown } : undefined;
   const activeCreator = found.catalog.activeCreator ? moduleFromCatalog(load, found.catalog.activeCreator, 'creator selector') as { Fm?: (state: unknown) => unknown } : undefined;
   const nsfw = found.catalog.nsfw ? moduleFromCatalog(load, found.catalog.nsfw, 'safety selector') as { eN?: (state: unknown) => unknown } : undefined;
   const communityAuthority = found.catalog.communityAuthority ? moduleFromCatalog(load, found.catalog.communityAuthority, 'community authority') as { Y9?: (role: unknown) => unknown } : undefined;
   const communityRole = found.catalog.communityRole ? moduleFromCatalog(load, found.catalog.communityRole, 'community role') as { hz?: (state: unknown, tweet: unknown) => { role?: unknown } | undefined } : undefined;
   const { providers } = pageContext();
   const store = found.store;
   const viewer = getCurrentUserId();
   const ensure = (key: string) => loadOnce(store, `${viewer}:${key}`, () => scriptDispatch(store, entities.fetchOneIfNeeded(key)));
   if (!entities.selectHydrated(store.getState(), id)?.user?.id_str) await ensure(id);
   if (signal.aborted) return;
   const tweet = entities.selectHydrated(store.getState(), id);
   if (tweet?.id_str !== id || !authorId || tweet.user?.id_str !== authorId) throw Error('X menu target mismatch');
   const rootId = tweet.conversation_id_str || id;
   if (viewer && rootId !== id && !entities.selectHydrated(store.getState(), rootId)?.user?.id_str) await ensure(rootId);
   if (signal.aborted || !host.isConnected) return;

   const NativeMenu = () => {
      const state = react.useSyncExternalStore(store.subscribe, store.getState);
      const current = entities.selectHydrated(state, id);
      if (current?.id_str !== id || current.user?.id_str !== authorId) return null;
      const ownPost = !!viewer && viewer === authorId && !current.in_reply_to_status_id_str && !current.community_id_str;
      return react.createElement(Menu, {
         tweet: current, withMuteConversation: true, withViewHiddenReplies: focal || !!current.hasModeratedReplies,
         withHideReply: !!viewer && entities.selectHydrated(state, rootId)?.user?.id_str === viewer,
         withAddContentDisclosure: ownPost, withChangeConversationControls: ownPost,
         isPinned: pinned?.bo?.(state, id), isActiveCreator: activeCreator?.Fm?.(state), isNsfwUser: nsfw?.eN?.(state),
         withCommunityModerationAuthority: communityAuthority?.Y9?.(communityRole?.hz?.(state, current)?.role),
      });
   };
   let tree: React.ReactElement = react.createElement(NativeMenu);
   for (const [provider, value] of providers) tree = react.createElement(provider, { value }, tree);
   const root = renderer.createRoot(host, { onUncaughtError: onError });
   const observer = new MutationObserver(() => {
      const button = host.querySelector<HTMLButtonElement>('button[data-testid="caret"]');
      if (!button) return;
      observer.disconnect();
      if (!signal.aborted) onReady(button);
   });
   signal.addEventListener('abort', () => { observer.disconnect(); queueMicrotask(() => root.unmount()); }, { once: true });
   observer.observe(host, { subtree: true, childList: true });
   root.render(tree);
}
