// Shared Codex/Claude UserPromptSubmit context router; no external dependencies.
import { readFileSync, readdirSync, statSync, openSync, readSync, closeSync } from 'node:fs';
import { dirname, join, relative, resolve, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const readJSON = file => JSON.parse(readFileSync(file, 'utf8'));
const canonical = name => name.split(':').at(-1);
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
const prohibited = /(?:^|\s)(?:do not\s|don’t\s|don't\s|never\s|не\s+(?:используй|применяй|меняй|исправляй|перерабатывай|делай|запускай|вызывай|трогай|надо|нужно)(?:\s|$))/iu;
function requestedSkills(prompt, catalog) {
  // Match intent before touching skill directories. Keep condition/prohibition
  // scope intact; action order comes from match offsets, not catalog order.
  const plain = prompt.replace(/```[\s\S]*?```|"[^"\n]*"|«[^»]*»/g, ' ')
    .replace(/`([^`]*)`/g, (_, content) => /^[$/](?:[a-z0-9_-]+:)?[a-z0-9_-]+$/i.test(content) ? content : ' ');
  const known = new Set(catalog.routes.map(route => route.skill));
  const namespace = catalog.namespace ?? 'agent-harness';
  return plain.split(/[.!?;\n]+/).flatMap(sentence => {
    const leading = sentence.trim().replace(/^(?:(?:please|could you|can you|would you|will you|мог бы ты|можешь|можете|пожалуйста)[,\s]+)+/iu, '');
    const explanatory = /^(?:what|which|why|how|explain|describe|что|какие|почему|как|объясни|объяснить|расскажи|переведи|translate)(?:\s|:)/iu.test(leading);
    // Only catalog-declared, current-change questions can bypass the explanation
    // guard. Other methods and explicit skill mentions remain excluded here.
    const questionRoutes = new Set(explanatory ? catalog.routes.filter(route =>
      (route.questionAny ?? []).some(pattern => new RegExp(pattern, 'iu').test(leading))).map(route => route.skill) : []);
    if ((explanatory && questionRoutes.size === 0) ||
      /(?:^|\s|,)(?:if|unless|если)(?:\s|,)/iu.test(leading) || /^(?:when|когда)(?:\s|,)/iu.test(leading) ||
      /(?:\bonly if\b|только если)/iu.test(leading) ||
      (prohibited.test(leading) && prohibited.exec(leading).index === 0)) return [];
    const clauses = prohibited.test(sentence) ? sentence.split(',') : [sentence];
    return clauses.flatMap(clause => {
      const prohibition = prohibited.exec(clause);
      if (prohibition) clause = clause.slice(0, prohibition.index);
      const explicitTokens = explanatory ? [] : [...clause.matchAll(/(?:^|\s)[$/]((?:[a-z0-9_-]+:)?[a-z0-9_-]+)(?=$|\s|[,.:!?])/gi)];
      const foreign = new Set(explicitTokens.filter(match => match[1].includes(':') && !match[1].startsWith(namespace + ':')).map(match => canonical(match[1])));
      // Contrast markers exclude only the following explicit skill token. They
      // do not suppress a later positive action such as 'then prepare a handoff'.
      const contrasted = match => /(?:^|\s)(?:instead\s+of|rather\s+than|not|вместо|а\s+не)\s*$/iu.test(clause.slice(0, match.index));
      const matches = explicitTokens.filter(match => !contrasted(match) && known.has(canonical(match[1])) &&
        (!match[1].includes(':') || match[1].startsWith(namespace + ':')))
        .map(match => ({ index: match.index, priority: -1, skill: canonical(match[1]) }));
      catalog.routes.forEach((route, priority) => {
        if ((explanatory && !questionRoutes.has(route.skill)) || foreign.has(route.skill) || (route.exclude ?? []).some(pattern => new RegExp(pattern, 'iu').test(clause))) return;
        for (const pattern of [...route.any, ...(explanatory ? route.questionAny ?? [] : [])]) {
          for (const match of clause.matchAll(new RegExp(pattern, 'giu'))) {
            if (/(?:^|\s)не\s+$/iu.test(clause.slice(0, match.index))) continue;
            matches.push({ index: match.index, priority, skill: route.skill });
          }
        }
      });
      matches.sort((a, b) => a.index - b.index || a.priority - b.priority);
      const groups = [];
      for (const match of matches) {
        const last = groups.at(-1);
        if (last?.index === match.index) last.choices.push(match.skill);
        else groups.push({ index: match.index, explicit: false, choices: [match.skill] });
      }
      return groups;
    });
  });
}
function pick(requested, installed) {
  const result = [];
  for (const group of requested) {
    const available = group.choices.filter(id => installed.has(id));
    for (const id of group.explicit ? available : available.slice(0, 1)) {
      if (!result.includes(id)) result.push(id);
    }
  }
  return result;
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
      for (const pattern of [...route.any, ...(route.exclude ?? []), ...(route.questionAny ?? [])]) new RegExp(pattern, 'iu');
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
