/**
 * 时间线自动播放来自 X 数据用量里的 videoAutoplay：Off、WiFiOnly、Always。
 * 读取和写回都走官方模块的 fetchDataUsageSettings / updateDataUsageSettings，不另拼 GraphQL。
 */

import { createReaxable, reaxel } from 'reaxes';
import { scriptDispatch, type ModuleLoad } from './runtime-catalog';
import { runtime } from './page-bridge';

export const VIDEO_AUTOPLAY = ['Off', 'WiFiOnly', 'Always'] as const;
export type VideoAutoplay = (typeof VIDEO_AUTOPLAY)[number];

export interface DataUsageApi {
   read: (state: unknown) => unknown;
   fetch: () => unknown;
   update: (value: VideoAutoplay) => unknown;
}

interface AutoplayState {
   status: 'idle' | 'ready' | 'missing';
   value: VideoAutoplay | null;
}

export function videoAutoplayValue(value: unknown): VideoAutoplay | null {
   return VIDEO_AUTOPLAY.find(item => item === value) ?? null;
}

function sourceOf(value: unknown): string {
   if (typeof value !== 'function') return '';
   try { return Function.prototype.toString.call(value); }
   catch { return ''; }
}

export function pickDataUsage(exported: unknown): DataUsageApi | null {
   if (!exported || typeof exported !== 'object') return null;
   const fns = Object.values(exported).filter((item): item is Function => typeof item === 'function');
   const read = fns.find(fn => {
      const source = sourceOf(fn);
      return source.includes('.videoAutoplay') && !source.includes('videoAutoplay:');
   });
   const update = fns.find(fn => {
      const source = sourceOf(fn);
      return source.includes('videoAutoplay:') && !source.includes('fetchDataUsageSettings');
   });
   const fetch = fns.find(fn => sourceOf(fn).includes('fetchDataUsageSettings'));
   if (!read || !update || !fetch) return null;
   return {
      read: read as DataUsageApi['read'],
      fetch: fetch as DataUsageApi['fetch'],
      update: update as DataUsageApi['update'],
   };
}

function findDataUsage(load: ModuleLoad): DataUsageApi | null {
   const cache = load.c ?? {};
   const hits: DataUsageApi[] = [];
   for (const id of Object.keys(cache)) {
      let exported: unknown;
      try { exported = cache[id]?.exports; }
      catch { continue; }
      const picked = pickDataUsage(exported);
      if (!picked) continue;
      hits.push(picked);
      if (hits.length > 1) return null;
   }
   return hits[0] ?? null;
}

let cachedBuild = '';
let cachedApi: DataUsageApi | null = null;

function dataUsage(): DataUsageApi | null {
   const found = runtime();
   if (cachedBuild === found.buildId) return cachedApi;
   cachedBuild = found.buildId;
   cachedApi = findDataUsage(found.load);
   return cachedApi;
}

export const reaxel_VideoAutoplay = reaxel(() => {
   const { store, setState } = createReaxable<AutoplayState>({ status: 'idle', value: null });
   let unsubscribe = () => {};

   const publish = (api: DataUsageApi, state: unknown) => {
      setState({ status: 'ready', value: videoAutoplayValue(api.read(state)) });
   };

   const load = async () => {
      try {
         const found = runtime();
         const api = dataUsage();
         if (!api) {
            setState({ status: 'missing', value: null });
            return;
         }
         if (videoAutoplayValue(api.read(found.store.getState())) === null) {
            await Promise.resolve(scriptDispatch(found.store, api.fetch()));
         }
         unsubscribe();
         unsubscribe = found.store.subscribe(() => publish(api, found.store.getState()));
         publish(api, found.store.getState());
      } catch {
         setState({ status: 'missing', value: null });
      }
   };

   const choose = async (value: VideoAutoplay) => {
      const found = runtime();
      const api = dataUsage();
      if (!api) return;
      setState({ status: 'ready', value });
      await Promise.resolve(scriptDispatch(found.store, api.update(value)));
      publish(api, found.store.getState());
   };

   return { store, load, choose };
});
