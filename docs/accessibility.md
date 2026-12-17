# Garden accessibility

Garden components target [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA.

## Building accessible components

Start from semantic HTML, and add ARIA only when HTML can't express what you
need. Keyboard and focus behavior usually comes from a
[`react-containers`](https://github.com/zendeskgarden/react-containers) hook
that follows the matching
[ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/) pattern. Keep
focus visible with `focusStyles` from `src/theming`, and keep the tab order
logical.

Every interactive element needs an accessible name. When a component relies
on the consumer to provide one, document how: a visible label, `aria-label`,
or a `Field.Label`.

## Automated checks

Storybook runs the
[a11y addon](https://storybook.js.org/addons/@storybook/addon-a11y), powered
by axe. Open its Accessibility panel on every story you touch: a pull request
shouldn't add violations. Tests that query by role and accessible name also
catch missing names early.

## Manual checks

Automated tools catch only part of the problems, so check by hand too. Reach,
operate, and leave every interactive part with the keyboard alone. Try the
component with VoiceOver and Safari, and with NVDA and Firefox or Chrome.
Zoom to 200%, and check that content reflows at 320 CSS pixels wide. Finally,
check light and dark mode, and both text directions, in Storybook.
