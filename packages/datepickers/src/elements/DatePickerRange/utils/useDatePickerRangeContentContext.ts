/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { createContext, useContext } from 'react';

interface IDatePickerRangeContentContext {
  isEdgeToEdge?: boolean;
}

/** Provided by `Content`, so `StartGroup`/`EndGroup` join only inside its stacking context. */
export const DatePickerRangeContentContext = createContext<
  IDatePickerRangeContentContext | undefined
>(undefined);

const useDatePickerRangeContentContext = () => useContext(DatePickerRangeContentContext);

export default useDatePickerRangeContentContext;
