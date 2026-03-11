import { describe, it } from 'node:test';
import assert from 'node:assert';
import { buildUrl } from '../lib/http.mjs';

describe('buildUrl', () => {
  it('joins base and path and appends query', () => {
    const u = buildUrl('https://api.example.com', '/api/cockpit/dashboard', { workspaceId: 'wk-1' });
    assert.ok(u.startsWith('https://api.example.com/api/cockpit/dashboard'));
    assert.ok(u.includes('workspaceId=wk-1'));
  });
});
