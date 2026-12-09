<p align="center"><img src="art/capsules-laravel-snippets-image.svg" width="400px" height="265px" alt="Laravel Snippets" /></p>

Run the Laravel documentation examples directly in your browser.

Laravel Snippets is a static rendering of the [Laravel PHP documentation](https://laravel.com/php/docs), the [Laravel Rust documentation](https://laravel.com/rust/docs) and the [Laravel Go documentation](https://laravel.com/go/docs) where every PHP, Rust and Go code block becomes a runnable snippet. It is built on top of [Kandelo](https://github.com/Automattic/kandelo), a POSIX-compatible kernel for WebAssembly. Kandelo boots inside a web worker and mounts one image per language : PHP 8.5 with a Laravel 13 bundle runs each PHP snippet as a process, and the Laravel Rust and Laravel Go applications hold every block of their documentation already compiled. Everything runs entirely in the browser. No server runs any code.

<br>

Browse the documentation and run every example on [the live demo](https://capsulescodes.github.io/laravel-snippets).

<br>

[The report](https://capsulescodes.github.io/laravel-snippets/php/report) lists every snippet of the documentation and whether it currently runs to completion. Thanks to that report, it is possible to localize the Laravel examples that don't work as-is and report them programmatically.

<br>

> [!NOTE]
> Laravel Snippets is a demonstration of what Kandelo snippets can do, not an official Laravel resource. Many thanks to the Laravel team for their outstanding work and documentation.


<br>

## Table of Contents

1. [Installation](#installation)
1. [How it works](#how-it-works)
1. [Binaries](#binaries)
1. [Auto-updating](#auto-updating)
1. [Snippet report](#snippet-report)
1. [Testing](#testing)
1. [Contributing](#contributing)
1. [Credits](#credits)
1. [License](#license)

<br>

## Installation

**1. Clone the repository**

```bash
git clone https://github.com/capsulescodes/laravel-snippets.git

cd laravel-snippets
```

<br>

**2. Clone Kandelo next to the project**

```bash
git clone https://github.com/Automattic/kandelo.git ../kandelo

git -C ../kandelo checkout cb3466784f49b6f89106e8e942ed72839d898ce9

npm install --omit=dev --ignore-scripts --prefix ../kandelo/host
```

- The snippet worker is bundled from the Kandelo host sources. `KANDELO_PATH` in the `.env` file points to that clone.

<br>

**3. Download the kernel and the images**

```bash
gh run download --repo capsulescodes/laravel-snippets --name snippet-bundles --dir binaries
```

- The command downloads the kernel and the images of the latest `Build snippet bundles` workflow run with the [GitHub CLI](https://cli.github.com).

<br>

**4. Set up the project**

```bash
composer setup
```

- The command installs the PHP and Node dependencies, prepares the `.env` file and builds the assets.

<br>

**5. Start the development server**

```bash
composer dev
```

```bash
> http://localhost:8000
```

<br>

## How it works

- The upstream [`laravel/docs`](https://github.com/laravel/docs), [`laravel/rust-framework`](https://github.com/laravel/rust-framework) and [`laravel/go-framework`](https://github.com/laravel/go-framework) markdown sources are rendered with [`league/commonmark`](https://commonmark.thephpleague.com) into an [Inertia](https://inertiajs.com) + [Vue](https://vuejs.org) application, styled with laravel.com's own compiled CSS.
- A web worker bundled with [Vite](https://vite.dev) boots [Kandelo](https://github.com/Automattic/kandelo) with an image that holds PHP 8.5 and a Laravel 13 framework bundle, so `Illuminate\Support\Collection`, `dump()`, `Lang::get()` and friends resolve inside every snippet.
- The Laravel Rust and Laravel Go applications are compiled ahead of time with every block of their documentation. The worker boots their image and runs a block with a request to the application.
- A PHP snippet can be edited freely. A Rust or Go snippet is already compiled, so only its values can be edited : a string, a number, a boolean or a list. The snippet then runs with the edited values.

<br>

## Binaries

The `binaries` directory holds the Kandelo kernel and one image per language. A workflow builds them. Each image is the Kandelo root file system plus the runtime of the language : PHP 8.5 with the Laravel 13 bundle, or the Laravel Rust or Laravel Go application compiled with every block of its documentation.

```bash
php artisan bundle:build
```

- The command rebuilds the images from the `bundles` directory. It needs a Kandelo clone with its toolchains built.
- The Rust and Go images hold the compiled blocks, so they have to be rebuilt when their documentation changes.
- The workflow builds the Kandelo kernel, root file system, C sysroot and PHP package once per Kandelo commit and keeps them in a release.

<br>

## Auto-updating

Laravel Snippets follows the Laravel documentation, so it won't be outdated at one moment in time.

- A scheduled workflow mirrors the upstream `laravel/docs`, `laravel/rust-framework` and `laravel/go-framework` markdown sources every day.
- Each successful mirror rebuilds the Rust and Go images when their documentation changed.
- A scheduled workflow fetches laravel.com's compiled CSS, fonts and favicons every day.
- Each successful build or sync republishes the static site on GitHub Pages.

<br>

## Snippet report

The [PHP report](https://capsulescodes.github.io/laravel-snippets/php/report), the [Rust report](https://capsulescodes.github.io/laravel-snippets/rust/report) and the [Go report](https://capsulescodes.github.io/laravel-snippets/go/report) reflect the latest sweep : a workflow boots each prerendered documentation page in [Playwright](https://playwright.dev), runs every PHP, Rust and Go snippet through the Kandelo worker and records whether it completes or fails.

- The sweep runs on a weekly schedule and whenever the snippet runtime or the markdown sources change.
- Failing examples are localized per page and per snippet, making it possible to report them programmatically.

<br>

## Testing

```bash
composer test
```

- The command builds the static site, sweeps every snippet with Playwright and merges the results into a report.

<br>

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.
Please make sure to update tests as appropriate.

<br>

## Credits

- [Laravel](https://laravel.com) for the framework and documentation
- [Kandelo](https://github.com/Automattic/kandelo) for the kernel, its PHP package and its Rust and Go toolchains
- [WordPress Playground](https://github.com/WordPress/wordpress-playground) for PHP.wasm, which ran the first version of Laravel Snippets and inspired this one
- [Claude](https://github.com/anthropics/claude-code) for the assistance
-  [Capsules Codes](https://github.com/capsulescodes)

<br>

## License

[MIT](https://choosealicense.com/licenses/mit/)
