import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/utils/productSearch.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
const { searchProducts } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
const products = JSON.parse(readFileSync(new URL('../src/data/products.json', import.meta.url), 'utf8'));

test('misspelled drug applications return the same relevant products', () => {
  const expected = products.filter(product => product.intermediateOf === 'Tofacitinib intermediate');
  assert.ok(expected.length > 0);
  assert.deepEqual(searchProducts(products, 'tofacitnib'), expected);
  assert.deepEqual(searchProducts(products, 'tofacitniib'), expected);
  assert.deepEqual(searchProducts(products, 'intermedate tofacitnib'), expected);
});

test('code and CAS searches accept punctuation differences without fuzzy numeric substitutions', () => {
  assert.equal(searchProducts(products, 'spsn0001')[0].codeNo, 'SPSN-0001');
  assert.equal(searchProducts(products, '318487864')[0].cas, '318487-86-4');
  assert.deepEqual(searchProducts(products, '318487-86-9'), []);
});

test('category selection is respected for fuzzy searches and empty searches', () => {
  assert.deepEqual(searchProducts(products, 'tofacitnib', 'Speciality Molecules (OLEDs)'), []);
  const oleds = products.filter(product => product.category === 'Speciality Molecules (OLEDs)');
  assert.deepEqual(searchProducts(products, '', 'Speciality Molecules (OLEDs)'), oleds);
  assert.deepEqual(searchProducts(products, 'specialty oled'), oleds);
});

test('exact matches precede close spellings, with no unrelated fallback results', () => {
  const base = { sno: 1, codeNo: 'TEST-1', cas: '', hasCas: false, category: 'Other', intermediateOf: '' };
  const close = { ...base, name: 'Fluorine' };
  const exact = { ...base, sno: 2, name: 'Fluorene' };
  assert.deepEqual(searchProducts([close, exact], 'fluorene'), [exact, close]);
  assert.deepEqual(searchProducts(products, 'zzzzzzzz'), []);
});
