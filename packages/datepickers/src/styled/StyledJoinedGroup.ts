/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import styled, { css } from 'styled-components';
import { InputGroup } from '@zendeskgarden/react-forms';

export interface IStyledJoinedGroupProps {
  /** Which side of the joined control this group sits on */
  $joinSide: 'start' | 'end';
  /** Joins this group to its sibling: squares the abutting corners and shares one border. Set only inside `DatePickerRange.Content` */
  $isEdgeToEdge?: boolean;
}

/*
 * Joins two unified `InputGroup`s into one visual control, overriding only the group's
 * public root node. `&&` doubles this component's generated class, so these rules beat
 * StyledInputGroup's single-class unified rules regardless of stylesheet injection order.
 * (StyledInputGroup is private to `forms`, so the `&&${StyledInputGroup}` pattern from the
 * old StyledClearableInput is not available here; `&&` alone is sufficient.)
 * Overrides `forms/src/styled/input-group/StyledInputGroup.ts` `unifiedItemStyles` —
 * keep in sync with it.
 *
 * The groups overlap by one border width, so whichever paints on top owns the seam. Without
 * a z-index, that's EndGroup, since it comes later in the DOM. `z-index` is declared once, from
 * `--zd-joined-group-z-index`. At rest that's one above forms'
 * `--zd-input-group-validation-z-index`, which forms sets (but doesn't apply) only while the
 * group shows validation; each state below changes it. As with StyledInputGroup's segmented
 * children, a hovered item rises above a validated one, within the stacking context
 * `DatePickerRange.Content` provides. Unlike them, a validated group also rises above a plain
 * one, and focus rises above hover:
 *
 * | disabled | at rest | validated | hovered | focused |
 * | 0        | 1       | 2         | 3       | 4       |
 *
 * A level that ties falls back to DOM order, so EndGroup wins. No level goes below 0: a
 * negative one would paint the group behind any background between it and `Content`, like
 * an opaque `Field`, hiding the whole field.
 */
export const StyledJoinedGroup = styled(InputGroup)<IStyledJoinedGroupProps>`
  ${props => {
    if (!props.$isEdgeToEdge) {
      return undefined;
    }

    const squaredCorners =
      props.$joinSide === 'start'
        ? css`
            border-start-end-radius: 0;
            border-end-end-radius: 0;
          `
        : css`
            border-start-start-radius: 0;
            border-end-start-radius: 0;
            /* overlaps the preceding group's border, so the two share one visible line */
            margin-inline-start: -${props.theme.borderWidths.sm};
            /*
             * forms sets \`width: 100%\`, so without this the overlap shifts the group instead of
             * stretching it, and its \`Field\`'s trailing pixel shows past the end border
             */
            width: calc(100% + ${props.theme.borderWidths.sm});
          `;

    return css`
      && {
        ${squaredCorners}
        /*
         * forms' unified-group transition, plus z-index on the same schedule as the border colors,
         * as StyledTextInput does for segmented groups; keep in sync with StyledInputGroup's \`transition\`
         */
        /* prettier-ignore */
        transition: border-color 0.25s ease-in-out, box-shadow 0.1s ease-in-out, z-index 0.25s ease-in-out;
        /* the one z-index declaration; at rest the level is one above the validation level, and each state below changes it */
        --zd-joined-group-z-index: calc(var(--zd-input-group-validation-z-index, 0) + 1);
        z-index: var(--zd-joined-group-z-index);

        &:hover {
          --zd-joined-group-z-index: 3;
        }

        &:focus-within {
          --zd-joined-group-z-index: 4;
        }

        /*
         * last and more specific than \`:hover\`, so a hovered disabled group stays put;
         * any \`input\`, so a native \`<input>\` counts without relying on forms' private styled components
         */
        &:has(input:disabled) {
          --zd-joined-group-z-index: 0;
        }
      }
    `;
  }}
`;
