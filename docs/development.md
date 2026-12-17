# Garden development

You're here because you want to get into the codebase. That's great. This
guide covers the repo layout, adding a component, dependencies, and the build.
If you haven't already, start with the [contributing](/.github/CONTRIBUTING.md)
guide for setup, editor extensions, and the pull request workflow.

## Repo layout

Source code is organized by layer, then by component family. Public
components live in `src/elements/<family>/`, each next to its test file
(`Button.tsx` and `Button.test.tsx`). Their styles live in internal styled
components under `src/views/<family>/` (`StyledButton.ts`), described in the
[views](views.md) guide. Context hooks and contexts shared by a family's
subcomponents go in `src/hooks/` and `src/context/`; other family hooks and
helpers go in `src/utils/<family>/`.

Exported prop interfaces and their constants live in `src/types/elements.ts`,
following the [TypeScript](typescript.md) conventions. The theme, the
`ThemeProvider`, and utilities such as `getColor` live in `src/theming/`, and
shared or family helpers in `src/utils/`. `src/test/` holds the `render`
helper and test themes described in the [testing](testing.md) guide.
Everything public is exported from `src/index.ts`: components grouped by
family, followed by all exported interfaces and constants in one alphabetical
`/* types */` block at the end.

Storybook docs and stories live in `demo/<family>/`, described in the
[demo](demo.md) guide, and the Storybook setup in `.storybook/`. Every other
tool config sits at the repo root, where editors and CLIs look by default.
Shared tool files (the SVGR options, the Vitest setup file, and global type
declarations) live in `config/`, and build and release scripts in `scripts/`.

## Adding a component

There's no generator, so the quickest start is a recent family with a similar
shape. The steps below add a `Widget` in a new `widget` family.

1. Add `IWidgetProps`, and any `as const` arrays its props use, to
   `src/types/elements.ts`.
1. Add `'widgets.widget'` to the `componentIds` array in
   `src/elements/utils.ts`, which builds `COMPONENT_IDS` (keep it sorted
   alphabetically).
1. Create the view, `src/views/widget/StyledWidget.ts`, following the
   [views](views.md) guide.
1. Create the element, `src/elements/widget/Widget.tsx`, following the element
   rules in the [API](api.md#element-components) guide and the JSDoc rules in
   the [documentation](documentation.md) guide.
1. If subcomponents share state, add a context in `src/context/widget/` and a
   context hook in `src/hooks/widget/`. Put other family hooks and helpers in
   `src/utils/widget/`.
1. Write `src/elements/widget/Widget.test.tsx`, following the
   [testing](testing.md) guide.
1. Export the element in its family block in `src/index.ts`, and its public
   interfaces and constants in the alphabetical `/* types */` block at the
   end.
1. Add `demo/widget/widget.mdx` and `widget.stories.tsx`, following the
   [demo](demo.md) guide.
1. Run `pnpm lint:ci`, `pnpm test run`, and `pnpm build`. Then check the story
   in `pnpm start` in light and dark mode, and in both directions.

## Dependencies

Garden keeps runtime dependencies to a minimum. Before adding one, check
whether a `@zendeskgarden/container-*` hook or an existing helper in
`src/utils` already does the job, and make sure the package works for both ESM
and CommonJS consumers (see [compatibility](compatibility.md)). Add
dependencies with [`pnpm add`](https://pnpm.io/cli/add): exact versions for
dev dependencies (`pnpm add --save-exact -D <pkg>`, since pnpm writes `^` by
default), ranges for runtime dependencies.
[Renovate](https://renovatebot.com) keeps them up to date.

## Build

`pnpm build` builds the package with [tsdown](https://tsdown.dev/), using
`tsdown.config.ts`, then checks the output. `dist/` contains unbundled
ES modules (one file per module, re-exported by `index.js`), a single CommonJS
bundle (`index.cjs`), and type definitions for each. The build replaces
`PACKAGE_VERSION` with the package version and drops `data-test-*` attributes
from production code.
