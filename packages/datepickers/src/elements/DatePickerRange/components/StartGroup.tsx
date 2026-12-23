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

type IStartGroupProps = HTMLAttributes<HTMLDivElement>;

export const StartGroup = forwardRef<HTMLDivElement, PropsWithChildren<IStartGroupProps>>(
  ({ children, ...props }, ref) => {
    /* joined only inside `FieldsWrapper`, which provides the stacking context the join needs */
    const isEdgeToEdge = useDatePickerRangeFieldsWrapperContext()?.isEdgeToEdge;
    const { isCompact, getStartGroupProps } = useDatePickerContext();
    const { ref: groupRef, ...groupProps } = getStartGroupProps(props);

    return (
      <StyledJoinedGroup
        {...groupProps}
        ref={mergeRefs([groupRef as React.Ref<HTMLDivElement>, ref])}
        isUnified
        isCompact={isCompact}
        $joinSide="start"
        $isEdgeToEdge={isEdgeToEdge}
      >
        <DatePickerRangeFieldContext.Provider value="start">
          {children}
        </DatePickerRangeFieldContext.Provider>
      </StyledJoinedGroup>
    );
  }
);

StartGroup.displayName = 'DatePickerRange.StartGroup';
