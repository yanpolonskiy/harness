// Node can mark an empty test file as a passing file-level test. Require real per-file scenarios.
import { readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { run } from 'node:test';
import { tap } from 'node:test/reporters';

const files = readdirSync('tests').filter(name => name.endsWith('.test.mjs')).sort()
  .map(name => resolve(join('tests', name)));
const registered = new Set();
let totals;

async function* inspect(events) {
  for await (const event of events) {
    if (event.type === 'test:summary') {
      const { file, counts } = event.data;
      if (!file) totals = event.data;
      else if (counts.tests > 0) registered.add(resolve(file));
    }
    yield event;
  }
}

if (files.length > 0) await pipeline(run({ files }), inspect, tap, process.stdout);
const empty = files.filter(file => !registered.has(file));
if (!totals?.success || files.length === 0 || empty.length > 0) {
  console.error('Required tests failed, did not finish, or have no registered scenarios.', ...empty);
  process.exitCode = 1;
} else if (totals.counts.skipped > 0 || totals.counts.todo > 0) {
  console.error('Required suite contains skipped or unfinished tests.');
  process.exitCode = 77;
}

// Optional verification runner contract. Do not invent counts if the run never completed.
const report = process.env.AGENT_HARNESS_CHECK_REPORT;
if (report && totals?.counts) {
  const { passed, failed, skipped, todo } = totals.counts;
  writeFileSync(report, JSON.stringify({ passed, failed, skipped: skipped + todo }) + '\n', { flag: 'wx' });
}
