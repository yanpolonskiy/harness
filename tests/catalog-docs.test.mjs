import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
const root = fileURLToPath(new URL('../', import.meta.url));
test('published skill index and provenance match the validated manifest', () => {
  const result = spawnSync(process.execPath, [resolve(root, 'scripts/render-skill-catalog.mjs'), '--check'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});
