/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { forwardRef } from 'react';
import { useTheme } from 'styled-components';
import Icon from 'svg-icons-legacy/src/16/leaf-stroke.svg';

import {
  Grid,
  IButtonProps,
  IconButton,
  IMenuProps,
  ITooltipProps,
  Menu,
  Tooltip
} from '../../../../src/index';
import { useDocument } from '../../../../src/theming/utils/useDocument';

interface IMenuButtonProps extends IButtonProps {
  appendToNode: boolean;
  placement: IMenuProps['placement'];
}

const MenuButton = forwardRef<HTMLButtonElement, IMenuButtonProps>(
  ({ appendToNode, placement, ...props }, ref) => {
    const theme = useTheme();
    const body = useDocument(theme)?.body;

    return (
      <Tooltip content="Menu" placement={placement} appendToNode={appendToNode ? body : undefined}>
        <IconButton {...props} ref={ref}>
          <Icon />
        </IconButton>
      </Tooltip>
    );
  }
);

MenuButton.displayName = 'MenuButton';

interface IArgs extends Omit<ITooltipProps, 'appendToNode'> {
  appendToNode: boolean;
}

export const MenuStory = ({ appendToNode, placement }: IArgs) => (
  <Grid>
    <Grid.Row style={{ height: 'calc(100vh - 80px)' }}>
      <Grid.Col textAlign="center" alignSelf="center">
        <Menu
          button={
            /* eslint-disable-next-line react/no-unstable-nested-components */
            props => <MenuButton appendToNode={appendToNode} placement={placement} {...props} />
          }
          placement={placement}
        >
          <Menu.Item value="One" />
          <Menu.Item value="Two" />
          <Menu.Item value="Three" />
        </Menu>
      </Grid.Col>
    </Grid.Row>
  </Grid>
);
