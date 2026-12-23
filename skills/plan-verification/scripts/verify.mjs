// Repository-owned verification floor. Every run replans and executes fresh argv.
import { readFileSync, writeFileSync, mkdtempSync, rmSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { join, resolve, dirname, relative, isAbsolute, sep } from 'node:path';

const manifest = '.agent-harness/verification.json';
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = value => typeof value === 'string' && value.trim().length > 0 && !value.includes('\0');
const idPattern = /^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/;
const requireValue = (condition, message) => { if (!condition) throw new Error(message); };
function argumentsOf(args) {
  const [mode, ...rest] = args;
  requireValue(['plan', 'run', 'verify-receipt'].includes(mode), 'Usage: verify.mjs <plan|run|verify-receipt> --base <git-ref> [--release] [--add <check-id> ...] [--receipt <file>]');
  const options = { mode, base: null, release: false, add: [], receipt: null };
  for (let index = 0; index < rest.length; index++) {
    const arg = rest[index];
    if (arg === '--release' && !options.release) options.release = true;
    else if (arg === '--base' && options.base === null && text(rest[index + 1])) options.base = rest[++index];
    else if (arg === '--receipt' && options.receipt === null && text(rest[index + 1])) options.receipt = resolve(rest[++index]);
    else if (arg === '--add' && text(rest[index + 1])) options.add.push(rest[++index]);
    else throw new Error(`Unknown, repeated, or incomplete argument: ${arg}`);
  }
  requireValue(options.base !== null, '--base is required; choose an explicit comparison reference.');
  requireValue(mode !== 'plan' || options.receipt === null, 'A plan cannot create a receipt.');
  requireValue(mode !== 'verify-receipt' || options.receipt !== null, 'verify-receipt needs --receipt.');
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
    requireValue(check.requireTests === undefined || typeof check.requireTests === 'boolean', `Check ${id} requireTests must be boolean.`);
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
function candidate(root) {
  return {
    sha: git(root, ['rev-parse', 'HEAD']).trim(),
    tree: git(root, ['rev-parse', 'HEAD^{tree}']).trim(),
    clean: git(root, ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--ignore-submodules=none']) === '',
  };
}
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
const hash = value => createHash('sha256').update(value).digest('hex');
function runCheck(root, check) {
  const [executable, ...args] = check.command;
  const dir = check.requireTests ? mkdtempSync(join(tmpdir(), 'harness-check-')) : null;
  try {
    const report = dir && join(dir, 'result.json');
    const env = { ...process.env };
    // Never inherit another verification's report path.
    delete env.AGENT_HARNESS_CHECK_REPORT;
    if (report) env.AGENT_HARNESS_CHECK_REPORT = report;
    const out = spawnSync(executable, args, { cwd: root, shell: false, stdio: 'inherit', env });
    if (out.error) return { status: 'blocked', detail: out.error.code ?? 'cannot start' };
    if (out.status === 77) return { status: 'skipped', detail: 'exit 77' };
    if (out.status !== 0) return { status: 'failed', detail: out.signal ? `signal ${out.signal}` : `exit ${out.status}` };
    if (report) {
      let counts;
      try { counts = JSON.parse(readFileSync(report, 'utf8')); }
      catch { return { status: 'blocked', detail: 'required fresh test report missing or invalid' }; }
      if (!object(counts) || !['passed','failed','skipped'].every(key => Number.isSafeInteger(counts[key]) && counts[key] >= 0))
        return { status: 'blocked', detail: 'invalid test counts' };
      const tests = { passed: counts.passed, failed: counts.failed, skipped: counts.skipped };
      if (tests.failed > 0) return { status: 'failed', detail: 'test failures reported', tests };
      if (tests.skipped > 0) return { status: 'skipped', detail: 'required tests skipped', tests };
      if (!tests.passed) return { status: 'failed', detail: 'zero tests executed', tests };
      return { status: 'passed', tests };
    }
    return { status: 'passed' };
  } finally { if (dir) rmSync(dir, { recursive: true, force: true }); }
}
try {
  const options = argumentsOf(process.argv.slice(2));
  const root = git(process.cwd(), ['rev-parse', '--show-toplevel']).trim();
  let config, policyText;
  try { policyText = readFileSync(join(root, manifest), 'utf8'); config = validate(JSON.parse(policyText)); }
  catch (error) { throw new Error(`Cannot use ${manifest}: ${error.message}`); }
  for (const id of options.add) requireValue(Object.hasOwn(config.checks, id), `--add references unknown check: ${id}`);
  const commit = git(root, ['rev-parse', '--verify', '--end-of-options', `${options.base}^{commit}`]).trim();
  const bases = git(root, ['merge-base', '--all', commit, 'HEAD']).trim().split('\n').filter(Boolean);
  requireValue(bases.length > 0, 'No merge base exists with the requested comparison reference.');
  const initial = candidate(root);
  const paths = [...new Set(bases.flatMap(base => changedPaths(root, base)))].sort();
  const required = makePlan(config, paths, options);
  const identity = {
    candidate: initial,
    base: commit,
    mergeBases: bases.sort(),
    changedPaths: paths,
    release: options.release,
    additions: options.add,
    policySha256: hash(policyText),
    runnerSha256: hash(readFileSync(new URL(import.meta.url))),
    checks: [...required].map(([id, reasons]) => ({
      id, reasons, command: config.checks[id].command, requireTests: config.checks[id].requireTests === true
    })),
  };
  if (options.receipt !== null) {
    requireValue(initial.clean, 'A receipt requires a clean committed candidate.');
    const output = join(realpathSync(dirname(options.receipt)), options.receipt.split(sep).at(-1));
    const rel = relative(realpathSync(root), output);
    requireValue(rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel), 'Receipt path must be outside the receiving worktree.');
  }
  if (options.mode === 'verify-receipt') {
    const receipt = JSON.parse(readFileSync(options.receipt, 'utf8'));
    requireValue(receipt.version === 1 && same(receipt.identity, identity), 'Receipt identity or required scope differs from current candidate.');
    requireValue(receipt.status === 'passed' && same(receipt.finalCandidate, initial) &&
      Array.isArray(receipt.results) && receipt.results.length === identity.checks.length &&
      receipt.results.every((result, index) => {
        const check = identity.checks[index];
        return result.id === check.id && result.status === 'passed' &&
          (!check.requireTests || (Number.isSafeInteger(result.tests?.passed) && result.tests.passed > 0 &&
            result.tests.failed === 0 && result.tests.skipped === 0));
      }), 'Receipt does not cover every required passing check.');
    console.log('Receipt matches current clean candidate and required scope. It is local evidence, not an authenticated attestation.');
    process.exit(0);
  }
  console.log(`Verification ${options.mode}; comparison merge base: ${bases.join(', ')}`);
  console.log(`Changed paths: ${paths.length ? paths.join(', ') : '(none)'}`);
  console.log('Required checks:');
  for (const [id, reasons] of required) {
    console.log(`- ${id}: ${config.checks[id].purpose}`);
    console.log(`  Reasons: ${reasons.join('; ')}`);
    console.log(`  Command: ${JSON.stringify(config.checks[id].command)}`);
  }
  let red = false;
  const results = [];
  for (const id of required.keys()) {
    if (options.mode === 'plan') { console.log(`[planned] ${id}`); continue; }
    const result = runCheck(root, config.checks[id]);
    if (options.receipt && (!same(candidate(root), initial) ||
      hash(readFileSync(new URL(import.meta.url))) !== identity.runnerSha256 ||
      hash(readFileSync(join(root, manifest))) !== identity.policySha256)) {
      result.status = 'blocked';
      result.detail = 'candidate changed during verification';
    }
    if (result.status !== 'passed') red = true;
    results.push({ id, ...result });
    console.log(`\n[${result.status}] ${id}${result.detail ? ` (${result.detail})` : ''}`);
  }
  if (options.receipt) {
    const finalCandidate = candidate(root);
    if (!same(finalCandidate, initial) || hash(readFileSync(new URL(import.meta.url))) !== identity.runnerSha256 ||
      hash(readFileSync(join(root, manifest))) !== identity.policySha256) red = true;
    // Do not overwrite an existing receipt, even if it is stale.
    writeFileSync(options.receipt, JSON.stringify({
      version: 1, identity, finalCandidate, results, status: red ? 'incomplete' : 'passed',
      finishedAt: new Date().toISOString(),
    }, null, 2) + '\n', { flag: 'wx' });
    requireValue(same(candidate(root), finalCandidate), 'Candidate changed while writing receipt.');
  }
  if (options.mode === 'plan') console.log('Plan only: no checks executed; no passing verification result was produced.');
  else console.log(red ? 'Verification did not pass.' : 'All required checks passed in this run.');
  process.exitCode = red ? 1 : 0;
} catch (error) {
  console.error(`Verification blocked: ${error.message}`);
  process.exitCode = 2;
}
