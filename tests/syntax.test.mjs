import { test } from 'node:test';
import assert from 'node:assert/strict';
import { expand, lintSyntax, parse, wrapPhp } from '../scripts/lib/snippets.mjs';

test('parse recognises tabstops, placeholders, choices and variables', () => {
  assert.deepEqual(parse('a $1 ${2} ${3:x} ${4|p,q|} $TM_FILENAME_BASE'), [
    { type: 'text', value: 'a ' },
    { type: 'tabstop', index: 1 },
    { type: 'text', value: ' ' },
    { type: 'tabstop', index: 2 },
    { type: 'text', value: ' ' },
    { type: 'placeholder', index: 3, children: [{ type: 'text', value: 'x' }] },
    { type: 'text', value: ' ' },
    { type: 'choice', index: 4, options: ['p', 'q'] },
    { type: 'text', value: ' ' },
    { type: 'variable', name: 'TM_FILENAME_BASE', children: null },
  ]);
});

test('escapes produce literal characters', () => {
  assert.equal(expand('\\$request \\} \\\\'), '$request } \\');
  assert.equal(expand('App\\Models\\\\${1:Post}'), 'App\\Models\\Post');
  assert.equal(expand('${1:{user\\}}'), '{user}');
  assert.equal(expand('${1|a\\,b,c|}'), 'a,b');
});

test('braces outside placeholders are plain text', () => {
  assert.equal(expand('{{ \\$message }}'), '{{ $message }}');
  assert.equal(expand('if (x) {\n}'), 'if (x) {\n}');
});

test('expand uses defaults, mirrors and the first choice', () => {
  assert.equal(expand('${1:Post} \\$$2 $1 ${2:post}'), 'Post $post Post post');
  assert.equal(expand('${1:outer ${2:inner}} $2'), 'outer inner inner');
  assert.equal(expand('Route::${1|get,post|}()'), 'Route::get()');
  assert.equal(expand('$1 $0'), ' ');
});

test('expand resolves variables', () => {
  assert.equal(expand('class ${1:$TM_FILENAME_BASE}'), 'class ExampleClass');
  assert.equal(expand('$TM_FILENAME_BASE', { TM_FILENAME_BASE: 'PostController' }), 'PostController');
  assert.equal(expand('${CURRENT_YEAR:2026}', {}), '2026');
});

test('lintSyntax reports unescaped PHP variables', () => {
  assert.deepEqual(lintSyntax('\\$request->all()'), []);
  assert.match(lintSyntax('$request->all()')[0], /unknown variable \$request/);
});

test('lintSyntax reports gaps, conflicting defaults and repeated $0', () => {
  assert.match(lintSyntax('${1:a} $3').join(), /without gaps/);
  assert.match(lintSyntax('${1:a} ${1:b}').join(), /two different defaults/);
  assert.match(lintSyntax('$0 $0').join(), /more than once/);
  assert.match(lintSyntax('${1:a').join(), /Unterminated/);
  assert.deepEqual(lintSyntax('${1:a} $1 ${2:b} $0'), []);
});

test('wrapPhp picks the right context', () => {
  assert.equal(wrapPhp('<?php\n\necho 1;').kind, 'file');
  assert.equal(wrapPhp('public function x() {}').kind, 'member');
  assert.equal(wrapPhp('/**\n * Doc\n */\nprotected function x() {}').kind, 'member');
  assert.equal(wrapPhp("#[\\Livewire\\Attributes\\Title('x')]").kind, 'member');
  assert.match(wrapPhp("#[\\Livewire\\Attributes\\Title('x')]").code, /snippetTarget/);
  assert.equal(wrapPhp('use \\Livewire\\WithPagination;').kind, 'member');
  assert.equal(wrapPhp("'name' => fake()->name(),").kind, 'array item');
  assert.equal(wrapPhp("Route::get('/', fn () => 'ok');").kind, 'statement');
});
