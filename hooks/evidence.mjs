import { readFileSync } from 'node:fs';

function submit() {
  let event;
  try {
    event = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return;
  }
  if (event?.hook_event_name !== 'UserPromptSubmit' || typeof event.prompt !== 'string' || !event.prompt.trim()) return;
  const additionalContext = readFileSync(new URL('./evidence.md', import.meta.url), 'utf8').trim();
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext },
  }) + '\n');
}

submit();
