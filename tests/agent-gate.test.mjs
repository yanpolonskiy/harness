import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLaunch, run } from '../skills/agent-brief/scripts/agent-gate.mjs';

const ROOT = '/repo';
const FILES = {
  '/repo/work/briefs/task.md': '# Brief\n\nContext: work/context/task.md\n\n## Task\n',
  '/repo/work/briefs/judge.md': '# Reviewer brief\n\nContext: none, reviewer\n',
  '/repo/work/briefs/no-line.md': '# Brief without context line\n',
  '/repo/work/briefs/bad-value.md': 'Context: to be written later\n',
  '/repo/work/briefs/missing-pack.md': 'Context: work/context/ghost.md\n',
  '/repo/work/context/task.md': '# Context\n',
};
const deps = { exists: (p) => p in FILES, read: (p) => FILES[p] };
const launch = (prompt, extra = {}, tool = 'Agent') => ({
  hook_event_name: 'PreToolUse',
  tool_name: tool,
  tool_input: { prompt, subagent_type: 'general-purpose', ...extra },
  cwd: ROOT,
});

test('allows tools unrelated to agent launch', () => {
  const r = checkLaunch({ tool_name: 'Bash', tool_input: { command: 'ls' }, cwd: ROOT }, deps);
  assert.equal(r.ok, true);
});

test('checks the legacy Task tool name', () => {
  const r = checkLaunch(launch('do something', {}, 'Task'), deps);
  assert.equal(r.ok, false);
});

test('allows search and reference agents without a brief', () => {
  for (const type of ['Explore', 'claude-code-guide', 'statusline-setup', 'Plan']) {
    const r = checkLaunch(launch('find where X lives', { subagent_type: type }), deps);
    assert.equal(r.ok, true, type);
  }
});

test('rejects a task without a brief reference', () => {
  const r = checkLaunch(launch('complete the whole task'), deps);
  assert.equal(r.ok, false);
});

test('rejects a referenced brief that does not exist', () => {
  const r = checkLaunch(launch('read work/briefs/nope.md and execute'), deps);
  assert.equal(r.ok, false);
  assert.match(r.message, /work\/briefs\/nope\.md/);
});

test('accepts an absolute brief path with context', () => {
  const r = checkLaunch(launch('Read /repo/work/briefs/task.md and execute'), deps);
  assert.equal(r.ok, true);
});

test('accepts a brief path relative to cwd', () => {
  const r = checkLaunch(launch('Brief: work/briefs/task.md.'), deps);
  assert.equal(r.ok, true);
});

test('resolves context from the brief project root rather than the worktree cwd', () => {
  const input = { ...launch('Brief /repo/work/briefs/task.md'), cwd: '/repo/.claude/worktrees/agent-1' };
  assert.equal(checkLaunch(input, deps).ok, true);
});

test('accepts a reviewer with Context: none, reviewer', () => {
  const r = checkLaunch(launch('Brief /repo/work/briefs/judge.md'), deps);
  assert.equal(r.ok, true);
});

test('rejects a brief without the Context line', () => {
  const r = checkLaunch(launch('Brief /repo/work/briefs/no-line.md'), deps);
  assert.equal(r.ok, false);
  assert.match(r.message, /no-line\.md/);
});

test('rejects an invalid Context line value', () => {
  const r = checkLaunch(launch('Brief /repo/work/briefs/bad-value.md'), deps);
  assert.equal(r.ok, false);
});

test('rejects a missing context file', () => {
  const r = checkLaunch(launch('Brief /repo/work/briefs/missing-pack.md'), deps);
  assert.equal(r.ok, false);
  assert.match(r.message, /work\/context\/ghost\.md/);
});

test('rejection explains the problem, reason and fix', () => {
  const r = checkLaunch(launch('complete the whole task'), deps);
  assert.match(r.message, /Problem:/);
  assert.match(r.message, /Reason:.*scope/s);
  assert.match(r.message, /Fix:.*Context:.*work\/context\/task\.md/s);
});

test('run: rejection produces exit 2 and stderr', () => {
  const out = run(JSON.stringify(launch('without a brief')), deps);
  assert.equal(out.code, 2);
  assert.match(out.stderr, /Problem:/);
});

test('run: acceptance produces exit 0', () => {
  const out = run(JSON.stringify(launch('Brief /repo/work/briefs/task.md')), deps);
  assert.equal(out.code, 0);
});

test('run: rejects malformed JSON', () => {
  const out = run('{not json', deps);
  assert.equal(out.code, 2);
  assert.match(out.stderr, /agent-gate/);
});

for (const tool_name of ['spawn_agent', 'collaboration.spawn_agent', 'collaborationspawn_agent']) {
  test(`${tool_name}: worker/reviewer require brief in message`, () => {
    for (const agent_type of ['worker', 'code-reviewer', 'default']) {
      assert.equal(checkLaunch({ tool_name, cwd: ROOT, tool_input: { agent_type, message: 'do work' } }, deps).ok, false);
      assert.equal(checkLaunch({ tool_name, cwd: ROOT, tool_input: { agent_type, message: 'work/briefs/task.md' } }, deps).ok, true);
    }
    assert.equal(checkLaunch({ tool_name, cwd: ROOT, tool_input: {} }, deps).ok, false);
  });
}

// Follow-up is a real launch boundary: existing spawn cases never exercised its
// target/message payload. Missing briefs/packages must refuse with exit 2;
// healthy contextual follow-up must pass through the same production run API.
for (const tool_name of ['followup_task', 'collaboration.followup_task', 'collaborationfollowup_task']) {
  test(`${tool_name}: contextual follow-up requires a brief and an existing package`, () => {
    const input = (message) => ({
      hook_event_name: 'PreToolUse',
      tool_name,
      cwd: ROOT,
      tool_input: { target: '/root/worker', ...(message === undefined ? {} : { message }) },
    });
    assert.equal(run(JSON.stringify(input('Read work/briefs/task.md')), deps).code, 0);
    for (const message of [undefined, 'Continue the task', 'work/briefs/nope.md', 'work/briefs/missing-pack.md']) {
      const result = run(JSON.stringify(input(message)), deps);
      assert.equal(result.code, 2, String(message));
      assert.match(result.stderr, /agent-gate/);
    }
  });
}
