// Repository-owned verification floor. Every run replans and executes fresh argv.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const manifest = '.agent-harness/verification.json';
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = value => typeof value === 'string' && value.trim().length > 0 && !value.includes('\0');
const idPattern = /^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/;
const requireValue = (condition, message) => { if (!condition) throw new Error(message); };
function argumentsOf(args) {
  const [mode, ...rest] = args;
  requireValue(['plan', 'run'].includes(mode), 'Usage: verify.mjs <plan|run> --base <git-ref> [--release] [--add <check-id> ...]');
  const options = { mode, base: null, release: false, add: [] };
  for (let index = 0; index < rest.length; index++) {
    const arg = rest[index];
    if (arg === '--release' && !options.release) options.release = true;
    else if (arg === '--base' && options.base === null && text(rest[index + 1])) options.base = rest[++index];
    else if (arg === '--add' && text(rest[index + 1])) options.add.push(rest[++index]);
    else throw new Error(`Unknown, repeated, or incomplete argument: ${arg}`);
  }
  requireValue(options.base !== null, '--base is required; choose an explicit comparison reference.');
  return options;
}
function validate(config) {
  requireValue(object(config) && config.version === 1, 'Policy must be an object with version: 1.');
  requireValue(object(config.checks) && Object.keys(config.checks).length > 0, 'checks must be a nonempty object.');
  for (const [id, check] of Object.entries(config.checks)) {
    requireValue(idPattern.test(id), `Invalid check ID: ${id}`);
    requireValue(object(check) && text(check.purpose), `Check ${id} needs a nonempty purpose.`);
    requireValue(Array.isArray(check.command) && check.command.length > 0 && text(check.command[0]) &&
      check.command.every(arg => typeof arg === 'string' && !arg.includes('\0')), `Check ${id} needs an argv string array command.`);
  }
  const references = (values, field, nonempty = false) => {
    requireValue(Array.isArray(values) && (!nonempty || values.length > 0), `${field} must be ${nonempty ? 'a nonempty' : 'an'} array of check IDs.`);
    for (const id of values) requireValue(typeof id === 'string' && Object.hasOwn(config.checks, id), `${field} references unknown check: ${String(id)}`);
  };
  references(config.baseline, 'baseline', true);
  references(config.release, 'release');
  requireValue(Array.isArray(config.changes), 'changes must be an array.');
  for (const [index, rule] of config.changes.entries()) {
    requireValue(object(rule) && text(rule.name), `changes[${index}] needs a name.`);
    requireValue(Array.isArray(rule.paths) && rule.paths.length > 0, `Change rule ${rule.name} needs nonempty paths.`);
    for (const path of rule.paths) {
      requireValue(text(path) && !path.startsWith('/') && !/^[a-zA-Z]:/.test(path) && !path.includes('\\'), `Invalid repository-relative path in ${rule.name}.`);
      const segments = (path.endsWith('/') ? path.slice(0, -1) : path).split('/');
      requireValue(segments.every(segment => segment && segment !== '.' && segment !== '..'), `Invalid path segments in ${rule.name}: ${path}`);
    }
    references(rule.required, `Change rule ${rule.name} required`);
  }
  return config;
}
function git(cwd, args) {
  const out = spawnSync('git', args, { cwd, encoding: 'utf8', shell: false });
  requireValue(!out.error && out.status === 0, `Git query failed: ${args[0]}${out.stderr ? ` (${out.stderr.trim()})` : ''}`);
  return out.stdout;
}
function changedPaths(root, base) {
  // Union each boundary independently: a dirty revert must not cancel a committed
  // change, and rename detection must never hide the deleted source path.
  const sources = [
    git(root, ['diff', '--name-only', '-z', '--no-renames', base, 'HEAD', '--']),
    git(root, ['diff', '--cached', '--name-only', '-z', '--no-renames', 'HEAD', '--']),
    git(root, ['diff', '--name-only', '-z', '--no-renames', '--']),
    git(root, ['ls-files', '--others', '--exclude-standard', '-z']),
  ];
  return [...new Set(sources.flatMap(value => value.split('\0').filter(Boolean)))];
}
function makePlan(config, paths, options) {
  const required = new Map();
  const add = (ids, reason) => {
    for (const id of ids) {
      if (!required.has(id)) required.set(id, []);
      if (!required.get(id).includes(reason)) required.get(id).push(reason);
    }
  };
  add(config.baseline, 'baseline');
  for (const rule of config.changes) {
    const matches = paths.filter(file => rule.paths.some(path => path.endsWith('/') ? file.startsWith(path) : file === path));
    if (matches.length) add(rule.required, `change: ${rule.name} (${matches.join(', ')})`);
  }
  const unknown = paths.filter(file => !config.changes.some(rule => rule.paths.some(path => path.endsWith('/') ? file.startsWith(path) : file === path)));
  if (unknown.length) add(Object.keys(config.checks), `unmapped paths: ${unknown.join(', ')}`);
  if (paths.includes(manifest)) add(Object.keys(config.checks), 'verification policy changed');
  if (options.release) add(config.release, 'release');
  add(options.add, 'explicit addition');
  return required;
}
try {
  const options = argumentsOf(process.argv.slice(2));
  const root = git(process.cwd(), ['rev-parse', '--show-toplevel']).trim();
  let config;
  try { config = validate(JSON.parse(readFileSync(join(root, manifest), 'utf8'))); }
  catch (error) { throw new Error(`Cannot use ${manifest}: ${error.message}`); }
  for (const id of options.add) requireValue(Object.hasOwn(config.checks, id), `--add references unknown check: ${id}`);
  const commit = git(root, ['rev-parse', '--verify', '--end-of-options', `${options.base}^{commit}`]).trim();
  const bases = git(root, ['merge-base', '--all', commit, 'HEAD']).trim().split('\n').filter(Boolean);
  requireValue(bases.length > 0, 'No merge base exists with the requested comparison reference.');
  const paths = [...new Set(bases.flatMap(base => changedPaths(root, base)))];
  const required = makePlan(config, paths, options);
  console.log(`Verification ${options.mode}; comparison merge base: ${bases.join(', ')}`);
  console.log(`Changed paths: ${paths.length ? paths.join(', ') : '(none)'}`);
  console.log('Required checks:');
  for (const [id, reasons] of required) {
    console.log(`- ${id}: ${config.checks[id].purpose}`);
    console.log(`  Reasons: ${reasons.join('; ')}`);
    console.log(`  Command: ${JSON.stringify(config.checks[id].command)}`);
  }
  let red = false;
  for (const id of required.keys()) {
    if (options.mode === 'plan') { console.log(`[planned] ${id}`); continue; }
    const [executable, ...args] = config.checks[id].command;
    const out = spawnSync(executable, args, { cwd: root, shell: false, stdio: 'inherit' });
    let status;
    let detail = '';
    if (out.error) { status = 'blocked'; detail = ` (${out.error.code ?? 'cannot start'})`; }
    else if (out.status === 77) { status = 'skipped'; detail = ' (exit 77)'; }
    else if (out.status === 0) status = 'passed';
    else { status = 'failed'; detail = out.signal ? ` (signal ${out.signal})` : ` (exit ${out.status})`; }
    if (status !== 'passed') red = true;
    console.log(`\n[${status}] ${id}${detail}`);
  }
  if (options.mode === 'plan') console.log('Plan only: no checks executed; no passing verification result was produced.');
  else console.log(red ? 'Verification did not pass.' : 'All required checks passed in this run.');
  process.exitCode = red ? 1 : 0;
} catch (error) {
  console.error(`Verification blocked: ${error.message}`);
  process.exitCode = 2;
}
