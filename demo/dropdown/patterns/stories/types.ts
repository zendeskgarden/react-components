/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { IMenuItemProps, IOptGroupProps, IOptionProps } from '../../../../src/index';

export interface IItem extends IMenuItemProps {
  isSeparator?: boolean;
}

export interface IOptGroup extends IOptGroupProps {
  options: IOptionProps[];
}

export type Options = (IOptionProps | IOptGroup)[];
