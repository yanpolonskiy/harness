import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, renameSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const runner = fileURLToPath(new URL('../skills/plan-verification/scripts/verify.mjs', import.meta.url));
function git(root, ...args) {
  const out = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  assert.equal(out.status, 0, out.stderr);
  return out.stdout.trim();
}
function command(id) {
  return [process.execPath, '-e', "require('node:fs').appendFileSync('.git/calls', process.argv[1] + '\\n')", id];
}
function policy() {
  return {
    version: 1,
    checks: Object.fromEntries(['floor', 'server', 'client', 'docs', 'release', 'extra'].map(id => [id, { purpose: `Verify ${id}`, command: command(id) }])),
    baseline: ['floor'],
    changes: [
      { name: 'Server', paths: ['src/server/'], required: ['server'] },
      { name: 'Client', paths: ['src/client/'], required: ['client'] },
      { name: 'Documents', paths: ['docs/', '.agent-harness/'], required: ['docs'] },
    ],
    release: ['release'],
  };
}
function fixture(t, config = policy()) {
  const root = mkdtempSync(join(tmpdir(), 'verification consumer '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  git(root, 'init', '-q');
  git(root, 'config', 'user.name', 'Harness Test');
  git(root, 'config', 'user.email', 'harness@example.invalid');
  for (const [file, text] of Object.entries({
    '.agent-harness/verification.json': JSON.stringify(config),
    'src/server/api.txt': 'server\n', 'src/client/ui.txt': 'client\n', 'docs/guide.md': 'docs\n',
  })) {
    mkdirSync(join(root, file, '..'), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  git(root, 'add', '--all'); git(root, 'commit', '-qm', 'initial');
  mkdirSync(join(root, 'nested'));
  return root;
}
function invoke(root, args = ['plan', '--base', 'HEAD'], cwd = join(root, 'nested')) {
  return spawnSync(process.execPath, [runner, ...args], { cwd, encoding: 'utf8' });
}
const statuses = out => [...out.stdout.matchAll(/^\[(planned|passed|failed|skipped|blocked)\] ([a-z-]+)(?:\s|$)/gm)].map(([, status, id]) => [status, id]);
const planned = out => statuses(out).filter(([status]) => status === 'planned').map(([, id]) => id);

test('plan unions baseline, every matching rule, release and additions in order without executing', t => {
  const config = policy();
  config.changes.push({ name: 'Shared server files', paths: ['src/server/api.txt'], required: ['client', 'server'] });
  const root = fixture(t, config);
  writeFileSync(join(root, 'src/server/api.txt'), 'changed');
  const out = invoke(root, ['plan', '--base', 'HEAD', '--release', '--add', 'extra', '--add', 'floor']);
  assert.equal(out.status, 0, out.stderr);
  assert.deepEqual(planned(out), ['floor', 'server', 'client', 'release', 'extra']);
  assert.match(out.stdout, /Server/); assert.match(out.stdout, /Shared server files/); assert.match(out.stdout, /baseline/i);
  assert.throws(() => readFileSync(join(root, '.git/calls')));
});
test('run executes required argv commands from the receiver Git root and reruns without stale results', t => {
  const root = fixture(t);
  writeFileSync(join(root, 'src/client/ui.txt'), 'changed');
  for (let attempt = 0; attempt < 2; attempt++) {
    const out = invoke(root, ['run', '--base', 'HEAD']);
    assert.equal(out.status, 0, out.stderr);
    assert.deepEqual(statuses(out), [['passed', 'floor'], ['passed', 'client']]);
  }
  assert.equal(readFileSync(join(root, '.git/calls'), 'utf8'), 'floor\nclient\nfloor\nclient\n');
});
test('all config and references are validated before any command runs, including unused checks', t => {
  for (const mutate of [
    c => { c.version = 2; }, c => { c.baseline = []; }, c => { c.baseline = ['absent']; },
    c => { c.checks.extra.command = 'echo unsafe'; }, c => { c.checks.extra.purpose = ''; },
    c => { c.changes[0].required = ['absent']; }, c => { c.changes[0].paths = ['../escape/']; },
    c => { c.changes[0].paths = ['/absolute']; }, c => { c.changes[0].paths = ['src/../docs/']; },
    c => { c.changes[0].paths = ['C:\\outside']; }, c => { c.release = ['absent']; },
    c => { delete c.release; }, c => { c.changes = {}; },
  ]) {
    const config = policy(); mutate(config);
    const root = fixture(t, config);
    const out = invoke(root, ['run', '--base', 'HEAD']);
    assert.notEqual(out.status, 0);
    assert.match(out.stderr, /blocked/i);
    assert.throws(() => readFileSync(join(root, '.git/calls')));
  }
});
test('missing manifest, missing/invalid base and unsupported switches never produce a pass', t => {
  const root = fixture(t);
  for (const args of [['run'], ['run', '--base', 'missing-ref'], ['run', '--base', 'HEAD', '--add', 'unknown'], ['run', '--base', 'HEAD', '--skip', 'floor']]) {
    const out = invoke(root, args);
    assert.notEqual(out.status, 0); assert.match(out.stderr, /blocked/i);
  }
  unlinkSync(join(root, '.agent-harness/verification.json'));
  assert.notEqual(invoke(root, ['run', '--base', 'HEAD']).status, 0);
  assert.throws(() => readFileSync(join(root, '.git/calls')));
});
test('dirty and committed changes cannot cancel each other out across the comparison base', t => {
  const root = fixture(t);
  writeFileSync(join(root, 'src/server/api.txt'), 'committed change');
  git(root, 'add', '--all'); git(root, 'commit', '-qm', 'server change');
  writeFileSync(join(root, 'src/server/api.txt'), 'server\n');
  assert.deepEqual(planned(invoke(root, ['plan', '--base', 'HEAD~1'])), ['floor', 'server']);
  git(root, 'add', '--all');
  writeFileSync(join(root, 'src/client/ui.txt'), 'dirty client');
  assert.deepEqual(planned(invoke(root, ['plan', '--base', 'HEAD~1'])), ['floor', 'server', 'client']);
});
test('renames and deletions select both path sides and untracked unknown files expand to all checks', t => {
  const root = fixture(t);
  renameSync(join(root, 'src/server/api.txt'), join(root, 'src/client/moved.txt'));
  git(root, 'add', '--all');
  const out = invoke(root);
  assert.deepEqual(planned(out), ['floor', 'server', 'client']);
  assert.match(out.stdout, /src\/server\/api\.txt/); assert.match(out.stdout, /src\/client\/moved\.txt/);
  unlinkSync(join(root, 'docs/guide.md'));
  assert.deepEqual(planned(invoke(root)), ['floor', 'server', 'client', 'docs']);
  writeFileSync(join(root, 'unknown.txt'), 'unmapped');
  assert.deepEqual(new Set(planned(invoke(root))), new Set(Object.keys(policy().checks)));
});
test('policy file changes expand to all checks even under an otherwise recognized path rule', t => {
  const root = fixture(t);
  const config = policy(); config.checks.floor.purpose = 'Updated floor';
  writeFileSync(join(root, '.agent-harness/verification.json'), JSON.stringify(config));
  const out = invoke(root);
  assert.deepEqual(new Set(planned(out)), new Set(Object.keys(config.checks)));
  assert.match(out.stdout, /policy/i);
});
test('comparison uses merge base rather than unrelated changes unique to the base branch', t => {
  const root = fixture(t);
  const common = git(root, 'rev-parse', 'HEAD');
  git(root, 'checkout', '-qb', 'comparison');
  writeFileSync(join(root, 'src/server/api.txt'), 'base branch only');
  git(root, 'add', '--all'); git(root, 'commit', '-qm', 'base only');
  git(root, 'checkout', '-qb', 'topic', common);
  writeFileSync(join(root, 'docs/guide.md'), 'topic docs');
  git(root, 'add', '--all'); git(root, 'commit', '-qm', 'topic docs');
  const out = invoke(root, ['plan', '--base', 'comparison']);
  assert.equal(out.status, 0, out.stderr);
  assert.deepEqual(planned(out), ['floor', 'docs']);
});
test('failed, skipped and unavailable commands stay red while remaining required checks still run', t => {
  const config = policy();
  config.checks.floor.command = [process.execPath, '-e', 'process.exit(1)'];
  config.checks.server.command = [process.execPath, '-e', 'process.exit(77)'];
  config.checks.client.command = ['agent-harness-nonexistent-executable-93821'];
  config.baseline = ['floor', 'server', 'client', 'docs'];
  const root = fixture(t, config);
  const out = invoke(root, ['run', '--base', 'HEAD']);
  assert.notEqual(out.status, 0);
  assert.deepEqual(statuses(out), [['failed', 'floor'], ['skipped', 'server'], ['blocked', 'client'], ['passed', 'docs']]);
  assert.equal(readFileSync(join(root, '.git/calls'), 'utf8'), 'docs\n');
});
test('argv values are passed literally without shell interpolation', t => {
  const config = policy();
  const literal = '$(touch INJECTED) `touch ALSO_INJECTED` ; echo unsafe';
  config.checks.floor.command = [process.execPath, '-e', "require('node:fs').writeFileSync('.git/literal', process.argv[1])", literal];
  const root = fixture(t, config);
  const out = invoke(root, ['run', '--base', 'HEAD']);
  assert.equal(out.status, 0, out.stderr);
  assert.equal(readFileSync(join(root, '.git/literal'), 'utf8'), literal);
  assert.throws(() => readFileSync(join(root, 'INJECTED')));
  assert.throws(() => readFileSync(join(root, 'ALSO_INJECTED')));
});

function externalReceipt(t) {
  const dir = mkdtempSync(join(tmpdir(), 'verification receipt '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return join(dir, 'receipt.json');
}
test('clean receipt identifies exact candidate, policy, scope and outcome; stale or narrower proof rejected', t => {
  const root = fixture(t);
  const receipt = externalReceipt(t);
  const run = invoke(root, ['run', '--base', 'HEAD', '--release', '--receipt', receipt]);
  assert.equal(run.status, 0, run.stderr);
  const saved = JSON.parse(readFileSync(receipt, 'utf8'));
  assert.equal(saved.identity.candidate.sha, git(root, 'rev-parse', 'HEAD'));
  assert.equal(saved.identity.candidate.tree, git(root, 'rev-parse', 'HEAD^{tree}'));
  assert.equal(saved.status, 'passed');
  const verify = ['verify-receipt', '--base', 'HEAD', '--release', '--receipt', receipt];
  assert.equal(invoke(root, verify).status, 0);
  assert.notEqual(invoke(root, [...verify, '--add', 'extra']).status, 0);
  assert.notEqual(invoke(root, ['run', '--base', 'HEAD', '--release', '--receipt', receipt]).status, 0);
  writeFileSync(join(root, 'src/client/ui.txt'), 'dirty');
  assert.notEqual(invoke(root, verify).status, 0);
  git(root, 'add', '--all'); git(root, 'commit', '-qm', 'change');
  assert.notEqual(invoke(root, verify).status, 0);
});
test('dirty candidate and in-worktree receipt destination cannot create passing receipt', t => {
  const root = fixture(t);
  const receipt = externalReceipt(t);
  assert.notEqual(invoke(root, ['run', '--base', 'HEAD', '--receipt', join(root, 'receipt.json')]).status, 0);
  assert.throws(() => readFileSync(join(root, 'receipt.json')));
  writeFileSync(join(root, 'src/client/ui.txt'), 'dirty');
  assert.notEqual(invoke(root, ['run', '--base', 'HEAD', '--receipt', receipt]).status, 0);
  assert.throws(() => readFileSync(receipt));
});
test('candidate modified during verification produces incomplete receipt', t => {
  const config = policy();
  config.checks.floor.command = [process.execPath, '-e', "require('node:fs').writeFileSync('docs/guide.md', 'changed')"];
  const root = fixture(t, config);
  const receipt = externalReceipt(t);
  const out = invoke(root, ['run', '--base', 'HEAD', '--receipt', receipt]);
  assert.notEqual(out.status, 0);
  assert.equal(JSON.parse(readFileSync(receipt, 'utf8')).status, 'incomplete');
  git(root, 'restore', 'docs/guide.md');
  assert.notEqual(invoke(root, ['verify-receipt', '--base', 'HEAD', '--receipt', receipt]).status, 0);
});
test('required fresh report rejects missing, stale, zero, failed and skipped tests; positive counts pass', t => {
  for (const [counts, expected] of [[null,'blocked'], [{passed:0,failed:0,skipped:0},'failed'], [{passed:1,failed:1,skipped:0},'failed'], [{passed:1,failed:0,skipped:1},'skipped'], [{passed:1,failed:0,skipped:0},'passed']]) {
    const config = policy();
    config.checks.floor.requireTests = true;
    config.checks.floor.command = [process.execPath, '-e', counts === null ? '' :
      "require('node:fs').writeFileSync(process.env.AGENT_HARNESS_CHECK_REPORT, process.argv[1])",
      ...(counts === null ? [] : [JSON.stringify(counts)])];
    const root = fixture(t, config);
    const receipt = externalReceipt(t);
    const out = invoke(root, ['run', '--base', 'HEAD', '--receipt', receipt]);
    assert.deepEqual(statuses(out), [[expected,'floor']], out.stderr);
    assert.equal(out.status === 0, expected === 'passed');
    const check = invoke(root, ['verify-receipt', '--base', 'HEAD', '--receipt', receipt]);
    assert.equal(check.status === 0, expected === 'passed');
  }
});
