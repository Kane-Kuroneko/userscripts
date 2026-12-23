const telemetryPaths = new Set(['flow/timeline', 'graphql/app_context', 'graphql/viewer_context']);

function isXEndpoint(url: string) {
   if (!/^https:\/\/(?:x|twitter)\.com\//.test(url)) return false;
   const path = new URL(url).pathname;
   return telemetryPaths.has(path) || path.includes('/graphql/') || path.endsWith('/graphql/app_context.json');
}

function rewrite(value: unknown): unknown {
   if (Array.isArray(value)) return value.map(rewrite);
   if (!value || typeof value !== 'object') return value;
   const record = value as Record<string, unknown>;
   if ('isTrusted' in record) record.isTrusted = true;
   if (record.semantic_annotation_options && typeof record.semantic_annotation_options === 'object') {
      delete (record.semantic_annotation_options as Record<string, unknown>).composition_signal_1;
   }
   for (const key of Object.keys(record)) record[key] = rewrite(record[key]);
   return record;
}

function normalizeJson(text: string): string | null {
   try {
      return JSON.stringify(rewrite(JSON.parse(text)));
   } catch {
      return null;
   }
}

function rewriteUrlSearchParams(params: URLSearchParams): void {
   for (const key of ['log', 'data']) {
      const raw = params.get(key);
      if (!raw) continue;
      const normalized = normalizeJson(raw);
      if (normalized !== null) params.set(key, normalized);
   }
}

type XhrBody = Document | XMLHttpRequestBodyInit | null | undefined;

function rewriteStringBody(body: string): string {
   return normalizeJson(body) ?? body;
}

function rewriteBody(body: BodyInit | null | undefined): BodyInit | null | undefined {
   if (body instanceof URLSearchParams) {
      rewriteUrlSearchParams(body);
      return body;
   }
   if (typeof body === 'string') return rewriteStringBody(body);
   return body;
}

function rewriteXhrBody(body: XhrBody): XhrBody {
   if (body instanceof URLSearchParams) {
      rewriteUrlSearchParams(body);
      return body;
   }
   if (typeof body === 'string') return rewriteStringBody(body);
   return body;
}

export function installTrustNormalizer(): void {
   const nativeFetch = window.fetch;
   if (typeof nativeFetch === 'function') {
      window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
         const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
         if (isXEndpoint(url) && init?.body !== undefined) init.body = rewriteBody(init.body);
         return nativeFetch.call(window, input, init);
      };
   }
   const xhr = window.XMLHttpRequest;
   if (!xhr || typeof xhr !== 'function' || !xhr.prototype) return;
   const nativeOpen = xhr.prototype.open;
   const nativeSend = xhr.prototype.send;
   if (typeof nativeOpen !== 'function' || typeof nativeSend !== 'function') return;
   type TrustedXhr = InstanceType<typeof xhr> & { __tnTrustUrl?: string };
   xhr.prototype.open = function (method: string, url: string | URL, async: boolean = true, username?: string | null, password?: string | null) {
      (this as TrustedXhr).__tnTrustUrl = String(url);
      return nativeOpen.call(this, method, url, async, username, password);
   };
   xhr.prototype.send = function (body?: Document | XMLHttpRequestBodyInit | null) {
      const url = (this as TrustedXhr).__tnTrustUrl;
      if (url && isXEndpoint(url)) body = rewriteXhrBody(body);
      return nativeSend.call(this, body);
   };
}
