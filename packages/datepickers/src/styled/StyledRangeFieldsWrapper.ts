/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import styled, { css } from 'styled-components';
import { componentStyles } from '@zendeskgarden/react-theming';

const COMPONENT_ID = 'datepickers.range_fields_wrapper';

export interface IStyledRangeFieldsWrapperProps {
  /** Whether the `StartGroup` and `EndGroup` inside are joined into one control */
  $isEdgeToEdge?: boolean;
}

/*
 * The stacking context for joined StartGroup/EndGroup z-index levels (see StyledJoinedGroup),
 * like StyledInputGroup's `z-index: 0` for its own children. `isolation` creates it without
 * positioning, so layout stays entirely up to the consumer. Unjoined groups set no z-index,
 * so there's nothing to contain then, and the consumer's stacking order is left alone.
 */
export const StyledRangeFieldsWrapper = styled.div.attrs({
  'data-garden-id': COMPONENT_ID,
  'data-garden-version': PACKAGE_VERSION
})<IStyledRangeFieldsWrapperProps>`
  ${props =>
    props.$isEdgeToEdge &&
    css`
      isolation: isolate;
    `}

  ${componentStyles};
`;
