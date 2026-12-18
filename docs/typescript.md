# Garden TypeScript

Garden's types serve two readers: consumers, who import them from the package,
and the [docgen](https://github.com/zendeskgarden/scripts/tree/main/src/cmd/docgen#readme)
script, which builds the website's API tables from them. These conventions
keep both happy.

## Naming

Interfaces start with `I` and use PascalCase: `IButtonProps`,
`IAccordionContext`. A subcomponent's props usually combine the parent and
child names, e.g. `IStepperLabelProps`. Type aliases use PascalCase too
(`Validation`), and constant arrays use UPPER_CASE (`TAG_SIZE`).

## Where types live

- `src/types/elements.ts` holds the props interfaces of exported elements,
  the constant arrays their props use, and the types derived from them.
- `src/types/context.ts` and `src/types/views.ts` hold context and view
  interfaces shared across files, plus `WithTheme`.
- An interface used by a single file, such as a view's `IStyledXxxProps`,
  stays in that file.
- Theming types live in `src/theming/types`.

## Defining types

Define a prop's allowed values once, as a constant array, and derive its type
from it:

```ts
export const TAG_SIZE = ['small', 'medium', 'large'] as const;

export interface ITagProps extends HTMLAttributes<HTMLDivElement> {
  /** Adjusts font size and padding */
  size?: (typeof TAG_SIZE)[number];
}
```

Define view and context interfaces in terms of the element's interface
(`ITagProps['size']`, `Pick`, `Omit`) so they can't drift from it. Don't use
`enum`: docgen can't parse it, and a constant array does the same job.

## Exports

Export from `src/index.ts` the interfaces, types, and constants that
consumers need to use a component, typically the same ones its stories use.
Element types go in the sorted `/* types */` block at the end of the file,
as type-only exports (`type IWidgetProps`) unless they're runtime values.
