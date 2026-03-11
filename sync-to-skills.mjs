#!/usr/bin/env node
import { copyFile, mkdir } from 'fs/promises';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = process.cwd();
const SRC = join(__dirname, 'skills', 'alephant-finops', 'SKILL.md');
const DEST_DIR = join(REPO_ROOT, 'skills', 'alephant-finops');
const DEST = join(DEST_DIR, 'SKILL.md');

async function main() {
  await mkdir(DEST_DIR, { recursive: true });
  await copyFile(SRC, DEST);
  console.log('Synced alephant-skill/skills/alephant-finops/SKILL.md -> skills/alephant-finops/SKILL.md');
}
main().catch((err) => { console.error(err); process.exit(1); });
