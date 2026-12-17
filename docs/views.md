# Garden views

Views are the internal styled components that render the CSS for [element
components](api.md#element-components). Each lives in its own file,
`src/views/<family>/StyledXxx.ts`, and none is exported from `src/index.ts`.
This guide covers everything you need to write one.

## Structure

The annotated view below styles a hypothetical `Widget` element.

```ts
/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { styled, css } from 'styled-components';

import { componentStyles } from '../../theming/utils/componentStyles';
import { focusStyles } from '../../theming/utils/focusStyles';
import { getColor } from '../../theming/utils/getColor';
import { IWidgetProps } from '../../types/elements';
import type { WithTheme } from '../../types/views';

/* [1] */ interface IStyledWidgetProps {
  $isCompact?: IWidgetProps['isCompact'];
}

/* [2] */ const colorStyles = ({ theme }: WithTheme<IStyledWidgetProps>) => css`
  border-color: ${getColor({ theme, variable: 'border.default' })};
  background-color: ${getColor({ theme, variable: 'background.subtle' })};
  color: ${getColor({ theme, variable: 'foreground.default' })};

  &:hover {
    border-color: ${getColor({ theme, variable: 'border.emphasis' })};
  }

  ${focusStyles({ theme })}
`;

/* [3] */ const sizeStyles = ({ theme, $isCompact }: WithTheme<IStyledWidgetProps>) => css`
  border-radius: ${theme.borderRadii.md};
  padding: ${theme.space.base * ($isCompact ? 2 : 3)}px;
  font-size: ${theme.fontSizes.md};
`;

/* [4] */ export const StyledWidget = styled.section<WithTheme<IStyledWidgetProps>>`
  display: flex;
  border: ${props => props.theme.borders.sm};
  direction: ${props => (props.theme.rtl ? 'rtl' : 'ltr')};

  ${sizeStyles};

  ${colorStyles};

  /* [5] */
  ${componentStyles};
`;
```

1. Props that only style the view are transient (`$isCompact`), so they
   never reach the DOM. Derive their types from the element's interface.
2. `colorStyles` holds every color property, including hover, focus, and
   active states.
3. `sizeStyles` holds every size property: margin, padding, width, height,
   line height, and font size.
4. Extend the most semantic HTML element (`styled.button`, `styled.ul`), and
   type the theme with `WithTheme`. Views don't return JSX, except to embed an
   icon.
5. A view rendered with a `data-garden-id` ends with `${componentStyles}`,
   which applies the consumer's `theme.components` overrides for that id. The
   element sets the id, not the view. Internal wrappers, base views, and
   subclasses of a view that already calls `${componentStyles}` may omit it.

## CSS order

Stylelint keeps the properties inside each block in
[Concentric](https://github.com/brandon-rhodes/Concentric-CSS) order. Group
the blocks themselves in this order, as in
[`StyledTag`](/src/views/tag/StyledTag.ts):

1. Base properties: anything not related to size or color, such as `display`,
   `position`, `flex`, `transition`, and `direction`.
1. `${sizeStyles}`.
1. Base properties of `:hover`, `:focus`, and `:active`, in that order.
1. `${colorStyles}`.
1. Base properties of `::before` and `::after`.
1. Children (`& > *`) and child views (`& ${StyledChild}`). Keep a child
   view's CSS in its own file when you can.
1. `${componentStyles}`.

## Theming

Every color comes from `getColor({ theme, variable })`. Prefer semantic
variables such as `background.default`, `foreground.danger`, or
`border.primaryEmphasis` over raw hues. For interactive states, adjust the
color with `offset` (hover and active) or `transparency` (with a
`theme.opacity` value).

Sizes come from theme tokens: `theme.space`, `theme.borderRadii`,
`theme.borderWidths`, `theme.fontSizes`, `theme.lineHeights`, and
`theme.iconSizes`. Multiply `theme.space.base` for grid-aligned spacing and
dimensions, and use CSS `calc()` to derive values from tokens that carry a
unit (don't use `polished` `math` in new code). Don't hardcode pixels, except
for 1–2px optical adjustments and viewport media queries with no matching
token. Focus rings come from `focusStyles`.

## Dark mode

For colors that differ between modes, use `getColor`'s `light` and `dark`
options. Read `theme.colors.base` only for differences that aren't colors,
such as `color-scheme` or shadow sizes. Check every story you touch with the
Storybook background toggle.

## RTL

Read `theme.rtl` for anything that depends on direction, such as margins,
padding, positions, and icon flips. Check every story you touch with the
Storybook direction toggle.
