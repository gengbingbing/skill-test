import { describe, it } from 'node:test';
import assert from 'node:assert';
import { getAuth } from '../lib/auth.mjs';

describe('getAuth', () => {
  it('returns null when no credential in env', () => {
    assert.strictEqual(getAuth({}), null);
  });
  it('returns virtual_key when ALEPHANT_VIRTUAL_KEY set', () => {
    assert.deepStrictEqual(getAuth({ ALEPHANT_VIRTUAL_KEY: 'vkey_abc' }), { type: 'virtual_key', value: 'vkey_abc' });
  });
  it('returns token when only ALEPHANT_TOKEN set', () => {
    assert.deepStrictEqual(getAuth({ ALEPHANT_TOKEN: 'jwt_xyz' }), { type: 'token', value: 'jwt_xyz' });
  });
  it('prefers ALEPHANT_VIRTUAL_KEY over ALEPHANT_TOKEN', () => {
    const env = { ALEPHANT_VIRTUAL_KEY: 'vkey_abc', ALEPHANT_TOKEN: 'jwt_xyz' };
    assert.deepStrictEqual(getAuth(env), { type: 'virtual_key', value: 'vkey_abc' });
  });
  it('prefers ALEPHANT_PUBLIC_KEY when set (reserved for future)', () => {
    const env = { ALEPHANT_PUBLIC_KEY: 'pk_xyz', ALEPHANT_VIRTUAL_KEY: 'vkey_abc' };
    assert.deepStrictEqual(getAuth(env), { type: 'public_key', value: 'pk_xyz' });
  });
});
