import React, { useEffect, useMemo, useRef } from 'react';
import { createReaxable } from 'reaxes';
import { reaxper } from 'reaxes-react';
import { parseReplySearch, type ParsedReply } from '../../core/tweet-parser';
import { runtime } from '../../platform/x/page-bridge';
import { markScriptOperation, operationModule, runAsScript } from '../../platform/x/runtime-catalog';
import { xActionError } from '../../platform/x/block-actions';
import { canRevealReplies, reaxel_Settings, searchGate } from '../../state/settings';

function searchPages(id: string, viewer: string) {
   const { store, setState } = createReaxable({ replies: [] as ParsedReply[], cursor: '', loading: false, error: '', started: false });
   const seen = new Set<string>();
   const load = async () => {
      if (store.loading || !reaxel_Settings.store.showBlockedMutedReplies || !canRevealReplies() || searchGate.viewer !== viewer) return;
      const cursor = store.cursor;
      setState({ loading: true, started: true, error: '' });
      try {
         const found = runtime();
         const operation = operationModule(found.catalog, 'SearchTimeline');
         const data = await runAsScript(() => found.client.graphQL(markScriptOperation({
            operationName: 'SearchTimeline',
            operationType: operation.operationType ?? 'query',
            queryId: operation.queryId,
         }), { rawQuery: `conversation_id:${id}`, count: 40, product: 'Latest', querySource: 'typed_query', ...(cursor && { cursor }) }, (errors: unknown[]) => Boolean(errors?.length)));
         const { replies, next } = parseReplySearch(data, id);
         seen.add(cursor);
         setState({ replies: mergeReplies(store.replies, replies), cursor: seen.has(next) ? '' : next });
      } catch (error) { setState({ error: xActionError('SearchTimeline', error).message }); }
      finally { setState({ loading: false }); }
   };
   return { store, load };
}

const cache = new Map<string, { search: ReturnType<typeof searchPages>; at: number }>();

export function useReplySearch(id: string, active = true) {
   const viewer = active && id && reaxel_Settings.store.showBlockedMutedReplies && canRevealReplies() ? searchGate.viewer : '';
   const search = useMemo(() => {
      if (!viewer || !/^\d+$/.test(id)) return;
      const now = Date.now();
      for (const [key, item] of cache) if (now - item.at > 60000 && !item.search.store.loading) cache.delete(key);
      const key = `${viewer}:${id}`;
      if (!cache.has(key)) cache.set(key, { search: searchPages(id, viewer), at: now });
      return cache.get(key)!.search;
   }, [id, viewer]);
   useEffect(() => { if (search && !search.store.started) void search.load(); }, [search]);
   return search;
}

export function mergeReplies(detail: ParsedReply[], search: ParsedReply[] = []) {
   const ids = new Set(detail.map(reply => reply.id));
   const merged = [...detail];
   for (const reply of search) if (!ids.has(reply.id)) { ids.add(reply.id); merged.push(reply); }
   return merged;
}

export const SearchStatus = reaxper(({ search }: { search: ReturnType<typeof useReplySearch> }) => {
   const end = useRef<HTMLDivElement>(null);
   const cursor = search?.store.cursor;
   const failed = search?.store.error;
   useEffect(() => {
      const node = end.current;
      if (!node || !cursor || !search || failed) return;
      const observer = new IntersectionObserver(([entry]) => {
         if (entry.isIntersecting) { observer.disconnect(); void search.load(); }
      }, { root: node.closest('.tn-drawer-content') });
      observer.observe(node);
      return () => observer.disconnect();
   }, [search, cursor, failed]);
   if (failed) return null;
   return cursor ? <div ref={end} aria-hidden="true" style={{ height: 1 }} /> : null;
});
