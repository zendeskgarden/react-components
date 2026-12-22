/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { createContext, useContext } from 'react';

interface IDatePickerRangeFieldsWrapperContext {
  isEdgeToEdge?: boolean;
}

/** Provided by `FieldsWrapper`, so `StartGroup`/`EndGroup` join only inside its stacking context. */
export const DatePickerRangeFieldsWrapperContext = createContext<
  IDatePickerRangeFieldsWrapperContext | undefined
>(undefined);

const useDatePickerRangeFieldsWrapperContext = () =>
  useContext(DatePickerRangeFieldsWrapperContext);

export default useDatePickerRangeFieldsWrapperContext;
