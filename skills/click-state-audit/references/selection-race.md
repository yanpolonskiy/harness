# A minimal sequence race

Second-project scenario: an asset-tagging dashboard. Selecting a different item before a previous fetch resolves must not show the previous item's details underneath the new selection.

A deterministic Node.js example (no browser or service):

```js
const events = [
  { type: 'select', item: 'A' },
  { type: 'select', item: 'B' },
  { type: 'loaded', item: 'B', detail: 'beta' },
  { type: 'loaded', item: 'A', detail: 'alpha' },
];
const initial = { selected: null, detail: null };
function reducer(state, event) {
  if (event.type === 'select') return { selected: event.item, detail: null };
  if (event.type === 'loaded' && event.item === state.selected) {
    return { ...state, detail: event.detail };
  }
  return state;
}
const result = events.reduce(reducer, initial);
// Expected { selected: 'B', detail: 'beta' }.
// Removing the event.item guard reproduces an outdated detail pane.
```

A real UI regression must additionally render and verify what the user sees, including a pending state and the subsequent valid selection. In an actual application, same-item re-selection may also need a distinct request identity or version; item identity alone is not a universal concurrency solution.
