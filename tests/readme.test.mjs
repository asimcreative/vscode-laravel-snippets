import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadContributions } from '../scripts/lib/snippets.mjs';
import { TITLES, renderTable, updateReadme } from '../scripts/docs.mjs';

const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');

test('README snippet table is in sync with the snippet files (run npm run docs)', () => {
  assert.equal(updateReadme(readme, renderTable()), readme);
});

test('every snippet file has a README section title', () => {
  for (const file of loadContributions().files) assert.ok(TITLES[file.path], `${file.path} has no title`);
});

test('every prefix appears in the README', () => {
  for (const file of loadContributions().files) {
    for (const snippet of Object.values(file.snippets)) {
      assert.ok(readme.includes(`\`${snippet.prefix}\``), `${snippet.prefix} is missing from README.md`);
    }
  }
});

test('README credits the author', () => {
  assert.match(readme, /Built by \[Muhammad Asim Saleem\]\(https:\/\/www\.asimsaleem\.dev\)/);
});
