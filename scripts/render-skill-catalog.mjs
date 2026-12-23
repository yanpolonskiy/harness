// Render the public skill index and provenance table from the validated catalog.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateManifest } from './catalog.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
if (args.length > 1 || (args.length === 1 && args[0] !== '--check')) {
  console.error('Usage: render-skill-catalog.mjs [--check]'); process.exit(2);
}
const manifest = validateManifest(JSON.parse(readFileSync(join(root, 'catalog/manifest.json'), 'utf8')), root);
const entries = new Map(manifest.entries.map(e => [e.id, e]));
const renderID = e => `[\`${e.id}\`](../skills/${e.id}/SKILL.md)`;
const renderAliases = e => (e.aliases ?? []).map(x => `\`${x}\``).join(', ') || '—';
const groups = Object.entries(manifest.packs);
const lines = ['# Skill catalog', '',
  `${manifest.entries.length} canonical skills in ${groups.length} packs, ${manifest.entries.reduce((n, e) => n + (e.aliases?.length ?? 0), 0)} compatibility aliases. Catalog \`${manifest.version}\`.`, '',
  'Use a profile or select skills individually. A pack is a selection of directories, not a requirement to load all instructions into every model prompt. Aliases resolve in the catalog; use canonical names for runtime invocation unless the receiving runtime has an explicit alias mechanism.', '',
  '| Pack | Skills |', '|---|---:|',
  ...groups.map(([name, members]) => `| [\`${name}\`](#${name}) | ${members.length} |`), '',
  'Upstream entries retain their [source and license records](upstream-skills.md). Harness-authored files do not declare a separate redistribution license. [Profile installation and conflict policy](catalog.md).', '',
];
for (const [pack, members] of groups) {
  lines.push(`## ${pack}`, '', '| Skill | Previous IDs | Origin |', '|---|---|---|');
  for (const id of members) {
    const e = entries.get(id);
    const origin = e.source.kind === 'upstream' ? `[Upstream](../skills/${id}/${e.source.documentation})` : 'Harness-authored';
    lines.push(`| ${renderID(e)} | ${renderAliases(e)} | ${origin} |`);
  }
  lines.push('');
}
const upstream = ['# Curated upstream skills', '',
  'Each entry retains its local source record and upstream license. For exact distributed byte fingerprints, see the [managed manifest](../catalog/manifest.json). A missing upstream pin is reported as unknown, not substituted with a local revision.', '',
  '| Skill | Source record | License | Upstream revision |', '|---|---|---|---|'];
for (const e of manifest.entries.filter(e => e.source.kind === 'upstream')) {
  upstream.push(`| ${renderID(e)} | [Source](../skills/${e.id}/${e.source.documentation}) | [License](../skills/${e.id}/${e.source.license}) | ${e.source.revision ? `\`${e.source.revision}\`` : 'Unknown'} |`);
}
upstream.push('');
let changed = false;
for (const [p, text] of [['docs/skills.md', lines.join('\n')], ['docs/upstream-skills.md', upstream.join('\n')]]) {
  let old; try { old = readFileSync(join(root, p), 'utf8'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (old === text) continue;
  if (args[0] === '--check') { console.error(`${p} is stale; run node scripts/render-skill-catalog.mjs`); changed = true; }
  else writeFileSync(join(root, p), text);
}
if (changed) process.exitCode = 1;
