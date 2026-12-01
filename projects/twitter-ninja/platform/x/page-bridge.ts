import { pageContext, pageModules } from './page-runtime';
import {
   catalogForBuild,
   installChunkHook,
   readApiClient,
   readBuildId,
   unwrapGraphQL,
   wrapGraphQL,
   type Catalog,
   type ChunkHook,
   type ModuleLoad,
} from './runtime-catalog';

let hook: ChunkHook | undefined;

function pageWindow(): Record<string, unknown> & { SENTRY_RELEASE?: { id?: unknown } } {
   const page = typeof unsafeWindow === 'undefined' ? window : unsafeWindow;
   return page as unknown as Record<string, unknown> & { SENTRY_RELEASE?: { id?: unknown } };
}

export function installPageHook() {
   try { hook = installChunkHook(pageWindow()); }
   catch (error) { console.warn('[Twitter Ninja] chunk hook skipped', error); }
}

export function currentBuildId() {
   const page = pageWindow();
   const scripts = Array.from(document.scripts).map(script => script.src);
   const resources = performance.getEntriesByType('resource').map(entry => entry.name);
   return readBuildId({
      scriptUrls: [...scripts, ...resources],
      sentryRelease: page.SENTRY_RELEASE?.id,
   });
}

export function moduleLoad(): ModuleLoad {
   if (hook?.require) return hook.require;
   const load = pageModules() as ModuleLoad;
   if (typeof load !== 'function' || !load.c) throw Error('X module cache unavailable');
   return load;
}

export function runtime() {
   const buildId = currentBuildId() ?? `page:${location.origin}`;
   const load = moduleLoad();
   const catalog = catalogForBuild(buildId, load);
   const context = pageContext();
   let store = context.store;
   let client;
   let lastError: unknown;
   for (const candidate of context.stores) {
      try {
         client = readApiClient(candidate);
         store = candidate;
         break;
      } catch (error) {
         lastError = error;
      }
   }
   if (!client) throw lastError instanceof Error ? lastError : Error('X api client unavailable');
   wrapGraphQL(client);
   return { buildId, load, catalog, store, client };
}

export function releaseRuntimeClient() {
   const { stores } = pageContext();
   for (const store of stores) {
      try { unwrapGraphQL(readApiClient(store)); }
      catch { /* another React context may own the active client */ }
   }
}

export type PageRuntime = ReturnType<typeof runtime>;

export function assertCatalogReady(catalog: Catalog) {
   if (!catalog.conversation || catalog.ambiguous.includes('conversation')) throw Error('X conversation timeline unavailable');
   if (!catalog.users || catalog.ambiguous.includes('users')) throw Error('X block actions unavailable');
   if (!catalog.entities || catalog.ambiguous.includes('entities')) throw Error('X entity actions unavailable');
}
