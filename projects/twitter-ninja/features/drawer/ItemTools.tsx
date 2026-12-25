import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Ban, Ellipsis, LockOpen } from 'lucide-react';
import { reaxper } from 'reaxes-react';
import type { ParsedTweet } from '../../core/tweet-parser';
import { t } from '../../i18n';
import { getCurrentUserId } from '../../platform/x/auth';
import { blockActions } from '../../platform/x/block-actions';
import { openPostInGrok } from './grok';
import { isPostMenuCached, mountPostMenu } from '../../platform/x/post-menu';
import { twitterAPI } from '../../services/api.service';
import { showToast } from '../../services/toast.service';
import { reaxel_Settings } from '../../state/settings';

const pendingBlocks = new Set<string>();
const noSubscription = () => () => {};

export type BlockTarget = Pick<ParsedTweet, 'authorId' | 'handle' | 'authorBlocked'>;

export const QuickBlock = reaxper(({ tweet, validate }: { tweet: BlockTarget; validate?: () => boolean }) => {
   const [saving, setSaving] = useState(false);
   const id = tweet.authorId;
   const viewer = getCurrentUserId();
   let actions: ReturnType<typeof blockActions> | undefined;
   try { actions = blockActions(); } catch { /* X may still be mounting its root. Recheck on activation. */ }
   const live = useSyncExternalStore(actions?.subscribe ?? noSubscription, () => actions?.read(id));
   const blocked = live ?? tweet.authorBlocked;
   useEffect(() => {
      if (live === undefined) return;
      twitterAPI.patchProfile(tweet.handle, { blocking: live });
      if (!live) reaxel_Settings.removeFromBlockList(id);
   }, [live, tweet.handle, id]);
   if (!reaxel_Settings.store.showQuickBlock || !viewer || viewer === id || !/^\d+$/.test(id) || !tweet.handle) return null;
   const label = `${t(blocked ? 'unblock' : 'quickBlock')} · @${tweet.handle}`;
   const block = async (button: HTMLButtonElement) => {
      if (pendingBlocks.has(id) || (validate && !validate())) return;
      pendingBlocks.add(id);
      setSaving(true);
      try {
         if (!await (actions ?? blockActions()).set(id, !blocked, () => button.isConnected && (validate?.() ?? true))) throw Error(t('unconfirmedAction', { action: label }));
         twitterAPI.patchProfile(tweet.handle, blocked ? { blocking: false } : { blocking: true, following: false });
         if (blocked) reaxel_Settings.removeFromBlockList(id);
         else reaxel_Settings.addToBlockList(id);
         showToast(t(blocked ? 'unblocked' : 'blocked'), `@${tweet.handle}`);
      } catch (error) {
         showToast(t('failed', { action: label }), String(error));
      } finally {
         pendingBlocks.delete(id);
         setSaving(false);
      }
   };
   return (
      <button
         type="button"
         className="tn-item-icon tn-quick-block"
         data-author-id={id}
         aria-pressed={blocked}
         disabled={saving}
         aria-label={label}
         title={`Twitter Ninja · ${label}`}
         onClick={event => {
            event.stopPropagation();
            if (event.isTrusted) void block(event.currentTarget);
         }}
      >
         {blocked ? <LockOpen size={18} /> : <Ban size={18} strokeWidth={1.8} />}
      </button>
   );
});

export const PostMore = reaxper(({ tweet, focal }: { tweet: ParsedTweet | null; focal: boolean }) => {
   const host = useRef<HTMLSpanElement>(null);
   const activate = useRef<(() => void) | null>(null);
   const intent = useRef(false);
   const [waiting, setWaiting] = useState(false);
   const dismiss = () => { intent.current = false; setWaiting(false); };
   useEffect(() => {
      if (!waiting) return;
      const outside = (event: Event) => {
         if (event.target instanceof Node && !host.current?.parentElement?.contains(event.target)) dismiss();
      };
      const escape = (event: KeyboardEvent) => {
         if (event.key !== 'Escape') return;
         event.preventDefault();
         event.stopPropagation();
         host.current?.parentElement?.querySelector<HTMLButtonElement>('.tn-item-icon')?.focus();
         dismiss();
      };
      window.addEventListener('keydown', escape, true);
      document.addEventListener('pointerdown', outside, true);
      document.addEventListener('focusin', outside, true);
      return () => {
         window.removeEventListener('keydown', escape, true);
         document.removeEventListener('pointerdown', outside, true);
         document.removeEventListener('focusin', outside, true);
      };
   }, [waiting]);
   const [ready, setReady] = useState(false);
   const id = tweet?.id;
   const authorId = tweet?.authorId;
   useEffect(() => {
      setReady(false);
      dismiss();
      const node = host.current;
      if (!node || !id || !authorId) return;
      let request: AbortController | undefined;
      const prepare = () => {
         if (request) return;
         const controller = new AbortController();
         request = controller;
         const fail = (reason?: unknown) => {
            if (controller.signal.aborted) return;
            controller.abort();
            request = undefined;
            setReady(false);
            if (intent.current) showToast(t('failed', { action: t('postMore') }), String(reason ?? 'X menu did not mount'));
            dismiss();
         };
         const timeout = window.setTimeout(fail, 12000);
         controller.signal.addEventListener('abort', () => clearTimeout(timeout), { once: true });
         void mountPostMenu(node, id, authorId, focal, controller.signal, button => {
            clearTimeout(timeout);
            setReady(true);
            if (intent.current && node.isConnected && !node.closest('[hidden], [inert]') && !document.querySelector('.tn-panel-layer')) {
               button.focus({ preventScroll: true });
               button.click();
            }
            dismiss();
         }, fail).catch(fail);
      };
      activate.current = () => { intent.current = true; setWaiting(true); prepare(); };
      const observer = new IntersectionObserver(entries => {
         if (!entries.some(entry => entry.isIntersecting)) return;
         observer.disconnect();
         try { if (isPostMenuCached(id, authorId)) prepare(); } catch { /* Retry on explicit activation once X is ready. */ }
      });
      observer.observe(node.parentElement!);
      return () => { observer.disconnect(); request?.abort(); activate.current = null; };
   }, [id, authorId, focal]);
   return <span className="tn-more-host" data-post-id={tweet?.id} data-ready={ready}>
      <span ref={host} />
      {!ready && <button className="tn-item-icon" type="button" disabled={!id || !authorId} title={t('postMore')} aria-label={t('postMore')} aria-haspopup="menu" aria-expanded={waiting} onClick={() => activate.current?.()}><Ellipsis size={18} /></button>}
      {waiting && !ready && <div className="tn-repost-menu tn-more-pending" role="menu" aria-label={t('postMore')} onClick={event => event.stopPropagation()}>
         {tweet && /^\w{1,20}$/.test(tweet.handle) && <a role="menuitem" href={`/${tweet.handle}`} target="_blank" rel="noopener noreferrer" onClick={dismiss}>{t('viewProfile')} · @{tweet.handle}</a>}
         <button role="menuitem" type="button" disabled>{t('loadingPostActions')}</button>
      </div>}
   </span>;
});

export const ItemTools = reaxper(({ tweet, focal = false }: { tweet: ParsedTweet | null; focal?: boolean }) => <div className="tn-item-tools" aria-busy={!tweet}>
   {reaxel_Settings.store.showQuickBlock && getCurrentUserId() && (
      <span className="tn-block-cell">
         {tweet ? <QuickBlock tweet={tweet} /> : (
            <button type="button" className="tn-item-icon tn-quick-block" disabled aria-label={t('quickBlock')}>
               <Ban size={18} strokeWidth={1.8} />
            </button>
         )}
      </span>
   )}
   <button type="button" className="tn-item-icon" data-tone="grok" disabled={!tweet} title={t('analyze')} aria-label={t('analyze')} onClick={() => tweet && openPostInGrok(tweet.id)}>
      <svg viewBox="0 0 33 32" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M12.745 20.54l10.97-8.19c.539-.4 1.307-.244 1.564.38 1.349 3.288.746 7.241-1.938 9.955-2.683 2.714-6.417 3.31-9.83 1.954l-3.728 1.745c5.347 3.697 11.84 2.782 15.898-1.324 3.219-3.255 4.216-7.692 3.284-11.693l.008.009c-1.351-5.878.332-8.227 3.782-13.031L33 0l-4.54 4.59v-.014L12.743 20.544m-2.263 1.987c-3.837-3.707-3.175-9.446.1-12.755 2.42-2.449 6.388-3.448 9.852-1.979l3.72-1.737c-.67-.49-1.53-1.017-2.515-1.387-4.455-1.854-9.789-.931-13.41 2.728-3.483 3.523-4.579 8.94-2.697 13.561 1.405 3.454-.899 5.898-3.22 8.364C1.49 30.2.666 31.074 0 32l10.478-9.466" /></svg>
   </button><PostMore tweet={tweet} focal={focal} />
</div>);
