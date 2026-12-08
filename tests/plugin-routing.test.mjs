import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

test('every original skill ships with a prompt route', () => {
  const catalog = JSON.parse(readFileSync(join(root, 'hooks/skill-routing.json'), 'utf8'));
  const ids = catalog.routes.map(route => route.skill).sort();
  const originalSkills = readdirSync(join(root, 'skills')).filter(name =>
    existsSync(join(root, 'skills', name, 'SKILL.md')) &&
    !existsSync(join(root, 'skills', name, 'SOURCE.md')));
  assert.deepEqual(ids, originalSkills.sort());
});

test('the plugin injects its installed design skill from an unrelated receiving project', t => {
  const project = mkdtempSync(join(tmpdir(), 'harness-plugin-test-'));
  t.after(() => rmSync(project, { recursive: true, force: true }));
  const plugin = join(project, 'plugin with spaces');
  symlinkSync(root, plugin, 'dir');
  const unrelated = join(project, '.claude/skills/art-direct-interface');
  mkdirSync(unrelated, { recursive: true });
  writeFileSync(join(unrelated, 'SKILL.md'), '---\nname: art-direct-interface\n---\nShadow copy.');
  const config = JSON.parse(readFileSync(join(plugin, 'hooks/hooks.json'), 'utf8'));
  const hooks = config.hooks.UserPromptSubmit.flatMap(group => group.hooks);
  assert.equal(hooks.length, 1);
  assert.equal(hooks[0].additionalContextLimit, 5000);
  const event = { cwd: project, hook_event_name: 'UserPromptSubmit', prompt: 'Переработай интерфейс заказа' };
  const run = spawnSync('/bin/sh', ['-c', hooks[0].command], {
    cwd: project, env: { PATH: process.env.PATH, HOME: project, CLAUDE_PLUGIN_ROOT: plugin },
    input: JSON.stringify(event), encoding: 'utf8',
  });
  assert.equal(run.status, 0, run.stderr);
  const result = JSON.parse(run.stdout).hookSpecificOutput;
  assert.equal(result.hookEventName, 'UserPromptSubmit');
  assert.ok(result.additionalContext.includes('# Art-direct an interface'));
  assert.ok(!result.additionalContext.includes('Shadow copy.'));
});

test('each published catalog example selects the advertised original skill', () => {
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  const examples = readme.matchAll(/^\| \[([\w-]+)\]\(skills\/[^)]+\) \| “(.+)” \|$/gm);
  const tested = [];
  for (const [, skill, prompt] of examples) {
    const run = spawnSync(process.execPath, [join(root, 'hooks/skill-router.mjs'), 'plugin'], {
      input: JSON.stringify({ hook_event_name: 'UserPromptSubmit', prompt, cwd: root }),
      encoding: 'utf8',
    });
    assert.equal(run.status, 0, run.stderr);
    assert.ok(run.stdout && JSON.parse(run.stdout).hookSpecificOutput.additionalContext.includes(skill), prompt);
    tested.push(skill);
  }
  const catalog = JSON.parse(readFileSync(join(root, 'hooks/skill-routing.json'), 'utf8'));
  assert.deepEqual(tested.sort(), catalog.routes.map(route => route.skill).sort());
});
