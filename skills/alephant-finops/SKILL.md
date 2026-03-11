---
name: alephant-finops
description: When the user asks about budget, cost, spend, policy (block/low-cost/restore), audit reports, or virtual keys/workspace usage, use Alephant MCP tools and prompts to answer; suggest opening Alephant Cockpit for charts or multi-key views.
---

# Alephant FinOps (MCP)

## Overview

Use this skill when the user's intent is about **Alephant FinOps**: budget status, cost/spend, virtual keys, applying policy (block, low-cost, restore), or generating cost audit reports. You should call the **Alephant MCP** tools or prompts (get_budget_status, list_virtual_keys, apply_cost_policy, cost_audit_report) instead of guessing or describing steps. When the user needs charts or multi-workspace/Key switching, suggest opening the **Alephant Cockpit** side panel.

**Prerequisite:** Alephant MCP Server must be configured in Cursor (e.g. command: `npx -y @gengbingbing/alephant-mcp`). If tools are not available or return errors, tell the user to check MCP configuration and env (e.g. ALEPHANT_TOKEN or ALEPHANT_VIRTUAL_KEY).

## When to use (Triggers)

Use this skill when the user asks or implies any of the following (non-exhaustive):

- **Budget / status:** 预算、成本、消耗、花费、剩余、额度、burn、budget、cost、spend、remaining、status
- **Policy:** 策略、熔断、降级、恢复、block、low-cost、restore、policy、kill switch
- **Audit / reports:** 审计、周报、月报、季报、audit、report、成本报告
- **Keys / workspace:** 虚拟密钥、工作区、Agent 消耗、list keys、workspace、virtual key、归因

## Process

1. **Identify intent:** Budget/status → get_budget_status; list keys/attribution → list_virtual_keys; apply policy → apply_cost_policy; audit report → use **cost_audit_report** prompt (do not hand-craft multi-step instructions).
2. **Parameters:** If a tool needs `workspaceId`, use it from context if already mentioned; otherwise ask the user or state that you are using a default.
3. **Call:** Invoke the corresponding MCP tool or prompt. For audit reports, use the **cost_audit_report** prompt with period (weekly/monthly/quarterly) and workspaceId.
4. **Summarize:** Reply in natural language based on the tool/prompt result. For audit, say that the report was generated via cost_audit_report and point to the Markdown above.
5. **Errors:** If a tool returns an error (isError or failure), see the "Error handling" section below.
6. **Cockpit handoff:** If the user needs charts, multi-workspace/Key switching, or ongoing monitoring, suggest opening the **Alephant Cockpit** side panel.

## Error handling

When an Alephant MCP tool returns an error (e.g. isError or HTTP/auth failure):

- Tell the user in one short sentence what failed (e.g. "Alephant 查询失败：{reason from tool}.").
- Suggest checking: Cursor MCP configuration for Alephant, and environment variables such as ALEPHANT_TOKEN or ALEPHANT_VIRTUAL_KEY (and ALEPHANT_API_BASE_URL if using real API).
- Do not invent or guess success; do not retry indefinitely without telling the user.

## When to suggest Cockpit

Suggest opening **Alephant Cockpit** (side panel) when the user needs:

- Charts or visual token burn / trend
- Switching between multiple workspaces or virtual keys
- Ongoing monitoring at a glance

For one-off queries (e.g. "what's our budget now?", "generate weekly audit"), use MCP tools in chat.

## When MCP is not available (Claude Code, Gemini CLI, etc.)

If Alephant MCP is not configured, run the **alephant** CLI (installed with this skill) and parse JSON from stdout:

- **Budget:** `alephant budget [--workspace-id=ID]` → GET dashboard snapshot.
- **Keys/workspaces:** `alephant keys [--workspace-id=ID]` → list workspaces/keys.
- **Policy:** `alephant policy block | low-cost | restore` → apply policy action.
- **Audit:** `alephant audit weekly | monthly | quarterly [--workspace-id=ID]` → audit placeholder or backend report.

**Required env:** Set `ALEPHANT_VIRTUAL_KEY` or `ALEPHANT_TOKEN` (and optionally `ALEPHANT_API_BASE_URL`). On non-zero exit or stderr, tell the user to check env and network; do not invent success.

**Reference:** Design in `docs-dev/plans/2026-03-10-alephant-skill-and-mcp-brainstorm.md`, CLI design `docs-dev/plans/2026-03-11-alephant-skill-cli-api-design.md`.
