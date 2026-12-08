import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const check = fileURLToPath(new URL('../scripts/required-tests.mjs', import.meta.url));

test('the harness suite requires executed assertions and reports a skipped scenario', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'required suite '));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, 'tests'));
  for (const [body, expected] of [
    ["test('works', () => {});", 0],
    ["test('works', () => {}); test.skip('missing database', () => {});", 77],
    ["// no registered scenarios", 1],
    ["import assert from 'node:assert/strict';", 1],
    ["test.todo('missing scenario');", 77],
    ["test('fails', () => { throw Error('regression'); });", 1],
  ]) {
    writeFileSync(join(cwd, 'tests/example.test.mjs'), "import test from 'node:test';\n" + body);
    const env = { ...process.env };
    delete env.NODE_TEST_CONTEXT;
    const run = spawnSync(process.execPath, [check], { cwd, env, encoding: 'utf8' });
    assert.equal(run.status, expected, run.stdout + run.stderr);
  }
});
