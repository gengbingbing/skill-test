#!/usr/bin/env node

/**
 * Install Alephant FinOps skill to agent skills directories.
 * Aligns with add-skill / skills.sh paths and options.
 *
 * - Default: project-level .cursor/skills/alephant-finops/ (Cursor only)
 * - --global / -g: user-level paths (e.g. ~/.cursor/skills/alephant-finops/)
 * - -a / --agent: cursor | codex | claude-code | opencode (multiple allowed)
 */

import { mkdir, copyFile } from 'fs/promises';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { homedir } from 'os';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SKILL_DIR_NAME = 'alephant-finops';

// Path segments: project under cwd, global under homedir (add-skill.org convention)
const AGENT_PATHS = {
  cursor:        { project: ['.cursor', 'skills'],   global: ['.cursor', 'skills'] },
  codex:         { project: ['.codex', 'skills'],   global: ['.codex', 'skills'] },
  'claude-code': { project: ['.claude', 'skills'], global: ['.claude', 'skills'] },
  opencode:      { project: ['.opencode', 'skill'], global: ['.config', 'opencode', 'skill'] },
};

const VALID_AGENTS = Object.keys(AGENT_PATHS);

function parseArgs() {
  const argv = process.argv.slice(2);
  const globalFlag = argv.includes('--global') || argv.includes('-g');
  const agents = [];
  for (let i = 0; i < argv.length; i++) {
    if ((argv[i] === '-a' || argv[i] === '--agent') && argv[i + 1]) {
      agents.push(argv[i + 1].toLowerCase());
      i++;
    }
  }
  const selected = agents.length ? agents : ['cursor'];
  for (const a of selected) {
    if (!VALID_AGENTS.includes(a)) {
      console.error(`Unknown agent: ${a}. Valid: ${VALID_AGENTS.join(', ')}`);
      process.exit(1);
    }
  }
  return { globalFlag, agents: selected };
}

async function main() {
  const { globalFlag, agents } = parseArgs();
  const skillPath = join(__dirname, 'skills', 'alephant-finops', 'SKILL.md');
  const scopeLabel = globalFlag ? 'user' : 'project';

  try {
    for (const agent of agents) {
      const paths = AGENT_PATHS[agent];
      const targetRoot = globalFlag
        ? join(homedir(), ...paths.global)
        : join(process.cwd(), ...paths.project);
      const targetDir = join(targetRoot, SKILL_DIR_NAME);
      await mkdir(targetDir, { recursive: true });
      await copyFile(skillPath, join(targetDir, 'SKILL.md'));
      const displayPath = globalFlag ? `~/${paths.global.join('/')}` : paths.project.join('/');
      console.log(`Done. alephant-finops installed to ${scopeLabel} ${displayPath}/${SKILL_DIR_NAME}/`);
    }
  } catch (err) {
    console.error('Install failed:', err.message);
    process.exit(1);
  }
}

main();
