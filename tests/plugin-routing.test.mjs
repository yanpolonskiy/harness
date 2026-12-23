import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

const routedImports = ['improve-ui', 'web-design-guidelines'];
test('every original skill and each opted-in import ships with a prompt route', () => {
  const catalog = JSON.parse(readFileSync(join(root, 'hooks/skill-routing.json'), 'utf8'));
  const ids = catalog.routes.map(route => route.skill).sort();
  const expectedSkills = readdirSync(join(root, 'skills')).filter(name =>
    existsSync(join(root, 'skills', name, 'SKILL.md')) &&
    (!existsSync(join(root, 'skills', name, 'SOURCE.md')) || routedImports.includes(name)));
  assert.deepEqual(ids, expectedSkills.sort());
});

test('the plugin injects its installed design skill from an unrelated receiving project', t => {
  const project = mkdtempSync(join(tmpdir(), 'harness-plugin-test-'));
  t.after(() => rmSync(project, { recursive: true, force: true }));
  const plugin = join(project, 'plugin with spaces');
  symlinkSync(root, plugin, 'dir');
  const unrelated = join(project, '.claude/skills/art-direct-interface');
  mkdirSync(unrelated, { recursive: true });
  writeFileSync(join(unrelated, 'SKILL.md'), '---\nname: art-direct-interface\n---\nShadow copy.');
  const config = JSON.parse(readFileSync(join(plugin, 'hooks/hooks.json'), 'utf8'));
  const hooks = config.hooks.UserPromptSubmit.flatMap(group => group.hooks);
  assert.equal(hooks.length, 2);
  assert.match(hooks[1].command, /evidence\.mjs/);
  assert.equal(hooks[0].additionalContextLimit, 5000);
  const event = { cwd: project, hook_event_name: 'UserPromptSubmit', prompt: 'Переработай интерфейс заказа' };
  const run = spawnSync('/bin/sh', ['-c', hooks[0].command], {
    cwd: project, env: { PATH: process.env.PATH, HOME: project, CLAUDE_PLUGIN_ROOT: plugin },
    input: JSON.stringify(event), encoding: 'utf8',
  });
  assert.equal(run.status, 0, run.stderr);
  const result = JSON.parse(run.stdout).hookSpecificOutput;
  assert.equal(result.hookEventName, 'UserPromptSubmit');
  assert.ok(result.additionalContext.includes('# Art-direct an interface'));
  assert.ok(!result.additionalContext.includes('Shadow copy.'));
});

test('each published catalog example selects the advertised skill', () => {
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  const examples = readme.matchAll(/^\| \[([\w-]+)\]\(skills\/[^)]+\) \| “(.+)” \|$/gm);
  const tested = [];
  for (const [, skill, prompt] of examples) {
    const run = spawnSync(process.execPath, [join(root, 'hooks/skill-router.mjs'), 'plugin'], {
      input: JSON.stringify({ hook_event_name: 'UserPromptSubmit', prompt, cwd: root }),
      encoding: 'utf8',
    });
    assert.equal(run.status, 0, run.stderr);
    assert.ok(run.stdout && JSON.parse(run.stdout).hookSpecificOutput.additionalContext.includes(skill), prompt);
    tested.push(skill);
  }
  const catalog = JSON.parse(readFileSync(join(root, 'hooks/skill-routing.json'), 'utf8'));
  assert.deepEqual(tested.sort(), catalog.routes.map(route => route.skill).sort());
});

test('plugin: factual claims policy accompanies routed and ordinary prompts without leaking input', () => {
  const config = JSON.parse(readFileSync(join(root, 'hooks/hooks.json'), 'utf8'));
  const commands = config.hooks.UserPromptSubmit.flatMap(group => group.hooks);
  for (const prompt of ['Is the migration complete? private-canary', '$agent-review']) {
    const outputs = commands.flatMap(({ command }) => {
      const run = spawnSync('/bin/sh', ['-c', command], {
        env: { PATH: process.env.PATH, CLAUDE_PLUGIN_ROOT: root },
        input: JSON.stringify({ hook_event_name: 'UserPromptSubmit', prompt, cwd: root }), encoding: 'utf8',
      });
      assert.equal(run.status, 0, run.stderr);
      assert.doesNotMatch(run.stdout + run.stderr, /private-canary/);
      return run.stdout ? [JSON.parse(run.stdout).hookSpecificOutput.additionalContext] : [];
    });
    assert.equal(outputs.filter(text => /every factual claim/i.test(text)).length, 1);
    assert.equal(outputs.some(text => text.includes('agent-review')), prompt === '$agent-review');
  }
});

test('evidence hook ignores malformed, empty and unrelated events', () => {
  for (const input of ['{', 'null', '{"hook_event_name":"UserPromptSubmit","prompt":"  "}', '{"hook_event_name":"PreToolUse","prompt":"secret"}']) {
    const run = spawnSync(process.execPath, [join(root, 'hooks/evidence.mjs')], { input, encoding: 'utf8' });
    assert.equal(run.status, 0);
    assert.equal(run.stdout + run.stderr, '');
  }
});

test('workflow requests route in English and Russian without catching adjacent tasks', async () => {
  const { requestedSkills, pick } = await import('../hooks/skill-intents.mjs');
  const catalog = JSON.parse(readFileSync(join(root, 'hooks/skill-routing.json'), 'utf8'));
  const all = new Set(catalog.routes.map(route => route.skill));
  const route = prompt => pick(requestedSkills(prompt, catalog), all);
  for (const [id, en, ru, near] of [
    ["context-engineering","Trim the agent context for a library","Сократи контекст агента для библиотеки","Сократи описание контекста ошибки"],
    ["product-lens","Validate the product idea for a library","Проверь продуктовую гипотезу для библиотеки","Проверь гипотезу о блокировке"],
    ["requirements-interview","Interview me about the requirements for a library","Уточни требования по одному вопросу для библиотеки","Переведи требования клиента"],
    ["event-storming","Run an event storming workshop for a library","Проведи моделирование доменных событий для библиотеки","Исправь обработчик событий"],
    ["decision-map","Split the plan into tickets for a library","Разбей план на задачи с зависимостями для библиотеки","Разбей массив на части"],
    ["source-research","Research the API from primary sources for a library","Исследуй API по первоисточникам для библиотеки","Открой описание API"],
    ["ts-types","Review TypeScript inference for a library","Проверь вывод типов TypeScript для библиотеки","Проверь вывод команды"],
    ["make-interfaces-feel-better","Polish interaction details for a library","Отполируй состояния элементов интерфейса для библиотеки","Проверь состояние сервера"],
    ["ui-typography","Audit the UI typography for a library","Проверь типографику интерфейса для библиотеки","Проверь контраст фона"],
    ["project-index","Update the repository README for a library","Обнови карту проекта для агентов для библиотеки","Обнови карту покрытия"],
    ["to-spec","Turn this discussion into a specification for a library","Собери спецификацию из обсуждения для библиотеки","Обсудим готовую спецификацию"],
  ]) {
    for (const prompt of [en, ru, '$' + id, '/' + id]) assert.ok(route(prompt).includes(id), prompt);
    for (const prompt of [near, 'Do not ' + en, '«' + ru + '»']) assert.ok(!route(prompt).includes(id), prompt);
  }
});
