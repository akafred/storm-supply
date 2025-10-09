# storm-supply

A procurement optimization tool for Event Storming workshop supplies.

## Documentation

- **[Product Brief](docs/PRODUCT_BRIEF.md)** - Problem statement, users, and solution overview
- **[Roadmap](docs/ROADMAP.md)** - Implementation plan (Now/Next/Later)
- **[ADRs](docs/adr/README.md)** - Architecture Decision Records

## Contributing

This project uses **Kent Beck's TDD + Tidy First** methodology with **micro-commits** practice.

See **[CONTRIBUTING.md](CONTRIBUTING.md)** for development practices and workflow guidelines.

## Tech Stack

- **Vue 3** with TypeScript and Vite
- **Vitest** for unit testing
- **Playwright** for e2e testing
- **ESLint + Prettier** for code quality
- **TDD Guard** for TDD enforcement

See [ADR-0002](docs/adr/0002-use-minimal-viable-vue-3-toolchain.md) and [ADR-0005](docs/adr/0005-operationalize-kent-beck-tdd-workflow.md) for rationale.

## Architecture Decision Records

This project uses **Architecture Decision Records (ADRs)** in Michael Nygard's brief format to document significant technical decisions.

**IMPORTANT:** ADRs are immutable. Once written, the content should not be changed (except for typos and status changes). If a decision changes, supersede it with a new ADR.

See [docs/adr/README.md](docs/adr/README.md) for the index of existing ADRs and detailed guidelines.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd) 
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

To run on a specific port:

```sh
npm run dev -- --port 3000
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
npm run test:unit
```

### Run End-to-End Tests with [Playwright](https://playwright.dev)

```sh
# Install browsers for the first run
npx playwright install

# When testing on CI, must build the project first
npm run build

# Runs the end-to-end tests
npm run test:e2e
# Runs the tests only on Chromium
npm run test:e2e -- --project=chromium
# Runs the tests of a specific file
npm run test:e2e -- tests/example.spec.ts
# Runs the tests in debug mode
npm run test:e2e -- --debug
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```
