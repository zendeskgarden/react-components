# Garden demos

Storybook demos render each component in isolation, with controls that push
every part of its layout and behavior. Run `pnpm start` to serve them at
`http://localhost:6006`. The website, not Storybook, documents how to use a
component, so demos don't add usage docs.

## Files

Demos live in `demo/<family>/`, with two files per component, named after it
in camelCase:

- `iconButton.mdx` renders the API table and the story.
- `iconButton.stories.tsx` defines the story.
- `stories/` holds the story components (`IconButtonStory.tsx`), plus
  `data.ts` for constants such as child content and `types.ts` for story
  types.
- `patterns/` holds the family's patterns, with the same layout.

Import components and their types from `src/index`, as consumers would. The
[`Tag`](/demo/tag/) demo is a short, complete example.

## Stories

Write one story per component, exported as `Example`, whose controls cover
every case: every prop, every conditional subcomponent, and the child content.
Don't split it into "Default" and "Advanced" stories.

```tsx
export default {
  title: 'Components/Tag',
  component: Tag,
  subcomponents: { 'Tag.Avatar': Tag.Avatar, 'Tag.Close': Tag.Close }
};

export const Example: StoryObj<typeof TagStory> = {
  render: args => <TagStory {...args} />,
  name: 'Tag',
  args: { children: 'Tag', hasAvatar: false },
  argTypes: {
    hasAvatar: { name: 'Tag.Avatar', table: { category: 'Story' } }
  }
};
```

- The title is `Components/<Name>`, or `Components/<Group>/<Name>` when the
  family groups several components (`Components/Buttons/IconButton`). Patterns
  use `Components/<Name>/Patterns`.
- Storybook generates controls for the component's props. Set `args` for
  boolean props that default to `true`, and for story-only args.
- Name story-only args like props (`hasAvatar`, `isOpen`), then use
  `argTypes` to label each one and file it under the subcomponent it controls
  or under `Story`. Hide props that don't apply with
  `table: { disable: true }`.
- The `XxxStory` component spreads the remaining args onto the component and
  renders the subcomponents its args turn on.

The MDX file renders the API table and the story:

```mdx
import { Meta, ArgTypes, Canvas, Story } from '@storybook/addon-docs/blocks';
import * as Stories from './tag.stories';

<Meta of={Stories} />

# API

<ArgTypes />

# Demo

<Canvas>
  <Story of={Stories.Example} />
</Canvas>
```

## Patterns

A pattern shows a component working with other Garden components or with an
external library, when that can't be shown in isolation. Keep its MDX to a
short description of what the pattern shows.

## Checking

Check every story you touch with the toolbar's background and direction
toggles, the Bedrock toggle, and the Accessibility panel.
