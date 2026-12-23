/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { cloneElement, forwardRef } from 'react';
import { mergeRefs } from 'react-merge-refs';
import useDatePickerContext from '../utils/useDatePickerContext';
import { IDatePickerInputProps } from '../../../types';

export const Input = forwardRef<HTMLInputElement, IDatePickerInputProps>(
  ({ element, refKey, referenceRef }, ref) => {
    const { getInputProps } = useDatePickerContext();
    const inputProps = getInputProps({
      ref,
      ...(refKey === 'ref'
        ? {}
        : { [refKey]: mergeRefs([referenceRef, element.props[refKey] ?? null]) }),
      onChange: element.props.onChange,
      onKeyDown: element.props.onKeyDown,
      onMouseDown: element.props.onMouseDown,
      onFocus: element.props.onFocus,
      onBlur: element.props.onBlur,
      onClick: element.props.onClick,
      autoComplete: element.props.autoComplete
    });

    return cloneElement(element, inputProps);
  }
);

Input.displayName = 'Input';
