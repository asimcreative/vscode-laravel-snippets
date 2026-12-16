import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, bodyText, lintSyntax, loadContributions, parse, walk } from '../scripts/lib/snippets.mjs';

const { files } = loadContributions();
const all = files.flatMap((file) => Object.entries(file.snippets).map(([name, snippet]) => ({ file, name, snippet })));

test('every snippet file is valid JSON without duplicate names', () => {
  for (const file of files) {
    const raw = readFileSync(join(ROOT, file.path), 'utf8');
    assert.doesNotThrow(() => JSON.parse(raw), `${file.path} is not valid JSON`);
    // JSON.parse keeps the last of two equal keys, so count the top-level keys in the text.
    const topLevelKeys = raw.match(/^ {2}"(?:[^"\\]|\\.)*":/gm) ?? [];
    assert.equal(topLevelKeys.length, Object.keys(file.snippets).length, `${file.path} has duplicate snippet names`);
  }
});

test('there are plenty of snippets', () => {
  assert.ok(all.length >= 150, `only ${all.length} snippets`);
});

test('every snippet has a prefix, a body and a description', () => {
  for (const { file, name, snippet } of all) {
    const where = `${file.path} > ${name}`;
    for (const key of Object.keys(snippet)) {
      assert.ok(['prefix', 'body', 'description', 'isFileTemplate'].includes(key), `${where}: unexpected key ${key}`);
    }
    assert.equal(typeof snippet.prefix, 'string', `${where}: prefix`);
    assert.ok(Array.isArray(snippet.body) && snippet.body.length > 0, `${where}: body must be a non-empty array`);
    assert.ok(snippet.body.every((line) => typeof line === 'string'), `${where}: body lines must be strings`);
    assert.equal(typeof snippet.description, 'string', `${where}: description`);
    assert.ok(snippet.description.trim().length >= 10, `${where}: description is too short`);
    assert.ok(!snippet.description.endsWith('.'), `${where}: description should not end with a period`);
  }
});

test('prefixes are unique across all files', () => {
  const seen = new Map();
  for (const { file, snippet } of all) {
    assert.ok(!seen.has(snippet.prefix), `${snippet.prefix} is used in ${seen.get(snippet.prefix)} and ${file.path}`);
    seen.set(snippet.prefix, file.path);
  }
});

test('prefixes follow the naming scheme', () => {
  for (const { file, snippet } of all) {
    assert.match(snippet.prefix, /^(lv|bl|lw):[a-z0-9]+(-[a-z0-9]+)*$/, `bad prefix ${snippet.prefix}`);
    const family = snippet.prefix.slice(0, 2);
    if (file.path === 'snippets/php/livewire.json') assert.equal(family, 'lw', snippet.prefix);
    else if (file.path === 'snippets/blade/livewire.json') assert.ok(['bl', 'lw'].includes(family), snippet.prefix);
    else if (file.path.startsWith('snippets/php/')) assert.equal(family, 'lv', snippet.prefix);
    else assert.equal(family, 'bl', snippet.prefix);
  }
});

test('whole-file snippets are marked as file templates', () => {
  for (const { name, snippet } of all) {
    const isFile = snippet.body[0] === '<?php';
    assert.equal(snippet.isFileTemplate === true, isFile, `${name}: isFileTemplate must be set exactly when the body starts with <?php`);
  }
});

test('bodies indent with tabs and have no trailing whitespace', () => {
  for (const { name, snippet } of all) {
    snippet.body.forEach((line, index) => {
      const lead = line.match(/^[ \t]*/)[0];
      const docblock = /^\t* $/.test(lead) && line.trimStart().startsWith('*');
      assert.ok(/^\t*$/.test(lead) || docblock, `${name}, line ${index + 1}: indent with tabs so VS Code can apply the user's settings`);
      assert.ok(!/[ \t]$/.test(line), `${name}, line ${index + 1}: trailing whitespace`);
    });
  }
});

test('snippet syntax is valid: escaped PHP variables, numbered tabstops, consistent defaults', () => {
  for (const { name, snippet } of all) {
    assert.deepEqual(lintSyntax(bodyText(snippet)), [], `${name} (${snippet.prefix})`);
  }
});

test('every snippet has at least one tabstop unless it inserts fixed text', () => {
  for (const { name, snippet } of all) {
    let stops = 0;
    walk(parse(bodyText(snippet)), (node) => {
      if ('index' in node) stops++;
    });
    const fixed = ['bl:csrf', 'lv:col-soft-deletes', 'lw:with-pagination', 'lw:with-file-uploads'].includes(snippet.prefix);
    assert.ok(fixed || stops > 0, `${name} (${snippet.prefix}) has no tabstop`);
  }
});
