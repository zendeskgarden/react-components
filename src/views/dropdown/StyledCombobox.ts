/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { styled, css } from 'styled-components';

import { componentStyles } from '../../theming/utils/componentStyles';
import type { WithTheme } from '../../types/views';
import { StyledHint } from '../form/StyledHint';
import { StyledLabel } from '../form/StyledLabel';
import { StyledMessage } from '../form/StyledMessage';

interface IStyledComboboxProps {
  $isCompact?: boolean;
}

const sizeStyles = (props: WithTheme<IStyledComboboxProps>) => {
  const minWidth = `${props.$isCompact ? 100 : 144}px`;
  const marginTop = `${props.theme.space.base * (props.$isCompact ? 1 : 2)}px`;

  return css`
    min-width: ${minWidth};

    ${StyledLabel}:not([hidden]) + &&,
    ${StyledHint} + &&,
    ${StyledMessage} + &&,
    && + ${StyledHint},
    && + ${StyledMessage} {
      margin-top: ${marginTop};
    }
  `;
};

/*
 * 1. Prevent grid or other container alignment from impacting Combobox value
 *    and placeholder alignment.
 */
export const StyledCombobox = styled.div<WithTheme<IStyledComboboxProps>>`
  direction: ${props => (props.theme.rtl ? 'rtl' : 'ltr')};
  text-align: start; /* [1] */
  ${sizeStyles};

  ${componentStyles};
`;
