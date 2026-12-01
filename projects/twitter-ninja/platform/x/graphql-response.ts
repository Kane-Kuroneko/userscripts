export function preserveGraphqlEnvelope(payload: unknown) {
   return payload && typeof payload === 'object' && 'data' in payload
      ? payload
      : { data: payload };
}
