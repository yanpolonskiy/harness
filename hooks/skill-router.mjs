// Shared Codex/Claude UserPromptSubmit context router; no external dependencies.
import { readFileSync, readdirSync, statSync, openSync, readSync, closeSync } from 'node:fs';
import { dirname, join, relative, resolve, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { canonical, requestedSkills, pick } from './skill-intents.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const readJSON = file => JSON.parse(readFileSync(file, 'utf8'));
function availableSkills(root, runtime, requested, namespace) {
  const roots = [];
  if (runtime === 'plugin') {
    // Native plugin hooks must never substitute another package's same-name skill.
    roots.push(resolve(here, '../skills'));
  } else {
    const local = runtime === 'claude' ? ['.claude/skills', '.agents/skills'] : ['.agents/skills', '.codex/skills', '.claude/skills'];
    roots.push(...local.map(directory => resolve(root, directory)));
    try {
      const configured = readJSON(join(root, `.${runtime}/agent-harness/skill-roots.json`));
      if (Array.isArray(configured.roots)) {
        for (const entry of configured.roots) {
          if (typeof entry === 'string' && !isAbsolute(entry)) roots.push(resolve(root, entry));
        }
      }
    } catch { /* Optional registration is absent or invalid. */ }
    if (runtime === 'claude' && process.env.CLAUDE_PLUGIN_ROOT) roots.push(join(process.env.CLAUDE_PLUGIN_ROOT, 'skills'));
    if (process.env.HOME) {
      for (const directory of local) roots.push(resolve(process.env.HOME, directory));
    }
  }
  const installed = new Map();
  const allowed = new Set(requested.flatMap(group => group.choices));
  function inspect(directory) {
    try {
      const file = join(directory, 'SKILL.md');
      if (statSync(file).size > 128 * 1024) return;
      const descriptor = openSync(file, 'r');
      const buffer = Buffer.alloc(4096);
      let prefix;
      try { prefix = buffer.subarray(0, readSync(descriptor, buffer, 0, buffer.length, 0)).toString('utf8'); }
      finally { closeSync(descriptor); }
      const header = prefix.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
      const name = header?.match(/^name:\s*["']?([a-z0-9_-]+(?::[a-z0-9_-]+)?)["']?\s*$/m)?.[1];
      if (!name || (name.includes(':') && !name.startsWith(namespace + ':')) || !allowed.has(canonical(name)) || installed.has(canonical(name))) return;
      installed.set(canonical(name), { file, text: readFileSync(file, 'utf8'), name });
    } catch { /* Missing, unreadable and dangling links are unavailable. */ }
  }
  for (const directory of new Set(roots)) {
    try {
      for (const entry of readdirSync(directory).sort()) {
        const candidate = join(directory, entry);
        inspect(candidate);
        // One namespace level supports layouts such as skills/plugin/agent-task.
        try {
          for (const child of readdirSync(candidate).sort()) inspect(join(candidate, child));
        } catch { /* Not a directory. */ }
      }
    } catch { /* A missing skills installation is normal. */ }
  }
  return installed;
}
// Invalid prompt-routing input never blocks a user prompt or echoes its contents.
try {
  const runtime = process.argv[2];
  if (!['codex', 'claude', 'plugin'].includes(runtime)) throw new Error('Unsupported runtime');
  const input = JSON.parse(readFileSync(0, 'utf8'));
  if (input?.hook_event_name === 'UserPromptSubmit' && typeof input.prompt === 'string' && input.prompt.length <= 256 * 1024) {
    const catalog = readJSON(join(here, 'skill-routing.json'));
    if (catalog.version !== 1 || !Array.isArray(catalog.routes)) throw new Error('Invalid route catalog');
    for (const route of catalog.routes) {
      if (!/^[a-z0-9-]+$/.test(route.skill) || !Array.isArray(route.any)) throw new Error('Invalid route');
      for (const pattern of [...route.any, ...(route.exclude ?? []), ...(route.questionAny ?? []), ...(route.conditionAny ?? [])]) new RegExp(pattern, 'iu');
    }
    const requested = requestedSkills(input.prompt, catalog);
    if (requested.length) {
      const cwd = resolve(typeof input.cwd === 'string' ? input.cwd : process.cwd());
      const git = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd, encoding: 'utf8', timeout: 1000 });
      const root = git.status === 0 && git.stdout.trim() ? resolve(git.stdout.trim()) : cwd;
      const installed = availableSkills(root, runtime, requested, catalog.namespace ?? 'agent-harness');
      const selected = pick(requested, installed);
      if (selected.length) {
        const files = selected.map(id => ({ id, skill: installed.get(id) }))
          .map(({ id, skill }) => ({ id, text: skill.text, location: relative(root, skill.file).split('\\').join('/') }));
        const pointers = files.map(({ id, location }, index) => `${index + 1}. ${id}: ${location}`).join('\n');
        const heading = `Apply these installed skills to the corresponding requested actions in order. Follow the user's instructions and project rules.\nThis is context injection, not a native Skill tool call.\nSelected skill files (in requested order; paths are relative to the receiving Git root, or hook cwd outside Git):\n${pointers}\n`;
        const bodies = files.map(({ id, text }) => `## Installed skill: ${id}\n${text}`).join('\n\n');
        const serialize = additionalContext => JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext } }) + '\n';
        let output = serialize(`${heading}\nResolve bundled references beside each source file. Full instructions follow.\n\n${bodies}`);
        if (Buffer.byteLength(output, 'utf8') > 8000) {
          output = serialize(`${heading}\nRead every selected SKILL.md above in full before carrying out its corresponding action. Resolve bundled references beside each file. No partial excerpts are included because the complete instructions exceed this hook's output budget.`);
        }
        // If exceptionally long filesystem paths alone exceed the budget, omit
        // routing rather than send a truncated or incomplete source list.
        if (Buffer.byteLength(output, 'utf8') <= 8000) process.stdout.write(output);
      }
    }
  }
} catch {
  process.stderr.write('skill-router: context was not added (invalid input or unavailable routing data).\n');
}
