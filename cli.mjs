#!/usr/bin/env node
import { getAuth, authHeaders } from './lib/auth.mjs';
import { buildUrl, request } from './lib/http.mjs';

const usage = `Usage: alephant <command> [options]
Commands:
  budget              Budget/dashboard snapshot (GET /api/cockpit/dashboard)
  keys                List workspaces/keys (GET /api/cockpit/workspaces)
  policy <action>     block | low-cost | restore (POST /api/cockpit/policy)
  audit <period>      weekly | monthly | quarterly
Options:
  --workspace-id=ID   Optional workspace (for budget/keys/audit)
  --format=json|text  Output format (default: json)
Env: ALEPHANT_VIRTUAL_KEY or ALEPHANT_TOKEN, optional ALEPHANT_API_BASE_URL
`;

function parseArgs(argv) {
  const args = argv.slice(2);
  const command = args[0];
  const opts = {};
  if (command === 'policy' && args[1]) opts.action = args[1];
  if (command === 'audit' && args[1]) opts.period = args[1];
  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--workspace-id=')) opts.workspaceId = arg.slice('--workspace-id='.length);
    else if (arg.startsWith('--format=')) opts.format = arg.slice('--format='.length);
  }
  return { command, opts };
}

function main() {
  const { command, opts } = parseArgs(process.argv);
  if (!command || command === '--help' || command === '-h') {
    process.stdout.write(usage + '\n');
    process.exit(0);
  }
  const validCommands = ['budget', 'keys', 'policy', 'audit'];
  if (!validCommands.includes(command)) {
    process.stderr.write(`Unknown command: ${command}\n`);
    process.exit(1);
  }
  const auth = getAuth();
  if (!auth) {
    process.stderr.write('Auth required. Set ALEPHANT_VIRTUAL_KEY or ALEPHANT_TOKEN.\n');
    process.exit(1);
  }
  mainAsync(command, opts, auth).catch((err) => {
    process.stderr.write(err.message || 'Request failed.\n');
    process.exit(1);
  });
}

async function mainAsync(command, opts, auth) {
  const base = process.env.ALEPHANT_API_BASE_URL || 'https://api.alephant.io';
  const headers = authHeaders(auth);
  if (command === 'budget') {
    const url = buildUrl(base, '/api/cockpit/dashboard', opts.workspaceId ? { workspaceId: opts.workspaceId } : {});
    const res = await request(url, { headers });
    if (!res.ok) {
      process.stderr.write(`Request failed: ${res.status}\n`);
      process.exit(1);
    }
    console.log(typeof res.data === 'string' ? res.data : JSON.stringify(res.data));
    process.exit(0);
  }
  if (command === 'keys') {
    const url = buildUrl(base, '/api/cockpit/workspaces', opts.workspaceId ? { workspaceId: opts.workspaceId } : {});
    const res = await request(url, { headers });
    if (!res.ok) {
      process.stderr.write(`Request failed: ${res.status}\n`);
      process.exit(1);
    }
    console.log(typeof res.data === 'string' ? res.data : JSON.stringify(res.data));
    process.exit(0);
  }
  if (command === 'policy') {
    const action = (opts.action || '').toLowerCase();
    if (!['block', 'low-cost', 'restore'].includes(action)) {
      process.stderr.write('Invalid policy action. Use: block | low-cost | restore\n');
      process.exit(1);
    }
    const url = buildUrl(base, '/api/cockpit/policy', {});
    const res = await request(url, { method: 'POST', headers, body: JSON.stringify({ action }) });
    if (!res.ok) {
      process.stderr.write(`Request failed: ${res.status}\n`);
      process.exit(1);
    }
    const data = res.data && typeof res.data === 'object' ? res.data : {};
    if (data.ok === false && data.error) {
      process.stderr.write(data.error + '\n');
      process.exit(1);
    }
    console.log(typeof res.data === 'string' ? res.data : JSON.stringify(res.data));
    process.exit(0);
  }
  if (command === 'audit') {
    const period = (opts.period || '').toLowerCase();
    if (!['weekly', 'monthly', 'quarterly'].includes(period)) {
      process.stderr.write('Invalid audit period. Use: weekly | monthly | quarterly\n');
      process.exit(1);
    }
    // Placeholder until backend has audit endpoint
    const out = { message: 'Audit report: use MCP or Cockpit for now.', period, workspaceId: opts.workspaceId || null };
    console.log(JSON.stringify(out));
    process.exit(0);
  }
}

main();
