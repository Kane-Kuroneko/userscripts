import assert from 'node:assert/strict';
import test from 'node:test';
import { preserveGraphqlEnvelope } from './graphql-response';

test('GraphQL client payloads retain the response data envelope', () => {
   const payload = { threaded_conversation_with_injections_v2: { instructions: [] } };
   assert.deepEqual(preserveGraphqlEnvelope(payload), { data: payload });
});

test('already enveloped GraphQL payloads are not nested twice', () => {
   const payload = { data: { user: { result: { rest_id: '1' } } } };
   assert.equal(preserveGraphqlEnvelope(payload), payload);
});
