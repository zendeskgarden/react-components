/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import { IInputGroupProps } from '../../types';
import useFieldContext from '../../utils/useFieldContext';
import {
  InputGroupContext,
  useInputGroupContext,
  useInputGroupValidationState,
  usePublishInputGroupValidation
} from '../../utils/useInputGroupContext';
import { StyledInputGroup } from '../../styled/input-group/StyledInputGroup';

/**
 * @extends HTMLAttributes<HTMLDivElement>
 */
export const InputGroup = React.forwardRef<HTMLDivElement, IInputGroupProps>(
  ({ isCompact, isUnified, focusInset, isBare, children, ...other }, ref) => {
    const fieldContext = useFieldContext();
    const parentContext = useInputGroupContext();
    const { validation, registerValidation } = useInputGroupValidationState();

    // Bubbles this group's own derived validation to an ancestor unified group, so a composed
    // control with its own internal InputGroup (e.g. ClearableInput) still reports validation to
    // whatever unified group it's nested inside, exactly as a plain Input would.
    usePublishInputGroupValidation(validation);

    const labelId =
      fieldContext?.hasLabel && !other['aria-label']
        ? fieldContext.getLabelProps({}).id
        : undefined;
    /*
     * Nested inside a group labelled by the same Field label (e.g. ClearableInput's own group
     * inside a unified InputGroup), this group would repeat the parent's name, so it leaves out
     * its own group semantics. A nested group with its own name, or in its own Field, keeps
     * them, and an explicit `role`/`aria-labelledby` still wins.
     */
    const isRepeatingParentLabel =
      labelId !== undefined &&
      labelId === parentContext?.labelId &&
      other['aria-labelledby'] === undefined;

    const contextValue = useMemo(
      () => ({ isCompact, isUnified, labelId, registerValidation }),
      [isCompact, isUnified, labelId, registerValidation]
    );

    return (
      <InputGroupContext.Provider value={contextValue}>
        <StyledInputGroup
          role={isRepeatingParentLabel ? undefined : 'group'}
          aria-labelledby={isRepeatingParentLabel ? undefined : labelId}
          ref={ref}
          $isCompact={isCompact}
          $isUnified={isUnified}
          $focusInset={focusInset}
          {...other}
          $isBare={isBare}
          $validation={validation}
        >
          {children}
        </StyledInputGroup>
      </InputGroupContext.Provider>
    );
  }
);

InputGroup.displayName = 'InputGroup';

InputGroup.propTypes = {
  isCompact: PropTypes.bool,
  isUnified: PropTypes.bool,
  focusInset: PropTypes.bool,
  isBare: PropTypes.bool
};
