import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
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
    delete env.AGENT_HARNESS_CHECK_REPORT;
    const run = spawnSync(process.execPath, [check], { cwd, env, encoding: 'utf8' });
    assert.equal(run.status, expected, run.stdout + run.stderr);
  }
});

test('required suite emits observed fresh report counts', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'required suite report '));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, 'tests'));
  writeFileSync(join(cwd, 'tests/example.test.mjs'), "import test from 'node:test'; test('works', () => {}); test.skip('missing', () => {});");
  const report = join(cwd, 'report.json');
  const env = { ...process.env, AGENT_HARNESS_CHECK_REPORT: report };
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(process.execPath, [check], { cwd, env, encoding: 'utf8' });
  assert.equal(result.status, 77, result.stdout + result.stderr);
  assert.deepEqual(JSON.parse(readFileSync(report, 'utf8')), { passed: 1, failed: 0, skipped: 1 });
});
