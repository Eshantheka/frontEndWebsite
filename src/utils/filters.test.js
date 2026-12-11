import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyFilters,
  extractBrands,
  paginate,
  pageWindow,
  parseFilters,
  serializeFilters,
} from './filters.js';

const products = [
  { id: 1, title: 'iPhone15', brand: 'Apple', category: 'smartphones', price: 900 },
  { id: 2, title: 'Galaxy S', brand: 'Samsung', category: 'smartphones', price: 700 },
  { id: 3, title: 'MacBook', brand: 'Apple', category: 'laptops', price: 1500 },
  { id: 4, title: 'Apple (fruit)', category: 'groceries', price: 2 },
];
const none = { q: '', categories: [], brands: [], min: null, max: null, page: 1 };

test('no filters returns everything', () => {
  assert.equal(applyFilters(products, none).length, 4);
});

test('filters combine (AND across types)', () => {
  const r = applyFilters(products, { ...none, categories: ['smartphones'], brands: ['Apple'] });
  assert.deepEqual(r.map((p) => p.id), [1]);
});

test('multi-select is OR within a type', () => {
  const r = applyFilters(products, { ...none, brands: ['Apple', 'Samsung'] });
  assert.deepEqual(r.map((p) => p.id), [1, 2, 3]);
});

test('price range is inclusive and either bound may be empty', () => {
  assert.deepEqual(applyFilters(products, { ...none, min: 700, max: 900 }).map((p) => p.id), [1, 2]);
  assert.deepEqual(applyFilters(products, { ...none, max: 2 }).map((p) => p.id), [4]);
  assert.deepEqual(applyFilters(products, { ...none, min: 1500 }).map((p) => p.id), [3]);
});

test('search matches title, brand and category, case-insensitively', () => {
  assert.deepEqual(applyFilters(products, { ...none, q: 'LAPTOP' }).map((p) => p.id), [3]);
  assert.deepEqual(applyFilters(products, { ...none, q: 'apple' }).map((p) => p.id), [1, 3, 4]);
});

test('brands are unique, sorted, skip missing, and scope to selected categories', () => {
  assert.deepEqual(extractBrands(products), ['Apple', 'Samsung']);
  assert.deepEqual(extractBrands(products, ['laptops']), ['Apple']);
});

test('paginate clamps out-of-range pages', () => {
  const items = Array.from({ length: 25 }, (_, i) => i);
  assert.equal(paginate(items, 3, 10).items.length, 5);
  assert.equal(paginate(items, 99, 10).page, 3);
  assert.equal(paginate([], 1, 10).totalPages, 1);
});

test('URL round trip preserves filters; page 1 is omitted', () => {
  const f = { q: 'phone', categories: ['a', 'b'], brands: ['Apple'], min: 10, max: 99, page: 3 };
  assert.deepEqual(parseFilters(serializeFilters(f)), f);
  assert.equal(serializeFilters({ ...f, page: 1 }).has('page'), false);
});

test('garbage URL params are ignored safely', () => {
  const f = parseFilters(new URLSearchParams('min=abc&max=-5&page=0'));
  assert.equal(f.min, null);
  assert.equal(f.max, null);
  assert.equal(f.page, 1);
});

test('pageWindow collapses long ranges', () => {
  assert.deepEqual(pageWindow(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageWindow(10, 20), [1, '…', 9, 10, 11, '…', 20]);
});
