import { existsSync, readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LAUNCH_TOOLS = new Set(['Agent', 'Task', 'spawn_agent', 'collaboration.spawn_agent', 'followup_task', 'collaboration.followup_task']);
const FREE_AGENT_TYPES = new Set(['Explore', 'claude-code-guide', 'statusline-setup', 'Plan']);
const BRIEF_REF = /(?:[^\s"'`()<>]*\/)?work\/briefs\/[\w.-]+?\.md(?![\w-])/g;
const PACK_LINE = /^Context:[ \t]*(.*?)[ \t]*$/m;
const PACK_PATH = /^work\/context\/[\w.-]+\.md$/;
const NO_PACK_JUDGE = 'none, reviewer';

const WHY = 'The assignee needs the scope and the source material.';
const HOW = 'Reference work/briefs/task.md in the assignment. Add Context: work/context/task.md to the brief, or Context: none, reviewer for an independent review.';

const pass = () => ({ ok: true });
const refuse = (what) => ({ ok: false, message: `agent-gate: launch refused.\nProblem: ${what}\nReason: ${WHY}\nFix: ${HOW}` });

const pathApi = (cwd) => (cwd.startsWith('/') ? path.posix : path);
const slashed = (p) => p.split(path.sep).join('/');

function checkBrief(ref, cwd, { exists, read }) {
  const api = pathApi(cwd);
  const briefPath = slashed(api.resolve(cwd, ref));
  const root = api.dirname(api.dirname(api.dirname(briefPath)));
  if (!exists(briefPath)) return refuse(`missing brief ${ref} (${briefPath}).`);
  const line = read(briefPath).match(PACK_LINE);
  if (!line) return refuse(`missing Context: line in ${ref}.`);
  const value = line[1].replace(/`/g, '');
  if (value === NO_PACK_JUDGE) return pass();
  if (!PACK_PATH.test(value)) return refuse(`invalid Context: value in ${ref}: ${value}.`);
  if (!exists(slashed(api.resolve(root, value)))) return refuse(`${ref} references missing context ${value} (${slashed(api.resolve(root, value))}).`);
  return pass();
}

export function checkLaunch(input, deps) {
  if (!LAUNCH_TOOLS.has(input?.tool_name)) return pass();
  const toolInput = input.tool_input ?? {};
  const codex = input.tool_name.endsWith('spawn_agent') || input.tool_name.endsWith('followup_task');
  if (!codex && FREE_AGENT_TYPES.has(toolInput.subagent_type)) return pass();
  const prompt = codex ? toolInput.message : toolInput.prompt;
  const refs = [...new Set((typeof prompt === 'string' ? prompt : '').match(BRIEF_REF) ?? [])];
  if (refs.length === 0) return refuse('assignment must reference work/briefs/task.md.');
  const cwd = input.cwd ?? process.cwd();
  for (const ref of refs) {
    const verdict = checkBrief(ref, cwd, deps);
    if (!verdict.ok) return verdict;
  }
  return pass();
}

export function run(stdin, deps) {
  let input;
  try {
    input = JSON.parse(stdin);
  } catch (err) {
    return { code: 2, stderr: `agent-gate: invalid JSON (${err.message}).` };
  }
  const verdict = checkLaunch(input, deps);
  return verdict.ok ? { code: 0, stderr: '' } : { code: 2, stderr: verdict.message };
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length === 1 && !/^work\/briefs\/[\w.-]+\.md$/.test(args[0]))) {
    console.error('Pass a single work/briefs/task.md path or a hook event on stdin.');
    process.exit(2);
  }
  const input = args.length
    ? JSON.stringify({ tool_name: 'spawn_agent', tool_input: { message: args[0] } })
    : readFileSync(0, 'utf8');
  const out = run(input, { exists: existsSync, read: (p) => readFileSync(p, 'utf8') });
  if (out.stderr) process.stderr.write(`${out.stderr}\n`);
  process.exit(out.code);
}
