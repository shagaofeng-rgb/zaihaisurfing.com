import assert from 'node:assert/strict';
import test from 'node:test';
import {editorialPagination} from '../src/lib/editorialPagination';

test('valid editorial page numbers have a canonical pagination URL', () => {
  assert.deepEqual(editorialPagination(31, {page: '2'}), {
    page: 2, perPage: 15, totalPages: 3, canonicalPage: 2
  });
  assert.equal(editorialPagination(31, {page: '3', utm_source: 'test'}).canonicalPage, 3);
});

test('the repeated or alternate-size view stays usable without a pagination canonical', () => {
  for (const searchParams of [
    {page: '4'}, {page: '2.0'}, {page: ['2', '3']}, {page: '2', perPage: '30'}, {page: '1'}
  ]) {
    assert.equal(editorialPagination(31, searchParams).canonicalPage, null);
  }
  assert.equal(editorialPagination(31, {page: '4'}).page, 3);
  assert.equal(editorialPagination(31, {page: '2', perPage: '30'}).perPage, 30);
});
