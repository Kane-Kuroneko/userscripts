import { t } from '../../i18n';
/**
 * GraphQL 通道
 * queryID 与 features 会从站内真实请求中采集，采集不到时退回内置默认值。
 */

import { buildHeaders } from './auth';

const DEFAULT_QUERY_IDS: Record<string, string> = {
   TweetDetail: 'dQDdKtt882nl-Km98FJGSQ',
   UserByScreenName: 'AMIBMjtxEEATh4z8V9GtRg',
   UserTweets: 'V1ze5q3ijDS1VeLwLY0m7g',
   FavoriteTweet: 'lI07N6Otwv1PhnEgXILM7A',
   UnfavoriteTweet: 'ZYKSe-w7KEslx3JhSIk5LA',
   CreateRetweet: 'mbRO74GrOvSfRcJnlMapnQ',
   DeleteRetweet: 'ZyZigVsNiFO6v1dEks1eWg',
   CreateBookmark: 'aoDbu3RHznuiSkQ9aNM67Q',
   DeleteBookmark: 'Wlmlj2-xzyS1GN3a6cj-mQ',
};

interface OperationMeta {
   queryId: string;
   features?: Record<string, unknown>;
   fieldToggles?: Record<string, unknown>;
}

const operationMeta = new Map<string, OperationMeta>();

const parseJsonParam = (params: URLSearchParams, key: string): Record<string, unknown> | null => {
   const raw = params.get(key);
   if (!raw) return null;
   try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
   } catch {
      return null;
   }
};

export const isHarvesterInstalled = (): boolean => Boolean((window as any).__tnGraphqlHarvester);

export const installGraphqlHarvester = (): void => {
   if (isHarvesterInstalled()) return;
   (window as any).__tnGraphqlHarvester = true;

   const originalFetch = window.fetch.bind(window);

   (window as any).fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      try {
         const url =
            typeof input === 'string'
               ? input
               : input instanceof URL
                  ? input.href
                  : input.url;
         const matched = url.match(/\/i\/api\/graphql\/([^/?]+)\/([^?]+)(?:\?(.*))?$/);
         if (matched) {
            const [, queryId, operationName, query] = matched;
            const params = new URLSearchParams(query ?? '');
            let features = parseJsonParam(params, 'features');
            let fieldToggles = parseJsonParam(params, 'fieldToggles');

            /* mutation 的参数在 POST body 里，不在 URL 上 */
            if ((!features || !fieldToggles) && typeof init?.body === 'string') {
               try {
                  const body = JSON.parse(init.body);
                  features = features ?? (body?.features && typeof body.features === 'object' ? body.features : null);
                  fieldToggles = fieldToggles ?? (body?.fieldToggles && typeof body.fieldToggles === 'object' ? body.fieldToggles : null);
               } catch {
                  /* 非 JSON body 忽略 */
               }
            }

            operationMeta.set(decodeURIComponent(operationName), {
               queryId,
               ...(features ? { features } : {}),
               ...(fieldToggles ? { fieldToggles } : {}),
            });
         }
      } catch {
         /* URL 解析失败不影响原请求 */
      }
      return originalFetch(input as any, init);
   };
};

export interface GraphqlResult<T> {
   ok: boolean;
   status: number;
   data: T | null;
   error: string;
}

export interface GraphqlOptions {
   features?: Record<string, unknown>;
   fieldToggles?: Record<string, unknown>;
}

export const graphqlRequest = async <T>(
   operationName: string,
   variables: Record<string, unknown>,
   options?: GraphqlOptions,
): Promise<GraphqlResult<T>> => {
   const meta = operationMeta.get(operationName);
   const queryId = meta?.queryId ?? DEFAULT_QUERY_IDS[operationName];

   if (!queryId) {
      return { ok: false, status: 0, data: null, error: t('failed', { action: `GraphQL · ${operationName}` }) };
   }

   const params = new URLSearchParams();
   params.set('variables', JSON.stringify(variables));

   const features = options?.features ?? meta?.features;
   const fieldToggles = options?.fieldToggles ?? meta?.fieldToggles;
   if (features) params.set('features', JSON.stringify(features));
   if (fieldToggles) params.set('fieldToggles', JSON.stringify(fieldToggles));

   try {
      const response = await fetch(
         `https://x.com/i/api/graphql/${queryId}/${operationName}?${params.toString()}`,
         { headers: buildHeaders(), credentials: 'include' },
      );

      if (!response.ok) {
         const body = await response.text().catch(() => '');
         return {
            ok: false,
            status: response.status,
            data: null,
            error: `${operationName} · HTTP ${response.status}: ${body.slice(0, 200)}`,
         };
      }

      return { ok: true, status: response.status, data: (await response.json()) as T, error: '' };
   } catch (error) {
      return { ok: false, status: 0, data: null, error: `${operationName}: ${String(error)}` };
   }
};

export const graphqlMutation = async <T>(
   operationName: string,
   variables: Record<string, unknown>,
   options?: GraphqlOptions,
): Promise<GraphqlResult<T>> => {
   const meta = operationMeta.get(operationName);
   const queryId = meta?.queryId ?? DEFAULT_QUERY_IDS[operationName];

   if (!queryId) {
      return { ok: false, status: 0, data: null, error: t('failed', { action: `GraphQL · ${operationName}` }) };
   }

   const features = options?.features ?? meta?.features;
   const fieldToggles = options?.fieldToggles ?? meta?.fieldToggles;
   const body: Record<string, unknown> = { variables, queryId };
   if (features) body.features = features;
   if (fieldToggles) body.fieldToggles = fieldToggles;

   try {
      const response = await fetch(`https://x.com/i/api/graphql/${queryId}/${operationName}`, {
         method: 'POST',
         headers: buildHeaders({ json: true }),
         credentials: 'include',
         body: JSON.stringify(body),
      });

      if (!response.ok) {
         const text = await response.text().catch(() => '');
         return {
            ok: false,
            status: response.status,
            data: null,
            error: `${operationName} · HTTP ${response.status}: ${text.slice(0, 200)}`,
         };
      }

      return { ok: true, status: response.status, data: (await response.json()) as T, error: '' };
   } catch (error) {
      return { ok: false, status: 0, data: null, error: `${operationName}: ${String(error)}` };
   }
};
