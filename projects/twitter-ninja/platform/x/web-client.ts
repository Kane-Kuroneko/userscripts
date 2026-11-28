interface Store {
   dispatch: (read: (dispatch: unknown, getState: unknown, extra?: { api?: { apiClient?: object } }) => object | undefined) => object | undefined;
}

interface Owner {
   return?: Owner;
   memoizedProps?: { value?: { store?: Store } };
}

export function getPageClient<Client extends object>(method: keyof Client): Client | undefined {
   const seen = new Set<Store>();
   for (const button of Array.from(document.querySelectorAll('article[data-testid="tweet"] button[data-testid]'))) {
      if (button.closest('#twitter-ninja-root')) continue;
      const key = Object.keys(button).find(name => name.startsWith('__reactFiber$'));
      if (!key) continue;
      let owner: Owner | undefined = Reflect.get(button, key);
      while (owner) {
         const store = owner.memoizedProps?.value?.store;
         if (store && typeof store.dispatch === 'function' && !seen.has(store)) {
            seen.add(store);
            const client = store.dispatch((_dispatch, _getState, extra) => extra?.api?.apiClient);
            if (client && typeof Reflect.get(client, method) === 'function') return client as Client;
         }
         owner = owner.return;
      }
   }
}
