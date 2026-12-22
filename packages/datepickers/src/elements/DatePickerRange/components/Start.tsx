/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React, { PropsWithChildren, HTMLAttributes, Ref, cloneElement, useEffect } from 'react';
import { mergeRefs } from 'react-merge-refs';
import { ClearableInput } from '@zendeskgarden/react-forms';
import useDatePickerContext from '../utils/useDatePickerRangeContext';

/**
 * Renders no wrapper of its own, so the child composes as a true, direct
 * child of whatever the consumer wraps it in (e.g. `InputGroup`). A
 * `ClearableInput`'s clear button stays part of the field through its
 * `aria-controls`, however the `ClearableInput` is wrapped or styled. Only a
 * direct `ClearableInput` child also receives `startReferenceRef`, merged into
 * its own `wrapperRef`, so the dialog can float relative to its visible box
 * when there's no `FieldsWrapper`; any other child (e.g. `Input`,
 * `MediaInput`) would pass it on to its DOM input.
 */
export const Start = ({ children }: PropsWithChildren<HTMLAttributes<HTMLInputElement>>) => {
  const {
    hasDialog,
    registerFieldState,
    getStartInputProps,
    startReferenceRef,
    getFieldTriggerProps
  } = useDatePickerContext();

  const childElement = React.Children.only(
    children as React.ReactElement & React.RefAttributes<HTMLInputElement>
  );
  const { disabled, readOnly, required } = childElement.props;

  useEffect(
    () =>
      registerFieldState('start', {
        disabled: !!disabled,
        readOnly: !!readOnly,
        required: !!required
      }),
    [registerFieldState, disabled, readOnly, required]
  );

  let inputProps: Record<string, unknown> = getStartInputProps(childElement.props);

  inputProps = {
    ...inputProps,
    ref: mergeRefs([inputProps.ref as Ref<HTMLInputElement>, childElement.ref ?? null])
  };

  if (childElement.type === ClearableInput) {
    inputProps = {
      ...inputProps,
      wrapperRef: mergeRefs([startReferenceRef, childElement.props.wrapperRef ?? null])
    };
  }

  if (hasDialog) {
    inputProps = getFieldTriggerProps(inputProps);
  }

  return cloneElement(childElement, inputProps);
};

Start.displayName = 'DatePickerRange.Start';
