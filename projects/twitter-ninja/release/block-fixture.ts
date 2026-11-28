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
            if ((await result.json()).id_str !== id) this.publish(id, previous);
         };
      },
      select(_: unknown, id: string) { return users.has(id) ? { id_str: id, blocking: users.get(id) } : undefined; },
      fetchOneIfNeeded(id: string) { return () => this.publish(id, false); },
      block(id: string) { return this.action(id, true); },
      unblock(id: string) { return this.action(id, false); },
   };
   const store = {
      dispatch(run: () => unknown) { return run(); }, getState() { return users; },
      subscribe(notify: () => void) { listeners.add(notify); return () => listeners.delete(notify); },
   };
   Object.assign(main, { '__reactFiber$fixture': { type: { $$typeof: Symbol.for('react.context'), Provider: {} }, memoizedProps: { value: { store } } } });
   const chunks: unknown[] = [];
   chunks.push = (...entries: any[]) => {
      for (const entry of entries) entry[2]((id: number) => id === 41738 ? { Ay: entities } : undefined);
      return entries.length;
   };
   Object.assign(window, { webpackChunk_twitter_responsive_web: chunks });
}
