/**
 * Resolve API auth from env. Priority: ALEPHANT_PUBLIC_KEY (reserved) > ALEPHANT_VIRTUAL_KEY > ALEPHANT_TOKEN.
 * @param {NodeJS.ProcessEnv} [env=process.env]
 * @returns {{ type: 'public_key'|'virtual_key'|'token', value: string } | null}
 */
export function getAuth(env = process.env) {
  if (env.ALEPHANT_PUBLIC_KEY) return { type: 'public_key', value: env.ALEPHANT_PUBLIC_KEY };
  if (env.ALEPHANT_VIRTUAL_KEY) return { type: 'virtual_key', value: env.ALEPHANT_VIRTUAL_KEY };
  if (env.ALEPHANT_TOKEN) return { type: 'token', value: env.ALEPHANT_TOKEN };
  return null;
}

/** Build request headers for Cockpit API. PublicKey header TBD by backend. */
export function authHeaders(auth) {
  if (!auth) return {};
  if (auth.type === 'virtual_key') return { 'X-Alephant-Virtual-Key': auth.value };
  if (auth.type === 'token' || auth.type === 'public_key') return { 'Authorization': `Bearer ${auth.value}` };
  return {};
}
