import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../', import.meta.url));
const root = mkdtempSync(join(tmpdir(), 'harness distribution '));
const bundle = join(root, 'plugin');
const receiver = join(root, 'consumer');
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));

try {
  mkdirSync(bundle);
  for (const directory of ['.claude-plugin', '.cursor-plugin', 'hooks', 'skills']) {
    cpSync(join(source, directory), join(bundle, directory), { recursive: true });
  }
  for (const client of ['.claude-plugin', '.cursor-plugin']) {
    assert.equal(readJson(join(bundle, client, 'plugin.json')).name, 'agent-harness');
  }

  mkdirSync(join(receiver, '.agent-harness'), { recursive: true });
  writeFileSync(join(receiver, '.agent-harness', 'verification.json'), JSON.stringify({
    version: 1,
    checks: {
      fixture: { purpose: 'Read the fixture from the consumer root.', command: ['node', 'check.mjs'] },
    },
    baseline: ['fixture'],
    changes: [{ name: 'Documentation', paths: ['README.md'], required: ['fixture'] }],
    release: ['fixture'],
  }));
  writeFileSync(join(receiver, 'check.mjs'), "import { readFileSync } from 'node:fs';\nconsole.log(readFileSync('README.md', 'utf8'));\n");
  writeFileSync(join(receiver, 'README.md'), 'consumer');
  const git = (...args) => execFileSync('git', args, { cwd: receiver, stdio: 'pipe' });
  git('init', '-q');
  git('add', '.');
  git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgSign=false', 'commit', '-qm', 'Fixture');
  writeFileSync(join(receiver, 'README.md'), 'consumer verification succeeded');

  const hooks = readJson(join(bundle, 'hooks', 'hooks.json'));
  const [handler] = hooks.hooks.UserPromptSubmit.flatMap(group => group.hooks);
  const event = { cwd: receiver, hook_event_name: 'UserPromptSubmit', prompt: '$plan-verification' };
  const output = execFileSync('/bin/sh', ['-c', handler.command], {
    cwd: receiver,
    env: { ...process.env, CLAUDE_PLUGIN_ROOT: bundle },
    input: JSON.stringify(event),
    encoding: 'utf8',
  });
  assert.match(JSON.parse(output).hookSpecificOutput.additionalContext, /plan-verification/);

  const runner = join(bundle, 'skills', 'plan-verification', 'scripts', 'verify.mjs');
  const run = execFileSync(process.execPath, [runner, 'run', '--base', 'HEAD', '--release'], {
    cwd: receiver, encoding: 'utf8',
  });
  assert.match(run, /consumer verification succeeded/);
  console.log('Distribution smoke passed: the installed hook selected the skill and the runner checked the consumer.');
} finally {
  rmSync(root, { recursive: true, force: true });
}
