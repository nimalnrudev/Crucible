#!/usr/bin/env node
/**
 * Crucible Local CLI Companion
 * Usage:
 *   node cli/crucible.mjs pull <itemId>
 *   node cli/crucible.mjs push <itemId>
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const API_BASE = process.env.CRUCIBLE_API || 'http://127.0.0.1:4010/api';
const [, , cmd, itemId] = process.argv;

async function main() {
  if (!cmd || !itemId || !['pull', 'push'].includes(cmd)) {
    console.log('Usage: node cli/crucible.mjs <pull|push> <itemId>');
    process.exit(1);
  }
  const localDir = path.resolve(process.cwd(), '.anvil-labs', itemId);

  if (cmd === 'pull') {
    const res = await fetch(`${API_BASE}/workspace/${encodeURIComponent(itemId)}`);
    if (!res.ok) {
      console.error('Pull failed:', await res.text());
      process.exit(1);
    }
    const data = await res.json();
    await fs.mkdir(localDir, { recursive: true });
    for (const f of data.files) {
      const target = path.join(localDir, f.path);
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, f.content, 'utf8');
    }
    await fs.writeFile(
      path.join(localDir, '.crucible-meta.json'),
      JSON.stringify({ itemId, optionId: data.optionId, files: data.files }, null, 2),
      'utf8'
    );
    console.log(`Pulled ${itemId} -> ${localDir}`);
    return;
  }

  if (cmd === 'push') {
    const metaRaw = await fs.readFile(path.join(localDir, '.crucible-meta.json'), 'utf8');
    const meta = JSON.parse(metaRaw);
    const updatedFiles = [];
    for (const f of meta.files) {
      const content = await fs.readFile(path.join(localDir, f.path), 'utf8');
      updatedFiles.push({ ...f, content });
    }
    const res = await fetch(`${API_BASE}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId, optionId: meta.optionId, files: updatedFiles }),
    });
    const out = await res.json();
    console.log(`Check ${itemId}: ${out.execution.passedCount}/${out.execution.totalCount} passed`);
    if (!out.execution.ok) {
      console.error(`Hint: ${out.execution.friendlyFeedback}`);
      process.exit(1);
    }
    console.log(`Synced! Total XP: ${out.profile.xp}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
