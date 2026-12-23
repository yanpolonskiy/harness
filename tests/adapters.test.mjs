import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Exercise actual installed commands: schema checks miss stale paths and cwd bugs.
const installer = fileURLToPath(new URL('../adapters/install.mjs', import.meta.url));
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'harness adapter project '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.equal(spawnSync('git', ['init', '-q', root]).status, 0);
  mkdirSync(join(root, 'nested'));
  return root;
}
const install = (kind, root, ...args) => spawnSync(process.execPath, [installer, kind, root, ...args], { encoding: 'utf8' });
const configFile = (kind, root) => join(root, kind === 'codex' ? '.codex/hooks.json' : '.claude/settings.json');
const readConfig = (kind, root) => JSON.parse(readFileSync(configFile(kind, root), 'utf8'));
const invoke = (root, command, input) => spawnSync('/bin/sh', ['-c', command], {
  cwd: join(root, 'nested'), env: { ...process.env, HOME: join(root, 'isolated-home'), CLAUDE_PLUGIN_ROOT: '' }, input: JSON.stringify({ cwd: root, ...input }), encoding: 'utf8',
});
for (const kind of ['codex', 'claude']) {
  test(`${kind}: preflight rejects missing brief and accepts ready brief from another git project`, t => {
    const root = fixture(t);
    const installed = install(kind, root);
    assert.equal(installed.status, 0, installed.stderr);
    const config = readConfig(kind, root);
    assert.deepEqual(Object.keys(config.hooks).sort(), kind === 'codex'
      ? ['PreToolUse', 'SubagentStart', 'SubagentStop', 'UserPromptSubmit'] : ['PreToolUse', 'UserPromptSubmit']);
    const entry = config.hooks.PreToolUse[0];
    const tools = kind === 'codex'
      ? ['spawn_agent', 'collaboration.spawn_agent', 'followup_task', 'collaboration.followup_task']
      : ['Agent', 'Task'];
    const matcher = new RegExp(`^(?:${entry.matcher})$`);
    for (const tool_name of tools) {
      assert.ok(matcher.test(tool_name), tool_name);
      const denied = invoke(root, entry.hooks[0].command, {
        hook_event_name: 'PreToolUse', tool_name,
        tool_input: { [kind === 'codex' ? 'message' : 'prompt']: 'Read work/briefs/task.md' },
      });
      assert.equal(denied.status, 2, denied.stderr);
      assert.match(denied.stderr, /agent-gate/);
    }
    mkdirSync(join(root, 'work/briefs'), { recursive: true });
    mkdirSync(join(root, 'work/context'));
    writeFileSync(join(root, 'work/briefs/task.md'), 'Context: work/context/task.md\n');
    writeFileSync(join(root, 'work/context/task.md'), '# Context\n');
    for (const tool_name of tools) {
      const accepted = invoke(root, entry.hooks[0].command, {
        hook_event_name: 'PreToolUse', tool_name,
        tool_input: { [kind === 'codex' ? 'message' : 'prompt']: 'Read work/briefs/task.md' },
      });
      assert.equal(accepted.status, 0, accepted.stderr);
    }
  });
  test(`${kind}: install preserves settings, is idempotent and refuses script conflicts`, t => {
    const root = fixture(t);
    mkdirSync(join(root, `.${kind}`));
    const previous = { enabled: false, hooks: { PreToolUse: [{ matcher: 'Other', hooks: [{ type: 'command', command: 'echo existing' }] }] } };
    writeFileSync(configFile(kind, root), JSON.stringify(previous));
    writeFileSync(join(root, `.${kind}/config.toml`), '# user settings\n');
    assert.equal(install(kind, root).status, 0);
    const first = readFileSync(configFile(kind, root), 'utf8');
    assert.equal(install(kind, root).status, 0);
    assert.equal(readFileSync(configFile(kind, root), 'utf8'), first);
    const config = JSON.parse(first);
    assert.equal(config.enabled, false);
    assert.deepEqual(config.hooks.PreToolUse[0], previous.hooks.PreToolUse[0]);
    assert.equal(config.hooks.PreToolUse.length, 2);
    assert.equal(readFileSync(join(root, `.${kind}/config.toml`), 'utf8'), '# user settings\n');
    const script = join(root, `.${kind}/agent-harness/agent-gate.mjs`);
    writeFileSync(script, '// local customization\n');
    assert.notEqual(install(kind, root).status, 0);
    assert.equal(readFileSync(script, 'utf8'), '// local customization\n');
    assert.equal(readFileSync(configFile(kind, root), 'utf8'), first);
  });
  test(`${kind}: malformed config is refused without replacing it or installing files`, t => {
    const root = fixture(t);
    mkdirSync(join(root, `.${kind}`));
    for (const text of ['{broken', '{"hooks":{"PreToolUse":{}}}']) {
      writeFileSync(configFile(kind, root), text);
      assert.notEqual(install(kind, root).status, 0);
      assert.equal(readFileSync(configFile(kind, root), 'utf8'), text);
      assert.equal(existsSync(join(root, `.${kind}/agent-harness`)), false);
    }
  });
}
test('Codex start/stop journal metadata in the receiving project root', t => {
  const root = fixture(t);
  assert.equal(install('codex', root).status, 0);
  const config = readConfig('codex', root);
  for (const hook_event_name of ['SubagentStart', 'SubagentStop']) {
    const out = invoke(root, config.hooks[hook_event_name][0].hooks[0].command, {
      hook_event_name, session_id: 'session', agent_id: 'agent', model: 'model', message: 'SECRET',
    });
    assert.equal(out.status, 0, out.stderr);
  }
  const log = readFileSync(join(root, 'work/codex-agents.jsonl'), 'utf8');
  assert.doesNotMatch(log, /SECRET/);
  const rows = log.trim().split('\n').map(JSON.parse);
  assert.deepEqual(rows.map(row => row.event), ['SubagentStart', 'SubagentStop']);
  assert.ok(rows.every(row => row.tokens === null && row.session === 'session' && row.agent === 'agent'));
  assert.equal(existsSync(join(root, 'nested/work')), false);
});

for (const kind of ['codex', 'claude']) {
  test(`${kind}: installed UserPromptSubmit command loads an independently installed symlinked skill`, t => {
    const root = fixture(t);
    assert.equal(install(kind, root).status, 0);
    const entry = readConfig(kind, root).hooks.UserPromptSubmit[0];
    assert.equal(entry.matcher, undefined);
    const command = entry.hooks[0].command;
    const input = { hook_event_name: 'UserPromptSubmit', prompt: '$agent-task', cwd: join(root, 'nested') };
    const empty = invoke(root, command, input);
    assert.equal(empty.status, 0, empty.stderr);
    assert.equal(empty.stdout, '');
    mkdirSync(join(root, '.agents/skills'), { recursive: true });
    symlinkSync(fileURLToPath(new URL('../skills/agent-task', import.meta.url)), join(root, '.agents/skills/agent-task'), 'dir');
    const out = invoke(root, command, input);
    assert.equal(out.status, 0, out.stderr);
    const context = JSON.parse(out.stdout).hookSpecificOutput;
    assert.equal(context.hookEventName, 'UserPromptSubmit');
    assert.match(context.additionalContext, /name: agent-task/);
    assert.ok(!context.additionalContext.includes(root));
  });
  test(`${kind}: installer registers relative plugin skills roots without changing existing settings`, t => {
    const root = fixture(t);
    mkdirSync(join(root, 'vendor/plugin/skills/agent-review'), { recursive: true });
    writeFileSync(join(root, 'vendor/plugin/skills/agent-review/SKILL.md'), '---\nname: agent-harness:agent-review\n---\nApply registered plugin instructions.');
    const out = install(kind, root, '--skills-dir', 'vendor/plugin/skills');
    assert.equal(out.status, 0, out.stderr);
    assert.equal(install(kind, root, '--skills-dir', 'vendor/plugin/skills').status, 0);
    const roots = JSON.parse(readFileSync(join(root, `.${kind}/agent-harness/skill-roots.json`), 'utf8'));
    assert.deepEqual(roots, { roots: ['vendor/plugin/skills'] });
    const command = readConfig(kind, root).hooks.UserPromptSubmit[0].hooks[0].command;
    const routed = invoke(root, command, { hook_event_name: 'UserPromptSubmit', prompt: '/agent-harness:agent-review' });
    assert.equal(routed.status, 0, routed.stderr);
    assert.match(JSON.parse(routed.stdout).hookSpecificOutput.additionalContext, /Apply registered plugin instructions/);
    const before = readFileSync(configFile(kind, root), 'utf8');
    assert.notEqual(install(kind, root, '--skills-dir', join(root, 'vendor/plugin/skills')).status, 0);
    assert.equal(readFileSync(configFile(kind, root), 'utf8'), before);
  });
}

for (const kind of ['codex', 'claude']) {
  test(`${kind}: factual claims policy reaches ordinary prompts once without selecting a skill`, t => {
    const root = fixture(t);
    for (let i = 0; i < 2; i++) {
      const result = install(kind, root);
      assert.equal(result.status, 0, result.stderr);
    }
    const hooks = readConfig(kind, root).hooks.UserPromptSubmit.flatMap(group => group.hooks);
    const contexts = hooks.flatMap(({ command }) => {
      const result = invoke(root, command, { hook_event_name: 'UserPromptSubmit', prompt: 'Что сейчас на сервере? private-canary' });
      assert.equal(result.status, 0, result.stderr);
      assert.doesNotMatch(result.stdout + result.stderr, /private-canary/);
      return result.stdout ? [JSON.parse(result.stdout).hookSpecificOutput.additionalContext] : [];
    });
    assert.equal(contexts.length, 1, 'Expected one evidence policy for an ordinary prompt');
    assert.match(contexts[0], /every factual claim/i);
    assert.match(contexts[0], /link/i);
    assert.match(contexts[0], /unverified/i);
    assert.doesNotMatch(contexts[0], /Installed skill:/);
  });
}
