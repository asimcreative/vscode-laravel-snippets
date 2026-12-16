/**
 * Helpers shared by the docs script and the tests: loading the contributed
 * snippet files and parsing the VS Code snippet syntax.
 *
 * Grammar (https://code.visualstudio.com/docs/editor/userdefinedsnippets#_grammar):
 *   tabstop     $1  ${1}
 *   placeholder ${1:default}         (may nest other elements)
 *   choice      ${1|one,two,three|}
 *   variable    $NAME  ${NAME}  ${NAME:default}
 *   escapes     \$  \}  \\  (and \, \| inside a choice)
 */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Variables VS Code resolves inside snippets. */
export const KNOWN_VARIABLES = new Set([
  'TM_SELECTED_TEXT', 'TM_CURRENT_LINE', 'TM_CURRENT_WORD', 'TM_LINE_INDEX', 'TM_LINE_NUMBER',
  'TM_FILENAME', 'TM_FILENAME_BASE', 'TM_DIRECTORY', 'TM_DIRECTORY_BASE', 'TM_FILEPATH',
  'RELATIVE_FILEPATH', 'CLIPBOARD', 'WORKSPACE_NAME', 'WORKSPACE_FOLDER', 'CURSOR_INDEX',
  'CURSOR_NUMBER', 'CURRENT_YEAR', 'CURRENT_YEAR_SHORT', 'CURRENT_MONTH', 'CURRENT_MONTH_NAME',
  'CURRENT_MONTH_NAME_SHORT', 'CURRENT_DATE', 'CURRENT_DAY_NAME', 'CURRENT_DAY_NAME_SHORT',
  'CURRENT_HOUR', 'CURRENT_MINUTE', 'CURRENT_SECOND', 'CURRENT_SECONDS_UNIX',
  'CURRENT_TIMEZONE_OFFSET', 'RANDOM', 'RANDOM_HEX', 'UUID', 'BLOCK_COMMENT_START',
  'BLOCK_COMMENT_END', 'LINE_COMMENT',
]);

/** Sample values used when a snippet is expanded for linting. */
export const SAMPLE_VARIABLES = {
  TM_FILENAME_BASE: 'ExampleClass',
  TM_FILENAME: 'ExampleClass.php',
};

export function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

/** The manifest and every snippet file it contributes. */
export function loadContributions(root = ROOT) {
  const manifest = readJson(join(root, 'package.json'));
  const entries = manifest.contributes?.snippets ?? [];
  const seen = new Map();
  for (const entry of entries) {
    const path = entry.path.replace(/^\.\//, '');
    if (!seen.has(path)) seen.set(path, { path, languages: [], snippets: readJson(join(root, path)) });
    seen.get(path).languages.push(entry.language);
  }
  return { manifest, files: [...seen.values()] };
}

/** Body of a snippet as a single string. */
export function bodyText(snippet) {
  return Array.isArray(snippet.body) ? snippet.body.join('\n') : snippet.body;
}

const VARIABLE_START = /[_a-zA-Z]/;
const VARIABLE_CHAR = /[_a-zA-Z0-9]/;
const DIGIT = /[0-9]/;

/**
 * Parses snippet syntax into a tree of nodes:
 *   { type: 'text', value }
 *   { type: 'tabstop', index }
 *   { type: 'placeholder', index, children }
 *   { type: 'choice', index, options }
 *   { type: 'variable', name, children }   children is null without a default
 * Throws on unterminated placeholders or choices.
 */
export function parse(source) {
  let pos = 0;

  function readWhile(pattern) {
    const start = pos;
    while (pos < source.length && pattern.test(source[pos])) pos++;
    return source.slice(start, pos);
  }

  function parseSequence(inside) {
    const nodes = [];
    let text = '';
    const flush = () => {
      if (text) nodes.push({ type: 'text', value: text });
      text = '';
    };
    while (pos < source.length) {
      const char = source[pos];
      if (char === '\\' && ['$', '}', '\\'].includes(source[pos + 1])) {
        text += source[pos + 1];
        pos += 2;
      } else if (char === '}' && inside) {
        flush();
        return nodes;
      } else if (char === '$' && DIGIT.test(source[pos + 1] ?? '')) {
        flush();
        pos++;
        nodes.push({ type: 'tabstop', index: Number(readWhile(DIGIT)) });
      } else if (char === '$' && VARIABLE_START.test(source[pos + 1] ?? '')) {
        flush();
        pos++;
        nodes.push({ type: 'variable', name: readWhile(VARIABLE_CHAR), children: null });
      } else if (char === '$' && source[pos + 1] === '{') {
        flush();
        nodes.push(parseComplex());
      } else {
        text += char;
        pos++;
      }
    }
    if (inside) throw new SyntaxError(`Unterminated placeholder in: ${source}`);
    flush();
    return nodes;
  }

  function parseComplex() {
    const start = pos;
    pos += 2; // ${
    if (DIGIT.test(source[pos] ?? '')) {
      const index = Number(readWhile(DIGIT));
      if (source[pos] === '}') {
        pos++;
        return { type: 'tabstop', index };
      }
      if (source[pos] === ':') {
        pos++;
        const children = parseSequence(true);
        pos++; // }
        return { type: 'placeholder', index, children };
      }
      if (source[pos] === '|') {
        pos++;
        const options = [];
        let option = '';
        while (pos < source.length) {
          const char = source[pos];
          if (char === '\\' && [',', '|', '\\', '$', '}'].includes(source[pos + 1])) {
            option += source[pos + 1];
            pos += 2;
          } else if (char === ',') {
            options.push(option);
            option = '';
            pos++;
          } else if (char === '|' && source[pos + 1] === '}') {
            options.push(option);
            pos += 2;
            return { type: 'choice', index, options };
          } else {
            option += char;
            pos++;
          }
        }
        throw new SyntaxError(`Unterminated choice in: ${source}`);
      }
      throw new SyntaxError(`Unsupported element at ${start} in: ${source}`);
    }
    if (VARIABLE_START.test(source[pos] ?? '')) {
      const name = readWhile(VARIABLE_CHAR);
      if (source[pos] === '}') {
        pos++;
        return { type: 'variable', name, children: null };
      }
      if (source[pos] === ':') {
        pos++;
        const children = parseSequence(true);
        pos++;
        return { type: 'variable', name, children };
      }
      throw new SyntaxError(`Unsupported variable syntax at ${start} in: ${source}`);
    }
    // "${" that starts nothing is plain text.
    pos = start + 1;
    return { type: 'text', value: '$' };
  }

  return parseSequence(false);
}

/** Visits every node, depth first. */
export function walk(nodes, visit) {
  for (const node of nodes) {
    visit(node);
    if (node.children) walk(node.children, visit);
  }
}

/**
 * Expands a snippet the way VS Code inserts it when you accept every default:
 * placeholders take their default, mirrors repeat it, choices take the first
 * option, tabstops without a default become empty and variables use `variables`.
 */
export function expand(source, variables = SAMPLE_VARIABLES) {
  const nodes = typeof source === 'string' ? parse(source) : source;
  const defaults = new Map();
  walk(nodes, (node) => {
    if (defaults.has(node.index)) return;
    if (node.type === 'placeholder') defaults.set(node.index, node);
    if (node.type === 'choice') defaults.set(node.index, node);
  });

  const render = (list) =>
    list
      .map((node) => {
        switch (node.type) {
          case 'text':
            return node.value;
          case 'placeholder':
            return render(node.children);
          case 'choice':
            return node.options[0];
          case 'tabstop': {
            const source = defaults.get(node.index);
            if (!source) return '';
            return source.type === 'choice' ? source.options[0] : render(source.children);
          }
          case 'variable':
            if (node.name in variables) return variables[node.name];
            return node.children ? render(node.children) : '';
          default:
            throw new Error(`Unknown node ${node.type}`);
        }
      })
      .join('');

  return render(nodes);
}

/**
 * Checks a snippet body for mistakes that VS Code would not report:
 * unknown variables (usually an unescaped PHP $variable), gaps in tabstop
 * numbering, one index with two different defaults and a repeated $0.
 * Returns a list of problems.
 */
export function lintSyntax(source) {
  const problems = [];
  let nodes;
  try {
    nodes = parse(source);
  } catch (error) {
    return [error.message];
  }

  const indexes = new Set();
  const defaults = new Map();
  let finalStops = 0;
  walk(nodes, (node) => {
    if (node.type === 'variable' && !KNOWN_VARIABLES.has(node.name)) {
      problems.push(`unknown variable $${node.name}: escape PHP variables as \\$${node.name}`);
    }
    if (node.type === 'choice' && node.options.length < 2) {
      problems.push(`choice $${node.index} needs at least two options`);
    }
    if ('index' in node) {
      if (node.index === 0) {
        finalStops++;
        if (node.type !== 'tabstop') problems.push('$0 must be a plain tabstop');
        return;
      }
      indexes.add(node.index);
      if (node.type === 'placeholder' || node.type === 'choice') {
        const value = node.type === 'choice' ? `|${node.options.join(',')}|` : expand(node.children);
        if (defaults.has(node.index) && defaults.get(node.index) !== value) {
          problems.push(`$${node.index} has two different defaults: "${defaults.get(node.index)}" and "${value}"`);
        }
        defaults.set(node.index, value);
      }
    }
  });

  if (finalStops > 1) problems.push('$0 is used more than once');
  const sorted = [...indexes].sort((a, b) => a - b);
  sorted.forEach((index, position) => {
    if (index !== position + 1) problems.push(`tabstops must be numbered 1..${sorted.length} without gaps, found $${index}`);
  });
  return [...new Set(problems)];
}

/**
 * Wraps an expanded PHP snippet so `php -l` can check it:
 *   whole files are linted as they are,
 *   class members (methods, properties, attributes, trait use) go in a class,
 *   array items go in an array literal,
 *   anything else is treated as statements inside a method.
 */
export function wrapPhp(code) {
  const trimmed = code.trim();
  if (trimmed.startsWith('<?php')) return { kind: 'file', code: trimmed };

  const withoutDocblock = trimmed.replace(/^\/\*\*[\s\S]*?\*\/\s*/, '');
  const isMember = /^(#\[|(public|protected|private)\s|(abstract|final)\s|use\s+\\?[A-Z])/.test(withoutDocblock);
  if (isMember) {
    // An attribute on its own needs something to decorate.
    const lastLine = withoutDocblock.split('\n').pop().trim();
    const dangling = lastLine.startsWith('#[') ? '\n    public function snippetTarget() {}' : '';
    return { kind: 'member', code: `<?php\n\nclass SnippetLintWrapper\n{\n${trimmed}${dangling}\n}\n` };
  }
  if (/^'[^']*'\s*=>/.test(trimmed)) {
    return { kind: 'array item', code: `<?php\n\n$snippetLintArray = [\n${trimmed}\n];\n` };
  }
  return {
    kind: 'statement',
    code: `<?php\n\nclass SnippetLintWrapper\n{\n    public function run($request)\n    {\n${trimmed}\n    }\n}\n`,
  };
}
