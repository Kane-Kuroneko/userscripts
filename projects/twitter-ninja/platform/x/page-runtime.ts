import type React from 'react';

type Load = (id: number) => any;
let loader: Load | undefined;

export function pageModules(): Load {
   if (!loader) {
      const page = typeof unsafeWindow === 'undefined' ? document.defaultView : unsafeWindow;
      const chunks = page && Reflect.get(page, 'webpackChunk_twitter_responsive_web');
      if (Array.isArray(chunks)) chunks.push([[`tn-runtime-${crypto.randomUUID()}`], {}, (load: Load) => { loader = load; }]);
   }
   if (!loader) throw Error('X page runtime unavailable');
   return loader;
}

interface Owner {
   type?: { $$typeof?: symbol; Provider?: React.Provider<unknown> };
   memoizedProps?: { value?: any };
   return?: Owner;
}

export function pageContext() {
   const source = document.querySelector('#react-root main') ?? document.querySelector('main');
   const key = source && Object.keys(source).find(name => name.startsWith('__reactFiber$'));
   let owner: Owner | undefined = source && key ? Reflect.get(source, key) : undefined;
   const providers = new Map<React.Provider<unknown>, unknown>();
   let store;
   while (owner) {
      const type = owner.type;
      if (type?.$$typeof === Symbol.for('react.context') && type.Provider && !providers.has(type.Provider)) {
         const value = owner.memoizedProps?.value;
         providers.set(type.Provider, value);
         if (!store && typeof value?.store?.getState === 'function') store = value.store;
      }
      owner = owner.return;
   }
   if (!store) throw Error('X page context unavailable');
   return { providers, store };
}
