import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  cartReducer,
  createInitialState,
  getQuantity,
  indexProducts,
  sanitizeState,
  selectedCount,
  summaryGroups,
  totals,
} from '../src/state/cart.js';

const catalog = JSON.parse(readFileSync(new URL('../src/data/catalog.json', import.meta.url)));
const products = indexProducts(catalog);
const reduce = (state, action) => cartReducer(state, action, catalog, products);

test('seeded state reproduces the Figma totals', () => {
  const t = totals(createInitialState(catalog), catalog);
  assert.equal(t.total, 187.89);
  assert.equal(t.compareAt, 238.81);
  assert.equal(t.savings, 50.92);
  assert.equal(t.monthly, 19.19);
});

test('seeded review panel groups in design order', () => {
  const groups = summaryGroups(createInitialState(catalog), catalog);
  assert.deepEqual(groups.map((g) => g.label), ['Cameras', 'Sensors', 'Accessories', 'Plan']);
  assert.deepEqual(groups[0].lines.map((l) => [l.product.name, l.quantity, l.total]), [
    ['Wyze Cam v4', 1, 27.98],
    ['Wyze Cam Pan v3', 2, 47.98],
  ]);
});

test('step 1 shows "2 selected" on load', () => {
  const state = createInitialState(catalog);
  assert.equal(selectedCount(state, catalog.steps[0], products), 2);
});

test('each variant keeps its own quantity (brief example: 2 Red, then Blue)', () => {
  let s = createInitialState(catalog);
  s = reduce(s, { type: 'selectVariant', productId: 'wyze-cam-floodlight-v2', variantId: 'white' });
  s = reduce(s, { type: 'setQuantity', productId: 'wyze-cam-floodlight-v2', variantId: 'white', quantity: 2 });
  s = reduce(s, { type: 'selectVariant', productId: 'wyze-cam-floodlight-v2', variantId: 'black' });

  assert.equal(s.activeVariants['wyze-cam-floodlight-v2'], 'black');
  assert.equal(getQuantity(s, 'wyze-cam-floodlight-v2', 'black'), 0, 'stepper now reads 0');
  assert.equal(getQuantity(s, 'wyze-cam-floodlight-v2', 'white'), 2, 'white untouched');

  const cams = summaryGroups(s, catalog)[0].lines.map((l) => l.key);
  assert.ok(cams.includes('wyze-cam-floodlight-v2:white'), 'white still in summary');
});

test('two variants of one product appear as two labelled lines', () => {
  let s = createInitialState(catalog);
  s = reduce(s, { type: 'setQuantity', productId: 'wyze-cam-v4', variantId: 'black', quantity: 3 });
  const lines = summaryGroups(s, catalog)[0].lines.filter((l) => l.product.id === 'wyze-cam-v4');
  assert.deepEqual(lines.map((l) => [l.variant.id, l.quantity, l.showVariantLabel]), [
    ['white', 1, true],
    ['black', 3, true],
  ]);
  assert.equal(selectedCount(s, catalog.steps[0], products), 2, 'counts distinct products, not variants');
});

test('quantity 0 removes a line; total recalculates', () => {
  let s = createInitialState(catalog);
  s = reduce(s, { type: 'setQuantity', productId: 'wyze-cam-pan-v3', variantId: 'white', quantity: 0 });
  assert.equal(totals(s, catalog).total, 139.91);
  assert.equal(summaryGroups(s, catalog)[0].lines.length, 1);
});

test('locked hub cannot change; plan is capped at 1', () => {
  let s = createInitialState(catalog);
  s = reduce(s, { type: 'setQuantity', productId: 'wyze-sense-hub', quantity: 5 });
  assert.equal(getQuantity(s, 'wyze-sense-hub'), 1);
  s = reduce(s, { type: 'setQuantity', productId: 'cam-unlimited', quantity: 3 });
  assert.equal(getQuantity(s, 'cam-unlimited'), 1);
});

test('stale or malformed saved data is cleaned up', () => {
  const s = sanitizeState(
    {
      quantities: { 'wyze-cam-v4:purple': 4, 'gone-product': 2, 'wyze-cam-v4': 1, 'wyze-cam-v4:grey': -3, 'wyze-microsd-256': '2' },
      activeVariants: { 'wyze-cam-v4': 'nope' },
      openStepId: 'missing',
    },
    catalog,
  );
  assert.deepEqual(s.quantities, { 'wyze-microsd-256': 2, 'wyze-sense-hub': 1 });
  assert.equal(s.activeVariants['wyze-cam-v4'], 'white');
  assert.equal(s.openStepId, null);
});

test('accordion toggles', () => {
  let s = createInitialState(catalog);
  assert.equal(s.openStepId, 'cameras');
  s = reduce(s, { type: 'toggleStep', stepId: 'cameras' });
  assert.equal(s.openStepId, null);
  s = reduce(s, { type: 'toggleStep', stepId: 'plan' });
  assert.equal(s.openStepId, 'plan');
});
