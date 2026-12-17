/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { IOption, IUseComboboxProps } from '@zendeskgarden/container-combobox';
import { Children, ReactNode, isValidElement } from 'react';

import { IOptGroupProps, IOptionProps } from '../../types/elements';

/**
 * Convert `Combobox.Option` props to a valid object for `useCombobox`.
 *
 * @param props `Combobox.Option` props.
 *
 * @returns A valid `IOption` object.
 */
export const toOption = (props: IOptionProps): IOption => {
  return {
    value: props.value,
    label: props.label,
    hidden: props.isHidden,
    disabled: props.isDisabled,
    selected: props.isSelected
  };
};

/**
 * Convert an array of `Combobox.Option` and `Combobox.OptGroup` children to a
 * valid `options` data structure for `useCombobox` (collect `tagProps` along
 * the way).
 *
 * @param children The `children` prop from `Combobox`.
 * @param optionTagProps A collection that maps option values to tag props.
 *
 * @returns A valid `IUseComboboxProps['options']` data structure.
 */
export const toOptions = (
  children: ReactNode,
  optionTagProps: Record<string, IOptionProps['tagProps']>
) =>
  Children.toArray(children).reduce((options: IUseComboboxProps['options'], option) => {
    const retVal = options;

    if (isValidElement<IOptionProps | Omit<IOptGroupProps, 'value'>>(option)) {
      if ('value' in option.props) {
        retVal.push(toOption(option.props));
        optionTagProps[option.props.value] = option.props.tagProps;
      } else {
        const props: IOptGroupProps = option.props;
        const groupOptions = toOptions(props.children, optionTagProps) as IOption[];

        retVal.push({ label: props.legend, options: groupOptions });
      }
    }

    return retVal;
  }, []);
