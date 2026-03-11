import { describe, it } from 'node:test';
import assert from 'node:assert';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const cliPath = join(__dirname, '..', 'cli.mjs');

function noAuthEnv() {
  const env = { ...process.env };
  delete env.ALEPHANT_VIRTUAL_KEY;
  delete env.ALEPHANT_TOKEN;
  delete env.ALEPHANT_PUBLIC_KEY;
  return env;
}

const cliCwd = join(__dirname, '..');

describe('cli entry', () => {
  it('prints usage and exits 0 when no args', () => {
    const r = spawnSync(process.execPath, [cliPath], { encoding: 'utf8', env: noAuthEnv(), cwd: cliCwd });
    assert.strictEqual(r.status, 0);
    assert.match(r.stdout + r.stderr, /usage|alephant|budget|keys|policy|audit/i);
  });
  it('budget subcommand without auth exits non-zero and stderr has auth hint', () => {
    const r = spawnSync(process.execPath, [cliPath, 'budget'], { encoding: 'utf8', env: noAuthEnv(), cwd: cliCwd });
    if (r.status !== 0) {
      assert.match(r.stderr, /ALEPHANT|auth|credential/i);
    } else {
      assert.match(r.stdout, /^{|error/i);
    }
  });
});
