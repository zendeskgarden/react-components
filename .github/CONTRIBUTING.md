# Contributing to Garden

Keen to contribute to Garden? We're stoked to have you join us. Opening an
[issue](https://github.com/zendeskgarden/react-components/issues) is often
the best way to start a conversation. When you're ready to send a pull
request, follow the [steps](#pull-request-workflow) below. We follow a [code
of conduct](CODE_OF_CONDUCT.md) as our guide for community behavior.

## Repo layout

This repo publishes a single package, `@zendeskgarden/react-components`.

- `src/` – component source code and tests (see the
  [development guide](/docs/development.md#repo-layout) for the folders)
- `demo/` – Storybook stories and MDX docs
- `.storybook/` – Storybook setup
- `config/` – shared SVGR options, the Vitest setup file, and global type
  declarations
- `scripts/` – build checks and release scripts
- `docs/` – contributor guides and [architectural decision
  records](/docs/adrs/README.md)

## Getting started

1. Install the [Node.js](https://nodejs.org/) version listed in
   `.node-version` (`nvm use` picks it up) and enable
   [pnpm](https://pnpm.io/) with `corepack enable`.
1. Clone the repo and run `pnpm install`. If a script later warns that
   `node_modules` is out of sync with the lockfile, run `pnpm install`
   again.
1. Run `pnpm start` to launch Storybook with live reload at
   `http://localhost:6006`.

Other commands you'll use:

- `pnpm test run` runs the tests once (`pnpm test` watches). Add a path to
  run a subset, e.g. `pnpm test run src/elements/button`.
- `pnpm format` formats files with oxfmt.
- `pnpm lint:ci` runs CI's lint job: formatting, oxlint, Stylelint, ESLint,
  and the type check.
- `pnpm build` builds `dist/` and checks the output.

## Editor setup

The TypeScript, build, lint, format, and test configs live at the repo root,
so editor extensions pick them up without extra settings. When you open the
repo in VS Code or Cursor, accept the recommended extensions from
`.vscode/extensions.json`. The shared `.vscode/settings.json` makes oxfmt
the formatter for this repo. Garden doesn't use Prettier, so it's on the
unwanted list.

## Guides

Before you write code, skim the guide for what you're changing:

- [Development](/docs/development.md) – repo layout, adding a component,
  dependencies, and the build
- [API](/docs/api.md) – the Container-View-Element architecture
- [Views](/docs/views.md) – styled components, CSS order, theming, dark
  mode, and RTL
- [Testing](/docs/testing.md) – what to test and how
- [Demos](/docs/demo.md) – Storybook stories
- [Compatibility](/docs/compatibility.md) – ESM and CommonJS consumers
- [Accessibility](/docs/accessibility.md) – automated and manual checks
- [TypeScript](/docs/typescript.md) and [documentation](/docs/documentation.md)
  conventions
- [Releasing](/docs/releasing.md) – for maintainers

Your code is expected to follow these guides and, where they're silent, the
conventions you see in the codebase. Some older code predates the guides
(`propTypes`, for example); follow the guides. If you want to introduce a new
pattern, start a
[discussion](https://github.com/zendeskgarden/react-components/discussions)
or open an [issue](https://github.com/zendeskgarden/react-components/issues)
first so the core team can weigh in.

## Versioning

Garden follows [semantic versioning](https://semver.org/), as described in
the [versioning](/docs/versioning.md) policy. Released changes are recorded
in the [changelog](/CHANGELOG.md).

## Pull request workflow

1. Fork the repo and create a branch named `username/verb-noun`.
1. Commit as often as you like, with whatever messages suit you. We squash
   on merge.
1. Run `pnpm lint:ci` and `pnpm test run` before you push.
1. If your change affects how a component is used, update its demo and
   docs.
1. Open a pull request. Give it a [Conventional
   Commits](https://conventionalcommits.org/) title, e.g. `feat(button): add
   a muted button`. The title decides the version bump, and the
   [PR template](PULL_REQUEST_TEMPLATE.md) walks you through the rest.
1. Every PR needs passing CI checks, at least one approval, and exactly one
   `PR:` label, which sets its changelog section. A maintainer adds the label
   if you can't.
1. Garden
   [maintainers](https://github.com/orgs/zendeskgarden/teams/maintainers)
   squash-merge to `main`, using your PR title and description as the commit
   message.

## License

By contributing to Garden, you agree that your contributions will be
licensed under the [Apache License, Version 2.0](/LICENSE.md).
