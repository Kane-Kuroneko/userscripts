// 发版后模块号会变。这里只认构建哈希、操作名和方法名集合；对不上就停，不猜另一条路。

const CHUNK_KEY = 'webpackChunk_twitter_responsive_web';
const CONVERSATION_MARK = 'FETCH_PERMALINK_CONVERSATION_GRAPHQL';
const USER_METHODS = ['block', 'unblock', 'follow', 'select', 'fetchOneIfNeeded', 'selectViewerUser'] as const;
const ENTITY_METHODS = ['like', 'unlike', 'bookmark', 'retweet', 'fetchOneIfNeeded', 'selectHydrated'] as const;
const MARK_LIMIT = 50;

export interface ModuleLoad {
   (id: number | string): any;
   c?: Record<string, { exports?: unknown } | undefined>;
}

export interface OperationRef {
   id: string;
   slot: string;
   queryId: string;
   operationType?: string;
   metadata?: { featureSwitches?: string[]; fieldToggles?: string[] };
}

export interface ModuleRef {
   id: string;
   slot: string;
}

export interface Catalog {
   buildId: string;
   moduleCount: number;
   operations: Map<string, OperationRef>;
   users?: ModuleRef;
   entities?: ModuleRef;
   conversation?: ModuleRef;
   react?: ModuleRef;
   renderer?: ModuleRef;
   menu?: ModuleRef;
   pinned?: ModuleRef;
   activeCreator?: ModuleRef;
   nsfw?: ModuleRef;
   communityAuthority?: ModuleRef;
   communityRole?: ModuleRef;
   replyCell?: ModuleRef;
   knownFollowers?: ModuleRef;
   ambiguous: string[];
   cacheSnapshot: Map<string, unknown>;
}

export interface ChunkHook {
   late: boolean;
   chunks: unknown[];
   require?: ModuleLoad;
}

export interface CallMark {
   origin: 'script' | 'official';
   name?: string;
}

export const SCRIPT_ORIGIN = Symbol('twitter-ninja-script-origin');

const catalogs = new Map<string, Catalog>();
const originals = new WeakMap<Function, Function>();
const marks: CallMark[] = [];
let depth = 0;

export function resetRuntimeCatalog() {
   catalogs.clear();
   marks.length = 0;
   depth = 0;
}

export function readBuildId(input: { scriptUrls?: readonly string[]; sentryRelease?: unknown }): string | null {
   const main = input.scriptUrls
      ?.map(url => /\/main\.([a-f0-9]{8,})\.js(?:$|\?)/.exec(url)?.[1])
      .find((hash): hash is string => !!hash);
   if (!main) return null;
   const sentry = typeof input.sentryRelease === 'string' && /^[a-f0-9]{20,}$/.test(input.sentryRelease)
      ? input.sentryRelease
      : '';
   return sentry ? `${main}:${sentry}` : main;
}

export function catalogForBuild(buildId: string, load: ModuleLoad): Catalog {
   if (!buildId) throw Error('X build id unavailable');
   const cache = load.c ?? {};
   const moduleCount = Object.keys(cache).length;
   const cached = catalogs.get(buildId);
   if (cached && cached.moduleCount === moduleCount && sameCache(cached.cacheSnapshot, cache)) return cached;
   const catalog = scanCatalog(load);
   catalog.buildId = buildId;
   catalogs.set(buildId, catalog);
   return catalog;
}

export function scanCatalog(load: ModuleLoad): Catalog {
   const cache = load.c ?? {};
   const operationOwners = new Map<string, Map<string, OperationRef>>();
   const roles = new Map<string, Set<string>>();
   const roleRefs = new Map<string, ModuleRef>();

   const recordRole = (role: string, id: string, slot: string) => {
      const ids = roles.get(role) ?? new Set<string>();
      ids.add(`${id}:${slot}`);
      roles.set(role, ids);
      roleRefs.set(`${id}:${slot}`, { id, slot });
   };

   for (const id of Object.keys(cache)) {
      const exported = readExports(cache[id]);
      for (const [slot, value] of exportValues(exported)) {
         const operation = operationRecord(value);
         if (!operation) continue;
         const owners = operationOwners.get(operation.name) ?? new Map<string, OperationRef>();
         owners.set(`${id}:${slot}`, {
            id,
            slot,
            queryId: operation.queryId,
            operationType: operation.operationType,
            ...(operation.metadata ? { metadata: operation.metadata } : {}),
         });
         operationOwners.set(operation.name, owners);
      }
      for (const [slot, value] of exportValues(exported)) {
         if (isObject(value) && hasMethods(value, USER_METHODS)) recordRole('users', id, slot);
         if (isObject(value) && hasMethods(value, ENTITY_METHODS)) recordRole('entities', id, slot);
         if (isObject(value) && hasMethods(value, ['createElement', 'createContext'])) recordRole('react', id, slot);
         if (isObject(value) && hasMethods(value, ['createRoot'])) recordRole('renderer', id, slot);
         if (isObject(value) && hasMethods(value, ['bo'])) recordRole('pinned', id, slot);
         if (isObject(value) && hasMethods(value, ['Fm'])) recordRole('activeCreator', id, slot);
         if (isObject(value) && hasMethods(value, ['eN'])) recordRole('nsfw', id, slot);
         if (isObject(value) && hasMethods(value, ['Y9'])) recordRole('communityAuthority', id, slot);
         if (isObject(value) && hasMethods(value, ['hz'])) recordRole('communityRole', id, slot);
         if (isReplyCell(value)) recordRole('replyCell', id, slot);
         if (isKnownFollowersModule(value)) recordRole('knownFollowers', id, slot);
      }
      for (const [slot, value] of exportValues(exported)) {
         if (isConversationFactory(value)) recordRole('conversation', id, slot);
         if (isMenuComponent(value)) recordRole('menu', id, slot);
      }
   }

   const operations = new Map<string, OperationRef>();
   const ambiguous: string[] = [];
   for (const [name, owners] of operationOwners) {
      if (owners.size !== 1) {
         ambiguous.push(`operation:${name}`);
         continue;
      }
      operations.set(name, [...owners.values()][0]);
   }

   const users = soleRef(roles.get('users'), 'users', ambiguous, roleRefs);
   const entities = soleRef(roles.get('entities'), 'entities', ambiguous, roleRefs);
   if (users && entities && users.id === entities.id && users.slot === entities.slot) {
      ambiguous.push('users', 'entities');
   }
   const getRole = (role: string) => soleRef(roles.get(role), role, ambiguous, roleRefs);
   return {
      buildId: '',
      moduleCount: Object.keys(cache).length,
      operations,
      users: users && entities && users.id === entities.id && users.slot === entities.slot ? undefined : users,
      entities: users && entities && users.id === entities.id && users.slot === entities.slot ? undefined : entities,
      conversation: getRole('conversation'),
      react: getRole('react'),
      renderer: getRole('renderer'),
      menu: getRole('menu'),
      pinned: optionalRef(roles.get('pinned'), roleRefs),
      activeCreator: optionalRef(roles.get('activeCreator'), roleRefs),
      nsfw: optionalRef(roles.get('nsfw'), roleRefs),
      communityAuthority: optionalRef(roles.get('communityAuthority'), roleRefs),
      communityRole: optionalRef(roles.get('communityRole'), roleRefs),
      replyCell: optionalRef(roles.get('replyCell'), roleRefs),
      knownFollowers: getRole('knownFollowers'),
      ambiguous,
      cacheSnapshot: new Map(Object.keys(cache).map(id => [id, cache[id]?.exports])),
   };
}

export function operationModule(catalog: Catalog, name: string): OperationRef {
   if (catalog.ambiguous.includes(`operation:${name}`)) throw Error(`X operation unavailable: ${name}`);
   const found = catalog.operations.get(name);
   if (!found) throw Error(`X operation unavailable: ${name}`);
   return found;
}

export function moduleFromCatalog(load: ModuleLoad, ref: ModuleRef | undefined, role: string) {
   if (!ref) throw Error(`X ${role} unavailable`);
   const exported = load(/^[0-9]+$/.test(ref.id) ? Number(ref.id) : ref.id);
   if (ref.slot === 'root') return exported;
   return field(exported, ref.slot);
}

export function isConversationFactory(value: unknown): value is (options: Record<string, unknown>) => unknown {
   if (typeof value !== 'function') return false;
   let source = '';
   try { source = Function.prototype.toString.call(value); }
   catch { return false; }
   return source.includes(CONVERSATION_MARK) && source.includes('fetchTweetDetail');
}

function isMenuComponent(value: unknown): value is Function {
   if (typeof value !== 'function') return false;
   let source = '';
   try { source = Function.prototype.toString.call(value); }
   catch { return false; }
   const markers = ['withMuteConversation', 'withViewHiddenReplies', 'withHideReply', 'withAddContentDisclosure', 'withChangeConversationControls', 'data-testid', 'caret'];
   return markers.filter(marker => source.includes(marker)).length >= 2;
}

function isReplyCell(value: unknown) {
   if (!isObject(value) || typeof field(value, 'a6') !== 'function') return false;
   let source = '';
   try { source = Function.prototype.toString.call(field(value, 'a6')); }
   catch { return false; }
   return source.includes('displayBlocked') && source.includes('tweetId');
}

function isKnownFollowersModule(value: unknown) {
   if (!isObject(value)) return false;
   return Object.values(value).some(item => {
      if (typeof item !== 'function') return false;
      let source = '';
      try { source = Function.prototype.toString.call(item); }
      catch { return false; }
      return source.includes('FETCH_KNOWN_FOLLOWERS') && source.includes('fetchFollowersYouFollow');
   });
}

export function factoryFromCatalog(load: ModuleLoad, catalog: Catalog) {
   if (!catalog.conversation || catalog.ambiguous.includes('conversation')) throw Error('X conversation timeline unavailable');
   const factory = moduleFromCatalog(load, catalog.conversation, 'conversation');
   if (!factory) throw Error('X conversation timeline unavailable');
   return factory;
}

export function installChunkHook(target: object, key = CHUNK_KEY): ChunkHook {
   const hook: ChunkHook = { late: false, chunks: [] };
   const arrays = new WeakSet<object>();
   const attach = (value: unknown) => {
      if (!Array.isArray(value) || arrays.has(value)) return value;
      const chunks = value as unknown[];
      const previous = Object.getOwnPropertyDescriptor(chunks, 'push');
      let installed = typeof previous?.value === 'function' && previous.value !== Array.prototype.push
         ? previous.value as (chunk: unknown) => unknown
         : undefined;
      let active = false;
      const intercept = (chunk: unknown) => {
         if (active) return Array.prototype.push.call(chunks, chunk);
         active = true;
         try {
            patchFactories(chunk, hook);
            return installed ? installed(chunk) : Array.prototype.push.call(chunks, chunk);
         } finally {
            active = false;
         }
      };
      try {
         Object.defineProperty(chunks, 'push', {
            configurable: true,
            enumerable: true,
            get() { return intercept; },
            set(value: unknown) {
               installed = typeof value === 'function' && value !== intercept
                  ? value as (chunk: unknown) => unknown
                  : undefined;
            },
         });
      } catch {
         return value;
      }
      arrays.add(chunks);
      hook.chunks = chunks;
      return chunks;
   };
   const initial = Reflect.get(target, key);
   hook.late = initial !== undefined;
   attach(initial ?? []);
   try {
      Object.defineProperty(target, key, {
         configurable: true,
         enumerable: true,
         get() { return hook.chunks; },
         set(value: unknown) {
            hook.late = true;
            attach(value);
         },
      });
   } catch {
      hook.late = true;
   }
   return hook;
}

export function selfCheckChunkHook() {
   const host: Record<string, unknown> = {};
   const hook = installChunkHook(host);
   const chunks = host[CHUNK_KEY] as { push: (chunk: unknown) => unknown; length: number };
   let parentCalls = 0;
   const require = Object.assign(
      function requireModule() { return undefined; },
      { c: {} as Record<string, { exports?: unknown }> },
   );
   const install = (parentPush: ((data: unknown) => unknown) | 0, data: { 1: Record<string, Function> }) => {
      for (const id of Object.keys(data[1])) {
         const module = { exports: {} as Record<string, unknown> };
         data[1][id](module, module.exports, require);
         require.c[id] = module;
      }
      if (typeof parentPush === 'function') {
         parentCalls += 1;
         parentPush(data);
      }
   };
   const nativePush = chunks.push.bind(chunks);
   chunks.push = install.bind(null, nativePush) as (chunk: unknown) => unknown;
   chunks.push([[1], {
      7(module: { exports: Record<string, unknown> }) {
         module.exports.operationName = 'TweetDetail';
         module.exports.queryId = 'hidden-query';
         module.exports.operationType = 'query';
      },
   }]);
   const catalog = hook.require ? scanCatalog(hook.require) : undefined;
   return {
      late: hook.late,
      captured: !!hook.require,
      parentCalls,
      length: chunks.length,
      operationId: catalog?.operations.get('TweetDetail')?.id,
   };
}

export function scriptDepth() {
   return depth;
}

export function currentOrigin(): CallMark['origin'] {
   return depth > 0 ? 'script' : 'official';
}

export function runAsScript<T>(fn: () => T): T {
   depth += 1;
   let asyncResult = false;
   try {
      const result = fn();
      const promise = asPromise(result);
      if (!promise) return result;
      asyncResult = true;
      return promise.finally(() => { depth -= 1; }) as T;
   } finally {
      if (!asyncResult) depth -= 1;
   }
}

export function scriptDispatch(store: { dispatch: (action: unknown) => unknown }, action: unknown) {
   return runAsScript(() => store.dispatch(action));
}

export function markScriptOperation<T extends Record<string, unknown>>(operation: T): T {
   Object.defineProperty(operation, SCRIPT_ORIGIN, { configurable: true, value: true });
   return operation;
}

export function takeCallMarks(): CallMark[] {
   const copy = marks.splice(0, marks.length);
   return copy;
}

export function readApiClient(store: { dispatch: (action: unknown) => unknown }) {
   let extra: { api?: { apiClient?: { graphQL?: unknown } } } | undefined;
   try { extra = store.dispatch((_: unknown, __: unknown, bag: typeof extra) => bag) as typeof extra; }
   catch { extra = undefined; }
   const client = extra?.api?.apiClient;
   if (!client || typeof client.graphQL !== 'function') throw Error('X api client unavailable');
   return client as { graphQL: (operation: Record<string, unknown>, ...rest: unknown[]) => unknown };
}

export function wrapGraphQL<T extends { graphQL: (operation: Record<string, unknown>, ...rest: unknown[]) => unknown }>(client: T): T {
   const current = client.graphQL;
   if (originals.has(current)) return client;
   function graphQL(this: unknown, operation: Record<string, unknown> = {}, ...rest: unknown[]) {
      noteCall(
         (operation as Record<PropertyKey, unknown>)[SCRIPT_ORIGIN] === true ? 'script' : currentOrigin(),
         typeof operation.operationName === 'string' ? operation.operationName : undefined,
      );
      return current.call(this, operation, ...rest);
   }
   originals.set(graphQL, current);
   client.graphQL = graphQL as T['graphQL'];
   return client;
}

export function unwrapGraphQL(client: { graphQL: Function }) {
   const original = originalGraphQL(client.graphQL);
   if (original !== client.graphQL) client.graphQL = original as typeof client.graphQL;
}

function asPromise(value: unknown): Promise<unknown> | undefined {
   if (!value || typeof (value as { then?: unknown }).then !== 'function') return undefined;
   return Promise.resolve(value);
}

function noteCall(origin: CallMark['origin'], name?: string) {
   if (marks.length >= MARK_LIMIT) marks.shift();
   marks.push({ origin, name });
}

function originalGraphQL(fn: Function): Function {
   let current = fn;
   const seen = new Set<Function>();
   while (originals.has(current) && !seen.has(current)) {
      seen.add(current);
      current = originals.get(current)!;
   }
   return current;
}

function soleRef(ids: Set<string> | undefined, role: string, ambiguous: string[], refs: Map<string, ModuleRef>) {
   if (!ids || ids.size === 0) return undefined;
   if (ids.size > 1) {
      ambiguous.push(role);
      return undefined;
   }
   return refs.get([...ids][0]);
}

function optionalRef(ids: Set<string> | undefined, refs: Map<string, ModuleRef>) {
   if (!ids || ids.size !== 1) return undefined;
   return refs.get([...ids][0]);
}

function sameCache(snapshot: Map<string, unknown>, cache: Record<string, { exports?: unknown } | undefined>) {
   const ids = Object.keys(cache);
   if (snapshot.size !== ids.length) return false;
   return ids.every(id => snapshot.has(id) && snapshot.get(id) === cache[id]?.exports);
}

function readExports(mod: { exports?: unknown } | undefined) {
   try { return mod?.exports; }
   catch { return undefined; }
}

function field(value: unknown, key: string) {
   if (!value || (typeof value !== 'object' && typeof value !== 'function')) return undefined;
   try { return (value as Record<string, unknown>)[key]; }
   catch { return undefined; }
}

function isObject(value: unknown): value is object {
   return value !== null && typeof value === 'object';
}

function operationRecord(value: unknown): { name: string; queryId: string; operationType?: string; metadata?: { featureSwitches?: string[]; fieldToggles?: string[] } } | undefined {
   if (!value || (typeof value !== 'object' && typeof value !== 'function')) return undefined;
   const record = value as Record<string, unknown>;
   if (typeof record.operationName !== 'string') return undefined;
   if (typeof record.operationName !== 'string' || typeof record.queryId !== 'string' || !record.queryId) return undefined;
   const metadata = isObject(record.metadata) ? record.metadata as Record<string, unknown> : undefined;
   return {
      name: record.operationName,
      queryId: record.queryId,
      operationType: typeof record.operationType === 'string' ? record.operationType : undefined,
      metadata: metadata ? {
            ...(Array.isArray(metadata.featureSwitches)
               ? { featureSwitches: metadata.featureSwitches.filter((item): item is string => typeof item === 'string') }
               : {}),
            ...(Array.isArray(metadata.fieldToggles)
               ? { fieldToggles: metadata.fieldToggles.filter((item): item is string => typeof item === 'string') }
               : {}),
         }
         : undefined,
   };
}

function exportValues(value: unknown): [string, unknown][] {
   const values: [string, unknown][] = [];
   const seen = new Set<object>();
   for (const [slot, item] of [
      ['root', value],
      ['default', field(value, 'default')],
      ['A', field(value, 'A')],
      ['Ay', field(value, 'Ay')],
   ] as [string, unknown][]) {
      if (item === null || (typeof item !== 'object' && typeof item !== 'function')) {
         if (item !== undefined) values.push([slot, item]);
         continue;
      }
      if (seen.has(item)) continue;
      seen.add(item);
      values.push([slot, item]);
   }
   return values;
}

function hasMethods(bag: object, names: readonly string[]) {
   const record = bag as Record<string, unknown>;
   return names.every(name => {
      try { return typeof record[name] === 'function'; }
      catch { return false; }
   });
}

function patchFactories(chunk: unknown, hook: ChunkHook) {
   if (!Array.isArray(chunk)) return;
   const modules = chunk[1];
   if (!modules || typeof modules !== 'object') return;
   for (const id of Object.keys(modules as object)) {
      const factory = (modules as Record<string, unknown>)[id];
      if (typeof factory !== 'function' || originals.has(factory)) continue;
      const wrapped = function(this: unknown, module: { exports?: unknown }, exports: unknown, require: ModuleLoad) {
         const result = factory.call(this, module, exports, require);
         if (!hook.require && typeof require === 'function' && require.c) hook.require = require;
         return result;
      };
      originals.set(wrapped, factory);
      (modules as Record<string, unknown>)[id] = wrapped;
   }
}
