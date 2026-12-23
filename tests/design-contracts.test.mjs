import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('documented selection-race fixture detects a stale result despite individually working controls', () => {
  const markdown = readFileSync(new URL('../skills/click-state-audit/references/selection-race.md', import.meta.url), 'utf8');
  const source = markdown.match(/```js\n([\s\S]+?)```/)?.[1];
  assert.ok(source, 'fixture must remain reproducible');
  const expected = JSON.stringify({ selected: 'B', detail: 'beta' });
  const observed = code => runInNewContext(code + '\nJSON.stringify(result);');
  assert.equal(observed(source), expected);
  const faulty = source.replace(" && event.item === state.selected", "");
  assert.notEqual(faulty, source);
  assert.equal(observed(faulty), JSON.stringify({ selected: 'B', detail: 'alpha' }));
});

test('synthetic theme contract identifies missing token and action parity without requiring identical appearance', () => {
  const roles = ['background', 'text', 'surface', 'border', 'action', 'focus', 'error'];
  const light = { tokens: Object.fromEntries(roles.map(role => [role, 'light-' + role])), actions: ['select', 'save', 'cancel'] };
  const dark = { tokens: Object.fromEntries(roles.map(role => [role, 'dark-' + role])), actions: ['cancel', 'save', 'select'] };
  function mismatches(theme) {
    return [
      ...roles.filter(role => !theme.tokens[role]),
      ...light.actions.filter(action => !theme.actions.includes(action)),
      ...theme.actions.filter(action => !light.actions.includes(action))
    ];
  }
  assert.deepEqual(mismatches(dark), []);
  assert.notDeepEqual(dark.tokens, light.tokens);
  delete dark.tokens.focus;
  dark.actions = ['select', 'save', 'buy'];
  assert.deepEqual(mismatches(dark), ['focus', 'cancel', 'buy']);
});
