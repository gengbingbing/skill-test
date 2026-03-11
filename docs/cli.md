# Alephant CLI Reference

The **`alephant`** command is bundled with `@gengbingbing/alephant-skill`. It calls the Alephant Cockpit API so agents without MCP (e.g. Claude Code, Gemini CLI) can query budget, keys, policy, and audit. Output is JSON on stdout; errors go to stderr with non-zero exit.

---

## Commands

### `alephant budget [--workspace-id=ID]`

Returns the dashboard snapshot: budget consumption, burn rate, attribution items.

- **API:** `GET /api/cockpit/dashboard`
- **Options:** `--workspace-id=ID` — optional workspace (when using user token and multiple workspaces)
- **Output:** JSON object (e.g. `costHistoryPercent`, `runtimeEstDays`, `burnRatePerHour`, `attributionItems`)

**Example:**

```bash
alephant budget
alephant budget --workspace-id=wk-main
```

---

### `alephant keys [--workspace-id=ID]`

Returns the list of workspaces (or the single workspace for the current virtual key).

- **API:** `GET /api/cockpit/workspaces`
- **Options:** `--workspace-id=ID` — optional
- **Output:** JSON array of `{ id, name }`

**Example:**

```bash
alephant keys
```

---

### `alephant policy <action>`

Applies a policy action: block (kill switch), low-cost (downgrade), or restore.

- **API:** `POST /api/cockpit/policy`
- **Action:** `block` | `low-cost` | `restore`
- **Output:** JSON result (e.g. `{ ok: true, message?: string }`)

**Example:**

```bash
alephant policy block
alephant policy low-cost
alephant policy restore
```

---

### `alephant audit <period> [--workspace-id=ID]`

Returns an audit report for the given period. If the backend does not yet expose an audit endpoint, returns a placeholder message.

- **Period:** `weekly` | `monthly` | `quarterly`
- **Options:** `--workspace-id=ID` — optional
- **Output:** JSON (placeholder or backend report)

**Example:**

```bash
alephant audit weekly
alephant audit monthly --workspace-id=wk-main
```

---

## Options (global)

| Option | Description |
|--------|-------------|
| `--workspace-id=ID` | Optional workspace ID (for budget, keys, audit). With virtual key auth, backend may ignore or enforce scope. |
| `--format=json\|text` | Output format (default: `json`). Reserved for future human-readable output. |

---

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ALEPHANT_VIRTUAL_KEY` | One of these | Virtual key (e.g. `vkey_xxx`). Same key used for gateway calls. |
| `ALEPHANT_TOKEN` | One of these | User JWT (after SaaS login). Use when you have multiple workspaces. |
| `ALEPHANT_API_BASE_URL` | No | API base URL. Default: `https://api.alephant.io`. |

**Priority:** If both `ALEPHANT_VIRTUAL_KEY` and `ALEPHANT_TOKEN` are set, the CLI uses `ALEPHANT_VIRTUAL_KEY`. The reserved `ALEPHANT_PUBLIC_KEY` (for future backend auth) would take precedence when supported.

---

## Exit codes and errors

- **0** — Success; JSON on stdout.
- **1** — Failure: auth missing, invalid args, or API error; message on stderr.

On failure, check:

1. `ALEPHANT_VIRTUAL_KEY` or `ALEPHANT_TOKEN` is set.
2. `ALEPHANT_API_BASE_URL` if using a custom backend.
3. Network and backend availability.

---

## Usage without MCP

In agents that do not have Alephant MCP (e.g. Claude Code, Gemini CLI):

1. Install the skill so the `alephant` binary is available (`npm i -g @gengbingbing/alephant-skill` or `npx alephant ...`).
2. Set the env vars above in the agent’s environment.
3. Run the appropriate command and parse JSON from stdout.
4. On non-zero exit, read stderr and inform the user (e.g. auth or network issue).

See **SKILL.md** (section “When MCP is not available”) for agent-facing instructions.
