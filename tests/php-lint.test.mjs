import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { bodyText, expand, loadContributions, wrapPhp } from '../scripts/lib/snippets.mjs';

const php = spawnSync('php', ['-r', 'echo PHP_VERSION_ID;'], { encoding: 'utf8' });
const phpVersion = php.status === 0 ? Number(php.stdout) : 0;

const { files } = loadContributions();
const snippets = files
  .filter((file) => file.languages.includes('php'))
  .flatMap((file) => Object.entries(file.snippets).map(([name, snippet]) => ({ name, snippet })));

test('PHP snippets expanded with their defaults pass php -l', { skip: phpVersion ? false : 'php is not on PATH' }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'laravel-snippets-'));
  try {
    const jobs = snippets.map(({ name, snippet }, index) => {
      const wrapped = wrapPhp(expand(bodyText(snippet)));
      const path = join(dir, `snippet-${String(index).padStart(3, '0')}.php`);
      writeFileSync(path, wrapped.code);
      return { name, prefix: snippet.prefix, kind: wrapped.kind, path };
    });

    // php -l accepts several files at once from PHP 8.3; older versions lint one per call.
    const batches = phpVersion >= 80300 ? [jobs] : jobs.map((job) => [job]);
    const failures = [];
    for (const batch of batches) {
      const result = spawnSync('php', ['-l', ...batch.map((job) => job.path)], { encoding: 'utf8' });
      const output = `${result.stdout}\n${result.stderr}`;
      for (const job of batch) {
        if (output.includes(`Errors parsing ${job.path}`)) {
          const reason = output.split('\n').find((line) => line.includes(job.path) && !line.startsWith('Errors parsing')) ?? '';
          failures.push(`${job.prefix} (${job.kind}): ${reason.trim()}`);
        } else {
          assert.ok(output.includes(`No syntax errors detected in ${job.path}`), `php -l did not report on ${job.prefix}`);
        }
      }
    }
    assert.deepEqual(failures, []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the lint step catches broken code', { skip: phpVersion ? false : 'php is not on PATH' }, () => {
  const result = spawnSync('php', ['-l'], { input: wrapPhp('public function x( {}').code, encoding: 'utf8' });
  assert.notEqual(result.status, 0);
});
