/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React, { HTMLAttributes, PropsWithChildren, forwardRef, useMemo } from 'react';
import PropTypes from 'prop-types';
import { DatePickerRangeContentContext } from '../utils/useDatePickerRangeContentContext';
import { StyledRangeContent } from '../../../styled';

export type IDatePickerRangeContentProps = HTMLAttributes<HTMLDivElement> & {
  /**
   * Joins the `StartGroup` and `EndGroup` inside it into one control: squares their
   * abutting corners and shares one border between them. Off by default, e.g. for
   * fields that wrap onto separate lines.
   */
  isEdgeToEdge?: boolean;
};

/**
 * Wraps a `StartGroup` and `EndGroup` in a plain `div` with no role, and contains the
 * stacking that keeps the right border on top where joined groups meet. The surrounding
 * `Fieldset` and the groups themselves provide the semantics. Layout is up to you.
 */
export const Content = forwardRef<HTMLDivElement, PropsWithChildren<IDatePickerRangeContentProps>>(
  ({ children, isEdgeToEdge, ...props }, ref) => {
    const contextValue = useMemo(() => ({ isEdgeToEdge }), [isEdgeToEdge]);

    return (
      <DatePickerRangeContentContext.Provider value={contextValue}>
        <StyledRangeContent {...props} ref={ref}>
          {children}
        </StyledRangeContent>
      </DatePickerRangeContentContext.Provider>
    );
  }
);

Content.displayName = 'DatePickerRange.Content';

Content.propTypes = {
  isEdgeToEdge: PropTypes.bool
};
