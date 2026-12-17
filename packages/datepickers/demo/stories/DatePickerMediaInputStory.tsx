/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React, { useRef } from 'react';
import { StoryFn } from '@storybook/react-vite';
import CalendarIcon from '@zendeskgarden/svg-icons/src/16/calendar-stroke.svg';
import { Grid } from '@zendeskgarden/react-grid';
import { Field, MediaInput } from '@zendeskgarden/react-forms';
import { DatePicker, IDatePickerProps } from '@zendeskgarden/react-datepickers';
import { DATE_STYLE } from './types';

interface IArgs extends IDatePickerProps {
  dateStyle: DATE_STYLE;
  hasMessage?: boolean;
  message?: string;
  validation?: 'success' | 'warning' | 'error';
  validationLabel?: string;
  disabled?: boolean;
  readOnly?: boolean;
}

export const DatePickerMediaInputStory: StoryFn<IArgs> = ({
  dateStyle,
  isCompact,
  hasMessage,
  message,
  validation,
  validationLabel,
  disabled,
  readOnly,
  ...args
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const formatDate = (date: Date) =>
    new Intl.DateTimeFormat(args.locale, { dateStyle }).format(date);

  return (
    <Grid>
      <Grid.Row justifyContent="center" style={{ height: 'calc(100vh - 80px)' }}>
        <Grid.Col alignSelf="center">
          <Field>
            <Field.Label hidden>{DatePicker.displayName}</Field.Label>
            <DatePicker {...args} formatDate={formatDate} isCompact={isCompact} refKey="wrapperRef">
              <MediaInput
                ref={inputRef}
                end={<CalendarIcon />}
                isCompact={isCompact}
                validation={validation}
                disabled={disabled}
                readOnly={readOnly}
                wrapperProps={{
                  // Keep a press on the icon or padding from moving focus off the input...
                  onMouseDown: (event: React.MouseEvent) => {
                    if (event.target !== inputRef.current) {
                      event.preventDefault();
                    }
                  },
                  // ...and make it open the calendar, as a click on the input does.
                  onClick: (event: React.MouseEvent) => {
                    if (event.target !== inputRef.current) {
                      inputRef.current?.click();
                    }
                  }
                }}
              />
            </DatePicker>
            {!!hasMessage && (
              <Field.Message validation={validation} validationLabel={validationLabel}>
                {message}
              </Field.Message>
            )}
          </Field>
        </Grid.Col>
      </Grid.Row>
    </Grid>
  );
};
