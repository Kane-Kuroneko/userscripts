import { useSyncExternalStore } from 'react';

export function createStore<State extends object>(initial: State) {
   const store = { ...initial };
   let snapshot = initial;
   const listeners = new Set<() => void>();
   const subscribe = (listener: () => void) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
   };
   const getSnapshot = () => snapshot;
   return {
      store,
      setState(patch: Partial<State>) {
         Object.assign(store, patch);
         snapshot = { ...store };
         listeners.forEach(listener => listener());
      },
      useStore: () => useSyncExternalStore(subscribe, getSnapshot),
   };
}
