import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { reaxper } from 'reaxes-react';
import { createPage, type DrawerPage } from '../drawer/page';
import { blockActions, xActionError } from '../../platform/x/block-actions';
import { runtime } from '../../platform/x/page-bridge';
import { moduleFromCatalog, scriptDispatch } from '../../platform/x/runtime-catalog';
import { mergeReplies, useReplySearch } from './search-replies';
import { t } from '../../i18n';

type List = { props: { cacheKey: string }; forceUpdate(): void; _getList: (...args: any[]) => any[] };

function listFor(id: string): List | undefined {
   const cell = document.querySelector('main [data-testid="primaryColumn"] [role="region"] [data-testid="cellInnerDiv"]');
   const key = cell && Object.keys(cell).find(name => name.startsWith('__reactFiber$'));
   for (let owner = key && Reflect.get(cell!, key); owner; owner = owner.return) {
      const list = owner.stateNode;
      if (list?.props?.cacheKey === `conversation-${id}` && typeof list._getList === 'function') return list;
   }
}

const Controller = reaxper(({ page, list }: { page: DrawerPage; list: List }) => {
   const focal = page.store.tweetId;
   const search = useReplySearch(focal);
   const replies = mergeReplies(page.store.replies, search?.store.replies);
   const relations = blockActions();
   const targets = useSyncExternalStore(relations.subscribe, () => replies.filter(reply =>
      (relations.read(reply.authorId) ?? reply.authorBlocked) || (relations.readMuted(reply.authorId) ?? reply.authorMuted),
   ).map(reply => `${reply.id}:${reply.inReplyToId}`).join(','));
   const [attempt, retry] = useState(0);
   const [failed, fail] = useState('');
   const reason = failed || search?.store.error || page.store.error;
   const action = failed ? () => { fail(''); retry(attempt + 1); } : search?.store.error ? search.load : page.store.error ? (page.store.cursor ? page.loadMore : page.reload) : search?.store.cursor && !search.store.loading ? search.load : page.store.hasMore ? page.loadMore : undefined;
   const label = action ? t(reason ? 'retry' : 'more') : '';
   useEffect(() => {
      let active = true;
      let found: ReturnType<typeof runtime>;
      let react: typeof React;
      let entities: NativeEntities;
      let replyCell: { a6: (props: Record<string, unknown>) => React.ReactElement };
      try {
         found = runtime();
         react = moduleFromCatalog(found.load, found.catalog.react, 'React') as typeof React;
         entities = moduleFromCatalog(found.load, found.catalog.entities, 'entity actions') as NativeEntities;
         replyCell = moduleFromCatalog(found.load, found.catalog.replyCell, 'reply cell') as { a6: (props: Record<string, unknown>) => React.ReactElement };
      } catch {
         return;
      }
      const { store } = found;
      const pairs = targets ? targets.split(',').map(pair => pair.split(':')) : [];
      const original = list._getList;
      let installed: List['_getList'] | undefined;
      const mount = async () => {
         if (pairs.length && !failed) await scriptDispatch(store, entities.fetchManyIfNeeded(pairs.map(([id]) => id)));
         if (!active) return;
         let previous: any[];
         let merged: any[];
         installed = (...args) => {
            const native = original.apply(list, args);
            if (native === previous) return merged;
            previous = native;
            merged = [...native];
            const idOf = (row: any) => row.data?.content?.id;
            const first = merged.findIndex(row => idOf(row) === focal);
            if (first < 0) return merged;
            const Cell = merged[first].constructor;
            for (const [id, parent] of pairs) {
               if (!entities.selectHydrated(store.getState(), id)) continue;
               const current = merged.findIndex(row => idOf(row) === id);
               const parentIndex = merged.findIndex(row => idOf(row) === parent);
               const start = Math.max(first, parentIndex) + 1;
               const at = merged.findIndex((row, index) => index >= start && (row.id === '$footer' || (/^\d+$/.test(idOf(row)) && BigInt(idOf(row)) < BigInt(id))));
               const index = current >= 0 ? current : at < 0 ? merged.length : at;
               merged.splice(index, current >= 0 ? 1 : 0, new Cell(`tn-${id}`, { content: { id } }, () => react.createElement(replyCell.a6, {
                  tweetId: id, focalTweetId: focal, displayBlocked: true, withActions: true, withInlineMedia: true, withMuteConversation: true,
               }), true, merged[index]?.sortIndex ?? '0'));
            }
            if (action) {
               const end = merged.findIndex(row => /^(?:impressionPlaceholder-|header-)tweetdetailrelatedtweets-|^\$footer$/.test(row.id));
               merged.splice(end < 0 ? merged.length : end, 0, new Cell('tn-reply-page', null, () => react.createElement('button', { className: 'tn-reply-page', title: reason || undefined, onClick: action }, reason ? `${t('replies')} · ${label}` : label), false, '0'));
            }
            return merged;
         };
         list._getList = installed;
         list.forceUpdate();
      };
      void mount().catch(error => active && fail(xActionError('X · reply hydration', error).message));
      return () => {
         active = false;
         if (list._getList === installed) { list._getList = original; list.forceUpdate(); }
      };
   }, [list, targets, action, label, reason, attempt]);
   return null;
});

const expanded = new WeakSet<List>();

function foldDiscover(list: List) {
   const original = list._getList;
   const found = runtime();
   const react = moduleFromCatalog(found.load, found.catalog.react, 'React') as typeof React;
   let previous: any[] | undefined;
   let result: any[];
   list._getList = (...args) => {
      const rows = original.apply(list, args);
      if (previous === rows) return result;
      previous = rows;
      const heading = rows.find(row => row.id.startsWith('header-tweetdetailrelatedtweets-') && row.data?.type === 'ui_moduleHeader' && row.data.content?.header?.text);
      if (!heading) return result = rows;
      const module = heading.id.slice(7);
      const open = expanded.has(list);
      const toggle = () => { if (open) expanded.delete(list); else expanded.add(list); previous = undefined; list.forceUpdate(); };
      result = rows.filter(row => open || !row.id.startsWith(`${module}-`)).map(row => row === heading ? new heading.constructor(heading.id, heading.data, () => react.createElement('button', {
         type: 'button', className: 'tn-discover', 'aria-expanded': open, onClick: toggle,
      }, heading.data.content.header.text), heading.canBeAnchor, heading.sortIndex) : row);
      return result;
   };
   list.forceUpdate();
   return () => { list._getList = original; list.forceUpdate(); };
}

interface NativeEntities {
   fetchManyIfNeeded: (ids: string[]) => unknown;
   selectHydrated: (state: unknown, id: string) => unknown;
}

export function installNativeReplies(collapse: boolean, reveal: boolean) {
   let frame = 0;
   let current: List | undefined;
   let root: Root | undefined;
   let page: DrawerPage | undefined;
   let unfold: (() => void) | undefined;
   const stop = () => { root?.unmount(); page?.dispose(); unfold?.(); root = undefined; unfold = undefined; current = undefined; };
   const scan = () => {
      frame = 0;
      const id = location.pathname.match(/^\/(?:\w+|i\/web)\/status\/(\d+)\/?$/)?.[1];
      const list = id ? listFor(id) : undefined;
      if (list === current) return;
      stop();
      if (!list || !id) return;
      if (collapse) {
         try { unfold = foldDiscover(list); }
         catch { return; }
      }
      else expanded.delete(list);
      current = list;
      if (!reveal) return;
      page = createPage(id);
      root = createRoot(document.createElement('div'));
      root.render(<Controller list={list} page={page} />);
   };
   const schedule = () => { if (!frame) frame = requestAnimationFrame(scan); };
   const observer = new MutationObserver(schedule);
   observer.observe(document.body, { childList: true, subtree: true });
   window.addEventListener('popstate', schedule);
   schedule();
   return () => { observer.disconnect(); window.removeEventListener('popstate', schedule); cancelAnimationFrame(frame); stop(); };
}
