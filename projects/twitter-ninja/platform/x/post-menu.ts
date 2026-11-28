import type React from 'react';
import type { Root } from 'react-dom/client';
import { getCurrentUserId } from './auth';
import { pageModules, pageContext } from './page-runtime';

export async function mountPostMenu(host: HTMLElement, id: string, authorId: string, focal: boolean, signal: AbortSignal, onReady: () => void, onError: () => void) {
   const load = pageModules();
   const react: typeof React = load(174394);
   const renderer: { createRoot(node: HTMLElement, options: object): Root } = load(267288);
   const Menu = load(432623).A;
   const entities = load(140401).A;
   const { providers, store } = pageContext();
   const viewer = getCurrentUserId();
   await store.dispatch(entities.fetchOneIfNeeded(id));
   if (signal.aborted) return;
   const tweet = entities.selectHydrated(store.getState(), id);
   if (tweet?.id_str !== id || !authorId || tweet.user?.id_str !== authorId) throw Error('X menu target mismatch');
   const rootId = tweet.conversation_id_str || id;
   if (viewer && rootId !== id) await store.dispatch(entities.fetchOneIfNeeded(rootId));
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
         isPinned: load(553842).bo(state, id), isActiveCreator: load(704098).Fm(state), isNsfwUser: load(314896).eN(state),
         withCommunityModerationAuthority: load(880611).Y9(load(730518).hz(state, current)?.role),
      });
   };
   let tree: React.ReactElement = react.createElement(NativeMenu);
   for (const [provider, value] of providers) tree = react.createElement(provider, { value }, tree);
   const root = renderer.createRoot(host, { onUncaughtError: onError });
   const observer = new MutationObserver(() => {
      const button = host.querySelector<HTMLButtonElement>('button[data-testid="caret"]');
      if (!button) return;
      stopWaiting();
      if (signal.aborted || host.closest('[hidden], [inert]')) return;
      onReady();
      button.focus({ preventScroll: true });
      button.click();
   });
   const timeout = window.setTimeout(onError, 8000);
   const stopWaiting = () => { observer.disconnect(); clearTimeout(timeout); };
   signal.addEventListener('abort', () => { stopWaiting(); queueMicrotask(() => root.unmount()); }, { once: true });
   observer.observe(host, { subtree: true, childList: true });
   root.render(tree);
}
