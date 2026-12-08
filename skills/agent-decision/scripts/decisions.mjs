import { realpathSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const HEADING = /^## D-(\d+)\. (.*)$/;
const USAGE = 'Usage: decisions.mjs index [--write|--check] or decisions.mjs <IDs/ranges> [--last N] [--grep term] [--titles]';
const pad = (n) => String(n).padStart(3, '0');

export function parseDecisions(text) {
  const out = [];
  let cur = null;
  const close = () => { if (cur) out.push({ num: cur.num, title: cur.title, text: cur.lines.join('\n').replace(/\s+$/, '') }); };
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(HEADING);
    if (m) { close(); cur = { num: Number(m[1]), title: m[2].trim(), lines: [line] }; continue; }
    if (line.startsWith('## ')) { close(); cur = null; continue; }
    if (cur) cur.lines.push(line);
  }
  close();
  return out;
}

export const titleOf = (d) => `D-${pad(d.num)}. ${d.title}`;

export function loadDecisions(dir) {
  const files = readdirSync(dir).filter((f) => /^d-\d+\.md$/.test(f)).sort();
  return parseDecisions(files.map((f) => readFileSync(join(dir, f), 'utf8')).join('\n\n'));
}

export function checkRegistry(dir) {
  const problems = [];
  const byNumber = new Map();
  const files = readdirSync(dir).filter((f) => /^d-\d+\.md$/.test(f)).sort();
  for (const file of files) {
    const fileNum = Number(file.match(/^d-(\d+)\.md$/)[1]);
    const headings = parseDecisions(readFileSync(join(dir, file), 'utf8')).map((d) => d.num);
    if (headings.length !== 1) {
      problems.push(`${file}: expected exactly one heading «## D-${pad(fileNum)}. …», found ${headings.length}`);
    } else if (headings[0] !== fileNum) {
      problems.push(`${file}: file number D-${pad(fileNum)} does not match heading D-${pad(headings[0])}`);
    }
    byNumber.set(fileNum, [...(byNumber.get(fileNum) ?? []), file]);
  }
  for (const [num, names] of byNumber) {
    if (names.length > 1) problems.push(`D-${pad(num)}: duplicate ID in files: ${names.join(', ')}`);
  }
  return problems;
}

export function checkIndex({ decisionsDir, indexFile }) {
  const problems = checkRegistry(decisionsDir);
  if (problems.length) {
    return { code: 1, stderr: problems.map((p) => `decision index: ${p}\n`).join('') };
  }
  const index = buildIndex(loadDecisions(decisionsDir));
  const onDisk = (() => { try { return readFileSync(indexFile, 'utf8'); } catch { return ''; } })();
  if (onDisk !== index) return { code: 1, stderr: 'stale index: rerun decisions.mjs index --write\n' };
  return { code: 0, stderr: 'index is current\n' };
}

const SUPERSEDE = /\bsupersedes\s+D-(\d+)\b(?!\s+in part\b)/gi;
export function supersededBy(decisions) {
  const map = new Map();
  for (const d of decisions) {
    for (const m of d.text.matchAll(SUPERSEDE)) {
      const earlier = Number(m[1]);
      if (earlier < d.num && !map.has(earlier)) map.set(earlier, d.num);
    }
  }
  return map;
}

const dateOf = (d) => d.text.match(/^- Date: (\d{4}-\d{2}-\d{2})/m)?.[1] ?? '';

export function buildIndex(decisions) {
  const replaced = supersededBy(decisions);
  const rows = decisions.map((d) => {
    const status = replaced.has(d.num) ? `superseded by D-${pad(replaced.get(d.num))}` : 'active';
    const file = `d-${pad(d.num)}.md`;
    return `| D-${pad(d.num)} | ${status} | ${dateOf(d)} | ${d.title} | [${file}](decisions/${file}) |`;
  });
  return [
    '# Decision index',
    '',
    'Generated from the records in `docs/decisions/`.',
    '',
    '| ID | Status | Date | Title | File |',
    '|---|---|---|---|---|',
    ...rows,
    '',
  ].join('\n');
}

export function parseNumbers(args) {
  const nums = [];
  const ranges = [];
  for (const a of args) {
    const m = String(a).match(/^(?:D-)?(\d+)(?:-(?:D-)?(\d+))?$/i);
    if (!m) return { ok: false, error: `invalid decision ID: «${a}»` };
    if (m[2] === undefined) { nums.push(Number(m[1])); continue; }
    const [from, to] = [Number(m[1]), Number(m[2])];
    if (from > to) return { ok: false, error: `reversed range: «${a}»` };
    ranges.push([from, to]);
  }
  return { ok: true, nums, ranges };
}

export function pickByNumbers(decisions, { nums, ranges }) {
  const byNum = new Map(decisions.map((d) => [d.num, d]));
  const found = [];
  const seen = new Set();
  const add = (d) => { if (!seen.has(d.num)) { seen.add(d.num); found.push(d); } };
  const missing = [];
  for (const n of nums) { if (byNum.has(n)) add(byNum.get(n)); else missing.push(n); }
  for (const [from, to] of ranges) {
    const inside = decisions.filter((d) => d.num >= from && d.num <= to);
    if (!inside.length) missing.push(`${from}-${to}`);
    inside.forEach(add);
  }
  return { found, missing };
}

export const pickLast = (decisions, n) => (n > 0 ? decisions.slice(-n) : []);

export function grepDecisions(decisions, word) {
  const w = word.toLowerCase();
  return decisions.filter((d) => d.text.toLowerCase().includes(w));
}

function parseArgs(argv) {
  const o = { positional: [], titles: false, last: null, grep: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const eq = a.startsWith('--') ? a.indexOf('=') : -1;
    const name = eq < 0 ? a : a.slice(0, eq);
    const value = () => (eq >= 0 ? a.slice(eq + 1) : argv[++i]);
    if (name === '--titles') o.titles = true;
    else if (name === '--last') {
      const v = value();
      if (!/^\d+$/.test(v || '')) return { error: `--last expects a number, got «${v ?? ''}»` };
      o.last = Number(v);
    } else if (name === '--grep') {
      const v = value();
      if (!v) return { error: '--grep expects a search term' };
      o.grep = v;
    } else if (a.startsWith('--')) return { error: `unknown option ${a}` };
    else o.positional.push(a);
  }
  return o;
}

const fail = (code, message) => ({ code, stdout: '', stderr: message + '\n' });

export function run(argv, text) {
  const o = parseArgs(argv);
  if (o.error) return fail(2, `${o.error}\n${USAGE}`);
  if (!o.positional.length && o.last === null && o.grep === null) return fail(2, USAGE);
  const nums = parseNumbers(o.positional);
  if (!nums.ok) return fail(2, `${nums.error}\n${USAGE}`);
  const all = parseDecisions(text);
  const errors = [];
  let chosen = all;
  if (o.positional.length) {
    const r = pickByNumbers(all, nums);
    chosen = r.found;
    r.missing.forEach((m) => errors.push(typeof m === 'number' ? `missing decision D-${pad(m)}` : `empty decision range ${m}`));
  }
  if (o.last !== null) chosen = pickLast(chosen, o.last);
  if (o.grep !== null) {
    chosen = grepDecisions(chosen, o.grep);
    if (!chosen.length) errors.push(`no matches for «${o.grep}»`);
  }
  const lines = o.titles || o.grep !== null ? chosen.map(titleOf) : chosen.map((d) => d.text);
  const stdout = lines.length ? lines.join(o.titles || o.grep !== null ? '\n' : '\n\n') + '\n' : '';
  return { code: errors.length ? 1 : 0, stdout, stderr: errors.map((e) => e + '\n').join('') };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;
if (isMain) {
  const docs = join(process.cwd(), 'docs');
  const dir = join(docs, 'decisions');
  let all;
  try { all = loadDecisions(dir); } catch (e) { console.error(`cannot read directory ${dir}: ${e.message}`); process.exit(2); }
  const argv = process.argv.slice(2);
  if (argv[0] === 'index') {
    const index = buildIndex(all);
    const file = join(docs, 'decisions.md');
    if (argv.includes('--write')) { writeFileSync(file, index); console.error(`wrote index: ${file} (${all.length} decisions)`); }
    else if (argv.includes('--check')) {
      const r = checkIndex({ decisionsDir: dir, indexFile: file });
      process.stderr.write(r.stderr);
      if (r.code !== 0) process.exit(r.code);
    } else process.stdout.write(index);
  } else {
    const r = run(argv, all.map((d) => d.text).join('\n\n') + '\n');
    process.stdout.write(r.stdout);
    process.stderr.write(r.stderr);
    process.exitCode = r.code;
  }
}
