import test from 'node:test';
import assert from 'node:assert/strict';
import {
  slugifyBrandName,
  createBrandbookFromInput,
  filterBrandbooks,
  getAdjacentPage,
} from './brandStorage';
import { INITIAL_BRANDBOOKS, PRESET_SYMBOLS } from '../data/defaultBrand';

test('slugifyBrandName creates clean URL slugs', () => {
  assert.equal(slugifyBrandName('MENADZE CRUNCHIES'), 'menadze-crunchies');
  assert.equal(slugifyBrandName('  Atelier   Nord! '), 'atelier-nord');
  assert.equal(slugifyBrandName(''), 'untitled-brand');
});

test('createBrandbookFromInput handles deduplicated slugs and custom colors', () => {
  const created = createBrandbookFromInput(
    {
      name: 'Symbl Demo',
      symbolSvg: PRESET_SYMBOLS[0].svg,
      colors: ['#ff4500', '#111111'],
    },
    INITIAL_BRANDBOOKS
  );
  assert.equal(created.slug, 'symbl-demo-2');
  assert.equal(created.accentColor, '#FF4500');
  assert.equal(created.status, 'draft');
  assert.ok(created.colors.some((c) => c.hex === '#FF4500'));
});

test('filterBrandbooks filters all, published, and drafts accurately', () => {
  assert.equal(filterBrandbooks(INITIAL_BRANDBOOKS, 'all').length, 3);
  assert.equal(filterBrandbooks(INITIAL_BRANDBOOKS, 'published').length, 1);
  assert.equal(filterBrandbooks(INITIAL_BRANDBOOKS, 'drafts').length, 2);
});

test('getAdjacentPage steps circularly through multi-page routes', () => {
  assert.equal(getAdjacentPage('symbol-logo', 'next'), 'symbol-sizes');
  assert.equal(getAdjacentPage('symbol-logo', 'prev'), 'apps-billboard');
  assert.equal(getAdjacentPage('apps-billboard', 'next'), 'symbol-logo');
});
