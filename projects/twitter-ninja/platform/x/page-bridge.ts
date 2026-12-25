import { pageContext, pageModules } from './page-runtime';
import {
   catalogForBuild,
   installChunkHook,
   readBuildId,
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

function resolveModules() {
   const buildId = currentBuildId() ?? `page:${location.origin}`;
   const load = moduleLoad();
   const catalog = catalogForBuild(buildId, load);
   return { buildId, load, catalog };
}

// 一批回复同步渲染时只遍历一次资源和模块清单。每次仍从当前页面获取 store。
let renderModules: ReturnType<typeof resolveModules> | undefined;

export function runtime() {
   if (!renderModules) {
      renderModules = resolveModules();
      queueMicrotask(() => { renderModules = undefined; });
   }
   return { ...renderModules, store: pageContext().store };
}

export type PageRuntime = ReturnType<typeof runtime>;

export function assertCatalogReady(catalog: Catalog) {
   if (!catalog.conversation || catalog.ambiguous.includes('conversation')) throw Error('X conversation timeline unavailable');
   if (!catalog.users || catalog.ambiguous.includes('users')) throw Error('X block actions unavailable');
   if (!catalog.entities || catalog.ambiguous.includes('entities')) throw Error('X entity actions unavailable');
}
