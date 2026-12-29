/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import type { StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';

import { Menu } from '../../src/index';
import { BUTTON_TYPE, ITEMS } from './stories/data';
import { MenuStory } from './stories/MenuStory';

type Story = StoryObj<typeof MenuStory>;

export default {
  title: 'Components/Dropdowns/Menu',
  component: Menu,
  subcomponents: {
    'Menu.Item': Menu.Item,
    'Menu.ItemGroup': Menu.ItemGroup,
    'Menu.ItemMeta': Menu.ItemMeta,
    'Menu.Separator': Menu.Separator
  },
  argTypes: {
    appendToNode: { control: false },
    button: {
      control: 'radio',
      options: BUTTON_TYPE
    },
    label: {
      name: 'Button label',
      table: { category: 'Story' }
    }
  },
  args: {
    button: BUTTON_TYPE[0],
    items: ITEMS,
    label: 'Menu',
    maxHeight: '400px',
    placement: 'bottom-start',
    zIndex: 1000
  }
};

export const Uncontrolled: Story = {
  render: args => <MenuStory {...args} />,
  argTypes: {
    isExpanded: { control: false },
    focusedValue: { control: false },
    selectedItems: { control: false }
  }
};

export const Controlled: Story = {
  render: args => {
    const updateArgs = useArgs()[1];

    const handleChange = (changes: any) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { type, ...rest } = changes;

      updateArgs(rest);
    };

    return <MenuStory {...args} onChange={handleChange} />;
  },
  argTypes: {
    defaultExpanded: { control: false },
    defaultFocusedValue: { control: false },
    focusedValue: { control: { type: 'text' } }
  },
  args: {
    isExpanded: false,
    focusedValue: null,
    selectedItems: [
      {
        value: 'aster',
        type: 'checkbox'
      }
    ]
  }
};
