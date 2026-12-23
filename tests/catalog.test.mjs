import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, symlinkSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { gitBlobSha, validateManifest, selection, plan } from '../scripts/catalog.mjs';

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
  const root = mkdtempSync(join(tmpdir(), 'harness-catalog-'));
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
