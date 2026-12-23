/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React, { PropsWithChildren, HTMLAttributes, forwardRef } from 'react';
import { mergeRefs } from 'react-merge-refs';
import useDatePickerContext from '../utils/useDatePickerRangeContext';
import { DatePickerRangeFieldContext } from '../utils/useDatePickerRangeFieldContext';
import useDatePickerRangeFieldsWrapperContext from '../utils/useDatePickerRangeFieldsWrapperContext';
import { StyledJoinedGroup } from '../../../styled';

type IEndGroupProps = HTMLAttributes<HTMLDivElement>;

export const EndGroup = forwardRef<HTMLDivElement, PropsWithChildren<IEndGroupProps>>(
  ({ children, ...props }, ref) => {
    /* joined only inside `FieldsWrapper`, which provides the stacking context the join needs */
    const isEdgeToEdge = useDatePickerRangeFieldsWrapperContext()?.isEdgeToEdge;
    const { isCompact, getEndGroupProps } = useDatePickerContext();
    const { ref: groupRef, ...groupProps } = getEndGroupProps(props);

    return (
      <StyledJoinedGroup
        {...groupProps}
        ref={mergeRefs([groupRef as React.Ref<HTMLDivElement>, ref])}
        isUnified
        isCompact={isCompact}
        $joinSide="end"
        $isEdgeToEdge={isEdgeToEdge}
      >
        <DatePickerRangeFieldContext.Provider value="end">
          {children}
        </DatePickerRangeFieldContext.Provider>
      </StyledJoinedGroup>
    );
  }
);

EndGroup.displayName = 'DatePickerRange.EndGroup';
