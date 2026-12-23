// Read-only catalog and managed-profile planner. Existing installers remain authoritative.
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SHA = /^[a-f0-9]{40}$/;
const check = (v, msg) => { if (!v) throw new Error(msg); };
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const pathOK = p => typeof p === 'string' && p.length > 0 && !p.includes('\\') &&
  p.split('/').every(s => s !== '.' && s !== '..' && s !== '' && !/[:\x00-\x1f]/.test(s));
const uniqueIDs = (xs, name) => {
  check(Array.isArray(xs) && xs.every(x => typeof x === 'string' && ID.test(x)), name + ': invalid id list');
  check(new Set(xs).size === xs.length, name + ': duplicate id');
};
const objectKeys = (o, keys, message) => {
  check(object(o) && Object.keys(o).every(k => keys.includes(k)), message);
};
export function gitBlobSha(bytes) {
  return createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
}
function stat(path) {
  try { return lstatSync(path); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
// Never inspect content through a symlink inside the supplied root.
function inspect(root, path) {
  check(pathOK(path), 'Invalid relative path: ' + path);
  const base = stat(root);
  check(base?.isDirectory() && !base.isSymbolicLink(), 'Root is not a real directory: ' + root);
  let current = root;
  const segments = path.split('/');
  for (let i = 0; i < segments.length; i++) {
    current = join(current, segments[i]);
    const info = stat(current);
    if (!info) return { state: 'missing' };
    if (info.isSymbolicLink() || (i < segments.length - 1 && !info.isDirectory()) ||
      (i === segments.length - 1 && !info.isFile())) return { state: 'unsafe-path' };
  }
  return { state: 'file', blobSha: gitBlobSha(readFileSync(current)) };
}
function readJSON(root, path, optional = false) {
  const inspected = inspect(root, path);
  if (optional && inspected.state === 'missing') return null;
  check(inspected.state === 'file', path + ': expected regular file');
  return JSON.parse(readFileSync(join(root, path), 'utf8'));
}
function listFiles(root, directory) {
  const full = join(root, directory);
  const info = stat(full);
  check(info?.isDirectory() && !info.isSymbolicLink(), 'Expected real directory: ' + directory);
  const result = [];
  for (const x of readdirSync(full).sort()) {
    const rel = directory + '/' + x;
    check(pathOK(rel), 'Unsafe source path: ' + rel);
    const child = stat(join(root, rel));
    check(child && !child.isSymbolicLink(), 'Unsupported source symlink: ' + rel);
    if (child.isDirectory()) result.push(...listFiles(root, rel));
    else { check(child.isFile(), 'Unsupported source type: ' + rel); result.push(rel); }
  }
  return result;
}
export function validateManifest(m, root) {
  check(object(m) && m.schemaVersion === 1 && typeof m.version === 'string' && m.version.length > 0 &&
    SHA.test(m.sourceRevision), 'Invalid catalog version or source revision');
  check(object(m.runtimes) && object(m.packs) && Array.isArray(m.entries) && m.entries.length > 0, 'Invalid catalog shape');
  const dirs = { codex: '.agents/skills', claude: '.claude/skills', cursor: '.cursor/skills' };
  for (const [name, runtime] of Object.entries(m.runtimes)) {
    check(Object.hasOwn(dirs, name) && object(runtime) && runtime.directory === dirs[name] &&
      ['adapter-required', 'not-verified'].includes(runtime.hooks), 'Invalid runtime capability: ' + name);
  }
  const ids = m.entries.map(e => e.id);
  uniqueIDs(ids, 'entries');
  const declared = [];
  for (const entry of m.entries) {
    const { id, source, files } = entry;
    uniqueIDs(entry.aliases ?? [], 'aliases: ' + id);
    check(object(source) && ['upstream', 'harness-authored'].includes(source.kind) && (source.revision === null || SHA.test(source.revision)) &&
      typeof source.license === 'string' && typeof source.documentation === 'string' &&
      source.documentation.length > 0 && source.license.length > 0, 'Missing provenance: ' + id);
    check(Array.isArray(files) && files.length > 0 && files.every(f => object(f) && pathOK(f.path) && SHA.test(f.blobSha)),
      'Invalid file entry: ' + id);
    const paths = files.map(f => f.path);
    check(paths.includes('SKILL.md') && new Set(paths.map(p => p.toLowerCase())).size === paths.length, 'Duplicate file or missing SKILL.md: ' + id);
    if (source.kind === 'upstream') check(paths.includes(source.documentation) && paths.includes(source.license), 'Missing upstream evidence: ' + id);
    else check(source.documentation === 'skills/' + id + '/SKILL.md' &&
      source.license === 'no-license-declared', 'Harness source must not imply license: ' + id);
    for (const f of files) {
      const head = 'skills/' + id + '/' + f.path;
      const actual = inspect(root, head);
      check(actual.state === 'file' && actual.blobSha === f.blobSha, 'Source content drift: ' + head);
      declared.push(head);
    }
  }
  const names = [...ids, ...m.entries.flatMap(e => e.aliases ?? [])];
  check(new Set(names).size === names.length, 'Alias collision');
  for (const [pack, members] of Object.entries(m.packs)) {
    check(ID.test(pack), 'Invalid pack name: ' + pack);
    uniqueIDs(members, pack);
    check(members.every(id => ids.includes(id)), 'Unknown skill in pack ' + pack);
  }
  check(ids.every(id => Object.values(m.packs).some(members => members.includes(id))), 'Skill missing from packs');
  const actual = listFiles(root, 'skills');
  check(actual.length === declared.length && actual.every(p => declared.includes(p)), 'Catalog does not match all source files');
  return m;
}
export function selection(m, profile) {
  objectKeys(profile, ['schemaVersion', 'catalogVersion', 'runtime', 'packs', 'skills'], 'Invalid profile fields');
  check(profile.schemaVersion === 1 && profile.catalogVersion === m.version, 'Profile requires the exact catalog version');
  check(Object.hasOwn(m.runtimes, profile.runtime), 'Unsupported runtime: ' + profile.runtime);
  uniqueIDs(profile.packs, 'profile.packs'); uniqueIDs(profile.skills, 'profile.skills');
  for (const pack of profile.packs) check(Object.hasOwn(m.packs, pack), 'Unknown pack ' + pack);
  const aliases = new Map(m.entries.flatMap(e => (e.aliases ?? []).map(alias => [alias, e.id])));
  const ids = [...new Set([...profile.packs.flatMap(p => m.packs[p]), ...profile.skills.map(id => aliases.get(id) ?? id)])].sort();
  check(ids.every(id => m.entries.some(e => e.id === id)), 'Unknown skill id');
  return ids;
}
function validateLock(lock, runtime, directory) {
  if (lock === null) return {};
  objectKeys(lock, ['schemaVersion', 'catalogVersion', 'runtime', 'files'], 'Invalid managed lock');
  check(lock.schemaVersion === 1 && lock.runtime === runtime && typeof lock.catalogVersion === 'string' && lock.catalogVersion &&
    object(lock.files), 'Lock version or runtime mismatch');
  for (const [p, hash] of Object.entries(lock.files)) {
    const parts = p.slice(directory.length + 1).split('/');
    check(pathOK(p) && p.startsWith(directory + '/') && parts.length >= 2 && ID.test(parts[0]) &&
      typeof hash === 'string' && SHA.test(hash), 'Invalid managed lock file: ' + p);
  }
  return lock.files;
}
export function plan(m, profile, lock, project) {
  const ids = selection(m, profile);
  const runtime = m.runtimes[profile.runtime];
  const owned = validateLock(lock, profile.runtime, runtime.directory);
  const operations = [];
  const desired = new Set();
  for (const id of ids) {
    const entry = m.entries.find(x => x.id === id);
    for (const f of entry.files) {
      const path = runtime.directory + '/' + id + '/' + f.path;
      desired.add(path);
      const old = Object.hasOwn(owned, path) ? owned[path] : null;
      const actual = inspect(project, path);
      let action;
      if (actual.state === 'unsafe-path') action = 'blocked-unsafe-path';
      else if (actual.state === 'missing') action = old === null ? 'would-create' : 'blocked-managed-missing';
      else if (old === null) action = actual.blobSha === f.blobSha ? 'unmanaged-identical' : 'blocked-unmanaged-different';
      else if (old !== actual.blobSha) action = 'blocked-managed-drift';
      else action = old === f.blobSha ? 'unchanged' : 'would-update-managed';
      operations.push({ path, action, desiredBlobSha: f.blobSha, ...(actual.blobSha ? { actualBlobSha: actual.blobSha } : {}) });
    }
  }
  for (const p of Object.keys(owned).sort()) {
    if (!desired.has(p)) operations.push({ path: p, action: 'retain-unselected' });
  }
  const blocked = operations.some(x => x.action.startsWith('blocked-'));
  return { schemaVersion: 1, catalogVersion: m.version, runtime: profile.runtime, runtimeCapability: runtime.hooks,
    mode: 'read-only', selected: ids, blocked, operations: operations.sort((a,b) => a.path.localeCompare(b.path, 'en')) };
}
function cli(args) {
  const [command, ...rest] = args;
  check(['inventory', 'validate', 'plan'].includes(command), 'Usage: catalog.mjs inventory|validate|plan [--project <directory>]');
  const manifest = validateManifest(readJSON(ROOT, 'catalog/manifest.json'), ROOT);
  if (command !== 'plan') {
    check(rest.length === 0, 'Unexpected arguments');
    console.log(JSON.stringify(command === 'inventory' ? manifest : { valid: true, entries: manifest.entries.length,
      catalogVersion: manifest.version }, null, 2)); return;
  }
  check(rest.length === 2 && rest[0] === '--project', 'plan requires --project <directory>');
  const project = resolve(rest[1]);
  const result = plan(manifest, readJSON(project, '.agent-harness/profile.json'),
    readJSON(project, '.agent-harness/catalog-lock.json', true), project);
  console.log(JSON.stringify(result, null, 2));
  if (result.blocked) process.exitCode = 1;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { cli(process.argv.slice(2)); }
  catch (error) { console.error('catalog: ' + error.message); process.exitCode = 1; }
}
