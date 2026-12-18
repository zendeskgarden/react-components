# Garden testing

Garden tests run on [Vitest](https://vitest.dev/) with
[Testing Library](https://testing-library.com/react) in a `jsdom`
environment. Vitest provides Jest-compatible globals (`describe`, `it`,
`expect`, `vi`), so no imports are needed for them. `config/vitest.setup.ts`
adds the `jest-dom` matchers, `toHaveStyleRule` from
`jest-styled-components`, and a `matchMedia` stub, and sets `data-test-id` as
the test id attribute.

Run `pnpm test run` to run every test once, or pass a path to narrow it down,
e.g. `pnpm test run src/elements/button`. `pnpm test` runs in watch mode.

## Where tests live

Element tests sit next to the element, e.g.
`src/elements/button/Button.test.tsx`, and utility tests next to the utility.
Views don't have test files of their own: element tests assert the CSS values
that matter with `toHaveStyleRule`.

## Writing tests

Render with `render` from `src/test/render.tsx`, which wraps the element in a
`ThemeProvider`. To cover right-to-left and dark mode, pass a theme from the
same file: `render(<Widget />, { theme: RTL_THEME })`, or `DARK_THEME` and
`RTL_DARK_THEME`.

In new or edited tests, query elements the way a user finds them, following
Testing Library's
[query priority](https://testing-library.com/docs/queries/about#priority):
`getByRole` with an accessible name first, then `getByLabelText` or
`getByText`. A role query also checks that the element exposes the right
semantics. Fall back to `getByTestId` when there's no role or text to match,
such as a layout element, a decorative icon, or a styling assertion, or query
an internal part by its `data-garden-id`. Many
existing tests query by test id; don't rewrite them unless you're changing
them anyway. Test ids can be set in the test or in `src/`, since the build
strips `data-test-*` attributes. Simulate interactions with
`@testing-library/user-event`.

Test what the element exposes: its props, ref forwarding, `data-garden-id`,
keyboard behavior, controlled and uncontrolled state, and one or two notable
CSS values per variant. Don't re-test behavior that comes from a
`@zendeskgarden/container-*` hook; it has its own tests.

## Coverage

`pnpm test run --coverage` writes a report to `.cache/coverage`, and CI
publishes coverage to
[Coveralls](https://coveralls.io/github/zendeskgarden/react-components). A
pull request shouldn't lower coverage.
