/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import type { StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';

import { ToggleButton } from '../../src/index';

export default {
  title: 'Components/Buttons/ToggleButton',
  component: ToggleButton
};

export const Example: StoryObj<typeof ToggleButton> = {
  render: args => {
    const updateArgs = useArgs()[1];

    const handleClick = () => updateArgs({ isPressed: !args.isPressed });

    return <ToggleButton {...args} onClick={handleClick} />;
  },
  name: 'ToggleButton',
  args: {
    children: 'Text',
    isPill: true
  },
  argTypes: {
    disabled: { control: 'boolean' },
    isPressed: {
      control: 'radio',
      options: [false, true, 'mixed']
    }
  }
};
