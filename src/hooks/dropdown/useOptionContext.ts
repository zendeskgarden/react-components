/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { useContext } from 'react';

import { OptionContext } from '../../context/dropdown/OptionContext';

export const useOptionContext = () => {
  const context = useContext(OptionContext);

  if (!context) {
    throw new Error('Error: this component must be rendered within a <Combobox.Option>.');
  }

  return context;
};
