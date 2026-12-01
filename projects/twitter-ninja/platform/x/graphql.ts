import { t } from '../../i18n';
import { runtime } from './page-bridge';
import { markScriptOperation, operationModule, runAsScript } from './runtime-catalog';
import { preserveGraphqlEnvelope } from './graphql-response';

export interface GraphqlResult<T> {
   ok: boolean;
   status: number;
   data: T | null;
   error: string;
}

export interface GraphqlOptions {
   fieldToggles?: Record<string, unknown>;
}

export const graphqlRequest = async <T>(
   operationName: string,
   variables: Record<string, unknown>,
   options?: GraphqlOptions,
): Promise<GraphqlResult<T>> => {
   return callOfficialGraphQL<T>('query', operationName, variables, options);
};

export const graphqlMutation = async <T>(
   operationName: string,
   variables: Record<string, unknown>,
   options?: GraphqlOptions,
): Promise<GraphqlResult<T>> => {
   return callOfficialGraphQL<T>('mutation', operationName, variables, options);
};

async function callOfficialGraphQL<T>(
   kind: 'query' | 'mutation',
   operationName: string,
   variables: Record<string, unknown>,
   options?: GraphqlOptions,
): Promise<GraphqlResult<T>> {
   try {
      const found = runtime();
      const operation = operationModule(found.catalog, operationName);
      if (!operation.queryId) throw Error(`X operation query id unavailable: ${operationName}`);
      const payload = await runAsScript(() => found.client.graphQL(
         markScriptOperation({
            operationName,
            operationType: operation.operationType ?? kind,
            queryId: operation.queryId,
            ...(operation.metadata ? { metadata: operation.metadata } : {}),
            ...(options?.fieldToggles ? { fieldToggles: options.fieldToggles } : {}),
         }),
         variables,
         (errors: unknown[], data?: unknown) => Boolean(errors?.length) || !data,
         options?.fieldToggles ? { fieldToggles: options.fieldToggles } : undefined,
      ));
      return { ok: true, status: 200, data: preserveGraphqlEnvelope(payload) as T, error: '' };
   } catch (error) {
      return { ok: false, status: 0, data: null, error: `${operationName}: ${error instanceof Error ? error.message : String(error) || t('failed', { action: `GraphQL · ${operationName}` })}` };
   }
}
