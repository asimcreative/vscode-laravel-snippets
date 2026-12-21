# Changelog

All notable changes to this project are documented in this file.

## 1.1.0 - 2026-12-21

### Added

- Four Eloquent snippets: `lv:observer` (observer class), `lv:observed-by` (the `#[ObservedBy]` attribute that registers it), `lv:cast` (custom cast class) and `lv:enum` (backed enum, for example for a cast).
- Three task scheduling snippets for `routes/console.php`: `lv:schedule` (Artisan command), `lv:schedule-job` (queued job) and `lv:schedule-call` (closure).

## 1.0.1 - 2026-12-16

### Fixed

- README install steps: the extension is not on the VS Code Marketplace or Open VSX, so the README now says so and lists the three ways that work: download the `.vsix` attached to the GitHub release, build it with `npx @vscode/vsce package`, or copy the snippet JSON into your own user snippets.

### Changed

- The packaged `.vsix` is now attached to the GitHub release, so it can be installed without building.

## 1.0.0 - 2026-12-16

First release.

- 204 snippets: 127 for PHP files and 77 for Blade templates.
- Laravel PHP (`lv:`): controllers with invokable, resource and API variants plus single resource actions, form requests and validation, Eloquent models with `casts()`, accessors and mutators, `#[Scope]` and prefixed scopes, every relationship type, migrations and column helpers, factories and seeders, policies and gates, jobs, events, listeners, notifications, mailables, middleware, service providers, API resources, Artisan commands, routes, and Pest and PHPUnit tests.
- A Laravel 13 model variant using the `#[Table]`, `#[Fillable]` and `#[Hidden]` attributes.
- Blade (`bl:`): conditionals and loops, `@auth`, `@can` and friends, forms with `@csrf`, `@method`, `@error` and `old()`, layouts, stacks, `@vite`, components, slots, `@props`, `@class` and output helpers.
- Livewire 3 (`lw:`): component classes, `#[Validate]`, `#[Computed]`, `#[On]`, `#[Title]`, `#[Layout]`, lifecycle hooks, `wire:model` variants, `wire:click`, `wire:submit`, `wire:loading`, `wire:navigate`, `wire:key`, `wire:poll` and `wire:confirm`.
- `npm run docs` writes the prefix table into the README; `npm run package` builds a VSIX.
- Test suite built on `node:test`, including `php -l` on every PHP snippet.
