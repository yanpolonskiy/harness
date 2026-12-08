import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const roots = [];
after(() => roots.forEach(root => rmSync(root, { recursive: true, force: true })));
const fixture = () => { const root = mkdtempSync(join(tmpdir(), 'codex-hook-')); roots.push(root); return root; };
const invoke = (root, input) => spawnSync(process.execPath, [resolve('hooks/codex-agent-hook.mjs')], { cwd: root, input: JSON.stringify({ cwd: root, ...input }), encoding: 'utf8' });
test('lifecycle appends only whitelisted metadata with unknown tokens and stable identities', () => {
  const root = fixture();
  for (const hook_event_name of ['SubagentStart', 'SubagentStop']) {
    const out = invoke(root, { hook_event_name, session_id: 'session-1', agent_id: 'agent-1', model: 'gpt-6.1-sol', last_assistant_message: 'SECRET', tool_input: { message: 'SECRET' }, agent_transcript_path: '/secret' });
    assert.equal(out.status, 0, out.stderr);
  }
  const log = readFileSync(join(root, 'work/codex-agents.jsonl'), 'utf8');
  assert.doesNotMatch(log, /SECRET|secret|transcript/);
  const rows = log.trim().split('\n').map(JSON.parse);
  assert.equal(rows.length, 2);
  for (const row of rows) {
    assert.deepEqual(Object.keys(row).sort(), ['timestamp', 'session', 'agent', 'model', 'event', 'tokens'].sort());
    assert.equal(row.session, 'session-1'); assert.equal(row.agent, 'agent-1'); assert.equal(row.tokens, null);
    assert.equal(row.model, 'gpt-6.1-sol'); assert.ok(!Number.isNaN(Date.parse(row.timestamp)));
  }
  assert.deepEqual(rows.map(row => row.event), ['SubagentStart', 'SubagentStop']);
});
test('journal failure is nonblocking and diagnostic does not leak input or paths', () => {
  const root = fixture(); mkdirSync(join(root, 'work/codex-agents.jsonl'), { recursive: true });
  const out = invoke(root, { hook_event_name: 'SubagentStop', last_assistant_message: 'SECRET', session_id: 'session', agent_id: 'agent' });
  assert.equal(out.status, 0); assert.match(out.stderr, /codex-agent-hook/); assert.doesNotMatch(out.stderr, /SECRET|codex-hook-/);
});

test('malformed model objects remain unknown and never serialize message contents', () => {
  const root = fixture();
  const out = invoke(root, { hook_event_name: 'SubagentStop', session_id: 'session', agent_id: 'agent', model: { secret: 'SECRET' } });
  assert.equal(out.status, 0);
  const log = readFileSync(join(root, 'work/codex-agents.jsonl'), 'utf8');
  assert.equal(JSON.parse(log).model, null); assert.doesNotMatch(log, /SECRET|secret/);
});
