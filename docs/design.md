# Alephant CLI — Design Summary

This document summarizes the design of the **alephant** CLI bundled with `@gengbingbing/alephant-skill`: goals, auth (virtual key, token, PublicKey reserved), and alignment with the Cockpit API.

---

## Goals

- **Capabilities:** Match MCP — budget status, virtual keys list, policy (block / low-cost / restore), cost audit (weekly / monthly / quarterly).
- **No MCP required:** CLI calls the backend Cockpit API; agents run the command and parse JSON from stdout (e.g. Claude Code, Gemini CLI).
- **Auth:** Support a single virtual key per user today; reserve **PublicKey** for future backend-only API auth.

---

## CLI ↔ API Mapping

| CLI | API |
|-----|-----|
| `alephant budget [--workspace-id=ID]` | GET /api/cockpit/dashboard |
| `alephant keys [--workspace-id=ID]` | GET /api/cockpit/workspaces |
| `alephant policy block \| low-cost \| restore` | POST /api/cockpit/policy |
| `alephant audit weekly \| monthly \| quarterly [--workspace-id=ID]` | Backend audit endpoint or placeholder |

Output: JSON to stdout. Errors: non-zero exit, message on stderr.

---

## Auth: Virtual Key, Token, PublicKey (reserved)

### Current

- **ALEPHANT_VIRTUAL_KEY** — Virtual key (e.g. `vkey_xxx`), same as used for the gateway. One key per user in the current model.
- **ALEPHANT_TOKEN** — User JWT after SaaS login; use when the user has multiple workspaces.

Priority: if both are set, CLI uses **ALEPHANT_VIRTUAL_KEY**. Headers follow Cockpit: `X-Alephant-Virtual-Key` for virtual key, `Authorization: Bearer <token>` for JWT.

With a virtual key, the backend resolves a single workspace/scope; `--workspace-id` must match that scope or the backend returns 403.

### Future: PublicKey

- **ALEPHANT_PUBLIC_KEY** is reserved for future use: a key dedicated to **backend API auth** (possibly separate from the gateway virtual key).
- When supported, CLI will prefer: `ALEPHANT_PUBLIC_KEY` > `ALEPHANT_VIRTUAL_KEY` > `ALEPHANT_TOKEN`.
- Backend will define format, validation, and scopes; CLI only reads the env var and sends the agreed header.

---

## Base URL

- **ALEPHANT_API_BASE_URL** — Optional; default `https://api.alephant.io`. All CLI requests use this base + the Cockpit paths above, sharing the same contract as Cockpit and MCP.

---

## Package and Skill

- **Package:** `@gengbingbing/alephant-skill`; bin `alephant` → `cli.mjs`. No build step; .mjs only.
- **Skill (SKILL.md):** With MCP, use MCP tools first. Without MCP, instruct the agent to run `alephant` subcommands and parse stdout; require `ALEPHANT_VIRTUAL_KEY` or `ALEPHANT_TOKEN`; on non-zero exit, tell the user to check env and network.

For the full design (including Chinese notes), see the monorepo: `docs-dev/plans/2026-03-11-alephant-skill-cli-api-design.md`.
