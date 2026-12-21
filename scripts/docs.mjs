#!/usr/bin/env node
/**
 * Writes the table of snippet prefixes into README.md, between the
 * <!-- snippets:start --> and <!-- snippets:end --> markers.
 *
 *   npm run docs            update README.md
 *   npm run docs -- --check exit with code 1 when README.md is out of date
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, loadContributions } from './lib/snippets.mjs';

export const START = '<!-- snippets:start -->';
export const END = '<!-- snippets:end -->';

/** Section title for each snippet file, in the order they appear in README.md. */
export const TITLES = {
  'snippets/php/controllers.json': 'Controllers',
  'snippets/php/requests.json': 'Form requests and validation',
  'snippets/php/models.json': 'Eloquent models',
  'snippets/php/migrations.json': 'Migrations',
  'snippets/php/database.json': 'Factories, seeders and transactions',
  'snippets/php/authorization.json': 'Authorization',
  'snippets/php/queues-events.json': 'Jobs and events',
  'snippets/php/notifications-mail.json': 'Notifications and mail',
  'snippets/php/http.json': 'Middleware, providers, resources, commands and scheduling',
  'snippets/php/routes.json': 'Routes',
  'snippets/php/tests.json': 'Tests: Pest and PHPUnit',
  'snippets/php/livewire.json': 'Livewire 3: component classes',
  'snippets/blade/control-flow.json': 'Blade: conditionals and loops',
  'snippets/blade/auth.json': 'Blade: authentication and authorization',
  'snippets/blade/forms.json': 'Blade: forms',
  'snippets/blade/layouts.json': 'Blade: layouts, stacks and assets',
  'snippets/blade/components.json': 'Blade: components',
  'snippets/blade/output.json': 'Blade: output and helpers',
  'snippets/blade/livewire.json': 'Livewire 3: Blade',
};

function cell(text) {
  return String(text).replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

function code(text) {
  // Inline code that may itself contain backticks or pipes.
  const value = cell(text);
  return value.includes('`') ? `\`\` ${value} \`\`` : `\`${value}\``;
}

// Names such as @foreach, {{ }} or $request->validate() read best as code.
function looksLikeCode(text) {
  return /[@$<>{}()#\\]|::/.test(text);
}

export function renderTable(root = ROOT) {
  const { files } = loadContributions(root);
  const ordered = [...files].sort((a, b) => Object.keys(TITLES).indexOf(a.path) - Object.keys(TITLES).indexOf(b.path));

  let total = 0;
  const counts = { php: 0, blade: 0 };
  const sections = ordered.map((file) => {
    const title = TITLES[file.path];
    if (!title) throw new Error(`No title for ${file.path}; add it to TITLES in scripts/docs.mjs`);
    const entries = Object.entries(file.snippets);
    total += entries.length;
    for (const language of file.languages) counts[language] = (counts[language] ?? 0) + entries.length;
    const rows = entries.map(([name, snippet]) => `| ${code(snippet.prefix)} | ${looksLikeCode(name) ? code(name) : cell(name)} | ${cell(snippet.description)} |`);
    return [
      `### ${title}`,
      '',
      `Language: \`${file.languages.join('`, `')}\` · file: [\`${file.path}\`](${file.path})`,
      '',
      '| Prefix | Inserts | Description |',
      '| --- | --- | --- |',
      ...rows,
    ].join('\n');
  });

  return [
    `**${total} snippets**: ${counts.php} for PHP files and ${counts.blade} for Blade templates.`,
    '',
    ...sections.flatMap((section) => [section, '']),
  ]
    .join('\n')
    .trimEnd();
}

export function updateReadme(readme, table) {
  const start = readme.indexOf(START);
  const end = readme.indexOf(END);
  if (start === -1 || end === -1 || end < start) throw new Error(`README.md needs ${START} and ${END} markers`);
  return `${readme.slice(0, start + START.length)}\n\n${table}\n\n${readme.slice(end)}`;
}

function main() {
  const path = join(ROOT, 'README.md');
  const readme = readFileSync(path, 'utf8');
  const next = updateReadme(readme, renderTable());
  if (process.argv.includes('--check')) {
    if (next !== readme) {
      console.error('README.md is out of date. Run: npm run docs');
      process.exit(1);
    }
    console.log('README.md is up to date.');
    return;
  }
  writeFileSync(path, next);
  console.log('README.md snippet table updated.');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
