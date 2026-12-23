import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const router = fileURLToPath(new URL('../hooks/skill-router.mjs', import.meta.url));
const ids = ['agent-brief', 'agent-task', 'agent-decision', 'agent-review', 'agent-handoff', 'solver-discriminator', 'art-direct-interface', 'carry-approved-design', 'design-dense-workflows', 'verify-preview-parity', 'plan-verification', 'delete-comment', 'extract-design-language', 'refine-design', 'critique-interface', 'harden-interface', 'improve-ui', 'web-design-guidelines', 'click-state-audit', 'theme-contract', 'reliability-review', 'test-audit'];
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'harness router project '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'home'));
  return root;
}
function addSkill(root, id, container = '.agents/skills', name = id) {
  const directory = join(root, container, id);
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'SKILL.md'), `---\nname: ${name}\ndescription: Test skill\n---\n\n# ${id}\n\nApply the ${id} method.\n`);
  return directory;
}
function invoke(root, prompt, { runtime = 'codex', input = {}, env = {} } = {}) {
  const out = spawnSync(process.execPath, [router, runtime], {
    cwd: root, encoding: 'utf8',
    input: JSON.stringify({ hook_event_name: 'UserPromptSubmit', cwd: root, prompt, ...input }),
    env: { ...process.env, HOME: join(root, 'home'), CLAUDE_PLUGIN_ROOT: '', ...env },
  });
  assert.equal(out.status, 0, out.stderr);
  return out.stdout ? JSON.parse(out.stdout).hookSpecificOutput : null;
}
const cases = {
  'click-state-audit': ['Audit the click state sequences for stale responses.', 'Trace click paths for lost state.', 'Проверь последовательности кликов на потерю состояния.'],
  'theme-contract': ['Audit theme token and behavioral parity.', 'Design a multi-theme token contract.', 'Проверь функциональный паритет всех тем.', 'Составь контракт токенов для всех тем.'],
  'reliability-review': ["Review reliability of the payment worker under retries and restart.", "Проверь надёжность обработчика при повторной доставке и перезапуске."],
  'test-audit': ["Audit this test suite for duplicates and coverage gaps.", "Проверь набор тестов на дубли и пробелы."],

  'extract-design-language': [
    'Extract the design language from these screenshots.',
    'Derive a visual style from the reference image.',
    'Изучи визуальный стиль по референсу и собери из него тему.',
    'Вытащи дизайн-язык из скриншотов.',
    'Сними стиль с этого референса.',
    'Разбери референс и перенеси визуальный язык на другой экран.',
  ],
  'refine-design': [
    'Refine the mockup without changing the layout.',
    'Polish the checkout screen while keeping its composition.',
    'Доработай макет, сохрани композицию.',
    'Точечно поправь типографику на экране входа.',
    'На макете поправь только свет и зерно.',
    'Поправь макет, не трогай типографику.',
    'Улучши дизайн карточки товара.',
    'Проверь интерфейс на соответствие дизайн-системе и исправь расхождения.',
    '$refine-design. Audit the interface for design system drift and fix it.',
  ],
  'critique-interface': [
    'Critique the checkout flow.',
    'Review my UI.',
    'Review the checkout screen.',
    'Оцени экран входа.',
    'Проанализируй макет.',
    'Review the UX of the tablet app.',
    'Compare the two mockups against the reference.',
    'Проведи UX-аудит планшета.',
    'Сделай ревью UX формы бронирования.',
    'Оцени удобство экрана заказа.',
    'Сравни две версии дизайна с референсом.',
  ],
  'harden-interface': [
    'Harden the checkout form against double submissions.',
    'Check the form for network failures and retries.',
    'Test the profile screen with long strings.',
    'Проверь, как форма ведёт себя при обрыве связи.',
    'Проверь форму, если сеть оборвётся во время сохранения.',
    'Test the signup form if the network drops.',
    'Check the form for network failures if the connection drops.',
    'Check the form when the connection drops.',
    'Do not redesign the interface, just check the form for network failures.',
    'Не делай редизайн, только проверь форму при потере сети.',
    'Проверь форму брони при сбое сети и повторной отправке.',
    'Проверь экран при потере сети.',
    'Проверь интерфейс на длинных строках.',
  ],
  'improve-ui': [
    'Audit the settings screen for design system drift.',
    'Audit the interface for design system drift.',
    'Проверь, где интерфейс расходится с дизайн-системой.',
    'Найди расхождения с дизайн-системой на экране поиска.',
  ],
  'web-design-guidelines': [
    'Review UI code against the Web Interface Guidelines.',
    "Audit the interface against Vercel's design guidelines.",
    'Проверь UI на доступность.',
    'Check accessibility of the checkout form.',
    'Проверь код интерфейса по правилам Vercel.',
    'Сделай ревью доступности формы бронирования.',
  ],
  'plan-verification': [
    'Plan the required verification checks for these changes.',
    'Plan verification for this change.',
    'Which checks should I run for this diff?',
    'What should I run before merging this PR?',
    'Run the repository verification policy against this branch.',
    'Define the mandatory verification floor for this repository.',
    'Спланируй обязательные проверки для этих изменений.',
    'Спланируй проверки для этих изменений.',
    'Определи, что проверять и как.',
    'Какие проверки нужны для этого diff?',
    'Что прогнать перед пушем этой ветки?',
    'Запусти проверки по политике репозитория.',
    'Определи обязательный минимум проверок для репозитория.',
  ],
  'carry-approved-design': [
    'Carry the approved design into the working screen without losing its composition.',
    'Implement the approved layout in the production screen.',
    'Перенеси утверждённый макет в рабочий экран, сохрани композицию.',
    'Примени согласованный дизайн к существующему экрану.',
  ],
  'design-dense-workflows': [
    'Optimize the staff queue for repeated operations using realistic populated data.',
    'Design a dense operational screen for frequent tasks.',
    'Спроектируй плотный экран персонала.',
    'Сделай плотный экран персонала.',
    'Упрости очередь персонала для повторяющихся операций на заполненных данных.',
    'Спроектируй плотный рабочий экран для ежедневных операций.',
  ],
  'verify-preview-parity': [
    'Check that the announcement preview matches the published card and detail view across themes.',
    'Check if the preview matches the published card.',
    'Compare the editor preview with the audience card, including crop and schedule.',
    'Проверь, что предпросмотр объявления совпадает с опубликованной карточкой и деталями.',
    'Сравни превью в редакторе с гостевой карточкой, включая кадрирование и расписание.',
  ],
  'agent-brief': ['Prepare a task brief for an implementer', 'Подготовь бриф для исполнителя', 'Delegate this task to an agent', 'Передай задачу агенту'],
  'agent-task': ['Fix the bug in the login handler', 'Исправь баг в обработчике входа', 'Implement a new API endpoint', 'Добавь обработчик API'],
  'agent-decision': ['Record the accepted architecture decision', 'Зафиксируй принятое решение', 'Generate the decision index', 'Обнови реестр решений'],
  'agent-review': ['Review this implementation against the acceptance criteria', 'Проверь реализацию по критериям приёмки', 'Perform an independent code review', 'Проведи независимое ревью'],
  'agent-handoff': ['Prepare a session handoff', 'Подготовь передачу сессии', 'Resume the task from the handoff', 'Продолжи задачу по передаче'],
  'solver-discriminator': ['Compare the architecture alternatives', 'Сравни архитектурные варианты', 'Resolve the specification contradiction', 'Разбери противоречие спецификации'],
  'art-direct-interface': ['Redesign the website interface', 'Переработай интерфейс сайта', 'Create distinctive visual directions for this page', 'Предложи визуальные направления для страницы', 'Собери макет входного экрана', 'Сделай макет для входного экрана', 'Экран выглядит как нейрослоп, добавь характер', 'Предложи две композиции экрана', 'The checkout screen feels generic', 'Build a distinctive festival lineup screen'],
};
test('specific English and Russian requests route to exactly one installed method', t => {
  const root = fixture(t);
  ids.forEach(id => addSkill(root, id));
  for (const [id, prompts] of Object.entries(cases)) {
    for (const prompt of prompts) {
      const output = invoke(root, prompt);
      assert.equal(output?.hookEventName, 'UserPromptSubmit', prompt);
      assert.ok(output.additionalContext.includes(`Apply the ${id} method.`), prompt);
      assert.equal((output.additionalContext.match(/Apply the .* method\./g) ?? []).length, 1, prompt);
    }
  }
});
test('negative, quoted, unrelated and merely explanatory prompts do not activate methods', t => {
  const root = fixture(t);
  ids.forEach(id => addSkill(root, id));
  for (const prompt of [
    'Audit this test report for duplicate log lines.', 'Review reliability of my headphones.', 'Проверь тестовый отчёт на дубли строк.', 'Проверь надёжность крепления полки.', 'A click sequence has three steps.', 'Explain dark theme tokens.', 'Do not audit click state sequences.', 'What is a task brief?', 'Explain what agent-review does', 'What is the design of HTTP?',
    'The website redesign is complete.', 'I reviewed the code yesterday.', 'Спасибо',
    'Не исправляй баг, только объясни причину', 'Do not redesign the website interface',
    'Не оптимизируй рабочий экран для частых операций.',
    'Прошу не использовать этот пример: «Перенеси утверждённый макет в рабочий экран».',
    'Не сравни превью с опубликованной карточкой.',
    'Do not use $agent-review', 'Не используй /agent-task',
    'Here is a quote: "Redesign the website interface"',
    'Example:\n```\nFix the bug in the login handler\n```',
    'Переведи: «Подготовь бриф для исполнителя»',
    'где сохранены промты для дизайна?', 'объясни CSS grid', 'отретушируй фото', 'что делает $art-direct-interface?', 'The interface uses a dark theme',
  ]) assert.equal(invoke(root, prompt), null, prompt);
});
test('a negated layout change can still route an explicit API fix', t => {
  const root = fixture(t);
  ids.forEach(id => addSkill(root, id));
  const output = invoke(root, 'макет не меняй, исправь API');
  assert.match(output.additionalContext, /Apply the agent-task method/);
  assert.doesNotMatch(output.additionalContext, /Apply the art-direct-interface method/);
});

test('independent installation injects only existing instructions and explicit names work for both runtimes', t => {
  const root = fixture(t);
  addSkill(root, 'agent-review');
  assert.equal(invoke(root, 'Fix the bug in the login handler'), null);
  for (const runtime of ['codex', 'claude']) {
    for (const prompt of ['$agent-review', '/agent-review', '/agent-harness:agent-review']) {
      const output = invoke(root, prompt, { runtime });
      assert.match(output.additionalContext, /Apply the agent-review method\./);
      assert.doesNotMatch(output.additionalContext, /Apply the agent-task method\./);
      assert.ok(!output.additionalContext.includes(root), 'no absolute project path in output');
    }
  }
});
test('symlinked skill directories and project-specific precedence use the receiving project', t => {
  const root = fixture(t);
  const skill = addSkill(root, 'agent-review', 'vendor/agent-harness/skills');
  mkdirSync(join(root, '.agents/skills'), { recursive: true });
  symlinkSync(skill, join(root, '.agents/skills/agent-review'), 'dir');
  addSkill(root, 'agent-review', 'home/.agents/skills');
  writeFileSync(join(root, 'home/.agents/skills/agent-review/SKILL.md'), '---\nname: agent-review\n---\nWrong global copy');
  assert.match(invoke(root, '$agent-review').additionalContext, /Apply the agent-review method\./);
});
test('registered relative roots and a Claude plugin root support independently installed plugins', t => {
  const root = fixture(t);
  addSkill(root, 'agent-review', 'vendor/plugin/skills', 'agent-harness:agent-review');
  mkdirSync(join(root, '.codex/agent-harness'), { recursive: true });
  writeFileSync(join(root, '.codex/agent-harness/skill-roots.json'), JSON.stringify({ roots: ['vendor/plugin/skills'] }));
  assert.match(invoke(root, '/agent-harness:agent-review').additionalContext, /Apply the agent-review method\./);
  assert.match(invoke(root, '/agent-harness:agent-review', { runtime: 'claude', env: { CLAUDE_PLUGIN_ROOT: join(root, 'vendor/plugin') } }).additionalContext, /Apply the agent-review method\./);
});
test('invalid events, malformed input, missing directories and dangling symlinks are nonblocking', t => {
  const root = fixture(t);
  assert.equal(invoke(root, '$agent-review'), null);
  addSkill(root, 'agent-review');
  assert.equal(invoke(root, '$agent-review', { input: { hook_event_name: 'PreToolUse' } }), null);
  assert.equal(invoke(root, null), null);
  const out = spawnSync(process.execPath, [router, 'codex'], { cwd: root, input: '{broken', encoding: 'utf8' });
  assert.equal(out.status, 0);
  assert.equal(out.stdout, '');
  mkdirSync(join(root, '.agents/skills'), { recursive: true });
  symlinkSync(join(root, 'absent'), join(root, '.agents/skills/agent-task'), 'dir');
  assert.equal(invoke(root, 'Fix the bug in the login handler'), null);
});

test('separate requested actions receive their own methods in prompt order without duplicates', t => {
  const root = fixture(t);
  ids.forEach(id => addSkill(root, id));
  const output = invoke(root, 'Собери макет входного экрана. Потом проведи независимое ревью. Проведи независимое ревью.');
  const content = output.additionalContext;
  assert.ok(content.includes('Apply the art-direct-interface method.'));
  assert.ok(content.includes('Apply the agent-review method.'));
  assert.ok(content.indexOf('Apply the art-direct-interface method.') < content.indexOf('Apply the agent-review method.'));
  assert.equal((content.match(/Apply the .* method\./g) ?? []).length, 2);
});
test('Russian stylistic negation is a design direction rather than a prohibition', t => {
  const root = fixture(t);
  ids.forEach(id => addSkill(root, id));
  assert.match(invoke(root, 'сделай экран не шаблонным')?.additionalContext ?? '', /Apply the art-direct-interface method/);
});

test('foreign plugin commands stay foreign while this package namespace remains valid', t => {
  const root = fixture(t);
  ids.forEach(id => addSkill(root, id));
  for (const runtime of ['codex', 'claude', 'plugin']) {
    assert.equal(invoke(root, '/other-plugin:agent-review', { runtime }), null);
    assert.ok(invoke(root, '/agent-harness:agent-review', { runtime })?.additionalContext.includes('agent-review'));
  }
});
test('polite explanation requests do not execute the method they discuss', t => {
  const root = fixture(t);
  ids.forEach(id => addSkill(root, id));
  for (const prompt of [
    'Could you explain how to review this implementation against acceptance criteria?',
    'Can you explain how to fix the bug in the login handler?',
    'Можешь объяснить, как провести независимое ревью?',
  ]) assert.equal(invoke(root, prompt), null, prompt);
});
test('commas and conjunctions preserve requested action order rather than catalog order', t => {
  const root = fixture(t);
  ids.forEach(id => addSkill(root, id));
  const prompts = [
    ['Fix the bug in the login handler and perform an independent code review.', ['agent-task', 'agent-review']],
    ['Write a task brief, record the accepted architecture decision, and prepare a session handoff.', ['agent-brief', 'agent-decision', 'agent-handoff']],
    ['Исправь баг в обработчике входа и проведи независимое ревью.', ['agent-task', 'agent-review']],
    ['Напиши бриф, зафиксируй принятое решение и подготовь передачу сессии.', ['agent-brief', 'agent-decision', 'agent-handoff']],
  ];
  for (const [prompt, expected] of prompts) {
    const content = invoke(root, prompt)?.additionalContext ?? '';
    assert.deepEqual([...content.matchAll(/Apply the ([a-z-]+) method\./g)].map(match => match[1]), expected, prompt);
  }
});
test('conditional and prohibited action lists are not split into unconditional requests', t => {
  const root = fixture(t);
  ids.forEach(id => addSkill(root, id));
  for (const prompt of [
    'If I approve, write a task brief and prepare a session handoff.',
    'Do not write a task brief, record the accepted architecture decision, or prepare a session handoff.',
    'Если я подтвержу, напиши бриф и подготовь передачу сессии.',
    'Write a task brief if I approve.',
    'Напиши бриф, если я подтвержу.',
    'Не исправляй баг и не проводи независимое ревью.',
  ]) assert.equal(invoke(root, prompt), null, prompt);
});
test('explicit skill invocation in inline code is accepted without activating quoted explanations', t => {
  const root = fixture(t);
  ids.forEach(id => addSkill(root, id));
  for (const prompt of ['Use `$agent-review` to review the change.', 'Примени `$agent-review`']) {
    assert.match(invoke(root, prompt)?.additionalContext ?? '', /Apply the agent-review method\./, prompt);
  }
  for (const prompt of ['What does `$agent-review` do?', 'Explain `Use $agent-review`', 'Do not use `$agent-review`']) {
    assert.equal(invoke(root, prompt), null, prompt);
  }
});
test('all first-party real bundled skills have ordered pointers and a bounded whole-file fallback', t => {
  const root = fixture(t);
  const ordered = [...ids].reverse();
  const output = invoke(root, ordered.map(id => '$' + id).join(' '), { runtime: 'plugin' });
  assert.deepEqual([...output.additionalContext.matchAll(/^\d+\. ([a-z-]+): (.+)$/gm)].map(match => match[1]), ordered);
  for (const id of ordered) assert.match(output.additionalContext, new RegExp(id + '/SKILL\\.md'));
  assert.ok(Buffer.byteLength(JSON.stringify({ hookSpecificOutput: output }) + '\n', 'utf8') <= 8000);
  assert.match(output.additionalContext, /read.*full|load.*full/i);
  assert.doesNotMatch(output.additionalContext, /## Installed skill:/, 'no partial bodies in fallback');
});

test('contrasted-out explicit skills are excluded while a later independent action is retained', t => {
  const root = fixture(t);
  ids.forEach(id => addSkill(root, id));
  const cases = [
    ['Use $agent-review instead of $agent-task.', ['agent-review']],
    ['Примени $agent-review вместо $agent-task.', ['agent-review']],
    ['Review this implementation with $agent-review, not $agent-task.', ['agent-review']],
    ['Use $agent-review, not $agent-task, then prepare a session handoff.', ['agent-review', 'agent-handoff']],
    ['Use $agent-review, not $agent-task, then use $agent-handoff.', ['agent-review', 'agent-handoff']],
  ];
  for (const [prompt, expected] of cases) {
    const content = invoke(root, prompt)?.additionalContext ?? '';
    assert.deepEqual([...content.matchAll(/Apply the ([a-z-]+) method\./g)].map(match => match[1]), expected, prompt);
  }
});


test('new design methods ignore near misses and stay distinct from art, tasks and review', t => {
  const root = fixture(t);
  ids.forEach(id => addSkill(root, id));
  for (const prompt of [
    'Where is the approved design saved?', 'Что делает $carry-approved-design?',
    'Explain how to optimize the staff queue for repeated operations.',
    'Do not carry the approved design into the working screen.',
    'Не упрощай очередь персонала для повторяющихся операций.',
    'If I approve, check that the preview matches the published card.',
    'Build a throwaway prototype of the state machine.',
    'Optimize the API query for faster queue loading.',
    'Generate a preview image for the article.',
    'Проверь расписание фоновых задач.',
    'Extract the palette from the CSV column.',
    'Найди промты, которыми я делал дизайн по референсу.',
    'Изучи стиль кода по референсу.',
    'Do not refine the mockup.',
    'Отретушируй фото, сохрани свет.',
    'Explain how to critique the checkout flow.',
    'Не проводи UX-аудит планшета.',
    'Проверь API при потере сети.',
    'Harden the database against timeouts.',
    'Сравни две версии документа с референсом.',
    'Проверь версию дизайн-системы.',
    'Check the Vercel deployment logs.',
    'Исправь доступность сервера.',
    'Check the TypeScript interface definition for long strings.',
    'Проверь форму при потере сети, если я разрешу.',
    'Проверь форму, только если сеть пропадёт.',
    'Проверь форму, если сеть оборвётся и я подтвержу.',
    'Check the form if the network fails and I approve.',
    'Check if the preview matches the published card after I approve.',
    'Check if the preview matches the published card if I approve.',
    'Test the signup form if I approve the network changes.',
    'Не проводи UX-аудит планшета и не проверяй доступность формы.',
    'Review the API interface definition.',
    'Доработай дизайн-систему.',
    'Проверь деплой по правилам Vercel.',
    'Скопируй утверждённый текст в документ.',
  ]) assert.equal(invoke(root, prompt), null, prompt);
  for (const [prompt, expected] of [
    ['Redesign the website interface.', 'art-direct-interface'],
    ['Fix the bug in the preview handler.', 'agent-task'],
    ['Perform an independent code review.', 'agent-review'],
  ]) {
    const content = invoke(root, prompt)?.additionalContext ?? '';
    assert.deepEqual([...content.matchAll(/Apply the ([a-z-]+) method\./g)].map(match => match[1]), [expected], prompt);
  }
});
test('new design methods preserve explicit action order and deduplicate matching requests', t => {
  const root = fixture(t);
  ids.forEach(id => addSkill(root, id));
  const prompt = 'Check that the preview matches the published card. Carry the approved design into the working screen. Optimize the staff queue for repeated operations. Check that the preview matches the published card.';
  const content = invoke(root, prompt)?.additionalContext ?? '';
  assert.deepEqual([...content.matchAll(/Apply the ([a-z-]+) method\./g)].map(match => match[1]), [
    'verify-preview-parity', 'carry-approved-design', 'design-dense-workflows',
  ]);
});


test('verification requests route independently in both runtimes and ignore explanations or unrelated plans', t => {
  const root = fixture(t);
  addSkill(root, 'plan-verification');
  for (const runtime of ['codex', 'claude']) {
    for (const prompt of cases['plan-verification']) {
      assert.match(invoke(root, prompt, { runtime })?.additionalContext ?? '', /Apply the plan-verification method\./, prompt);
    }
    for (const prompt of ['$plan-verification', '/plan-verification', '/agent-harness:plan-verification']) {
      assert.match(invoke(root, prompt, { runtime })?.additionalContext ?? '', /Apply the plan-verification method\./, prompt);
    }
    for (const prompt of [
      'What is the mandatory verification floor?',
      'Что такое линтер?', 'Что делает $plan-verification?',
      'Explain how to plan the required verification checks.',
      'Do not run the repository verification policy.',
      'If I approve, run the repository verification policy.',
      'Не запускай проверки по политике репозитория.',
      'Объясни, как спланировать обязательные проверки.',
      'Plan a weekend trip.', 'Verify the invoice total.',
      'Check that the announcement preview matches the published card.',
      'Example: "Plan the required verification checks for these changes."',
    ]) assert.equal(invoke(root, prompt, { runtime }), null, prompt);
  }
});
test('verification method follows an earlier implementation action without replacing it', t => {
  const root = fixture(t);
  addSkill(root, 'agent-task');
  addSkill(root, 'plan-verification');
  const content = invoke(root, 'Fix the bug in the login handler. Plan the required verification checks for these changes.')?.additionalContext ?? '';
  assert.deepEqual([...content.matchAll(/Apply the ([a-z-]+) method\./g)].map(match => match[1]), ['agent-task', 'plan-verification']);
});


test('current-change questions activate only their declared route, not mentioned methods', t => {
  const root = fixture(t);
  ids.forEach(id => addSkill(root, id));
  for (const prompt of [
    'What should I run before merging this PR with $agent-review?',
    'Which checks should I run for this diff and prepare a session handoff?',
  ]) {
    const content = invoke(root, prompt)?.additionalContext ?? '';
    assert.deepEqual([...content.matchAll(/Apply the ([a-z-]+) method\./g)].map(match => match[1]), ['plan-verification'], prompt);
  }
});


test('comment cleanup routes in both languages without activating discussion or user comments', t => {
  const root = fixture(t);
  addSkill(root, 'delete-comment');
  for (const runtime of ['codex', 'claude']) {
    for (const prompt of [
      'Remove redundant code comments from src/billing.',
      'Audit code comments and move workarounds into issues.',
      'Please audit source-code comments in src/billing.',
      'Удали все комментарии в коде src/billing.',
      'Take a look at every code comment in src/billing.',
      'Удали лишние комментарии из кода в src/billing.',
      'Разбери комментарии в коде и перенеси решения в ADR.',
      '/delete-comment', '$delete-comment', '/agent-harness:delete-comment',
    ]) {
      assert.match(invoke(root, prompt, { runtime })?.additionalContext ?? '', /Apply the delete-comment method\./, prompt);
    }
    for (const prompt of [
      'Delete a customer comment on the invoice.',
      'Удали комментарий пользователя под новостью.',
      'Explain how to remove redundant code comments.',
      'Do not remove redundant code comments.',
      'If I approve, remove redundant code comments.',
      'What does $delete-comment do?',
      'Не удаляй комментарии из кода.',
    ]) assert.equal(invoke(root, prompt, { runtime }), null, prompt);
  }
});
