# Garden documentation

The [website](https://github.com/zendeskgarden/website) build extracts the
JSDoc of exported elements and their props interfaces to generate the API
tables on [garden.zendesk.com](https://garden.zendesk.com/). That's why these
rules are strict. Any other documentation is up to you, as long as it follows
Garden's [content guidelines](https://garden.zendesk.com/content).

## Elements

Every exported element carries an `@extends` tag naming the HTML attributes
interface of the element it renders, e.g.
`@extends HTMLAttributes<HTMLDivElement>`. Put it on the export, as shown in
the [API](api.md#structure) guide.

## Props

Document every prop, in its interface in `src/types/elements.ts`. View props
don't get JSDoc.

Write each description in the present simple tense, as if it completed the
sentence "It…", with the prop as the subject. Prefer the active voice, and
write component names in lowercase.

| Do                            | Don't                                |
| ----------------------------- | ------------------------------------ |
| Specifies the font size       | Specify the font size                |
| Determines light mode styling | Whether light mode styling is used   |
| Applies danger styling        | Determines if danger styling is used |

For a function prop, document every `@param` and, when it returns something
useful, `@returns`. Link related docs where they help, using website paths for
Garden pages, e.g. `[color variable](/components/theme-object#colors)`.

Use `@ignore` to keep an internal-only prop out of the generated docs, and
use it sparingly.
