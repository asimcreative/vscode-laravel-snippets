import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, loadContributions } from '../scripts/lib/snippets.mjs';

const { manifest, files } = loadContributions();

function listJson(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return listJson(path);
    return entry.name.endsWith('.json') ? [relative(ROOT, path).replace(/\\/g, '/')] : [];
  });
}

test('package.json has the fields vsce needs', () => {
  for (const key of ['name', 'displayName', 'description', 'version', 'publisher', 'license', 'repository']) {
    assert.ok(manifest[key], `package.json is missing ${key}`);
  }
  assert.match(manifest.name, /^[a-z0-9][a-z0-9-]*$/);
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.match(manifest.engines?.vscode ?? '', /^\^\d+\.\d+\.\d+$/);
  assert.ok(manifest.categories.includes('Snippets'));
  assert.equal(manifest.license, 'MIT');
  assert.equal(manifest.main, undefined, 'snippets only: no extension entry point');
});

test('every contributed path exists and every snippet file is contributed', () => {
  for (const entry of manifest.contributes.snippets) {
    assert.ok(existsSync(join(ROOT, entry.path)), `missing ${entry.path}`);
    assert.ok(entry.path.startsWith('./snippets/'), `${entry.path} should live in snippets/`);
  }
  const contributed = new Set(files.map((file) => file.path));
  for (const path of listJson(join(ROOT, 'snippets'))) {
    assert.ok(contributed.has(path), `${path} is not listed in contributes.snippets`);
  }
});

test('files are contributed for the language their folder names', () => {
  for (const file of files) {
    const folder = file.path.split('/')[1];
    assert.deepEqual(file.languages, [folder], `${file.path} should be contributed for "${folder}" only`);
  }
});

test('README install steps name the VSIX that vsce builds for this version', async () => {
  const { readFile } = await import('node:fs/promises');
  const readme = await readFile(join(ROOT, 'README.md'), 'utf8');
  const vsix = `${manifest.name}-${manifest.version}.vsix`;
  const named = [...readme.matchAll(/[\w.-]+\.vsix\b/g)].map((m) => m[0]);
  assert.ok(named.length > 0, 'README names no .vsix file');
  for (const name of named) assert.equal(name, vsix, `README mentions ${name}, but vsce builds ${vsix}`);
  // Not published to a registry, so the README must not tell people to install it from one.
  assert.doesNotMatch(readme, /ext install|marketplace\.visualstudio\.com\/items\?itemName=asimcreative/i);
});
