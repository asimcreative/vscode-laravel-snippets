# Laravel Modern Snippets for VS Code: Laravel 12 and 13, Blade and Livewire 3

Laravel Modern Snippets is a free, open-source VS Code extension for Laravel developers that inserts current Laravel 12 and 13 code: controllers, form requests, Eloquent models and relationships, migrations, factories, policies, jobs, events, notifications, mailables, middleware, routes, Pest and PHPUnit tests, Blade directives and components, and the basics of **Livewire 3**. Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).

**Install:** download the VSIX from the [latest release](https://github.com/asimcreative/vscode-laravel-snippets/releases/latest), then run `code --install-extension laravel-modern-snippets-1.0.1.vsix`

[![CI](https://github.com/asimcreative/vscode-laravel-snippets/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/vscode-laravel-snippets/actions/workflows/ci.yml)

It is a snippets-only extension: no code runs in your editor, nothing to configure.

## Features

- **211 snippets**: 134 for PHP files and 77 for Blade templates, listed in full under [All snippets](#all-snippets).
- **Three short prefixes**: `lv:` for Laravel PHP, `bl:` for Blade and `lw:` for Livewire 3.
- **Matches what `php artisan make:*` generates today**, not Laravel 5 to 8 code (details below).
- **Tab stops with sensible defaults** and choice lists for things like the HTTP verb or column type; class names default to the file name.
- **Whole-file templates** for classes, migrations and tests via **Snippets: Populate File from Snippet**.
- **Tested**: every PHP snippet, expanded with its defaults, passes `php -l` in the test suite.

## Why another Laravel snippet pack?

Most snippet packs were written for Laravel 5 to 8 and still insert code that newer versions no longer generate. These follow what `php artisan make:*` produces in current releases:

- models with a `casts()` method, accessors and mutators built with `Attribute::make()`, and local scopes with the `#[Scope]` attribute
- anonymous-class migrations, `foreignId()->constrained()` and typed `up(): void` / `down(): void`
- jobs with the `Illuminate\Foundation\Queue\Queueable` trait
- `Gate::authorize()` for controllers, since the base controller no longer ships an `authorize()` helper
- PHPUnit tests with the `test_` prefix or the `#[Test]` attribute (PHPUnit 12 dropped the `@test` doc-comment)
- a Laravel 13 model variant that uses the `#[Table]`, `#[Fillable]` and `#[Hidden]` attributes

Every snippet has tab stops with sensible defaults, class names default to the file name, and bodies are indented with tabs so VS Code converts them to your own indentation settings.

## Prefixes

| Prefix | Used for | Example |
| --- | --- | --- |
| `lv:` | Laravel PHP: classes, methods, routes, migrations, tests | `lv:model`, `lv:has-many`, `lv:route-resource` |
| `bl:` | Blade directives, components and helpers | `bl:foreach`, `bl:error`, `bl:component` |
| `lw:` | Livewire 3, both component classes and Blade attributes | `lw:component`, `lw:model-live`, `lw:submit` |

Start typing a prefix and pick from the suggestion list (press `Ctrl+Space` to open it if it does not appear). Related snippets share a stem, so `lv:col` lists the migration column helpers and `bl:can` finds `@can`, `@cannot` and `@canany`.

## Install

The extension is not on the VS Code Marketplace or Open VSX yet, so install it in one of these ways.

**1. Download the VSIX from GitHub Releases (easiest).** Open the [latest release](https://github.com/asimcreative/vscode-laravel-snippets/releases/latest), download `laravel-modern-snippets-1.0.1.vsix`, then run:

```bash
code --install-extension laravel-modern-snippets-1.0.1.vsix
```

Or open the Extensions view, click the `...` menu and choose **Install from VSIX...**.

**2. Build the VSIX yourself.**

```bash
git clone https://github.com/asimcreative/vscode-laravel-snippets.git
cd vscode-laravel-snippets
npx @vscode/vsce package   # or: npm run package
code --install-extension laravel-modern-snippets-1.0.1.vsix
```

**3. Copy the snippets without installing anything.** In VS Code run **Snippets: Configure Snippets**, pick `php` (or `blade`), and paste in the entries you want from the JSON files in [`snippets/php`](snippets/php) (or [`snippets/blade`](snippets/blade)). Updates are then up to you.

### Blade files need a Blade language mode

The `bl:` and Blade `lw:` snippets are contributed for the `blade` language. VS Code has no built-in Blade mode, so install an extension that provides one, such as the official [Laravel extension](https://marketplace.visualstudio.com/items?itemName=laravel.vscode-laravel). The PHP snippets work in any `.php` file.

## Using the snippets

- Type a prefix, pick the snippet, then press `Tab` to move through the placeholders and `Shift+Tab` to go back. Fields such as the HTTP verb in `lv:route` or the column type in `lv:column` offer a choice list.
- Whole-file snippets (classes, migrations, tests) are marked as file templates. In a new, empty file run **Snippets: Populate File from Snippet** from the Command Palette and pick one.
- Snippets that you insert into an existing class or method (relationships, accessors, `Gate::authorize()`, `DB::transaction()` and so on) use fully qualified class names such as `\Illuminate\Database\Eloquent\Relations\HasMany`. They work without adding `use` statements; let your PHP extension import and shorten them if you prefer.
- Route snippets use `Route::` because `routes/web.php` already imports the facade. Controller names in route snippets are placeholders: import your controller as usual.

## Compatibility

- **Laravel 12 and 13.** Everything works on both, except `lv:model-attributes`, which needs Laravel 13 for the `#[Table]`, `#[Fillable]` and `#[Hidden]` model attributes.
- **Livewire 3** for the `lw:` snippets: class-based components with `#[Validate]`, `#[Computed]`, `#[On]`, `#[Title]` and `#[Layout]`, and the `wire:model`, `wire:click`, `wire:submit`, `wire:loading`, `wire:navigate`, `wire:key`, `wire:poll` and `wire:confirm` attributes.
- **Pest and PHPUnit 11/12** for the test snippets.
- **VS Code 1.80** or newer.

During development the snippets were expanded with their defaults and run inside fresh Laravel 12.77 and 13.47 applications, with Livewire 3.8 for the Livewire ones: classes were loaded and their attributes instantiated, relationships and scopes were called, the migrations ran with `--pretend`, the route snippets were registered and listed with `route:list`, and every Blade snippet was compiled by the Blade compiler.

## All snippets

The tables below are produced from the snippet files by `npm run docs`, and `npm test` fails if they fall out of date.

<!-- snippets:start -->

**211 snippets**: 134 for PHP files and 77 for Blade templates.

### Controllers

Language: `php` · file: [`snippets/php/controllers.json`](snippets/php/controllers.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `lv:controller` | Controller | Controller class in App\Http\Controllers |
| `lv:controller-invokable` | Invokable controller | Single action controller with __invoke() |
| `lv:controller-resource` | Resource controller | Resource controller with all seven actions and route model binding |
| `lv:controller-api` | API resource controller | API resource controller without create and edit |
| `lv:controller-index` | Action: index | Resource index action returning a paginated view |
| `lv:controller-create` | Action: create | Resource create action returning a form view |
| `lv:controller-store` | Action: store | Resource store action with inline validation and redirect |
| `lv:controller-show` | Action: show | Resource show action with route model binding |
| `lv:controller-edit` | Action: edit | Resource edit action with route model binding |
| `lv:controller-update` | Action: update | Resource update action with validation and redirect |
| `lv:controller-destroy` | Action: destroy | Resource destroy action with redirect |

### Form requests and validation

Language: `php` · file: [`snippets/php/requests.json`](snippets/php/requests.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `lv:request` | Form request | Form request class with authorize() and rules() |
| `lv:request-messages` | `Form request messages()` | Custom validation messages for a form request |
| `lv:request-attributes` | `Form request attributes()` | Custom attribute names for validation messages |
| `lv:request-prepare` | `Form request prepareForValidation()` | Normalise input before the rules run |
| `lv:request-after` | `Form request after()` | Extra validation callables that run after the rules |
| `lv:validate` | `$request->validate()` | Validate the request inline and get the validated data |
| `lv:validator` | `Validator::make()` | Manual validator with a failure check |
| `lv:rule` | Validation rule class | Custom rule implementing ValidationRule |

### Eloquent models

Language: `php` · file: [`snippets/php/models.json`](snippets/php/models.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `lv:model` | Eloquent model | Model with HasFactory, $fillable and a casts() method |
| `lv:model-attributes` | `Eloquent model (Laravel 13 attributes)` | Model configured with #[Table], #[Fillable] and #[Hidden] (Laravel 13+) |
| `lv:casts` | `casts() method` | Attribute casts defined in a casts() method |
| `lv:fillable` | `$fillable` | Mass assignable attributes |
| `lv:hidden` | `$hidden` | Attributes hidden from arrays and JSON |
| `lv:accessor` | Accessor | Accessor using the Attribute class |
| `lv:mutator` | Mutator | Mutator using the Attribute class |
| `lv:accessor-mutator` | Accessor and mutator | Attribute with both get and set |
| `lv:scope` | `Local scope (#[Scope])` | Local query scope using the #[Scope] attribute |
| `lv:scope-prefixed` | `Local scope (scope prefix)` | Local query scope using the scopeName method convention |
| `lv:booted` | `booted() model events` | Register model event closures in booted() |
| `lv:has-one` | hasOne relationship | One to one relationship |
| `lv:has-many` | hasMany relationship | One to many relationship |
| `lv:belongs-to` | belongsTo relationship | Inverse of a one to one or one to many relationship |
| `lv:belongs-to-many` | belongsToMany relationship | Many to many relationship through a pivot table |
| `lv:has-one-through` | hasOneThrough relationship | Has one through an intermediate model |
| `lv:has-many-through` | hasManyThrough relationship | Has many through an intermediate model |
| `lv:morph-to` | morphTo relationship | Parent of a polymorphic relationship |
| `lv:morph-one` | morphOne relationship | One to one polymorphic relationship |
| `lv:morph-many` | morphMany relationship | One to many polymorphic relationship |
| `lv:morph-to-many` | morphToMany relationship | Many to many polymorphic relationship |
| `lv:morphed-by-many` | morphedByMany relationship | Inverse of a many to many polymorphic relationship |
| `lv:observer` | Model observer | Observer with created, updated, deleted, restored and forceDeleted |
| `lv:observed-by` | `#[ObservedBy] attribute` | Register an observer on the model class |
| `lv:cast` | Custom cast | Cast class implementing CastsAttributes |
| `lv:enum` | Backed enum | String or int backed enum, ready to use in casts() |

### Migrations

Language: `php` · file: [`snippets/php/migrations.json`](snippets/php/migrations.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `lv:migration-create` | Migration: create table | Anonymous migration that creates a table |
| `lv:migration-table` | Migration: update table | Anonymous migration that adds a column and drops it on rollback |
| `lv:column` | Column | Column definition with a choice of common types |
| `lv:col-foreign-id` | `foreignId()->constrained()` | Foreign key column that references another table |
| `lv:col-foreign-id-for` | `foreignIdFor()` | Foreign key column for a model class |
| `lv:col-string` | `string() column` | String column with optional modifiers |
| `lv:col-decimal` | `decimal() column` | Decimal column with precision and scale |
| `lv:col-boolean` | `boolean() column` | Boolean column with a default |
| `lv:col-enum` | `enum() column` | Enum column with allowed values |
| `lv:col-morphs` | `morphs() columns` | Columns for a polymorphic relationship |
| `lv:col-soft-deletes` | `softDeletes() column` | deleted_at column for soft deletes |
| `lv:col-index` | Index | Index or unique index on one or more columns |
| `lv:col-drop` | `dropColumn()` | Drop one or more columns |
| `lv:col-rename` | `renameColumn()` | Rename a column |
| `lv:col-drop-foreign-id` | `dropConstrainedForeignId()` | Drop a foreign key and its column |

### Factories, seeders and transactions

Language: `php` · file: [`snippets/php/database.json`](snippets/php/database.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `lv:factory` | Model factory | Factory class with a definition() using fake() |
| `lv:factory-state` | Factory state | Named state method for a factory |
| `lv:faker` | `fake()` | Faker value for a factory definition |
| `lv:factory-create` | Use a factory | Create models with a factory |
| `lv:factory-has` | Factory with related models | Create a model together with has-many children |
| `lv:seeder` | Seeder | Seeder class with run() |
| `lv:seeder-call` | `$this->call()` | Run other seeders from DatabaseSeeder |
| `lv:transaction` | `DB::transaction()` | Run queries in a database transaction |

### Authorization

Language: `php` · file: [`snippets/php/authorization.json`](snippets/php/authorization.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `lv:policy` | Policy | Policy class with the standard abilities |
| `lv:policy-method` | Policy ability | Single policy method comparing ownership |
| `lv:gate-define` | `Gate::define()` | Define a gate, usually in AppServiceProvider::boot() |
| `lv:authorize` | `Gate::authorize()` | Authorize an action and throw a 403 if it is denied |
| `lv:can` | `$user->can() check` | Check an ability on the current user |

### Jobs and events

Language: `php` · file: [`snippets/php/queues-events.json`](snippets/php/queues-events.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `lv:job` | Queued job | Job class implementing ShouldQueue with the Queueable trait |
| `lv:dispatch` | Dispatch a job | Dispatch a job, optionally onto a named queue |
| `lv:event` | Event | Event class with Dispatchable and SerializesModels |
| `lv:listener` | Event listener | Listener with a typed handle() method |
| `lv:listener-queued` | Queued event listener | Listener that implements ShouldQueue |
| `lv:event-dispatch` | Dispatch an event | Dispatch an event class |

### Notifications and mail

Language: `php` · file: [`snippets/php/notifications-mail.json`](snippets/php/notifications-mail.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `lv:notification` | Notification | Notification with via(), toMail() and toArray() |
| `lv:notify` | `$user->notify()` | Send a notification to a notifiable model |
| `lv:notification-send` | `Notification::send()` | Send a notification to many notifiables |
| `lv:mail` | Mailable | Mailable with envelope(), content() and attachments() |
| `lv:mail-send` | `Mail::to()->send()` | Send a mailable |

### Middleware, providers, resources, commands and scheduling

Language: `php` · file: [`snippets/php/http.json`](snippets/php/http.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `lv:middleware` | Middleware | Middleware class with handle() |
| `lv:provider` | Service provider | Service provider with register() and boot() |
| `lv:singleton` | `$this->app->singleton()` | Bind a singleton in a service provider |
| `lv:resource` | API resource | JsonResource with an explicit toArray() |
| `lv:resource-collection` | API resource collection | ResourceCollection with extra top-level data |
| `lv:command` | Artisan command | Console command with $signature and $description |
| `lv:schedule` | `Schedule::command()` | Schedule an Artisan command in routes/console.php |
| `lv:schedule-job` | `Schedule::job()` | Schedule a queued job, optionally on a named queue |
| `lv:schedule-call` | `Schedule::call()` | Schedule a closure with a name and a time of day |
| `lv:abort-unless` | `abort_unless()` | Abort with an HTTP status unless a condition holds |

### Routes

Language: `php` · file: [`snippets/php/routes.json`](snippets/php/routes.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `lv:route` | Route | Route to a controller action, with a choice of HTTP verb |
| `lv:route-closure` | Route with a closure | GET route that returns a closure result |
| `lv:route-param` | Route with a model parameter | GET route with implicit route model binding |
| `lv:route-invokable` | Route to an invokable controller | Route to a single action controller |
| `lv:route-view` | `Route::view()` | Route that only returns a view |
| `lv:route-redirect` | `Route::redirect()` | Route that redirects to another URI |
| `lv:route-resource` | `Route::resource()` | Resource routes for a controller |
| `lv:route-api-resource` | `Route::apiResource()` | API resource routes without create and edit |
| `lv:route-middleware` | Route group with middleware | Group routes behind middleware |
| `lv:route-prefix` | Route group with prefix and name | Group routes under a URI prefix and name prefix |
| `lv:route-controller` | `Route::controller() group` | Group routes that share a controller |
| `lv:route-fallback` | `Route::fallback()` | Route that runs when no other route matches |

### Tests: Pest and PHPUnit

Language: `php` · file: [`snippets/php/tests.json`](snippets/php/tests.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `lv:pest-test` | `Pest test()` | Pest test() closure |
| `lv:pest-it` | `Pest it()` | Pest it() closure |
| `lv:pest-describe` | `Pest describe()` | Group Pest tests |
| `lv:pest-before-each` | `Pest beforeEach()` | Run setup code before each test |
| `lv:pest-expect` | `Pest expect()` | Pest expectation with a choice of matchers |
| `lv:pest-dataset` | Pest test with dataset | Run a Pest test once per dataset value |
| `lv:pest-feature` | Pest HTTP test | Pest test that requests a URI and asserts the response |
| `lv:phpunit-feature` | PHPUnit feature test | Feature test class using RefreshDatabase |
| `lv:phpunit-unit` | PHPUnit unit test | Unit test class extending PHPUnit's TestCase |
| `lv:phpunit-method` | PHPUnit test method | Test method using the test_ prefix |
| `lv:phpunit-attribute` | `PHPUnit #[Test] method` | Test method marked with the #[Test] attribute (doc-comment @test is gone in PHPUnit 12) |
| `lv:phpunit-data-provider` | PHPUnit data provider | Test method fed by a static data provider |
| `lv:acting-as` | `actingAs() request` | Authenticate a user and make a request (Pest or PHPUnit) |
| `lv:assert-database-has` | `assertDatabaseHas()` | Assert that a table contains matching rows |
| `lv:fake` | `Facade fake()` | Swap a facade for its test fake |

### Livewire 3: component classes

Language: `php` · file: [`snippets/php/livewire.json`](snippets/php/livewire.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `lw:component` | Livewire component | Livewire 3 component class with a property, an action and render() |
| `lw:form` | Livewire form component | Livewire 3 component with #[Validate] properties and a save() action |
| `lw:validate` | `#[Validate] property` | Property validated with the #[Validate] attribute |
| `lw:computed` | `#[Computed] property` | Cached computed property, read as $this->name in the view |
| `lw:on` | `#[On] listener` | Method that runs when an event is dispatched |
| `lw:mount` | `mount()` | Component mount() hook |
| `lw:updated` | updated hook | Hook that runs after a property is updated |
| `lw:dispatch` | `$this->dispatch()` | Dispatch a browser event from a component |
| `lw:redirect` | `$this->redirect()` | Redirect from an action, optionally with wire:navigate |
| `lw:title` | `#[Title] page title` | Set the page title of a full-page component on render() |
| `lw:layout` | `#[Layout] attribute` | Choose the layout of a full-page component |
| `lw:with-pagination` | WithPagination trait | Paginate inside a component |
| `lw:with-file-uploads` | WithFileUploads trait | Accept file uploads with wire:model |

### Blade: conditionals and loops

Language: `blade` · file: [`snippets/blade/control-flow.json`](snippets/blade/control-flow.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `bl:if` | `@if` | @if block for a condition |
| `bl:if-else` | `@if @else` | @if block with an @else branch |
| `bl:elseif` | `@elseif` | @elseif branch inside an @if block |
| `bl:unless` | `@unless` | @unless block, the inverse of @if |
| `bl:isset` | `@isset` | Render when a variable is defined and not null |
| `bl:empty` | `@empty` | Render when a variable is empty |
| `bl:switch` | `@switch` | @switch with a @case and @default |
| `bl:foreach` | `@foreach` | Loop over a collection or array |
| `bl:foreach-key` | `@foreach with key` | Loop with both key and value |
| `bl:forelse` | `@forelse` | Loop with an @empty fallback |
| `bl:for` | `@for` | Counting @for loop |
| `bl:while` | `@while` | @while loop with a condition |
| `bl:loop` | `$loop variable` | Property of the $loop variable inside @foreach |
| `bl:continue` | `@continue` | Skip the current iteration, optionally on a condition |
| `bl:break` | `@break` | Stop the loop, optionally on a condition |

### Blade: authentication and authorization

Language: `blade` · file: [`snippets/blade/auth.json`](snippets/blade/auth.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `bl:auth` | `@auth` | Render only for authenticated users |
| `bl:guest` | `@guest` | Render only for guests |
| `bl:can` | `@can` | Render when the user has an ability |
| `bl:cannot` | `@cannot` | Render when the user lacks an ability |
| `bl:canany` | `@canany` | Render when the user has any of the abilities |

### Blade: forms

Language: `blade` · file: [`snippets/blade/forms.json`](snippets/blade/forms.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `bl:form` | `Form with @csrf` | POST form with CSRF token and optional method spoofing |
| `bl:csrf` | `@csrf` | Hidden CSRF token field |
| `bl:method` | `@method` | Spoof a PUT, PATCH or DELETE form method |
| `bl:error` | `@error` | Show the validation message for a field |
| `bl:input` | `Input with old() and @error` | Text input that keeps old input and shows its error |
| `bl:old` | `old()` | Previously submitted input value |
| `bl:checked` | `@checked` | Add checked when the condition is true |
| `bl:selected` | `@selected` | Add selected when the condition is true |
| `bl:disabled` | `@disabled` | Add disabled when the condition is true |
| `bl:readonly` | `@readonly` | Add readonly when the condition is true |
| `bl:required` | `@required` | Add required when the condition is true |

### Blade: layouts, stacks and assets

Language: `blade` · file: [`snippets/blade/layouts.json`](snippets/blade/layouts.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `bl:extends` | `@extends` | Extend a layout |
| `bl:section` | `@section` | Section block for a layout |
| `bl:section-inline` | `@section inline` | Section with a short inline value |
| `bl:yield` | `@yield` | Output a section in a layout |
| `bl:include` | `@include` | Include a partial view |
| `bl:include-when` | `@includeWhen` | Include a view when a condition is true |
| `bl:include-if` | `@includeIf` | Include a view only if it exists |
| `bl:push` | `@push` | Push content onto a stack |
| `bl:stack` | `@stack` | Render a stack |
| `bl:once` | `@once` | Render a block only once per request |
| `bl:vite` | `@vite` | Load Vite assets |
| `bl:html5` | HTML5 layout | Layout skeleton with CSRF meta, @vite and a slot |

### Blade: components

Language: `blade` · file: [`snippets/blade/components.json`](snippets/blade/components.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `bl:component` | Component tag | Blade component with a body |
| `bl:component-self` | Self-closing component tag | Blade component without a body |
| `bl:slot` | Named slot | Named slot inside a component tag |
| `bl:props` | `@props` | Declare component props with defaults |
| `bl:aware` | `@aware` | Read a prop from a parent component |
| `bl:attributes` | `$attributes->merge()` | Merge classes into the component attribute bag |
| `bl:class` | `@class` | Conditional CSS classes |
| `bl:style` | `@style` | Conditional inline styles |

### Blade: output and helpers

Language: `blade` · file: [`snippets/blade/output.json`](snippets/blade/output.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `bl:echo` | `{{ }}` | Escaped echo of a value |
| `bl:raw` | `{!! !!}` | Unescaped echo, only for trusted HTML |
| `bl:comment` | `{{-- --}}` | Blade comment, not rendered to HTML |
| `bl:route` | `route()` | URL to a named route |
| `bl:asset` | `asset()` | URL to a file in public/ |
| `bl:trans` | `__()` | Translate a string |
| `bl:js` | `Js::from()` | Pass PHP data to JavaScript safely |
| `bl:json` | `@json` | Encode a value as JSON |
| `bl:php` | `@php` | Raw PHP block inside a template |
| `bl:use` | `@use` | Import a class into the template |
| `bl:verbatim` | `@verbatim` | Output a block without Blade parsing, for JavaScript templates |
| `bl:session` | `@session` | Render when a session key exists, with its $value |
| `bl:env` | `@env` | Render only in the given environment |
| `bl:production` | `@production` | Render only in production |

### Livewire 3: Blade

Language: `blade` · file: [`snippets/blade/livewire.json`](snippets/blade/livewire.json)

| Prefix | Inserts | Description |
| --- | --- | --- |
| `bl:livewire` | `@livewire` | Render a Livewire component with the directive |
| `lw:tag` | `<livewire:...> tag` | Render a Livewire component as a tag |
| `lw:model` | wire:model | Bind an input to a property (updates on the next request) |
| `lw:model-live` | wire:model.live | Bind an input and update the server as you type |
| `lw:model-blur` | wire:model.blur | Bind an input and update the server when it loses focus |
| `lw:click` | wire:click | Call a component action on click |
| `lw:submit` | wire:submit form | Form that calls an action on submit |
| `lw:loading` | wire:loading | Element shown while a request is in flight |
| `lw:navigate` | wire:navigate link | Link that navigates without a full page load |
| `lw:key` | wire:key | Unique key for elements inside a loop |
| `lw:poll` | wire:poll | Refresh the component on an interval |
| `lw:confirm` | wire:confirm | Ask for confirmation before running an action |

<!-- snippets:end -->

## FAQ

### Which Laravel versions are supported?

Laravel 12 and 13. Everything works on both, except `lv:model-attributes`, which needs Laravel 13 for the `#[Table]`, `#[Fillable]` and `#[Hidden]` model attributes.

### Is the extension on the VS Code Marketplace?

Not yet. Install the VSIX from [GitHub Releases](https://github.com/asimcreative/vscode-laravel-snippets/releases/latest), build it yourself with `npx @vscode/vsce package`, or copy the snippets you want into your own user snippets (see [Install](#install)).

### Why do the Blade snippets not show up?

VS Code has no built-in Blade language mode, and the `bl:` and Blade `lw:` snippets are contributed for the `blade` language. Install an extension that provides it, such as the official Laravel extension. The PHP snippets work in any `.php` file.

### Does it support Livewire and Pest?

Yes. The `lw:` snippets cover Livewire 3 component classes and `wire:` attributes, and the test snippets cover Pest as well as PHPUnit 11 and 12.

### Is it free?

Yes. It is open source under the MIT license, and it only contributes snippets, so no code runs in your editor.

## Tests

```bash
npm test
```

Uses the built-in Node.js test runner (Node 22 or newer) and needs no packages. It checks that:

- every snippet file is valid JSON with no duplicate snippet names, and every file is listed in `package.json`
- every snippet has a prefix, a body and a description, and prefixes are unique and follow the `lv:` / `bl:` / `lw:` scheme
- the snippet syntax is sound: PHP variables are escaped as `\$name`, tab stops are numbered without gaps, one tab stop never has two different defaults and `$0` appears at most once
- bodies are indented with tabs and have no trailing whitespace
- every PHP snippet, expanded with its default values and wrapped in a class or method where needed, passes `php -l` (skipped when `php` is not on your `PATH`)
- the table in this README matches the snippet files

## Contributing

1. Add the snippet to the file that matches its topic in `snippets/php/` or `snippets/blade/`. A new file must also be added to `contributes.snippets` in `package.json` and given a section title in `scripts/docs.mjs`.
2. Use the prefix scheme: `lv:` for Laravel PHP, `bl:` for Blade, `lw:` for Livewire. Lowercase words joined by dashes.
3. Write the body with tabs for indentation, escape PHP variables as `\\$name` in the JSON (`\$name` in snippet syntax), and number tab stops from `$1` with `$0` as the final cursor position.
4. Keep the description short, without a trailing period.
5. Only add code you have run in a real Laravel 12 or 13 application.
6. Run `npm run docs` to refresh the README table, then `npm test`.

## License

MIT. See [LICENSE](LICENSE).

This project is not affiliated with or endorsed by Laravel or Livewire.

---

Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).
