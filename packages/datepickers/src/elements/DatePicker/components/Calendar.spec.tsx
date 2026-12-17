/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React from 'react';
import userEvent from '@testing-library/user-event';
import { act, render, fireEvent } from 'garden-test-utils';
import mockDate from 'mockdate';
import { DatePicker } from '../DatePicker';
import { IDatePickerProps } from '../../../types';

const CHOOSE_DATE = 'Choose date';
const DEFAULT_DATE = new Date(2019, 1, 5);

const Example = (props: Omit<IDatePickerProps, 'children'>) => (
  <>
    <label data-test-id="label" htmlFor="input">
      Label
    </label>
    <DatePicker hasTrigger {...props}>
      <input data-test-id="input" id="input" />
    </DatePicker>
    <button data-test-id="outside" type="button">
      Outside
    </button>
    <div data-test-id="outside-background">Non-interactive background</div>
  </>
);

jest.useFakeTimers();

describe('Calendar', () => {
  const user = userEvent.setup({ delay: null });

  let onChangeSpy: (date: Date) => void;

  beforeEach(() => {
    onChangeSpy = jest.fn();
    mockDate.set(DEFAULT_DATE);
  });

  afterEach(() => {
    mockDate.reset();
  });

  describe('Month navigation buttons', () => {
    it('changes month on Enter and Space, matching click behavior', async () => {
      const { getByRole } = render(<Example value={DEFAULT_DATE} />);

      await user.click(getByRole('button', { name: CHOOSE_DATE }));

      const nextButton = getByRole('button', { name: /^Next month/u });

      act(() => {
        nextButton.focus();
      });
      await user.keyboard('{Enter}');

      expect(getByRole('heading')).toHaveTextContent('March 2019');

      const previousButton = getByRole('button', { name: /^Previous month/u });

      act(() => {
        previousButton.focus();
      });
      await user.keyboard(' ');

      expect(getByRole('heading')).toHaveTextContent('February 2019');
    });

    it('leaves focus on the paddle and marks the corresponding day in the new month as tabbable', async () => {
      const { getAllByRole, getByRole } = render(
        <Example value={DEFAULT_DATE} onChange={onChangeSpy} />
      );

      await user.click(getByRole('button', { name: CHOOSE_DATE }));

      const nextButton = getByRole('button', { name: /^Next month/u });

      act(() => {
        nextButton.focus();
      });
      fireEvent.click(nextButton);

      expect(getByRole('heading')).toHaveTextContent('March 2019');
      expect(nextButton).toHaveFocus();

      const focusedDay = getAllByRole('gridcell').find(
        day => day.getAttribute('tabindex') === '0'
      )!;

      expect(focusedDay).toHaveTextContent('5');
      expect(focusedDay).not.toHaveFocus();
    });

    it('clamps to the last day of the month when paddle navigation lands on a day that does not exist', async () => {
      const { getAllByRole, getByRole } = render(
        <Example value={new Date(2019, 0, 31)} onChange={onChangeSpy} />
      );

      await user.click(getByRole('button', { name: CHOOSE_DATE }));

      const nextButton = getByRole('button', { name: /^Next month/u });

      act(() => {
        nextButton.focus();
      });
      fireEvent.click(nextButton);

      expect(getByRole('heading')).toHaveTextContent('February 2019');
      expect(nextButton).toHaveFocus();

      const focusedDay = getAllByRole('gridcell').find(
        day => day.getAttribute('tabindex') === '0'
      )!;

      expect(focusedDay).toHaveTextContent('28');
    });
  });

  describe('Year navigation buttons', () => {
    it('changes year on Enter and Space, matching click behavior', async () => {
      const { getByRole } = render(<Example value={DEFAULT_DATE} />);

      await user.click(getByRole('button', { name: CHOOSE_DATE }));

      const nextButton = getByRole('button', { name: /^Next year/u });

      act(() => {
        nextButton.focus();
      });
      await user.keyboard('{Enter}');

      expect(getByRole('heading')).toHaveTextContent('February 2020');

      const previousButton = getByRole('button', { name: /^Previous year/u });

      act(() => {
        previousButton.focus();
      });
      await user.keyboard(' ');

      expect(getByRole('heading')).toHaveTextContent('February 2019');
    });

    it('leaves focus on the paddle and marks the corresponding day next year as tabbable, matching Shift+PageDown', async () => {
      const { getAllByRole, getByRole } = render(
        <Example value={DEFAULT_DATE} onChange={onChangeSpy} />
      );

      await user.click(getByRole('button', { name: CHOOSE_DATE }));

      const nextButton = getByRole('button', { name: /^Next year/u });

      act(() => {
        nextButton.focus();
      });
      fireEvent.click(nextButton);

      expect(getByRole('heading')).toHaveTextContent('February 2020');
      expect(nextButton).toHaveFocus();

      const focusedDay = getAllByRole('gridcell').find(
        day => day.getAttribute('tabindex') === '0'
      )!;

      expect(focusedDay).toHaveTextContent('5');
      expect(focusedDay).not.toHaveFocus();
    });

    it('leaves focus on the paddle and marks the corresponding day previous year as tabbable, matching Shift+PageUp', async () => {
      const { getAllByRole, getByRole } = render(
        <Example value={DEFAULT_DATE} onChange={onChangeSpy} />
      );

      await user.click(getByRole('button', { name: CHOOSE_DATE }));

      const previousButton = getByRole('button', { name: /^Previous year/u });

      act(() => {
        previousButton.focus();
      });
      fireEvent.click(previousButton);

      expect(getByRole('heading')).toHaveTextContent('February 2018');
      expect(previousButton).toHaveFocus();

      const focusedDay = getAllByRole('gridcell').find(
        day => day.getAttribute('tabindex') === '0'
      )!;

      expect(focusedDay).toHaveTextContent('5');
    });

    it('clamps February 29 to February 28 when navigating into a non-leap year', async () => {
      mockDate.set(new Date(2020, 1, 29));

      const { getAllByRole, getByRole } = render(
        <Example value={new Date(2020, 1, 29)} onChange={onChangeSpy} />
      );

      await user.click(getByRole('button', { name: CHOOSE_DATE }));

      fireEvent.click(getByRole('button', { name: /^Next year/u }));

      expect(getByRole('heading')).toHaveTextContent('February 2021');

      const focusedDay = getAllByRole('gridcell').find(
        day => day.getAttribute('tabindex') === '0'
      )!;

      expect(focusedDay).toHaveTextContent('28');

      mockDate.set(DEFAULT_DATE);
    });
  });
});
