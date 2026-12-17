/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React from 'react';
import type { StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { DatePicker } from '@zendeskgarden/react-datepickers';
import { DatePickerStory } from './stories/DatePickerStory';
import { DatePickerMediaInputStory } from './stories/DatePickerMediaInputStory';
import { DATE_STYLE_OPTIONS } from './stories/data';

export default {
  title: 'Packages/Datepickers/DatePicker',
  component: DatePicker
};

const useValueArgHandlers = () => {
  const updateArgs = useArgs()[1];

  const onChange = (value: any) =>
    updateArgs({
      value
    });

  const onValueSettled = (result: { date?: Date; valid: boolean }) => {
    if (result.valid) {
      updateArgs({ value: result.date });
    }
  };

  return { onChange, onValueSettled };
};

export const Example: StoryObj<typeof DatePickerStory> = {
  render: args => {
    const handlers = useValueArgHandlers();

    return <DatePickerStory {...args} {...handlers} />;
  },
  name: 'DatePicker',
  args: {
    dateStyle: DATE_STYLE_OPTIONS[1],
    isAnimated: true,
    hasTrigger: false,
    keepTypedInput: true,
    message: 'Message'
  },
  argTypes: {
    appendToNode: { control: false },
    value: { control: 'date' },
    hasTrigger: { control: 'boolean' },
    keepTypedInput: { control: 'boolean' },
    minValue: { control: 'date' },
    maxValue: { control: 'date' },
    dateStyle: {
      control: 'radio',
      options: DATE_STYLE_OPTIONS,
      table: { category: 'Story' }
    },
    hasMessage: {
      name: 'Message',
      control: { type: 'boolean' },
      table: { category: 'Story' }
    },
    message: {
      name: 'children',
      control: { type: 'text' },
      table: { category: 'Message' }
    },
    validation: {
      options: ['success', 'warning', 'error'],
      control: { type: 'radio' },
      table: { category: 'Input' }
    },
    disabled: {
      control: { type: 'boolean' },
      table: { category: 'Input' }
    },
    readOnly: {
      control: { type: 'boolean' },
      table: { category: 'Input' }
    },
    validationLabel: {
      control: { type: 'text' },
      table: { category: 'Message' }
    }
  },
  parameters: {
    design: {
      allowFullscreen: true,
      type: 'figma',
      url: 'https://www.figma.com/file/6g87L4FdKZTA3knt3Rsfdx/Garden?node-id=134%3A32'
    }
  }
};

export const TriggerExample: StoryObj<typeof DatePickerStory> = {
  render: args => {
    const handlers = useValueArgHandlers();

    return <DatePickerStory {...args} {...handlers} />;
  },
  name: 'DatePicker with calendar button',
  args: {
    ...Example.args,
    hasTrigger: true
  },
  argTypes: Example.argTypes,
  parameters: Example.parameters
};

export const MediaInputExample: StoryObj<typeof DatePickerMediaInputStory> = {
  render: args => {
    const handlers = useValueArgHandlers();

    return <DatePickerMediaInputStory {...args} {...handlers} />;
  },
  name: 'DatePicker with MediaInput',
  args: {
    dateStyle: DATE_STYLE_OPTIONS[1],
    isAnimated: true,
    keepTypedInput: true,
    message: 'Message'
  },
  argTypes: {
    ...Example.argTypes,
    // The MediaInput brings its own calendar icon, so this story keeps the default.
    hasTrigger: { control: false }
  },
  parameters: Example.parameters
};
