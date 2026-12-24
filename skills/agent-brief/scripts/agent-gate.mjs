import { createHash, randomUUID } from 'node:crypto';
import { existsSync, lstatSync, readFileSync, realpathSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LAUNCH_TOOLS = new Set([
  'Agent', 'Task',
  'spawn_agent', 'collaboration.spawn_agent', 'collaborationspawn_agent',
  'followup_task', 'collaboration.followup_task', 'collaborationfollowup_task',
]);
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

// Project overlays may validate brief contents in their own language.
// null means unrelated or exempt. An empty array requires a refusal.
export function launchBriefs(input) {
  if (!LAUNCH_TOOLS.has(input?.tool_name)) return null;
  const toolInput = input.tool_input ?? {};
  const codex = input.tool_name.endsWith('spawn_agent') || input.tool_name.endsWith('followup_task');
  if (!codex && FREE_AGENT_TYPES.has(toolInput.subagent_type)) return null;
  const prompt = codex ? toolInput.message : toolInput.prompt;
  return [...new Set((typeof prompt === 'string' ? prompt : '').match(BRIEF_REF) ?? [])];
}

export function checkLaunch(input, deps) {
  const refs = launchBriefs(input);
  if (refs === null) return pass();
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

const BRIEF_PATH = /^work\/briefs\/[\w.-]+\.md$/;
// Short enough to discard an abandoned preparation after a normal tool round-trip.
const PREPARE_MS = 60_000;

function pendingPath(session, op, name) {
  if (!session || !['spawn_agent', 'followup_task'].includes(op) || !name ||
      typeof session !== 'string' || typeof name !== 'string') throw Error('Missing session, operation or recipient.');
  const key = createHash('sha256').update(JSON.stringify([session, op, name])).digest('hex');
  return path.join('work', '.brief-' + key);
}

// A rename to a unique path lets only one concurrent call consume a preparation.
function take(file) {
  const claimed = file + '.' + randomUUID();
  try {
    renameSync(file, claimed);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
  try {
    const stat = lstatSync(claimed);
    if (!stat.isFile() || Date.now() - stat.mtimeMs > PREPARE_MS) return null;
    const ref = readFileSync(claimed, 'utf8');
    return BRIEF_PATH.test(ref) ? ref : null;
  } finally {
    unlinkSync(claimed);
  }
}

function execute(validate, args) {
  const deps = { exists: existsSync, read: p => readFileSync(p, 'utf8') };
  if (args.length) {
    const [flag, op, name, ref] = args;
    const prepare = flag === '--prepare' && args.length === 4;
    const file = prepare && pendingPath(process.env.CODEX_THREAD_ID, op, name);
    if (file) take(file);
    const brief = prepare ? ref : args.length === 1 ? flag : '';
    if (!BRIEF_PATH.test(brief)) throw Error('Expected [--prepare <spawn_agent|followup_task> <recipient>] work/briefs/task.md');
    const result = validate(JSON.stringify({ tool_name: 'spawn_agent', tool_input: { message: brief } }), deps);
    if (file && result.code === 0) writeFileSync(file, brief, { flag: 'wx', mode: 0o600 });
    return result;
  }

  const event = JSON.parse(readFileSync(0, 'utf8'));
  const op = event.tool_name === 'collaborationspawn_agent' ? 'spawn_agent'
    : event.tool_name === 'collaborationfollowup_task' ? 'followup_task' : null;
  if (op && event.hook_event_name === 'PreToolUse' && event.session_id) {
    const input = event.tool_input ?? {};
    const name = op === 'spawn_agent' ? input.task_name : input.target;
    if (name) {
      const prepared = take(pendingPath(event.session_id, op, name));
      // Codex can hide the message. Validate the original brief again at dispatch.
      if (prepared && typeof input.message === 'string' && input.message.trim() && !launchBriefs(event).length) {
        event.cwd = process.cwd();
        input.message = prepared;
      }
    }
  }
  return validate(JSON.stringify(event), deps);
}

export function gateCLI(validate = run) {
  try {
    const result = execute(validate, process.argv.slice(2));
    if (result.stderr) console.error(result.stderr);
    process.exitCode = result.code;
  } catch (err) {
    console.error('agent-gate: launch refused.', err.message);
    process.exitCode = 2;
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) gateCLI();
