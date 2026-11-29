export function installBlockFixture() {
   const main = document.createElement('main');
   document.body.append(main);
   const users = new Map<string, boolean>();
   const listeners = new Set<() => void>();
   const entities = {
      publish(id: string, value: boolean) {
         users.set(id, value);
         listeners.forEach(notify => notify());
      },
      action(id: string, blocked: boolean) {
         return async () => {
            const previous = users.get(id) ?? false;
            this.publish(id, blocked);
            const result = await fetch(`/i/api/1.1/blocks/${blocked ? 'create' : 'destroy'}.json`, { method: 'POST', body: new URLSearchParams({ user_id: id }) });
            const data = await result.json();
            if (!result.ok || data.id_str !== id) this.publish(id, previous);
            if (!result.ok) throw { status: result.status, errors: data.errors };
         };
      },
      select(_: unknown, id: string) { return users.has(id) ? { id_str: id, blocking: users.get(id) } : undefined; },
      fetchOneIfNeeded(id: string) { return () => this.publish(id, false); },
      block(id: string) { return this.action(id, true); },
      unblock(id: string) { return this.action(id, false); },
   };
   const store = {
      dispatch(run: Function) { return run(null, null, { api: { apiClient: {
         async graphQL(operation: { operationName: string }, variables: object) {
            const response = await fetch(`/fixture/${operation.operationName}?${new URLSearchParams({ variables: JSON.stringify(variables) })}`);
            return response.json();
         },
      } } }); }, getState() { return users; },
      subscribe(notify: () => void) { listeners.add(notify); return () => listeners.delete(notify); },
   };
   main.addEventListener('fixture-native-block', event => entities.publish('456', (event as CustomEvent<boolean>).detail));
   const page = window as unknown as { React: typeof import('react'); ReactDOM: typeof import('react-dom/client') };
   let context: import('react').Context<null>;
   Object.assign(main, { '__reactFiber$fixture': { type: { $$typeof: Symbol.for('react.context'), get Provider() { return (context ??= page.React.createContext(null)).Provider; } }, memoizedProps: { value: { store } } } });
   const cached = new Set(['100']);
   const tweetEntities = {
      fetchManyIfNeeded(ids: string[]) { return () => ids.forEach(id => cached.add(id)); },
      selectHydrated(_: unknown, id: string) {
         return cached.has(id) ? { id_str: id, user: { id_str: id === '100' ? '42' : '456' }, conversation_id_str: id === '100' ? id : '99' } : undefined;
      },
      fetchOneIfNeeded(id: string) {
         return async () => {
            main.dataset.menuFetches = (main.dataset.menuFetches ?? '') + id + ';';
            await new Promise(resolve => main.addEventListener('release-menu', resolve, { once: true }));
            cached.add(id);
         };
      },
   };
   const menuModule = {
      A({ tweet }: { tweet: { id_str: string } }) {
         return page.React.createElement('button', {
            'data-testid': 'caret', onClick() { main.dataset.menuClicks = (main.dataset.menuClicks ?? '') + tweet.id_str + ';'; },
         }, 'More');
      },
   };
   const chunks: unknown[] = [];
   chunks.push = (...entries: any[]) => {
      for (const entry of entries) entry[2]((id: number) => ({
         808098: { operationName: 'SearchTimeline' },
         902873: { a6({ tweetId, displayBlocked }: { tweetId: string; displayBlocked: boolean }) { return displayBlocked && page.React.createElement('article', { 'data-testid': 'tweet' }, `row-${tweetId}`); } },
         41738: { Ay: entities }, 174394: page.React, 267288: page.ReactDOM, 432623: menuModule, 140401: { A: tweetEntities },
         553842: { bo() { return false; } }, 704098: { Fm() { return false; } }, 314896: { eN() { return false; } }, 880611: { Y9() { return false; } }, 730518: { hz() { return null; } },
      })[id]);
      return entries.length;
   };
   Object.assign(window, { webpackChunk_twitter_responsive_web: chunks });
}
