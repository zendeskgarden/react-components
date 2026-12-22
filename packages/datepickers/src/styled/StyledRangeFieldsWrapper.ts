/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import styled from 'styled-components';
import { componentStyles } from '@zendeskgarden/react-theming';

const COMPONENT_ID = 'datepickers.range_fields_wrapper';

/*
 * The stacking context for joined StartGroup/EndGroup z-index levels (see StyledJoinedGroup),
 * like StyledInputGroup's `z-index: 0` for its own children. `isolation` creates it without
 * positioning, so layout stays entirely up to the consumer.
 */
export const StyledRangeFieldsWrapper = styled.div.attrs({
  'data-garden-id': COMPONENT_ID,
  'data-garden-version': PACKAGE_VERSION
})`
  isolation: isolate;

  ${componentStyles};
`;
