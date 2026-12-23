/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React, { useState } from 'react';
import styled from 'styled-components';
import userEvent from '@testing-library/user-event';
import { RenderResult, act, render, fireEvent, waitFor } from 'garden-test-utils';
import { addDays } from 'date-fns/addDays';
import { subDays } from 'date-fns/subDays';
import mockDate from 'mockdate';
import { ClearableInput, Field, Input, MediaInput } from '@zendeskgarden/react-forms';
import { KEYS } from '@zendeskgarden/container-utilities';
import { DEFAULT_THEME, getColor } from '@zendeskgarden/react-theming';
import { DatePicker } from './DatePicker';
import { IDatePickerProps } from '../../types';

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

const ClearableExample = (props: Omit<IDatePickerProps, 'children'>) => (
  <>
    <DatePicker hasTrigger {...props}>
      <ClearableInput data-test-id="input" />
    </DatePicker>
    <button data-test-id="outside" type="button">
      Outside
    </button>
  </>
);

jest.useFakeTimers();

describe('DatePicker', () => {
  const user = userEvent.setup({ delay: null });

  let onChangeSpy: (date: Date) => void;

  beforeEach(() => {
    onChangeSpy = jest.fn();
    mockDate.set(DEFAULT_DATE);
  });

  afterEach(() => {
    mockDate.reset();
  });

  describe('Calendar selection', () => {
    it('updates input value when controlled value is updated', () => {
      const { getByTestId, rerender } = render(
        <Example value={DEFAULT_DATE} onChange={onChangeSpy} />
      );
      const input = getByTestId('input');

      expect(input).toHaveValue('February 5, 2019');

      rerender(<Example value={addDays(DEFAULT_DATE, 1)} onChange={onChangeSpy} />);

      expect(onChangeSpy).not.toHaveBeenCalled();
      expect(input).toHaveValue('February 6, 2019');
    });

    it('reformats the input when only the locale prop changes', () => {
      const { getByTestId, rerender } = render(
        <Example value={DEFAULT_DATE} onChange={onChangeSpy} locale="en-US" />
      );
      const input = getByTestId('input');

      expect(input).toHaveValue('February 5, 2019');

      rerender(<Example value={DEFAULT_DATE} onChange={onChangeSpy} locale="fr-FR" />);

      expect(input).toHaveValue('5 février 2019');
    });

    it('uses custom formatDate method when a date is selected from the calendar', async () => {
      const FORMATTED_DATE = 'test';
      const { getAllByRole, getByRole, getByTestId } = render(
        <Example onChange={onChangeSpy} formatDate={() => FORMATTED_DATE} />
      );

      await user.click(getByRole('button', { name: CHOOSE_DATE }));
      fireEvent.click(getAllByRole('gridcell')[1]);

      expect(getByTestId('input')).toHaveValue(FORMATTED_DATE);
    });

    it('does not warn about updating a component while rendering another when controlled', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(jest.fn());

      const Controlled = () => {
        const [value, setValue] = useState<Date | undefined>(DEFAULT_DATE);

        return (
          <DatePicker value={value} onChange={setValue}>
            <input data-test-id="input" />
          </DatePicker>
        );
      };

      const { getAllByRole, getByTestId } = render(<Controlled />);
      const input = getByTestId('input');

      await user.clear(input);
      await user.type(input, '1/4/2019');
      fireEvent.click(getAllByRole('gridcell')[1]);

      const hasRenderPhaseUpdateWarning = consoleErrorSpy.mock.calls.some(
        args => typeof args[0] === 'string' && args[0].includes('Cannot update a component')
      );

      expect(hasRenderPhaseUpdateWarning).toBe(false);

      consoleErrorSpy.mockRestore();
    });

    it('does not call onChange when a typed date falls outside minValue/maxValue', async () => {
      const { getByTestId } = render(
        <Example
          value={DEFAULT_DATE}
          onChange={onChangeSpy}
          minValue={subDays(DEFAULT_DATE, 2)}
          maxValue={addDays(DEFAULT_DATE, 2)}
        />
      );
      const input = getByTestId('input');

      await user.clear(input);
      await user.type(input, '1/4/2019');

      expect(onChangeSpy).not.toHaveBeenCalled();
    });
  });

  describe('onValueSettled', () => {
    let onValueSettledSpy: (result: { date?: Date; inputValue: string; valid: boolean }) => void;

    beforeEach(() => {
      onValueSettledSpy = jest.fn();
    });

    it('reports a valid date when blurring after typing a parseable date', async () => {
      const { getByTestId } = render(
        <Example value={DEFAULT_DATE} onChange={onChangeSpy} onValueSettled={onValueSettledSpy} />
      );
      const input = getByTestId('input');

      await user.clear(input);
      await user.type(input, '1/4/2019');
      fireEvent.blur(input);

      expect(onValueSettledSpy).toHaveBeenCalledWith({
        date: new Date(2019, 0, 4),
        inputValue: '1/4/2019',
        valid: true
      });
    });

    it('reports invalid when blurring after typing unparseable text', () => {
      const { getByTestId } = render(
        <Example value={DEFAULT_DATE} onChange={onChangeSpy} onValueSettled={onValueSettledSpy} />
      );
      const input = getByTestId('input');

      fireEvent.change(input, { target: { value: 'invalid date' } });
      fireEvent.blur(input);

      expect(onValueSettledSpy).toHaveBeenCalledWith({
        date: undefined,
        inputValue: 'invalid date',
        valid: false,
        reason: 'malformed'
      });
    });

    it('reports valid when blurring an empty, non-required field', () => {
      const { getByTestId } = render(
        <Example onChange={onChangeSpy} onValueSettled={onValueSettledSpy} />
      );
      const input = getByTestId('input');

      fireEvent.blur(input);

      expect(onValueSettledSpy).toHaveBeenCalledWith({
        date: undefined,
        inputValue: '',
        valid: true
      });
    });

    it('reports invalid when blurring an empty, required field', () => {
      const RequiredExample = (props: Omit<IDatePickerProps, 'children'>) => (
        <DatePicker {...props}>
          <input data-test-id="input" required />
        </DatePicker>
      );
      const { getByTestId } = render(
        <RequiredExample onChange={onChangeSpy} onValueSettled={onValueSettledSpy} />
      );
      const input = getByTestId('input');

      fireEvent.blur(input);

      expect(onValueSettledSpy).toHaveBeenCalledWith({
        date: undefined,
        inputValue: '',
        valid: false,
        reason: 'required'
      });
    });

    it('reports a valid date when a day is selected from the calendar', async () => {
      const { getAllByRole, getByRole } = render(
        <Example value={DEFAULT_DATE} onChange={onChangeSpy} onValueSettled={onValueSettledSpy} />
      );

      await user.click(getByRole('button', { name: CHOOSE_DATE }));
      fireEvent.click(getAllByRole('gridcell')[1]);

      expect(onValueSettledSpy).toHaveBeenCalledWith({
        date: new Date(2019, 0, 28),
        inputValue: 'January 28, 2019',
        valid: true
      });
    });

    it('does not report a stale value when a day is selected from the calendar', async () => {
      const { getAllByRole, getByRole } = render(
        <Example value={DEFAULT_DATE} onChange={onChangeSpy} onValueSettled={onValueSettledSpy} />
      );

      await user.click(getByRole('button', { name: CHOOSE_DATE }));
      fireEvent.click(getAllByRole('gridcell')[1]);

      expect(onValueSettledSpy).toHaveBeenCalledTimes(1);
    });

    it('reports invalid when blurring after typing a date outside minValue/maxValue', () => {
      const { getByTestId } = render(
        <Example
          value={DEFAULT_DATE}
          onChange={onChangeSpy}
          onValueSettled={onValueSettledSpy}
          minValue={subDays(DEFAULT_DATE, 2)}
          maxValue={addDays(DEFAULT_DATE, 2)}
        />
      );
      const input = getByTestId('input');

      fireEvent.change(input, { target: { value: '1/4/2019' } });
      fireEvent.blur(input);

      expect(onValueSettledSpy).toHaveBeenCalledWith({
        date: undefined,
        inputValue: '1/4/2019',
        valid: false,
        reason: 'out-of-range'
      });
    });

    it('does not move the calendar view when blurring after typing a date outside minValue/maxValue', async () => {
      const ControlledExample = () => {
        const [value, setValue] = useState<Date | undefined>(DEFAULT_DATE);

        return (
          <Example
            value={value}
            onChange={setValue}
            minValue={subDays(DEFAULT_DATE, 2)}
            maxValue={addDays(DEFAULT_DATE, 2)}
          />
        );
      };
      const { getByRole, getByTestId } = render(<ControlledExample />);
      const input = getByTestId('input');

      await user.click(getByRole('button', { name: CHOOSE_DATE }));

      fireEvent.change(input, { target: { value: '1/1/2020' } });
      fireEvent.blur(input);

      expect(getByRole('heading', { hidden: true })).toHaveTextContent('February 2019');
    });

    it('reports invalid when closing the calendar by clicking outside after typing unparseable text', async () => {
      const { getByRole, getByTestId } = render(
        <Example value={DEFAULT_DATE} onChange={onChangeSpy} onValueSettled={onValueSettledSpy} />
      );
      const input = getByTestId('input');

      fireEvent.change(input, { target: { value: 'invalid date' } });
      await user.click(getByRole('button', { name: CHOOSE_DATE }));

      await user.click(getByTestId('outside'));

      expect(onValueSettledSpy).toHaveBeenCalledWith({
        date: undefined,
        inputValue: 'invalid date',
        valid: false,
        reason: 'malformed'
      });
    });

    it('reports a valid date when closing the calendar by clicking outside after typing a parseable date', async () => {
      const { getByRole, getByTestId } = render(
        <Example value={DEFAULT_DATE} onChange={onChangeSpy} onValueSettled={onValueSettledSpy} />
      );
      const input = getByTestId('input');

      await user.clear(input);
      await user.type(input, '1/4/2019');
      await user.click(getByRole('button', { name: CHOOSE_DATE }));

      await user.click(getByTestId('outside'));

      expect(onValueSettledSpy).toHaveBeenCalledWith({
        date: new Date(2019, 0, 4),
        inputValue: '1/4/2019',
        valid: true
      });
    });

    it('does not affect the existing onChange behavior', async () => {
      const { getByTestId } = render(
        <Example value={DEFAULT_DATE} onChange={onChangeSpy} onValueSettled={onValueSettledSpy} />
      );
      const input = getByTestId('input');

      await user.clear(input);
      await user.type(input, '1/4/2019');

      expect(onChangeSpy).toHaveBeenCalledWith(new Date(2019, 0, 4));
    });

    it('settles immediately when the input is manually cleared, without waiting for blur', async () => {
      const { getByTestId } = render(
        <Example value={DEFAULT_DATE} onChange={onChangeSpy} onValueSettled={onValueSettledSpy} />
      );
      const input = getByTestId('input');

      await user.clear(input);

      expect(onValueSettledSpy).toHaveBeenCalledWith({
        date: undefined,
        inputValue: '',
        valid: true
      });
    });

    it('settles immediately when a ClearableInput clear button is clicked, without waiting for blur', async () => {
      const { getByRole } = render(
        <ClearableExample
          value={DEFAULT_DATE}
          onChange={onChangeSpy}
          onValueSettled={onValueSettledSpy}
        />
      );

      await user.click(getByRole('button', { name: 'Clear' }));

      expect(onValueSettledSpy).toHaveBeenCalledWith({
        date: undefined,
        inputValue: '',
        valid: true
      });
    });

    it('does not settle when focus moves to another focusable element inside the input group, like a ClearableInput clear button', async () => {
      const { getByTestId } = render(
        <ClearableExample
          value={DEFAULT_DATE}
          onChange={onChangeSpy}
          onValueSettled={onValueSettledSpy}
        />
      );
      const input = getByTestId('input');

      fireEvent.change(input, { target: { value: 'invalid date' } });
      await user.tab();

      expect(onValueSettledSpy).not.toHaveBeenCalled();
    });

    it('settles once focus actually leaves the input group, after passing through a clear button', async () => {
      const { getByTestId } = render(
        <ClearableExample
          value={DEFAULT_DATE}
          onChange={onChangeSpy}
          onValueSettled={onValueSettledSpy}
        />
      );
      const input = getByTestId('input');

      await user.clear(input);
      await user.type(input, 'invalid date');
      await user.tab();
      await user.click(getByTestId('outside'));

      expect(onValueSettledSpy).toHaveBeenCalledWith({
        date: undefined,
        inputValue: 'invalid date',
        valid: false,
        reason: 'malformed'
      });
    });

    describe('when the already-selected day is picked after an invalid entry', () => {
      const pickSelectedDayAfterInvalidEntry = async () => {
        const result = render(
          <Example value={DEFAULT_DATE} onChange={onChangeSpy} onValueSettled={onValueSettledSpy} />
        );
        const input = result.getByTestId('input');

        fireEvent.change(input, { target: { value: 'garbage' } });
        fireEvent.blur(input);

        await user.click(result.getByRole('button', { name: CHOOSE_DATE }));
        await user.click(result.container.querySelector('[data-test-today="true"]')!);

        return result;
      };

      it('reports the selection as valid without calling onChange', async () => {
        await pickSelectedDayAfterInvalidEntry();

        expect(onValueSettledSpy).toHaveBeenLastCalledWith({
          date: DEFAULT_DATE,
          inputValue: 'February 5, 2019',
          valid: true
        });
        expect(onChangeSpy).not.toHaveBeenCalled();
      });

      it('shows the day as selected when the calendar reopens', async () => {
        const { getByRole, container } = await pickSelectedDayAfterInvalidEntry();

        await user.click(getByRole('button', { name: CHOOSE_DATE }));

        expect(container.querySelector('[data-test-today="true"]')).toHaveAttribute(
          'aria-selected',
          'true'
        );
      });
    });
  });

  describe('wrapper click', () => {
    it('focuses the input when the outer wrapper itself is clicked, not just the input', () => {
      const { container, getByTestId } = render(<Example onChange={onChangeSpy} />);

      const outerGroup = container.querySelector("[data-garden-id='forms.input_group']");

      fireEvent.click(outerGroup!);

      expect(getByTestId('input')).toHaveFocus();
    });
  });

  describe.each([
    { prop: 'disabled', label: 'disabled' },
    { prop: 'readOnly', label: 'read-only' }
  ] as const)('when the input is $label', ({ prop, label }) => {
    const DisabledOrReadOnlyExample = ({
      isDisabledOrReadOnly = true,
      ...props
    }: Omit<IDatePickerProps, 'children'> & { isDisabledOrReadOnly?: boolean }) => (
      <>
        <label data-test-id="label" htmlFor="input">
          Label
        </label>
        <DatePicker hasTrigger {...props}>
          <input data-test-id="input" id="input" {...{ [prop]: isDisabledOrReadOnly }} />
        </DatePicker>
      </>
    );

    const CLOSED = { menu: 'false', input: 'false', button: 'false' };

    const getOpenState = (
      getByTestId: RenderResult['getByTestId'],
      getByRole: RenderResult['getByRole']
    ) => ({
      menu: getByRole('dialog', { hidden: true }).getAttribute('data-test-open'),
      input: getByTestId('input').getAttribute('aria-expanded'),
      button: getByRole('button', { name: CHOOSE_DATE }).getAttribute('aria-expanded')
    });

    it('still renders the trigger button, with the native disabled attribute', () => {
      const { getByRole } = render(<DisabledOrReadOnlyExample value={DEFAULT_DATE} />);

      expect(getByRole('button', { name: CHOOSE_DATE })).toBeDisabled();
    });

    it('does not open the calendar when the trigger is clicked', () => {
      const { getByRole, getByTestId } = render(<DisabledOrReadOnlyExample value={DEFAULT_DATE} />);

      fireEvent.click(getByRole('button', { name: CHOOSE_DATE }));

      expect(getOpenState(getByTestId, getByRole)).toStrictEqual(CLOSED);
    });

    it('does not open the calendar when the input is clicked', () => {
      const { getByRole, getByTestId } = render(<DisabledOrReadOnlyExample value={DEFAULT_DATE} />);

      fireEvent.mouseDown(getByTestId('input'));
      fireEvent.click(getByTestId('input'));

      expect(getOpenState(getByTestId, getByRole)).toStrictEqual(CLOSED);
    });

    it('does not open the calendar when the associated label is clicked', () => {
      const { getByRole, getByTestId } = render(<DisabledOrReadOnlyExample value={DEFAULT_DATE} />);

      fireEvent.click(getByTestId('label'));

      expect(getOpenState(getByTestId, getByRole)).toStrictEqual(CLOSED);
    });

    it('does not open the calendar when the surrounding input group is clicked', () => {
      const { getByRole, container, getByTestId } = render(
        <DisabledOrReadOnlyExample value={DEFAULT_DATE} />
      );

      fireEvent.click(container.querySelector("[data-garden-id='forms.input_group']")!);

      expect(getOpenState(getByTestId, getByRole)).toStrictEqual(CLOSED);
    });

    it.each([
      ['Down Arrow', {}],
      ['Alt+Down Arrow', { altKey: true }]
    ])('does not open the calendar on %s from the input', (_, modifiers) => {
      const { getByRole, getByTestId } = render(<DisabledOrReadOnlyExample value={DEFAULT_DATE} />);

      fireEvent.keyDown(getByTestId('input'), { key: KEYS.DOWN, ...modifiers });

      expect(getOpenState(getByTestId, getByRole)).toStrictEqual(CLOSED);
    });

    it(`closes an already-open calendar once the input becomes ${label}`, async () => {
      const { getByRole, getByTestId, rerender } = render(
        <DisabledOrReadOnlyExample value={DEFAULT_DATE} isDisabledOrReadOnly={false} />
      );

      await user.click(getByRole('button', { name: CHOOSE_DATE }));

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      rerender(<DisabledOrReadOnlyExample value={DEFAULT_DATE} isDisabledOrReadOnly />);

      expect(getOpenState(getByTestId, getByRole)).toStrictEqual(CLOSED);
    });

    it(`opens normally again once the input is no longer ${label}`, async () => {
      const { getByRole, rerender } = render(<DisabledOrReadOnlyExample value={DEFAULT_DATE} />);

      rerender(<DisabledOrReadOnlyExample value={DEFAULT_DATE} isDisabledOrReadOnly={false} />);

      expect(getByRole('button', { name: CHOOSE_DATE })).toBeEnabled();

      await user.click(getByRole('button', { name: CHOOSE_DATE }));

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
    });
  });

  describe('without a trigger (the default)', () => {
    const NoTriggerExample = ({
      child = <input data-test-id="input" id="input" />,
      ...props
    }: Omit<IDatePickerProps, 'children'> & { child?: React.ReactElement }) => (
      <>
        <label data-test-id="label" htmlFor="input">
          Label
        </label>
        <DatePicker value={DEFAULT_DATE} onChange={onChangeSpy} {...props}>
          {child}
        </DatePicker>
        <button data-test-id="outside" type="button">
          Outside
        </button>
      </>
    );

    const isOpen = (getByRole: RenderResult['getByRole']) =>
      getByRole('dialog', { hidden: true }).getAttribute('data-test-open') === 'true';

    it('renders no calendar button', () => {
      const { queryByRole } = render(<NoTriggerExample />);

      expect(queryByRole('button', { name: CHOOSE_DATE })).not.toBeInTheDocument();
    });

    it.each([
      ['a native input', <input key="input" data-test-id="input" id="input" />],
      ['a MediaInput', <MediaInput key="media" data-test-id="input" id="input" end={<span />} />]
    ])("renders %s child without DatePicker's own input group around it", (_, child) => {
      const { container } = render(<NoTriggerExample child={child} />);

      expect(container.querySelector("[data-garden-id='forms.input_group']")).toBeNull();
    });

    it('still opens the calendar when the input is clicked', async () => {
      const { getByRole, getByTestId } = render(<NoTriggerExample />);

      await user.click(getByTestId('input'));

      expect(isOpen(getByRole)).toBe(true);
    });

    it('still opens on Down Arrow and moves focus onto the selected day', () => {
      const { getByRole, getAllByRole, getByTestId } = render(<NoTriggerExample />);

      fireEvent.keyDown(getByTestId('input'), { key: KEYS.DOWN });

      expect(isOpen(getByRole)).toBe(true);
      expect(getAllByRole('gridcell')[9]).toHaveFocus();
    });

    it.each([
      ['a default', undefined, CHOOSE_DATE],
      ['a consumer-provided', 'Pick a day', 'Pick a day']
    ])(
      'gives the dialog %s accessible name, without a button to take it from',
      (_, label, name) => {
        const { getByRole, getByTestId } = render(<NoTriggerExample toggleCalendarLabel={label} />);

        // A closed dialog is aria-hidden, so it has no accessible name either way.
        fireEvent.keyDown(getByTestId('input'), { key: KEYS.DOWN });

        expect(getByRole('dialog', { hidden: true })).toHaveAccessibleName(name);
      }
    );

    it('settles typed text and closes the calendar when focus leaves the input', async () => {
      const onValueSettledSpy = jest.fn();
      const { getByRole, getByTestId } = render(
        <NoTriggerExample onValueSettled={onValueSettledSpy} />
      );
      const input = getByTestId('input');

      await user.click(input);
      await user.clear(input);
      await user.type(input, 'garbage', { skipClick: true });

      expect(isOpen(getByRole)).toBe(true);

      await user.click(getByTestId('outside'));

      expect(onValueSettledSpy).toHaveBeenCalledWith(
        expect.objectContaining({ valid: false, reason: 'malformed' })
      );
      expect(isOpen(getByRole)).toBe(false);
    });

    it("keeps a ClearableInput child's own labelled group, since there's no outer group", () => {
      const { getAllByRole } = render(
        <Field>
          <Field.Label>Date</Field.Label>
          <DatePicker value={DEFAULT_DATE}>
            <ClearableInput data-test-id="input" />
          </DatePicker>
        </Field>
      );
      const groups = getAllByRole('group');

      expect(groups).toHaveLength(1);
      expect(groups[0]).toHaveAccessibleName('Date');
    });
  });

  describe('hasTrigger', () => {
    const TriggerExample = (props: Omit<IDatePickerProps, 'children'>) => (
      <DatePicker hasTrigger value={DEFAULT_DATE} onChange={onChangeSpy} {...props}>
        <input data-test-id="input" />
      </DatePicker>
    );

    it('renders the calendar button', () => {
      const { getByRole } = render(<TriggerExample />);

      expect(getByRole('button', { name: CHOOSE_DATE })).toBeInTheDocument();
    });

    it("groups the input and the calendar button in DatePicker's own input group", () => {
      const { container, getByRole, getByTestId } = render(<TriggerExample />);
      const group = container.querySelector("[data-garden-id='forms.input_group']");

      expect(group).toContainElement(getByTestId('input'));
      expect(group).toContainElement(getByRole('button', { name: CHOOSE_DATE }));
    });

    it('labels the dialog by the calendar button', () => {
      const { getByRole, getByTestId } = render(
        <TriggerExample toggleCalendarLabel="Pick a day" />
      );

      // A closed dialog is aria-hidden, so it has no accessible name either way.
      fireEvent.keyDown(getByTestId('input'), { key: KEYS.DOWN });

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute(
        'aria-labelledby',
        getByRole('button', { name: 'Pick a day' }).id
      );
    });

    it('does not pass hasTrigger on to the DOM', () => {
      const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);

      const { getByTestId } = render(<TriggerExample />);

      // The menu, where unrecognized DatePicker props land, only renders while open.
      fireEvent.keyDown(getByTestId('input'), { key: KEYS.DOWN });

      expect(consoleError).not.toHaveBeenCalledWith(
        expect.stringContaining('React does not recognize the `%s` prop on a DOM element'),
        'hasTrigger',
        expect.anything(),
        expect.anything()
      );

      consoleError.mockRestore();
    });

    describe('group semantics within a labelled Field', () => {
      const renderInField = (child: React.ReactElement) =>
        render(
          <Field>
            <Field.Label>Date</Field.Label>
            <DatePicker hasTrigger value={DEFAULT_DATE}>
              {child}
            </DatePicker>
          </Field>
        );

      it("keeps a single labelled group around a ClearableInput child and the calendar button, dropping the ClearableInput's own", () => {
        const { getByRole, getAllByRole, getByTestId } = renderInField(
          <ClearableInput data-test-id="input" />
        );
        const groups = getAllByRole('group');

        expect(groups).toHaveLength(1);
        expect(groups[0]).toContainElement(getByTestId('input'));
        expect(groups[0]).toContainElement(getByRole('button', { name: CHOOSE_DATE }));
        expect(groups[0]).toHaveAccessibleName('Date');
      });

      it("keeps a consumer's own ClearableInput wrapperProps, including an explicit role", () => {
        const { getByTestId } = renderInField(
          <ClearableInput
            data-test-id="input"
            wrapperProps={{ role: 'group', 'aria-label': 'Custom', 'data-test-id': 'inner' } as any}
          />
        );
        const inner = getByTestId('inner');

        expect(inner).toHaveAttribute('role', 'group');
        expect(inner).toHaveAttribute('aria-label', 'Custom');
      });

      describe('with a ClearableInput that is wrapped or styled', () => {
        const WrappedClearableInput = React.forwardRef<
          HTMLInputElement,
          React.ComponentProps<typeof ClearableInput>
        >((props, ref) => <ClearableInput {...props} ref={ref} />);

        WrappedClearableInput.displayName = 'WrappedClearableInput';

        const StyledClearableInput = styled(ClearableInput)``;

        it.each([
          ['wrapped', WrappedClearableInput],
          ['styled()', StyledClearableInput]
        ] as const)(
          'keeps a single labelled group around a %s ClearableInput child and the calendar button',
          (_, Component) => {
            const { getByRole, getAllByRole, getByTestId } = renderInField(
              <Component data-test-id="input" />
            );
            const groups = getAllByRole('group');

            expect(groups).toHaveLength(1);
            expect(groups[0]).toContainElement(getByTestId('input'));
            expect(groups[0]).toContainElement(getByRole('button', { name: CHOOSE_DATE }));
            expect(groups[0]).toHaveAccessibleName('Date');
          }
        );
      });

      it('keeps a single labelled group around a plain Input child', () => {
        const { getAllByRole } = renderInField(<Input data-test-id="input" />);

        expect(getAllByRole('group')).toHaveLength(1);
      });
    });

    describe('validation', () => {
      const errorColor = getColor({ theme: DEFAULT_THEME, variable: 'border.dangerEmphasis' });

      it("reflects a ClearableInput child's validation on the outer widget group", () => {
        const { container } = render(
          <DatePicker hasTrigger value={DEFAULT_DATE}>
            <ClearableInput data-test-id="input" validation="error" />
          </DatePicker>
        );

        const outerGroup = container.querySelector("[data-garden-id='forms.input_group']");

        expect(outerGroup).toHaveStyleRule('border-color', errorColor);
      });

      it("reflects a plain Input child's validation on the outer widget group", () => {
        const { container } = render(
          <DatePicker hasTrigger value={DEFAULT_DATE}>
            <Input data-test-id="input" validation="error" />
          </DatePicker>
        );

        const outerGroup = container.querySelector("[data-garden-id='forms.input_group']");

        expect(outerGroup).toHaveStyleRule('border-color', errorColor);
      });

      it('does not warn about multiple validation-bearing Inputs for a plain Input child', () => {
        const environment = process.env.NODE_ENV;
        const consoleWarning = console.warn;

        process.env.NODE_ENV = 'development';
        console.warn = jest.fn();

        render(
          <DatePicker hasTrigger value={DEFAULT_DATE}>
            <Input data-test-id="input" validation="error" />
          </DatePicker>
        );

        expect(console.warn).not.toHaveBeenCalledWith(expect.stringContaining('<InputGroup>'));

        process.env.NODE_ENV = environment;
        console.warn = consoleWarning;
      });
    });
  });

  describe('refKey', () => {
    const RefKeyExample = ({ inputRef }: { inputRef?: React.Ref<HTMLInputElement> }) => (
      <DatePicker refKey="wrapperRef" value={DEFAULT_DATE} onChange={onChangeSpy}>
        <MediaInput
          ref={inputRef}
          data-test-id="input"
          end={<span />}
          wrapperProps={{ 'data-test-id': 'wrapper' } as React.HTMLAttributes<HTMLDivElement>}
        />
      </DatePicker>
    );

    const mockRect = (element: HTMLElement, left: number) => {
      element.getBoundingClientRect = jest.fn(
        () =>
          ({
            width: 100,
            height: 10,
            top: 100,
            left,
            bottom: 110,
            right: left + 100,
            x: left,
            y: 100
          }) as DOMRect
      );
    };

    it('positions the calendar against the element refKey names', async () => {
      const { getByRole, getByTestId } = render(<RefKeyExample />);

      mockRect(getByTestId('wrapper'), 120);
      mockRect(getByTestId('input'), 160);

      await user.click(getByTestId('input'));

      await waitFor(() => {
        const match = getByRole('dialog', { hidden: true }).style.transform.match(
          /translate\((?<x>[-\d.]+)px/u
        );

        expect(match ? parseFloat(match.groups!.x) : NaN).toBe(120);
      });
    });

    it('returns focus to the input on Escape from the calendar', async () => {
      const { getByTestId } = render(<RefKeyExample />);
      const input = getByTestId('input');

      await user.click(input);
      await user.keyboard('{ArrowDown}');

      expect(input).not.toHaveFocus();

      await user.keyboard('{Escape}');

      expect(input).toHaveFocus();
    });

    it('returns focus to the input after selecting a day with Enter', async () => {
      const { getByRole, getByTestId } = render(<RefKeyExample />);
      const input = getByTestId('input');

      await user.click(input);
      await user.keyboard('{ArrowDown}{ArrowRight}{Enter}');

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
      expect(input).toHaveFocus();
    });

    it("still gives the child's own ref the input", () => {
      const inputRef = React.createRef<HTMLInputElement>();
      const { getByTestId } = render(<RefKeyExample inputRef={inputRef} />);

      expect(inputRef.current).toBe(getByTestId('input'));
    });
  });

  describe("when formatDate's output can't be read back by the default parser", () => {
    const formatDayMonthYear = (date: Date) =>
      `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;

    it.each([
      ['with', jest.fn()],
      ['without', undefined]
    ])(
      'keeps a calendar-picked date as picked when focus leaves the field, %s an onValueSettled handler',
      async (_, onValueSettledSpy) => {
        const ControlledExample = () => {
          const [value, setValue] = useState<Date | undefined>();

          return (
            <Example
              value={value}
              formatDate={formatDayMonthYear}
              onChange={setValue}
              onValueSettled={onValueSettledSpy}
            />
          );
        };
        const { getAllByRole, getByTestId } = render(<ControlledExample />);

        await user.click(getByTestId('input'));
        await user.click(
          getAllByRole('gridcell').find(day => day.textContent?.includes('February 1, 2019'))!
        );
        await user.click(getByTestId('outside'));

        if (onValueSettledSpy) {
          expect(onValueSettledSpy).toHaveBeenLastCalledWith(
            expect.objectContaining({ date: new Date(2019, 1, 1), valid: true })
          );
        }
        expect(getByTestId('input')).toHaveValue('01/02/2019');
      }
    );
  });

  describe('typed text when the field settles', () => {
    const ControlledExample = ({ onValueSettled }: Pick<IDatePickerProps, 'onValueSettled'>) => {
      const [value, setValue] = useState<Date | undefined>(DEFAULT_DATE);

      return (
        <>
          <DatePicker
            hasTrigger
            value={value}
            onChange={setValue}
            onValueSettled={onValueSettled}
            minValue={new Date(2019, 0, 1)}
          >
            <input data-test-id="input" />
          </DatePicker>
          <button data-test-id="outside" type="button">
            Outside
          </button>
        </>
      );
    };

    /** A parent that holds each onChange date until Apply is clicked. */
    const DelayedExample = () => {
      const [value, setValue] = useState<Date | undefined>(DEFAULT_DATE);
      const [pendingValue, setPendingValue] = useState<Date | undefined>();

      return (
        <>
          <DatePicker hasTrigger value={value} onChange={setPendingValue}>
            <input data-test-id="input" />
          </DatePicker>
          <button data-test-id="outside" type="button">
            Outside
          </button>
          <button data-test-id="apply" type="button" onClick={() => setValue(pendingValue)}>
            Apply
          </button>
        </>
      );
    };

    const SETTLE_ACTIONS = [
      [
        'clicking outside',
        async (getByTestId: (id: string) => HTMLElement) => {
          await user.click(getByTestId('outside'));
        }
      ],
      [
        'pressing Enter',
        async () => {
          await user.keyboard('{Enter}');
        }
      ],
      [
        'pressing Escape',
        async () => {
          await user.keyboard('{Escape}');
        }
      ]
    ] as const;

    const typeInto = async (input: HTMLElement, text: string) => {
      await user.click(input);
      await user.clear(input);
      await user.type(input, text, { skipClick: true });
    };

    describe.each(SETTLE_ACTIONS)('when settling by %s', (_, settle) => {
      describe('with an onValueSettled handler', () => {
        const onValueSettled = jest.fn();

        it('keeps unparseable typed text', async () => {
          const { getByTestId } = render(<ControlledExample onValueSettled={onValueSettled} />);
          const input = getByTestId('input');

          await typeInto(input, 'garbage');
          await settle(getByTestId);

          expect(input).toHaveValue('garbage');
        });

        it('keeps a valid typed date in the format it was typed in', async () => {
          const { getByTestId } = render(<ControlledExample onValueSettled={onValueSettled} />);
          const input = getByTestId('input');

          await typeInto(input, '2/10/2019');
          await settle(getByTestId);

          expect(input).toHaveValue('2/10/2019');
        });

        it('keeps an emptied field empty', async () => {
          const { getByTestId } = render(<ControlledExample onValueSettled={onValueSettled} />);
          const input = getByTestId('input');

          await user.click(input);
          await user.clear(input);
          await settle(getByTestId);

          expect(input).toHaveValue('');
        });
      });

      describe('without an onValueSettled handler, as in earlier versions', () => {
        it('reverts unparseable typed text to the current value', async () => {
          const { getByTestId } = render(<ControlledExample />);
          const input = getByTestId('input');

          await typeInto(input, 'garbage');
          await settle(getByTestId);

          expect(input).toHaveValue('February 5, 2019');
        });

        it('reverts an out-of-range typed date to the current value', async () => {
          const { getByTestId } = render(<ControlledExample />);
          const input = getByTestId('input');

          await typeInto(input, '1/1/2018');
          await settle(getByTestId);

          expect(input).toHaveValue('February 5, 2019');
        });

        it('reformats a valid typed date to the committed value', async () => {
          const { getByTestId } = render(<ControlledExample />);
          const input = getByTestId('input');

          await typeInto(input, '2/10/2019');
          await settle(getByTestId);

          expect(input).toHaveValue('February 10, 2019');
        });

        it('restores the committed value in an emptied field', async () => {
          const { getByTestId } = render(<ControlledExample />);
          const input = getByTestId('input');

          await user.click(input);
          await user.clear(input);
          await settle(getByTestId);

          expect(input).toHaveValue('February 5, 2019');
        });

        it("restores the current value when the parent ignores a valid typed date's onChange", async () => {
          const { getByTestId } = render(
            <>
              <DatePicker hasTrigger value={DEFAULT_DATE} onChange={onChangeSpy}>
                <input data-test-id="input" />
              </DatePicker>
              <button data-test-id="outside" type="button">
                Outside
              </button>
            </>
          );
          const input = getByTestId('input');

          await typeInto(input, '2/10/2019');
          await settle(getByTestId);

          expect(onChangeSpy).toHaveBeenCalledWith(new Date(2019, 1, 10));
          expect(input).toHaveValue('February 5, 2019');
        });

        it('restores the current value until the parent applies a valid typed date, then shows it', async () => {
          const { getByTestId } = render(<DelayedExample />);
          const input = getByTestId('input');

          await typeInto(input, '2/10/2019');
          await settle(getByTestId);

          expect(input).toHaveValue('February 5, 2019');

          await user.click(getByTestId('apply'));

          expect(input).toHaveValue('February 10, 2019');
        });
      });
    });

    it('leaves Enter to the browser while the calendar is closed, so an enclosing form submits and the field settles once focus leaves', async () => {
      const onValueSettled = jest.fn();
      const onSubmit = jest.fn((e: React.FormEvent) => e.preventDefault());
      const { getByTestId } = render(
        <form onSubmit={onSubmit}>
          <ControlledExample onValueSettled={onValueSettled} />
          <button type="submit">Submit</button>
        </form>
      );
      const input = getByTestId('input');

      await user.tab();
      await user.type(input, 'garbage', {
        skipClick: true,
        initialSelectionStart: 0,
        initialSelectionEnd: (input as HTMLInputElement).value.length
      });

      expect(input).toHaveAttribute('aria-expanded', 'false');

      await user.keyboard('{Enter}');

      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(onValueSettled).not.toHaveBeenCalled();
      expect(input).toHaveValue('garbage');

      await user.tab();

      expect(onValueSettled).toHaveBeenCalledTimes(1);
      expect(onValueSettled).toHaveBeenCalledWith(
        expect.objectContaining({ inputValue: 'garbage', valid: false, reason: 'malformed' })
      );
    });

    describe('when a day is picked from the calendar, without an onValueSettled handler', () => {
      const pickDay = async (getAllByRole: RenderResult['getAllByRole'], name: string) => {
        await user.click(getAllByRole('gridcell').find(day => day.textContent?.includes(name))!);
      };

      it('restores the current value once the field settles when the parent ignores onChange', async () => {
        const { getAllByRole, getByTestId } = render(
          <>
            <DatePicker hasTrigger value={DEFAULT_DATE} onChange={onChangeSpy}>
              <input data-test-id="input" />
            </DatePicker>
            <button data-test-id="outside" type="button">
              Outside
            </button>
          </>
        );
        const input = getByTestId('input');

        await user.click(input);
        await pickDay(getAllByRole, 'February 10, 2019');
        await user.click(getByTestId('outside'));

        expect(onChangeSpy).toHaveBeenCalledWith(new Date(2019, 1, 10));
        expect(input).toHaveValue('February 5, 2019');
      });

      it('shows the picked date once a delayed parent applies it', async () => {
        const { getAllByRole, getByTestId } = render(<DelayedExample />);
        const input = getByTestId('input');

        await user.click(input);
        await pickDay(getAllByRole, 'February 10, 2019');
        await user.click(getByTestId('outside'));
        await user.click(getByTestId('apply'));

        expect(input).toHaveValue('February 10, 2019');
      });
    });
  });

  describe('clearing', () => {
    const ClearingExample = ({
      child = <input data-test-id="input" />,
      ...props
    }: Omit<IDatePickerProps, 'children'> & { child?: React.ReactElement }) => (
      <>
        <DatePicker value={DEFAULT_DATE} onChange={onChangeSpy} {...props}>
          {child}
        </DatePicker>
        <button data-test-id="outside" type="button">
          Outside
        </button>
      </>
    );

    it.each([
      ['with', jest.fn()],
      ['without', undefined]
    ])(
      'does not call onChange with undefined when the field is emptied, %s an onValueSettled handler',
      async (_, onValueSettled) => {
        const { getByTestId } = render(<ClearingExample onValueSettled={onValueSettled} />);

        await user.clear(getByTestId('input'));
        await user.click(getByTestId('outside'));

        expect(onChangeSpy).not.toHaveBeenCalled();
      }
    );

    it('reports a keyboard clear through onValueSettled only once, even after leaving the field', async () => {
      const onValueSettledSpy = jest.fn();
      const { getByTestId } = render(<ClearingExample onValueSettled={onValueSettledSpy} />);

      await user.clear(getByTestId('input'));
      await user.click(getByTestId('outside'));

      expect(onValueSettledSpy).toHaveBeenCalledTimes(1);
      expect(onValueSettledSpy).toHaveBeenCalledWith({
        date: undefined,
        inputValue: '',
        valid: true
      });
    });

    it('reports a clear button clear through onValueSettled only once, even after leaving the field', async () => {
      const onValueSettledSpy = jest.fn();
      const { getByRole, getByTestId } = render(
        <ClearingExample
          onValueSettled={onValueSettledSpy}
          child={<ClearableInput data-test-id="input" />}
        />
      );

      await user.click(getByRole('button', { name: 'Clear' }));
      await user.click(getByTestId('outside'));

      expect(onValueSettledSpy).toHaveBeenCalledTimes(1);
    });

    it('does not restore the committed value mid-edit without an onValueSettled handler, only once the field settles', async () => {
      const { getByTestId } = render(<ClearingExample />);
      const input = getByTestId('input');

      await user.clear(input);

      expect(input).toHaveValue('');

      await user.type(input, 'Feb 1');

      expect(input).toHaveValue('Feb 1');
    });
  });

  describe('Tab from the input onto a clear button', () => {
    const WrappedClearableInput = React.forwardRef<
      HTMLInputElement,
      React.ComponentProps<typeof ClearableInput>
    >((props, ref) => <ClearableInput {...props} ref={ref} />);

    WrappedClearableInput.displayName = 'WrappedClearableInput';

    const StyledClearableInput = styled(ClearableInput)``;

    const TabExample = ({
      Component,
      ...props
    }: Omit<IDatePickerProps, 'children'> & {
      Component: React.ComponentType<React.ComponentProps<typeof ClearableInput>>;
    }) => (
      <>
        <DatePicker value={DEFAULT_DATE} onChange={onChangeSpy} {...props}>
          <Component data-test-id="input" />
        </DatePicker>
        <button data-test-id="outside" type="button">
          Outside
        </button>
      </>
    );

    /** Leaves focus in the input with `text` typed, and the calendar open or closed. */
    const TYPE_WITH_CALENDAR = {
      open: async (input: HTMLElement, text: string) => {
        await user.click(input);
        await user.clear(input);
        await user.type(input, text, { skipClick: true });
      },
      closed: async (input: HTMLElement, text: string) => {
        await user.tab();
        await user.clear(input);
        await user.type(input, text, { skipClick: true });
      }
    };

    describe.each([
      ['a direct', ClearableInput],
      ['a wrapped', WrappedClearableInput],
      ['a styled()', StyledClearableInput]
    ] as const)('with %s ClearableInput', (_, Component) => {
      describe.each([
        ['without the calendar button', false],
        ['with the calendar button', true]
      ])('%s', (__, hasTrigger) => {
        describe.each(['open', 'closed'] as const)('and the calendar %s', calendar => {
          it('waits to settle until focus leaves the field past its clear button', async () => {
            const onValueSettledSpy = jest.fn();
            const { getByRole, getByTestId } = render(
              <TabExample
                Component={Component}
                hasTrigger={hasTrigger}
                onValueSettled={onValueSettledSpy}
              />
            );
            const input = getByTestId('input');

            await TYPE_WITH_CALENDAR[calendar](input, 'invalid date');
            onValueSettledSpy.mockClear();
            await user.tab();

            expect(getByRole('button', { name: 'Clear' })).toHaveFocus();
            expect(onValueSettledSpy).not.toHaveBeenCalled();

            // The calendar button isn't a tab stop, so the next one is outside the field.
            await user.tab();

            expect(getByTestId('outside')).toHaveFocus();
            expect(onValueSettledSpy).toHaveBeenCalledTimes(1);
            expect(onValueSettledSpy).toHaveBeenCalledWith({
              date: undefined,
              inputValue: 'invalid date',
              valid: false,
              reason: 'malformed'
            });
          });

          it('keeps typed text on Tab onto the clear button without an onValueSettled handler, reverting it only once focus leaves the field', async () => {
            const { getByRole, getByTestId } = render(
              <TabExample Component={Component} hasTrigger={hasTrigger} />
            );
            const input = getByTestId('input');

            await TYPE_WITH_CALENDAR[calendar](input, 'invalid date');
            await user.tab();

            expect(getByRole('button', { name: 'Clear' })).toHaveFocus();
            expect(input).toHaveValue('invalid date');

            // The calendar button isn't a tab stop, so the next one is outside the field.
            await user.tab();

            expect(input).toHaveValue('February 5, 2019');
          });
        });

        it('waits to settle when Shift+Tab moves focus from the clear button back to the input, then settles once when focus leaves the field', async () => {
          const onValueSettledSpy = jest.fn();
          const { getByRole, getByTestId } = render(
            <TabExample
              Component={Component}
              hasTrigger={hasTrigger}
              onValueSettled={onValueSettledSpy}
            />
          );
          const input = getByTestId('input');

          await TYPE_WITH_CALENDAR.closed(input, 'invalid date');
          onValueSettledSpy.mockClear();
          await user.tab();

          expect(getByRole('button', { name: 'Clear' })).toHaveFocus();

          await user.tab({ shift: true });

          expect(input).toHaveFocus();
          expect(onValueSettledSpy).not.toHaveBeenCalled();

          await user.click(getByTestId('outside'));

          expect(onValueSettledSpy).toHaveBeenCalledTimes(1);
          expect(onValueSettledSpy).toHaveBeenCalledWith(
            expect.objectContaining({ inputValue: 'invalid date', valid: false })
          );
        });

        it('reports a clear from the keyboard on the clear button only once, even after focus leaves the field', async () => {
          const onValueSettledSpy = jest.fn();
          const { getByRole, getByTestId } = render(
            <TabExample
              Component={Component}
              hasTrigger={hasTrigger}
              onValueSettled={onValueSettledSpy}
            />
          );
          const input = getByTestId('input');

          await user.tab();
          await user.tab();

          expect(getByRole('button', { name: 'Clear' })).toHaveFocus();

          await user.keyboard('{Enter}');

          expect(input).toHaveFocus();
          expect(input).toHaveValue('');

          await user.click(getByTestId('outside'));

          expect(onValueSettledSpy).toHaveBeenCalledTimes(1);
          expect(onValueSettledSpy).toHaveBeenCalledWith({
            date: undefined,
            inputValue: '',
            valid: true
          });
        });
      });
    });

    it('closes an open calendar on Tab from the input onto the clear button', async () => {
      const { getByRole, getByTestId } = render(
        <TabExample Component={ClearableInput} isAnimated={false} />
      );

      await user.click(getByTestId('input'));
      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      await user.tab();

      expect(getByRole('button', { name: 'Clear' })).toHaveFocus();
      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
    });

    it('settles once when the calendar is open and Tab moves straight past the field', async () => {
      const onValueSettledSpy = jest.fn();
      const { getByTestId } = render(
        <>
          <DatePicker
            value={DEFAULT_DATE}
            onChange={onChangeSpy}
            onValueSettled={onValueSettledSpy}
          >
            <input data-test-id="input" />
          </DatePicker>
          <button data-test-id="outside" type="button">
            Outside
          </button>
        </>
      );
      const input = getByTestId('input');

      await TYPE_WITH_CALENDAR.open(input, 'invalid date');
      onValueSettledSpy.mockClear();
      await user.tab();

      expect(getByTestId('outside')).toHaveFocus();
      expect(onValueSettledSpy).toHaveBeenCalledTimes(1);
      expect(onValueSettledSpy).toHaveBeenCalledWith(
        expect.objectContaining({ valid: false, reason: 'malformed' })
      );
    });
  });

  describe('when the focused clear button is removed', () => {
    /** Rerenders, then waits out microtasks, so anything watching for the removal has run. */
    const rerenderAndFlush = async (result: RenderResult, ui: React.ReactElement) => {
      result.rerender(ui);
      await act(() => Promise.resolve());
    };

    const TYPED = 'February 10, 2019';

    const RemovalExample = ({
      isMounted = true,
      readOnly,
      disabled,
      ...props
    }: Omit<IDatePickerProps, 'children'> & {
      isMounted?: boolean;
      readOnly?: boolean;
      disabled?: boolean;
    }) => (
      <>
        {!!isMounted && (
          <DatePicker value={DEFAULT_DATE} onChange={onChangeSpy} {...props}>
            <ClearableInput data-test-id="input" readOnly={readOnly} disabled={disabled} />
          </DatePicker>
        )}
        <button data-test-id="outside" type="button">
          Outside
        </button>
      </>
    );

    /** Types `text` into the input, then Tabs onto its clear button. */
    const focusClearButton = async (
      { getByRole, getByTestId }: RenderResult,
      text: string = TYPED
    ) => {
      const input = getByTestId('input');

      await user.click(input);
      await user.clear(input);
      await user.type(input, text, { skipClick: true });
      await user.tab();

      expect(getByRole('button', { name: 'Clear' })).toHaveFocus();
    };

    describe.each([
      ['with no removal blur (Firefox, WebKit)', false],
      ['with a removal blur (Chromium)', true]
    ])('%s', (_, hasRemovalBlur) => {
      let removeChildSpy: jest.SpyInstance | undefined;

      beforeEach(() => {
        if (hasRemovalBlur) {
          const removeChild = Node.prototype.removeChild;

          // Chromium blurs a focused element as it's removed, which jsdom doesn't. React's
          // event system is paused during commit, so only native listeners hear it.
          removeChildSpy = jest
            .spyOn(Node.prototype, 'removeChild')
            .mockImplementation(function removeChildWithBlur<T extends Node>(
              this: Node,
              child: T
            ): T {
              const activeElement = document.activeElement;

              if (activeElement && child.contains(activeElement)) {
                activeElement.dispatchEvent(new FocusEvent('blur', { relatedTarget: null }));
                activeElement.dispatchEvent(
                  new FocusEvent('focusout', { bubbles: true, relatedTarget: null })
                );
              }

              return removeChild.call(this, child) as T;
            });
        }
      });

      afterEach(() => {
        removeChildSpy?.mockRestore();
        removeChildSpy = undefined;
      });

      describe.each([
        ['without the calendar button', false],
        ['with the calendar button', true]
      ])('%s', (__, hasTrigger) => {
        it('moves focus to the input when the field becomes read-only, then settles once when focus leaves the field', async () => {
          const onValueSettledSpy = jest.fn();
          const result = render(
            <RemovalExample hasTrigger={hasTrigger} onValueSettled={onValueSettledSpy} />
          );
          const input = result.getByTestId('input');

          await focusClearButton(result);
          onValueSettledSpy.mockClear();

          await rerenderAndFlush(
            result,
            <RemovalExample hasTrigger={hasTrigger} onValueSettled={onValueSettledSpy} readOnly />
          );

          expect(input).toHaveFocus();
          expect(onValueSettledSpy).not.toHaveBeenCalled();

          await user.click(result.getByTestId('outside'));
          await user.click(document.body);

          expect(onValueSettledSpy).toHaveBeenCalledTimes(1);
          expect(onValueSettledSpy).toHaveBeenCalledWith({
            date: new Date(2019, 1, 10),
            inputValue: TYPED,
            valid: true
          });
        });

        it('reverts malformed text without an onValueSettled handler once focus leaves the read-only field', async () => {
          const result = render(<RemovalExample hasTrigger={hasTrigger} />);
          const input = result.getByTestId('input');

          await focusClearButton(result, 'invalid date');

          await rerenderAndFlush(result, <RemovalExample hasTrigger={hasTrigger} readOnly />);

          expect(input).toHaveFocus();
          expect(input).toHaveValue('invalid date');

          await user.click(result.getByTestId('outside'));

          expect(input).toHaveValue('February 5, 2019');
        });

        it('settles once right away when the field becomes disabled, leaving focus where the browser put it', async () => {
          const onValueSettledSpy = jest.fn();
          const result = render(
            <RemovalExample hasTrigger={hasTrigger} onValueSettled={onValueSettledSpy} />
          );

          await focusClearButton(result);
          onValueSettledSpy.mockClear();

          await rerenderAndFlush(
            result,
            <RemovalExample hasTrigger={hasTrigger} onValueSettled={onValueSettledSpy} disabled />
          );

          expect(document.body).toHaveFocus();
          expect(onValueSettledSpy).toHaveBeenCalledTimes(1);
          expect(onValueSettledSpy).toHaveBeenCalledWith({
            date: new Date(2019, 1, 10),
            inputValue: TYPED,
            valid: true
          });

          await user.click(result.getByTestId('outside'));

          expect(onValueSettledSpy).toHaveBeenCalledTimes(1);
        });

        it('moves focus to the input when the parent clears the value, then settles once when focus leaves the field', async () => {
          const onValueSettledSpy = jest.fn();
          const result = render(
            <RemovalExample hasTrigger={hasTrigger} onValueSettled={onValueSettledSpy} />
          );
          const input = result.getByTestId('input');

          await focusClearButton(result);
          onValueSettledSpy.mockClear();

          await rerenderAndFlush(
            result,
            <RemovalExample
              hasTrigger={hasTrigger}
              onValueSettled={onValueSettledSpy}
              value={undefined}
            />
          );

          expect(input).toHaveFocus();
          expect(input).toHaveValue('');
          expect(onValueSettledSpy).not.toHaveBeenCalled();

          await user.click(result.getByTestId('outside'));
          await user.click(document.body);

          expect(onValueSettledSpy).toHaveBeenCalledTimes(1);
          expect(onValueSettledSpy).toHaveBeenCalledWith({
            date: undefined,
            inputValue: '',
            valid: true
          });
        });

        it('neither settles nor changes when the whole date picker unmounts', async () => {
          const onValueSettledSpy = jest.fn();
          const result = render(
            <RemovalExample hasTrigger={hasTrigger} onValueSettled={onValueSettledSpy} />
          );

          await focusClearButton(result);
          onValueSettledSpy.mockClear();
          jest.mocked(onChangeSpy).mockClear();

          await rerenderAndFlush(
            result,
            <RemovalExample
              hasTrigger={hasTrigger}
              onValueSettled={onValueSettledSpy}
              isMounted={false}
            />
          );

          await user.click(result.getByTestId('outside'));

          expect(onValueSettledSpy).not.toHaveBeenCalled();
          expect(onChangeSpy).not.toHaveBeenCalled();
        });
      });
    });
  });
});
