import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { selection, plan, validateManifest } from '../scripts/catalog.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const qualityGate = join(root, 'skills/constraint-driven-development/scripts/quality-gate.mjs');
function fixture(t) {
  const path = mkdtempSync(join(tmpdir(), 'harness-engineering-'));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}
function gate(dir, tool, payload) {
  const file = join(dir, 'report.json');
  writeFileSync(file, JSON.stringify(payload));
  const result = spawnSync(process.execPath, [qualityGate, tool, file], { cwd: dir, encoding: 'utf8' });
  assert.equal(result.signal, null, result.stderr);
  return result.status;
}

test('standalone quality gate distinguishes blocking Semgrep severities from clean, lower-severity and failed scans', t => {
  const dir = fixture(t);
  const report = { results: [], errors: [], paths: { scanned: ['example.ts'] } };
  assert.equal(gate(dir, 'semgrep', report), 0);
  assert.equal(gate(dir, 'semgrep', { ...report, results: [{ extra: { severity: 'WARNING' } }] }), 0);
  for (const severity of ['HIGH', 'ERROR', 'CRITICAL']) {
    assert.equal(gate(dir, 'semgrep', { ...report, results: [{ extra: { severity } }] }), 1);
  }
  assert.equal(gate(dir, 'semgrep', { ...report, errors: [{ message: 'scan failed' }] }), 2);
  assert.equal(gate(dir, 'semgrep', { ...report, paths: { scanned: [] } }), 2);
  assert.equal(gate(dir, 'semgrep', { ...report, results: [{ extra: { severity: 'UNKNOWN' } }] }), 2);
});

test('standalone quality gate rejects inaccessible or incomplete axe reports instead of passing them', t => {
  const dir = fixture(t);
  const page = { url: 'http://localhost:4173/example', violations: [] };
  assert.equal(gate(dir, 'axe', [page]), 0);
  assert.equal(gate(dir, 'axe', [{ ...page, violations: [{ impact: 'moderate' }] }]), 0);
  assert.equal(gate(dir, 'axe', [{ ...page, violations: [{ impact: 'serious' }] }]), 1);
  assert.equal(gate(dir, 'axe', [{ ...page, violations: [{ impact: 'critical' }] }]), 1);
  assert.equal(gate(dir, 'axe', [{ ...page, violations: [{ impact: null }] }]), 2);
  assert.equal(gate(dir, 'axe', [{ ...page, url: 'about:blank' }]), 2);
  assert.equal(gate(dir, 'axe', []), 2);
  const bad = join(dir, 'malformed.json');
  writeFileSync(bad, '{');
  assert.equal(spawnSync(process.execPath, [qualityGate, 'axe', bad], { cwd: dir }).status, 2);
});

test('real engineering pack catalog resolves legacy selection and blocks an existing unmanaged overlay', t => {
  const dir = fixture(t);
  const manifest = validateManifest(JSON.parse(readFileSync(join(root, 'catalog/manifest.json'), 'utf8')), root);
  const profile = { schemaVersion: 1, catalogVersion: manifest.version, runtime: 'codex',
    packs: ['go-postgres'], skills: ['tdd-workflow', 'security-review', 'test-audit'] };
  const expected = ['golang-patterns', 'golang-testing', 'postgres-patterns', 'security-and-hardening', 'test-audit', 'test-driven-development'];
  assert.deepEqual(selection(manifest, profile), expected);
  const first = plan(manifest, profile, null, dir);
  assert.equal(first.blocked, false);
  assert.ok(first.operations.some(o => o.path.endsWith('/security-and-hardening/references/hardening-patterns.md')));
  assert.ok(first.operations.some(o => o.path.endsWith('/test-driven-development/agents/openai.yaml')));
  assert.ok(first.operations.every(o => o.action === 'would-create'));
  assert.equal(existsSync(join(dir, '.agents')), false);
  const overlay = join(dir, '.agents/skills/security-and-hardening');
  mkdirSync(overlay, { recursive: true });
  const file = join(overlay, 'SKILL.md');
  writeFileSync(file, 'Project policy. Do not overwrite.');
  const blocked = plan(manifest, profile, null, dir);
  assert.equal(blocked.blocked, true);
  assert.equal(blocked.operations.find(o => o.path.endsWith('/security-and-hardening/SKILL.md')).action, 'blocked-unmanaged-different');
  assert.equal(readFileSync(file, 'utf8'), 'Project policy. Do not overwrite.');
});
