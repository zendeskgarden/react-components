/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React, { HTMLAttributes, PropsWithChildren, forwardRef, useMemo } from 'react';
import PropTypes from 'prop-types';
import { mergeRefs } from 'react-merge-refs';
import useDatePickerContext from '../utils/useDatePickerRangeContext';
import { DatePickerRangeFieldsWrapperContext } from '../utils/useDatePickerRangeFieldsWrapperContext';
import { StyledRangeFieldsWrapper } from '../../../styled';

export type IDatePickerRangeFieldsWrapperProps = HTMLAttributes<HTMLDivElement> & {
  /**
   * Joins the `StartGroup` and `EndGroup` inside it into one control: squares their
   * abutting corners and shares one border between them. Off by default, e.g. for
   * fields that wrap onto separate lines.
   */
  isEdgeToEdge?: boolean;
};

/**
 * Wraps the range's start and end fields. Intended for one
 * `DatePickerRange.StartGroup` and one `DatePickerRange.EndGroup`.
 *
 * A `DatePickerRange.Dialog` opens below it, so the dialog covers neither
 * field whether they sit side by side or stack. Renders a plain `div` with no
 * role and no layout, so style it as you need, and keep the range in a
 * `Fieldset` for its accessible name. With `isEdgeToEdge`, it also contains
 * the stacking that keeps the right border on top where the joined groups
 * meet.
 */
export const FieldsWrapper = forwardRef<
  HTMLDivElement,
  PropsWithChildren<IDatePickerRangeFieldsWrapperProps>
>(({ children, isEdgeToEdge, ...props }, ref) => {
  const { fieldsWrapperRef } = useDatePickerContext();
  const contextValue = useMemo(() => ({ isEdgeToEdge }), [isEdgeToEdge]);

  return (
    <DatePickerRangeFieldsWrapperContext.Provider value={contextValue}>
      <StyledRangeFieldsWrapper
        {...props}
        $isEdgeToEdge={isEdgeToEdge}
        ref={mergeRefs([fieldsWrapperRef as React.Ref<HTMLDivElement>, ref])}
      >
        {children}
      </StyledRangeFieldsWrapper>
    </DatePickerRangeFieldsWrapperContext.Provider>
  );
});

FieldsWrapper.displayName = 'DatePickerRange.FieldsWrapper';

FieldsWrapper.propTypes = {
  isEdgeToEdge: PropTypes.bool
};
