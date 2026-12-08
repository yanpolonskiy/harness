// Best-effort Codex lifecycle ledger. It is separate from Claude usage measurements.
// Tokens are unknown: never inspect undocumented transcripts or copy agent messages.
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
try {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  if (['SubagentStart', 'SubagentStop'].includes(input.hook_event_name)) {
    const id = value => typeof value === 'string' && /^[a-zA-Z0-9_.:/-]{1,200}$/.test(value) ? value : null;
    const row = { timestamp: new Date().toISOString(), session: id(input.session_id), agent: id(input.agent_id), model: id(input.model), event: input.hook_event_name, tokens: null };
    if (!row.session || !row.agent) throw new Error('missing_identity');
    const dir = join(process.cwd(), 'work');
    mkdirSync(dir, { recursive: true });
    // One O_APPEND write per small metadata record preserves concurrent appenders.
    appendFileSync(join(dir, 'codex-agents.jsonl'), JSON.stringify(row) + '\n', { mode: 0o600 });
  }
} catch {
  // Telemetry must not block the agent; errors deliberately omit input and paths.
  process.stderr.write('codex-agent-hook: metadata was not recorded (invalid event or journal unavailable).\n');
}
