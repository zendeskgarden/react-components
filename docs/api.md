# Garden API

Garden components follow a Container-View-Element architecture. Each layer
has one job, so every component is built the same way:

- **Containers** hold accessibility, keyboard, and RTL logic in UI-free hooks
  from [`react-containers`](https://github.com/zendeskgarden/react-containers)
  (`@zendeskgarden/container-*`).
- **Views** are internal styled components that render the CSS. See the
  [views](views.md) guide.
- **Elements** are the public components. They call container hooks as needed
  and render views.

See [adding a component](development.md#adding-a-component) for the files a
new component needs.

## Element components

### Rules

- Elements that render a DOM element use
  [`forwardRef`](https://react.dev/reference/react/forwardRef), so consumers
  get a `ref` to it. Providers and other elements without their own DOM
  element, such as `ToastProvider`, skip it.
- Set `data-garden-id` (from `COMPONENT_IDS` in `src/elements/utils.ts`) and
  `data-garden-version` after the props spread, so consumers can't override
  them.
- Boolean props are named `is[Prop]` or `has[Prop]` to avoid clashing with DOM
  attributes. Props that map directly to an HTML attribute, such as `disabled`
  or `hidden`, keep the HTML name.
- Props that only style a view are passed to it as transient `$` props.
- Default text for accessible names, such as a close button's `aria-label`,
  comes from `useText`, which warns consumers to translate it.
- Document props and exports following the [documentation](documentation.md)
  guide.
- Don't add `propTypes`. TypeScript prop interfaces are the source of truth.
  Existing `propTypes` are being removed.

### Structure

The annotated element below has a subcomponent exposed as a static property,
modeled on [`Tag`](/src/elements/tag/Tag.tsx).

```tsx
/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { forwardRef } from 'react';

/* [1] */ import { IWidgetProps } from '../../types/elements';
import { StyledWidget } from '../../views/widget/StyledWidget';
import { COMPONENT_IDS } from '../utils';
/* [2] */ import { Header } from './Header';

/* [3] */ const WidgetComponent = forwardRef<HTMLElement, IWidgetProps>(
  ({ isCompact, ...other }, ref) => (
    <StyledWidget
      /* [4] */ $isCompact={isCompact}
      ref={ref}
      {...other}
      /* [5] */ data-garden-id={COMPONENT_IDS['widgets.widget']}
      data-garden-version={PACKAGE_VERSION}
    />
  )
);

/* [6] */ WidgetComponent.displayName = 'Widget';

/**
 * @extends HTMLAttributes<HTMLElement>
 */
/* [7] */ export const Widget = WidgetComponent as typeof WidgetComponent & {
  Header: typeof Header;
};

Widget.Header = Header;
```

1. Exported prop interfaces live in `src/types/elements.ts` (see
   [TypeScript](typescript.md)).
2. Each subcomponent lives in its own file. `Header.tsx` follows the same
   structure, with the `'Widget.Header'` display name and no static
   properties.
3. The separate `XxxComponent` constant lets the export in [7] write
   `typeof WidgetComponent` instead of spelling out the
   `ForwardRefExoticComponent` type. Storybook and the website docgen read
   names and props the same either way, so an element without subcomponents
   may also be exported directly, as `Anchor` is.
4. Props that only style the view are transient.
5. `componentStyles` in the view reads this id to apply `theme.components`
   overrides. `PACKAGE_VERSION` is replaced at build time.
6. Set `displayName` to the public name, using `Parent.Child` for
   subcomponents.
7. The export adds the subcomponent types to the parent's type and carries
   the `@extends` JSDoc. An element without subcomponents exports
   `WidgetComponent` as is.
