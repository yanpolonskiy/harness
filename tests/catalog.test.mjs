import test from 'node:test';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, symlinkSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { gitBlobSha, validateManifest, selection, plan, reviewPlan, applyCatalog } from '../scripts/catalog.mjs';

const sha = gitBlobSha(Buffer.from('# sample\n'));
const rev = 'a'.repeat(40);
const manifest = () => ({
  schemaVersion: 1, version: 'v1', sourceRevision: rev,
  runtimes: { codex: { directory: '.agents/skills', hooks: 'adapter-required' } },
  packs: { core: ['sample'] }, entries: [{
    id: 'sample',
    source: { kind: 'harness-authored', revision: rev, documentation: 'skills/sample/SKILL.md',
      license: 'no-license-declared' },
    files: [{ path: 'SKILL.md', blobSha: sha }],
  }]
});
const profile = () => ({ schemaVersion: 1, catalogVersion: 'v1', runtime: 'codex', packs: ['core'], skills: [] });
const target = '.agents/skills/sample/SKILL.md';
function workspace(t) {
  const root = fs.realpathSync(mkdtempSync(join(tmpdir(), 'harness-catalog-')));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}
function put(root, path, text) {
  const file = join(root, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}
function lock(hash = sha) {
  return { schemaVersion: 1, catalogVersion: 'v0', runtime: 'codex', files: { [target]: hash } };
}
const action = (m, p, l, root) => plan(m, p, l, root).operations[0].action;

test('all source files match manifest', t => {
  const root = workspace(t);
  put(root, 'skills/sample/SKILL.md', '# sample\n');
  assert.equal(validateManifest(manifest(), root).entries.length, 1);
  put(root, 'skills/sample/new.md', 'unexpected');
  assert.throws(() => validateManifest(manifest(), root), /all source files/);
});
test('source content drift and unsafe paths fail', t => {
  const root = workspace(t);
  put(root, 'skills/sample/SKILL.md', 'drift');
  assert.throws(() => validateManifest(manifest(), root), /Source content drift/);
  const m = manifest();
  m.entries[0].files[0].path = '../other';
  assert.throws(() => validateManifest(m, root), /Invalid file entry/);
});
test('missing upstream provenance is rejected', t => {
  const m = manifest();
  m.entries[0].source.kind = 'upstream';
  assert.throws(() => validateManifest(m, workspace(t)), /Missing upstream evidence/);
});
test('version, unknown runtime, packs and skill ids fail closed', () => {
  const m = manifest(), p = profile();
  for (const [field, value] of [['catalogVersion', 'other'], ['runtime', 'alien'], ['packs', ['bogus']],
    ['skills', ['bogus']], ['packs', ['core', 'core']]]) {
    assert.throws(() => selection(m, { ...p, [field]: value }));
  }
});
test('selection deduplicates skill explicitly requested in pack', () => {
  assert.deepEqual(selection(manifest(), { ...profile(), skills: ['sample'] }), ['sample']);
});
test('read-only plan is repeatable and writes no files', t => {
  const root = workspace(t);
  const first = plan(manifest(), profile(), null, root);
  assert.deepEqual(first, plan(manifest(), profile(), null, root));
  assert.equal(first.operations[0].action, 'would-create');
  assert.equal(existsSync(join(root, '.agents')), false);
});
test('existing unmanaged overlay remains outside scope and conflict is explicit', t => {
  const root = workspace(t);
  const overlay = '.agents/skills/local/SKILL.md';
  put(root, overlay, '# local');
  put(root, target, '# local edit');
  const result = plan(manifest(), profile(), null, root);
  assert.equal(result.blocked, true);
  assert.equal(result.operations.length, 1);
  assert.equal(result.operations[0].action, 'blocked-unmanaged-different');
  assert.equal(readFileSync(join(root, overlay), 'utf8'), '# local');
  assert.equal(readFileSync(join(root, target), 'utf8'), '# local edit');
  put(root, target, '# sample\n');
  assert.equal(action(manifest(), profile(), null, root), 'unmanaged-identical');
});
test('owned source update and user drift are distinct; no removal', t => {
  const root = workspace(t);
  put(root, target, '# sample\n');
  assert.equal(action(manifest(), profile(), lock(), root), 'unchanged');
  const m = manifest();
  m.entries[0].files[0].blobSha = 'b'.repeat(40);
  assert.equal(action(m, profile(), lock(), root), 'would-update-managed');
  put(root, target, 'changed by user');
  assert.equal(action(m, profile(), lock(), root), 'blocked-managed-drift');
  assert.equal(action(m, { ...profile(), packs: [] }, lock(), root), 'retain-unselected');
  rmSync(join(root, target));
  assert.equal(action(m, profile(), lock(), root), 'blocked-managed-missing');
});
test('symlink parent and lock traversal do not authorize a read or update', t => {
  const root = workspace(t), outside = workspace(t);
  put(outside, 'skills/sample/SKILL.md', '# sample\n');
  symlinkSync(outside, join(root, '.agents'), 'dir');
  assert.equal(action(manifest(), profile(), null, root), 'blocked-unsafe-path');
  const invalid = lock();
  invalid.files['.agents/skills/sample/../other'] = sha;
  assert.throws(() => plan(manifest(), profile(), invalid, root), /Invalid managed lock file/);
});
test('source symlink is rejected even when bytes match', t => {
  const root = workspace(t), outside = workspace(t);
  put(outside, 'SKILL.md', '# sample\n');
  mkdirSync(join(root, 'skills'));
  symlinkSync(outside, join(root, 'skills/sample'), 'dir');
  assert.throws(() => validateManifest(manifest(), root), /Source content drift/);
});

test('alias collision is rejected and explicit alias resolves to its canonical skill', t => {
  const root = workspace(t);
  put(root, 'skills/sample/SKILL.md', '# sample\n');
  const m = manifest();
  m.entries[0].aliases = ['sample'];
  assert.throws(() => validateManifest(m, root), /Alias collision/);
  m.entries[0].aliases = ['legacy'];
  assert.equal(validateManifest(m, root).entries.length, 1);
  assert.deepEqual(selection(m, { ...profile(), packs: [], skills: ['legacy'] }), ['sample']);
});

function fixture(t) {
  const source = workspace(t), root = workspace(t);
  function setup(content, version) {
    const m = manifest();
    m.version = version;
    m.entries[0].files[0].blobSha = gitBlobSha(Buffer.from(content));
    put(source, 'skills/sample/SKILL.md', content);
    put(source, 'catalog/manifest.json', JSON.stringify(m));
    put(root, '.agent-harness/profile.json', JSON.stringify({ ...profile(), catalogVersion: version }));
  }
  setup('# sample\n', 'v1');
  const reviewed = () => reviewPlan(source, root).result.planDigest;
  const apply = (digest = reviewed()) => applyCatalog(source, root, digest);
  return { source, root, setup, reviewed, apply };
}

test('managed apply creates selected files and ownership; second apply is idempotent', t => {
  const f = fixture(t);
  const unselected = '.agents/skills/local/SKILL.md';
  put(f.root, unselected, '# local');
  assert.equal(f.apply().changedFiles, 1);
  assert.equal(readFileSync(join(f.root, target), 'utf8'), '# sample\n');
  const own = join(f.root, '.agent-harness/catalog-lock.json');
  assert.deepEqual(JSON.parse(readFileSync(own, 'utf8')).files, { [target]: sha });
  assert.equal(f.apply().changedFiles, 0);
  assert.equal(f.apply().lockChanged, false);
  assert.equal(readFileSync(join(f.root, unselected), 'utf8'), '# local');
  assert.equal(existsSync(join(f.root, '.agent-harness/catalog-apply.lock')), false);
});
test('managed upgrade and unselected files retained', t => {
  const f = fixture(t);
  f.apply();
  f.setup('# new\n', 'v2');
  assert.equal(f.apply().changedFiles, 1);
  assert.equal(readFileSync(join(f.root, target), 'utf8'), '# new\n');
  put(f.root, '.agent-harness/profile.json', JSON.stringify({ ...profile(), catalogVersion: 'v2', packs: [] }));
  assert.equal(f.apply().changedFiles, 0);
  assert.equal(readFileSync(join(f.root, target), 'utf8'), '# new\n');
  assert.ok(JSON.parse(readFileSync(join(f.root, '.agent-harness/catalog-lock.json'), 'utf8')).files[target]);
});
test('existing identical unmanaged file, changed unmanaged file, managed drift and missing are refused', t => {
  const f = fixture(t);
  put(f.root, target, '# sample\n');
  assert.throws(() => f.apply(), /automatic adoption is disabled/);
  assert.equal(existsSync(join(f.root, '.agent-harness/catalog-lock.json')), false);
  put(f.root, target, '# local');
  assert.throws(() => f.apply(), /Blocked catalog plan/);
  rmSync(join(f.root, target));
  f.apply();
  put(f.root, target, '# user edit');
  assert.throws(() => f.apply(), /Blocked catalog plan/);
  assert.equal(readFileSync(join(f.root, target), 'utf8'), '# user edit');
  rmSync(join(f.root, target));
  assert.throws(() => f.apply(), /Blocked catalog plan/);
  assert.equal(existsSync(join(f.root, target)), false);
});
test('exact profile, prior lock, target and manifest are bound to the reviewed digest', t => {
  const f = fixture(t);
  let reviewed = f.reviewed();
  put(f.root, '.agent-harness/profile.json', JSON.stringify(profile()) + '\n');
  assert.throws(() => f.apply(reviewed), /Stale plan/);
  reviewed = f.reviewed();
  put(f.root, target, '# sample\n');
  assert.throws(() => f.apply(reviewed), /Stale plan/);
  rmSync(join(f.root, target));
  reviewed = f.reviewed();
  const m = JSON.parse(readFileSync(join(f.source, 'catalog/manifest.json'), 'utf8'));
  put(f.source, 'catalog/manifest.json', JSON.stringify(m) + '\n');
  assert.throws(() => f.apply(reviewed), /Stale plan/);
  f.apply();
  reviewed = f.reviewed();
  const own = join(f.root, '.agent-harness/catalog-lock.json');
  writeFileSync(own, readFileSync(own, 'utf8') + '\n');
  assert.throws(() => f.apply(reviewed), /Stale plan/);
});
test('symlink targets and parent and a competing/stale mutex fail without touching outside files', t => {
  const f = fixture(t), outside = workspace(t);
  put(outside, 'SKILL.md', '# other');
  mkdirSync(dirname(join(f.root, target)), { recursive: true });
  symlinkSync(join(outside, 'SKILL.md'), join(f.root, target));
  assert.throws(() => f.apply(), /Blocked catalog plan/);
  rmSync(join(f.root, target));
  rmSync(join(f.root, '.agents'), { recursive: true });
  symlinkSync(outside, join(f.root, '.agents'), 'dir');
  assert.throws(() => f.apply(), /Blocked catalog plan/);
  assert.equal(readFileSync(join(outside, 'SKILL.md'), 'utf8'), '# other');
  rmSync(join(f.root, '.agents'));
  mkdirSync(join(f.root, '.agent-harness/catalog-apply.lock'));
  assert.throws(() => f.apply(), /Another apply or stale recovery lock/);
  assert.equal(existsSync(join(f.root, target)), false);
});
test('ordinary lock-commit I/O failure rolls back created files, modes and prior ownership', t => {
  const f = fixture(t);
  const originalLink = fs.linkSync, originalRename = fs.renameSync;
  function failLock(real) {
    return (a, b) => {
      if (b === join(f.root, '.agent-harness/catalog-lock.json')) throw new Error('simulated lock I/O error');
      return real(a, b);
    };
  }
  function inject() {
    fs.linkSync = failLock(originalLink);
    fs.renameSync = failLock(originalRename);
    syncBuiltinESMExports();
  }
  function reset() {
    fs.linkSync = originalLink; fs.renameSync = originalRename; syncBuiltinESMExports();
  }
  t.after(reset);
  inject();
  assert.throws(() => f.apply(), /simulated lock I\/O error/);
  reset();
  assert.equal(existsSync(join(f.root, '.agents')), false);
  assert.equal(existsSync(join(f.root, '.agent-harness/catalog-lock.json')), false);
  f.apply();
  const owner = readFileSync(join(f.root, '.agent-harness/catalog-lock.json'), 'utf8');
  fs.chmodSync(join(f.root, target), 0o640);
  f.setup('# new\n', 'v2');
  inject();
  assert.throws(() => f.apply(), /simulated lock I\/O error/);
  reset();
  assert.equal(readFileSync(join(f.root, target), 'utf8'), '# sample\n');
  assert.equal(fs.statSync(join(f.root, target)).mode & 0o777, 0o640);
  assert.equal(readFileSync(join(f.root, '.agent-harness/catalog-lock.json'), 'utf8'), owner);
  assert.equal(existsSync(join(f.root, '.agent-harness/catalog-apply.lock')), false);
});
test('real CLI runs local plan/apply in separate receiving repository', t => {
  const root = workspace(t);
  execFileSync('git', ['init', '-q', root]);
  const cli = fileURLToPath(new URL('../scripts/catalog.mjs', import.meta.url));
  const run = (...args) => JSON.parse(execFileSync(process.execPath, [cli, ...args], { encoding: 'utf8' }));
  const m = run('inventory');
  put(root, '.agent-harness/profile.json', JSON.stringify({ ...profile(), catalogVersion: m.version, packs: [], skills: ['agent-review'] }));
  const reviewed = run('plan', '--project', root);
  assert.match(reviewed.planDigest, /^[a-f0-9]{64}$/);
  assert.equal(run('apply', '--project', root, '--expect-plan', reviewed.planDigest).applied, true);
  assert.ok(existsSync(join(root, '.agents/skills/agent-review/SKILL.md')));
  assert.equal(run('plan', '--project', root).operations.every(op => op.action === 'unchanged'), true);
  assert.equal(existsSync(join(root, '.agents/hooks.json')), false);
  assert.equal(existsSync(join(root, 'AGENTS.md')), false);
});
