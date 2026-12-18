# AGENTS.md

Single-package repo for `@zendeskgarden/react-components`. Source lives in `src/`, Storybook demos in `demo/`. Human contributors start at `.github/CONTRIBUTING.md`.

## Setup

- Use the Node.js version in `.node-version` and the pnpm version in `package.json` (`packageManager`).
- Run `pnpm install`. If a script warns that `node_modules` is out of sync with the lockfile, run `pnpm install` again.

## Commands

| Command          | What it does                                                       |
| ---------------- | ------------------------------------------------------------------ |
| `pnpm format`    | Formats every file with oxfmt (`pnpm format --check` only reports) |
| `pnpm lint`      | Lints JS and TS with oxlint                                        |
| `pnpm lint:js`   | Lints JS and TS with ESLint                                        |
| `pnpm lint:css`  | Lints the styled-components CSS in `src/views` with Stylelint      |
| `pnpm typecheck` | Type-checks the source with TypeScript                             |
| `pnpm lint:ci`   | Runs all of the above, as CI's lint job does                       |
| `pnpm test run`  | Runs the Vitest tests once (add a path to narrow it down)          |
| `pnpm build`     | Builds `dist/` with tsdown and checks the output                   |
| `pnpm start`     | Starts Storybook on port 6006                                      |

To check only the files you changed:

```sh
pnpm exec oxfmt <files>
pnpm exec oxlint <files>
pnpm exec eslint --max-warnings 0 <files>
pnpm exec stylelint <src/views files>
pnpm test run <path>
```

## Read before you change

| When you're…                             | Read                                          |
| ---------------------------------------- | --------------------------------------------- |
| Adding a component or a new file family  | `docs/development.md`                         |
| Writing an element (`src/elements`)      | `docs/api.md`                                 |
| Writing a view (`src/views`)             | `docs/views.md`                               |
| Writing or fixing tests                  | `docs/testing.md`                             |
| Writing a story (`demo/`)                | `docs/demo.md`                                |
| Touching imports, types, or the build    | `docs/compatibility.md`                       |
| Changing markup, focus, or ARIA          | `docs/accessibility.md`                       |
| Adding or changing props and their JSDoc | `docs/typescript.md`, `docs/documentation.md` |

## Rules

- The docs win over older code. Don't copy patterns they rule out, such as `propTypes`.
- Elements set `displayName`, and those that render a DOM element use `forwardRef`. They set `data-garden-id` (from `COMPONENT_IDS` in `src/elements/utils.ts`) and `data-garden-version` after the props spread, so consumers can't override them. Don't add `propTypes`; TypeScript prop interfaces are the source of truth.
- Views get every color from `getColor` and every size from theme tokens (`theme.space.base * n`, or CSS `calc()` on unit tokens; don't use `polished` `math` or hardcode pixels outside 1–2px optical adjustments). They support dark mode and RTL, and views with a `data-garden-id` end with `${componentStyles}`.
- Props that only style a view are transient (`$isPrimary`), so they never reach the DOM.
- Public exports go through `src/index.ts`. Views stay internal.
- Use named imports from `react` (convention). Use `import { styled } from 'styled-components'` and the helpers in `src/utils/shared/` instead of imports that break CommonJS or Node ESM consumers; oxlint blocks them and names the replacement.
- Tests use the `render` helper from `src/test/render.tsx`. In new or edited tests, query by role and accessible name first, and fall back to `getByTestId` only when there's no role or text to match.
- Every JS and TS file starts with the Apache license header that the ESLint `notice` rule checks.
- PR titles follow Conventional Commits (`feat(button): add a muted button`), and each PR needs exactly one `PR:` label. See `.github/CONTRIBUTING.md`.

## Config files

ESLint, Stylelint, oxlint, oxfmt, Vitest, TypeScript, and tsdown configs are at the repo root, and Storybook's is in `.storybook/`, so the tools and editor extensions find them without `--config`. `config/` holds the shared SVGR options (`svgr.config.json`), the Vitest setup file, and global type declarations.

## Gotchas

- oxfmt is the formatter. Don't run Prettier.
- `.prettierignore` still exists and oxfmt reads it by default.
- Stylelint only lints `src/views` and skips test files.
