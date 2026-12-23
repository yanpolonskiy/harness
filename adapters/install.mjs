// Install optional project hooks. Never alter the user's model configuration.
import { existsSync, readFileSync, writeFileSync, mkdirSync, lstatSync, realpathSync, statSync } from 'node:fs';
import { join, resolve, dirname, isAbsolute, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const source = dirname(fileURLToPath(import.meta.url));
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
function refuseSymlink(file) {
  // Refuse existing symlink components so installation cannot follow them into
  // another project's files (including dangling symlinks).
  for (let part = file; dirname(part) !== part; part = dirname(part)) {
    try {
      if (lstatSync(part).isSymbolicLink()) throw new Error(`Refusing symlink: ${part}`);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
}
try {
  const [kind, target, ...extra] = process.argv.slice(2);
  if (!['codex', 'claude'].includes(kind) || !target) {
    throw new Error('Usage: node adapters/install.mjs <codex|claude> /path/to/project [--skills-dir relative/path]...');
  }
  const root = realpathSync(resolve(target));
  const extraRoots = [];
  for (let i = 0; i < extra.length; i += 2) {
    if (extra[i] !== '--skills-dir' || !extra[i + 1] || isAbsolute(extra[i + 1])) {
      throw new Error('Use --skills-dir with a relative directory path.');
    }
    const directory = normalize(extra[i + 1]).split('\\').join('/');
    if (!statSync(resolve(root, directory)).isDirectory()) throw new Error('Skills root must be a directory.');
    extraRoots.push(directory);
  }
  const git = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: root, encoding: 'utf8' });
  if (git.status !== 0 || realpathSync(git.stdout.trim()) !== root) {
    throw new Error('Run installation against the root of a Git project.');
  }
  const file = join(root, `.${kind}`, kind === 'codex' ? 'hooks.json' : 'settings.json');
  refuseSymlink(file);
  const config = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  if (!object(config) || (config.hooks !== undefined && !object(config.hooks))) {
    throw new Error('Existing configuration and hooks must be JSON objects.');
  }
  const template = JSON.parse(readFileSync(join(source, kind, kind === 'codex' ? 'hooks.json' : 'settings.json'), 'utf8'));
  const hooks = config.hooks ?? {};
  for (const [event, additions] of Object.entries(template.hooks)) {
    if (hooks[event] !== undefined && !Array.isArray(hooks[event])) {
      throw new Error(`Existing hooks.${event} must be an array.`);
    }
    hooks[event] ??= [];
    for (const addition of additions) {
      if (!hooks[event].some(value => JSON.stringify(value) === JSON.stringify(addition))) hooks[event].push(addition);
    }
  }
  config.hooks = hooks;
  const files = [
    ['agent-gate.mjs', join(source, '../skills/agent-brief/scripts/agent-gate.mjs')],
    ['evidence.mjs', join(source, '../hooks/evidence.mjs')],
    ['evidence.md', join(source, '../hooks/evidence.md')],
    ['skill-intents.mjs', join(source, '../hooks/skill-intents.mjs')],
    ['skill-router.mjs', join(source, '../hooks/skill-router.mjs')],
    ['skill-routing.json', join(source, '../hooks/skill-routing.json')],
  ];
  if (kind === 'codex') files.push(['codex-agent-hook.mjs', join(source, '../hooks/codex-agent-hook.mjs')]);
  const plans = files.map(([name, origin]) => {
    const destination = join(root, `.${kind}/agent-harness`, name);
    refuseSymlink(destination);
    const content = readFileSync(origin, 'utf8');
    if (existsSync(destination) && readFileSync(destination, 'utf8') !== content) {
      throw new Error(`Existing script differs; back it up and remove it before reinstalling: ${destination}`);
    }
    return { destination, content };
  });
  const rootsFile = join(root, `.${kind}/agent-harness/skill-roots.json`);
  refuseSymlink(rootsFile);
  let rootsConfig;
  if (existsSync(rootsFile)) {
    rootsConfig = JSON.parse(readFileSync(rootsFile, 'utf8'));
    if (!object(rootsConfig) || !Array.isArray(rootsConfig.roots) || rootsConfig.roots.some(value => typeof value !== 'string' || isAbsolute(value))) {
      throw new Error('Existing skill-roots.json must contain a roots array of relative paths.');
    }
  }
  if (extraRoots.length) {
    rootsConfig ??= { roots: [] };
    rootsConfig.roots = [...new Set([...rootsConfig.roots, ...extraRoots])];
  }
  // Validate all conflicts before writing any file.
  for (const { destination, content } of plans) {
    mkdirSync(dirname(destination), { recursive: true });
    if (!existsSync(destination)) writeFileSync(destination, content, { flag: 'wx' });
  }
  if (rootsConfig) writeFileSync(rootsFile, JSON.stringify(rootsConfig, null, 2) + '\n');
  writeFileSync(file, JSON.stringify(config, null, 2) + '\n');
  console.log(`Installed ${kind} hooks in ${root}. Review the configuration and enable trust in your agent.`);
} catch (error) {
  console.error(`agent-harness: ${error.message}`);
  process.exitCode = 1;
}
