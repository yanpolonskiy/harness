import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, symlinkSync, mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = name => fileURLToPath(new URL('../skills/' + name, import.meta.url));
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'harness project-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}

test('installed decision skill reads decisions from the working project', t => {
  const cwd = fixture(t);
  mkdirSync(join(cwd, 'docs/decisions'), { recursive: true });
  writeFileSync(join(cwd, 'docs/decisions/d-001.md'), '## D-001. Example\n- Date: 2026-01-01\n');
  const run = (...args) => spawnSync(process.execPath, [cli('agent-decision/scripts/decisions.mjs'), ...args], { cwd });
  assert.equal(run('index', '--write').status, 0);
  assert.match(readFileSync(join(cwd, 'docs/decisions.md'), 'utf8'), /Example/);
  assert.equal(run('index', '--check').status, 0);
  writeFileSync(join(cwd, 'docs/decisions.md'), 'outdated');
  assert.equal(run('index', '--check').status, 1);
});

test('explicit preflight rejects missing context and accepts a ready brief', t => {
  const cwd = fixture(t);
  mkdirSync(join(cwd, 'work/briefs'), { recursive: true });
  mkdirSync(join(cwd, 'work/context'));
  writeFileSync(join(cwd, 'work/briefs/export.md'), 'Context: work/context/export.md\n');
  const run = () => spawnSync(process.execPath, [cli('agent-brief/scripts/agent-gate.mjs'), 'work/briefs/export.md'], { cwd });
  assert.equal(run().status, 2);
  writeFileSync(join(cwd, 'work/context/export.md'), '# Context');
  assert.equal(run().status, 0);
});

test('both CLIs run through installed skill directory symlinks', t => {
  const cwd = fixture(t);
  const local = join(cwd, '.agents/skills');
  mkdirSync(local, {recursive: true});
  for (const skill of ['agent-brief', 'agent-decision']) {
    symlinkSync(cli(skill), join(local, skill), 'dir');
  }
  mkdirSync(join(cwd, 'docs/decisions'), {recursive: true});
  const run = (script, ...args) => spawnSync(process.execPath, [join(local, script), ...args], {cwd});
  assert.equal(run('agent-brief/scripts/agent-gate.mjs', 'work/briefs/missing.md').status, 2);
  assert.equal(run('agent-decision/scripts/decisions.mjs', 'index', '--write').status, 0);
  assert.match(readFileSync(join(cwd, 'docs/decisions.md'), 'utf8'), /Decision index/);
});

test('Codex metadata does not declare dependencies as an array', () => {
  const skills = fileURLToPath(new URL('../skills/', import.meta.url));
  for (const id of readdirSync(skills)) {
    const file = join(skills, id, 'agents/openai.yaml');
    if (existsSync(file)) assert.doesNotMatch(readFileSync(file, 'utf8'), /^dependencies:\s*\[/m, id);
  }
});
