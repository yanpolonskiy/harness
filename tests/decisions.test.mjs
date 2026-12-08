import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDecisions, parseNumbers, pickByNumbers, pickLast, grepDecisions, titleOf, run } from '../skills/agent-decision/scripts/decisions.mjs';

const TEXT = `# Decisions

Introductory text before the first entry belongs to no decision.

## D-001. Product goal

- Decision: retain guests.
- Topic: no tablet needed.

## D-002. Tablet in the venue: second phase

- Decision: tablet later.

### Subsection within an entry

Subsection text.

## D-007. Owner role

- Decision: role name.

## D-010. Last entry
No blank line after the heading.
`;

const all = parseDecisions(TEXT);

test('parses entries by D-NNN headings and skips introductory text', () => {
  assert.deepEqual(all.map((d) => d.num), [1, 2, 7, 10]);
  assert.equal(all[0].title, 'Product goal');
});

test('entry includes subsections until the next level-two heading and trims trailing blank lines', () => {
  const d = all[1];
  assert.ok(d.text.startsWith('## D-002. Tablet in the venue: second phase\n'));
  assert.ok(d.text.includes('### Subsection within an entry'));
  assert.ok(d.text.endsWith('Subsection text.'));
  assert.ok(!d.text.includes('D-007'));
});

test('last entry extends to the end of the file', () => {
  assert.equal(all[3].text, '## D-010. Last entry\nNo blank line after the heading.');
});

test('titleOf formats a three-digit decision ID and title', () => {
  assert.equal(titleOf(all[0]), 'D-001. Product goal');
  assert.equal(titleOf(all[3]), 'D-010. Last entry');
});

test('parseNumbers: prefixed and plain IDs, ranges and multiple arguments', () => {
  assert.deepEqual(parseNumbers(['D-207', '207']), { ok: true, nums: [207, 207], ranges: [] });
  assert.deepEqual(parseNumbers(['200-203']), { ok: true, nums: [], ranges: [[200, 203]] });
  assert.deepEqual(parseNumbers(['d-5', '7-9', '12']).nums, [5, 12]);
  assert.deepEqual(parseNumbers(['d-5', '7-9', '12']).ranges, [[7, 9]]);
  assert.deepEqual(parseNumbers(['D-200-D-202']).ranges, [[200, 202]]);
});

test('parseNumbers: invalid input and reversed ranges return an error message', () => {
  assert.equal(parseNumbers(['abc']).ok, false);
  assert.match(parseNumbers(['abc']).error, /abc/);
  assert.equal(parseNumbers(['9-7']).ok, false);
});

test('pickByNumbers: preserves request order and reports missing IDs', () => {
  const r = pickByNumbers(all, { nums: [7, 3, 1], ranges: [] });
  assert.deepEqual(r.found.map((d) => d.num), [7, 1]);
  assert.deepEqual(r.missing, [3]);
});

test('pickByNumbers: selects existing entries in ranges and reports empty ranges', () => {
  const r = pickByNumbers(all, { nums: [], ranges: [[1, 7]] });
  assert.deepEqual(r.found.map((d) => d.num), [1, 2, 7]);
  assert.deepEqual(r.missing, []);
  const e = pickByNumbers(all, { nums: [], ranges: [[20, 25]] });
  assert.deepEqual(e.found, []);
  assert.deepEqual(e.missing, ['20-25']);
});

test('pickByNumbers: emits duplicate IDs only once', () => {
  const r = pickByNumbers(all, { nums: [2, 2], ranges: [[1, 2]] });
  assert.deepEqual(r.found.map((d) => d.num), [2, 1]);
});

test('pickLast selects the last N entries in file order', () => {
  assert.deepEqual(pickLast(all, 2).map((d) => d.num), [7, 10]);
  assert.deepEqual(pickLast(all, 99).map((d) => d.num), [1, 2, 7, 10]);
});

test('grepDecisions searches entire entries including titles without case sensitivity', () => {
  assert.deepEqual(grepDecisions(all, 'TABLET').map((d) => d.num), [1, 2]);
  assert.deepEqual(grepDecisions(all, 'owner').map((d) => d.num), [7]);
  assert.deepEqual(grepDecisions(all, 'missing phrase'), []);
});

test('run: prints complete selected entries separated by blank lines', () => {
  const r = run(['7', 'D-10'], TEXT);
  assert.equal(r.code, 0);
  assert.equal(r.stderr, '');
  assert.equal(r.stdout, `${all[2].text}\n\n${all[3].text}\n`);
});

test('run: missing IDs produce stderr and exit 1 while found entries are still printed', () => {
  const r = run(['7', '99'], TEXT);
  assert.equal(r.code, 1);
  assert.match(r.stderr, /D-099/);
  assert.equal(r.stdout, `${all[2].text}\n`);
});

test('run: --last N', () => {
  const r = run(['--last', '2'], TEXT);
  assert.equal(r.code, 0);
  assert.equal(r.stdout, `${all[2].text}\n\n${all[3].text}\n`);
});

test('run: --grep prints matching titles only', () => {
  const r = run(['--grep', 'tablet'], TEXT);
  assert.equal(r.stdout, 'D-001. Product goal\nD-002. Tablet in the venue: second phase\n');
});

test('run: --grep with no matches produces exit 1 and a message', () => {
  const r = run(['--grep', 'absent'], TEXT);
  assert.equal(r.code, 1);
  assert.match(r.stderr, /absent/);
});

test('run: --titles prints selected titles', () => {
  assert.equal(run(['1-7', '--titles'], TEXT).stdout, 'D-001. Product goal\nD-002. Tablet in the venue: second phase\nD-007. Owner role\n');
  assert.equal(run(['--last', '1', '--titles'], TEXT).stdout, 'D-010. Last entry\n');
});

test('run: --grep narrows the selected IDs', () => {
  assert.equal(run(['2-10', '--grep', 'tablet'], TEXT).stdout, 'D-002. Tablet in the venue: second phase\n');
});

test('run: missing or invalid arguments produce exit 2 and usage guidance', () => {
  assert.equal(run([], TEXT).code, 2);
  assert.match(run([], TEXT).stderr, /Usage/);
  assert.equal(run(['abc'], TEXT).code, 2);
  assert.equal(run(['--last', 'x'], TEXT).code, 2);
  assert.equal(run(['--grep'], TEXT).code, 2);
});

// Decision entries live in docs/decisions/d-NNN.md; docs/decisions.md is the index.
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join as joinPath } from 'node:path';
import { supersededBy, buildIndex, loadDecisions } from '../skills/agent-decision/scripts/decisions.mjs';

test('supersededBy: supersedes references identify replaced decisions', () => {
  const later = { num: 246, title: 'Order screen', text: '## D-246. Order screen\n- Decision: hybrid (supersedes D-243, supersedes D-140).' };
  assert.deepEqual(supersededBy([later]), new Map([[243, 246], [140, 246]]));
});

test('buildIndex: includes status, date, title and file link', () => {
  const a = { num: 1, title: 'Goal', text: '## D-001. Goal\n\n- Date: 2026-09-26. Topic 1.\n- Decision: yes.' };
  const b = { num: 2, title: 'Replacement goal', text: '## D-002. Replacement goal\n\n- Date: 2026-10-01. Supersedes D-001.\n- Decision: no.' };
  const index = buildIndex([a, b]);
  assert.match(index, /\| D-001 \| superseded by D-002 \| 2026-09-26 \| Goal \| \[d-001\.md\]\(decisions\/d-001\.md\) \|/);
  assert.match(index, /\| D-002 \| active \| 2026-10-01 \| Replacement goal \| \[d-002\.md\]\(decisions\/d-002\.md\) \|/);
});

test('loadDecisions: reads decision files in ascending ID order', () => {
  const dir = mkdtempSync(joinPath(tmpdir(), 'decisions-'));
  writeFileSync(joinPath(dir, 'd-010.md'), '## D-010. Tenth\n\n- Date: 2026-10-02.\n- Decision: ten.\n');
  writeFileSync(joinPath(dir, 'd-002.md'), '## D-002. Second\n\n- Date: 2026-10-01.\n- Decision: two.\n');
  writeFileSync(joinPath(dir, 'README.md'), 'not a decision');
  assert.deepEqual(loadDecisions(dir).map((d) => d.num), [2, 10]);
});

test('supersededBy: partial supersession does not replace the entire decision', () => {
  const later = { num: 235, title: 'Days off', text: '## D-235. Days off\n- Decision: use dates (supersedes D-233 in part; supersedes D-013 in part of the template).' };
  assert.deepEqual(supersededBy([later]), new Map());
});

test('CRLF line endings from Windows core.autocrlf parse the same as LF', () => {
  const crlf = parseDecisions(TEXT.replace(/\n/g, '\r\n'));
  assert.deepEqual(crlf.map((d) => d.num), [1, 2, 7, 10]);
  assert.equal(crlf[0].title, 'Product goal');
  assert.equal(crlf[1].text, all[1].text);
});

// Registry integrity: filename and heading IDs match, and IDs are unique.
import * as registry from '../skills/agent-decision/scripts/decisions.mjs';

function decisionsDir(files) {
  const dir = mkdtempSync(joinPath(tmpdir(), 'decisions-check-'));
  for (const [name, text] of Object.entries(files)) writeFileSync(joinPath(dir, name), text);
  return dir;
}

const entry = (num, title = 'Title') => `## D-${String(num).padStart(3, '0')}. ${title}\n\n- Date: 2026-10-19.\n- Decision: yes.\n`;

test('checkRegistry: consistent directory without duplicates returns an empty list', () => {
  const dir = decisionsDir({ 'd-001.md': entry(1), 'd-500.md': entry(500), 'README.md': 'not a decision' });

  assert.deepEqual(registry.checkRegistry(dir), []);
});

test('checkRegistry: duplicate IDs report both files and the ID', () => {
  const dir = decisionsDir({ 'd-010.md': entry(10), 'd-10.md': entry(10, 'Duplicate') });

  const problems = registry.checkRegistry(dir);

  assert.ok(problems.some((p) => p.includes('D-010') && p.includes('d-010.md') && p.includes('d-10.md')), problems.join('\n'));
});

test('checkRegistry: filename ID must match the heading', () => {
  const dir = decisionsDir({ 'd-011.md': entry(12) });

  const problems = registry.checkRegistry(dir);

  assert.ok(problems.some((p) => p.includes('d-011.md') && p.includes('D-012')), problems.join('\n'));
});

test('checkRegistry: missing decision heading is an error', () => {
  const dir = decisionsDir({ 'd-020.md': 'plain text\n' });

  const problems = registry.checkRegistry(dir);

  assert.ok(problems.some((p) => p.includes('d-020.md')), problems.join('\n'));
});

test('checkRegistry: multiple decision headings in one file are an error', () => {
  const dir = decisionsDir({ 'd-030.md': `${entry(30)}\n${entry(31)}` });

  const problems = registry.checkRegistry(dir);

  assert.ok(problems.some((p) => p.includes('d-030.md')), problems.join('\n'));
});

test('checkIndex: duplicate IDs fail index --check even with an up-to-date index', () => {
  const dir = decisionsDir({ 'd-010.md': entry(10), 'd-10.md': entry(10, 'Duplicate') });
  const docs = mkdtempSync(joinPath(tmpdir(), 'decisions-index-'));
  writeFileSync(joinPath(docs, 'decisions.md'), registry.buildIndex(registry.loadDecisions(dir)));

  const r = registry.checkIndex({ decisionsDir: dir, indexFile: joinPath(docs, 'decisions.md') });

  assert.equal(r.code, 1);
  assert.match(r.stderr, /D-010/);
});

test('checkIndex: consistent directory and current index produce exit 0', () => {
  const dir = decisionsDir({ 'd-001.md': entry(1) });
  const file = joinPath(mkdtempSync(joinPath(tmpdir(), 'decisions-index-')), 'decisions.md');
  writeFileSync(file, registry.buildIndex(registry.loadDecisions(dir)));

  const r = registry.checkIndex({ decisionsDir: dir, indexFile: file });

  assert.equal(r.code, 0, r.stderr);
});
