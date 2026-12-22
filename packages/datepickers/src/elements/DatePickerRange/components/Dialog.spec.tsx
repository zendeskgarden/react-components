/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React, { ComponentProps, useState } from 'react';
import userEvent from '@testing-library/user-event';
import { act, render, renderRtl, waitFor, within } from 'garden-test-utils';
import mockDate from 'mockdate';
import { ClearableInput } from '@zendeskgarden/react-forms';
import { DatePickerRange } from '../DatePickerRange';
import { IDatePickerRangeProps } from '../../../types';
import { Dialog } from './Dialog';

jest.useFakeTimers();

const Example = ({
  dialogProps,
  ...props
}: IDatePickerRangeProps & { dialogProps?: Partial<ComponentProps<typeof Dialog>> }) => (
  <>
    <DatePickerRange {...props}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <DatePickerRange.Start>
          <input data-test-id="start" />
        </DatePickerRange.Start>
        <DatePickerRange.End>
          <input data-test-id="end" />
        </DatePickerRange.End>
        <DatePickerRange.Trigger data-test-id="trigger" />
        <DatePickerRange.Dialog {...dialogProps}>
          <DatePickerRange.Calendar />
        </DatePickerRange.Dialog>
      </div>
    </DatePickerRange>
    <button data-test-id="outside" type="button">
      Outside
    </button>
    <div data-test-id="outside-background">Non-interactive background</div>
  </>
);

describe('DatePickerRange.Dialog', () => {
  const user = userEvent.setup({ delay: null });

  describe('scroll region', () => {
    it.each([
      { label: 'overflow: auto', style: { overflow: 'auto' } },
      {
        label: 'overflow-y: auto alongside overflow-x: hidden',
        style: { overflowX: 'hidden', overflowY: 'auto' }
      },
      { label: 'overflow: scroll', style: { overflowX: 'scroll', overflowY: 'scroll' } }
    ] as const)(
      "caps a consumer's own vertically scrolling region to the available height, with $label",
      async ({ style }) => {
        const { getByTestId } = render(
          <DatePickerRange>
            <DatePickerRange.Start>
              <input data-test-id="start" />
            </DatePickerRange.Start>
            <DatePickerRange.End>
              <input data-test-id="end" />
            </DatePickerRange.End>
            <DatePickerRange.Trigger data-test-id="trigger" />
            <DatePickerRange.Dialog>
              <div data-test-id="scroll-region" style={style}>
                <DatePickerRange.Calendar />
              </div>
            </DatePickerRange.Dialog>
          </DatePickerRange>
        );

        await user.click(getByTestId('trigger'));

        await waitFor(() => expect(getByTestId('scroll-region').style.maxHeight).toMatch(/px$/u));
      }
    );
  });

  describe('Styled menu', () => {
    it('applies StyledMenuWrapper and StyledMenu Garden component IDs', async () => {
      const { getByRole, getByTestId } = render(<Example />);

      await user.click(getByTestId('trigger'));

      const dialog = getByRole('dialog', { hidden: true });

      expect(dialog).toHaveAttribute('data-garden-id', 'datepickers.menu_wrapper');
      expect(dialog.firstChild).toHaveAttribute('data-garden-id', 'datepickers.menu');
    });
  });

  describe('Dialog role', () => {
    it('has dialog role and aria-modal="true"', async () => {
      const { getByTestId, getByRole } = render(<Example />);

      await user.click(getByTestId('trigger'));

      const dialog = getByRole('dialog');

      expect(dialog).toHaveAttribute('aria-modal', 'true');
    });
  });

  describe('Closing', () => {
    it('closes the dialog and returns focus to the field on Escape, without selecting a date', async () => {
      const onChangeSpy = jest.fn();
      const { getByRole, getByTestId } = render(<Example onChange={onChangeSpy} />);
      const startInput = getByTestId('start');

      await user.click(startInput);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      await user.keyboard('{Escape}');

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
      expect(startInput).toHaveFocus();
      expect(onChangeSpy).not.toHaveBeenCalled();
    });

    it.each([
      { field: 'start', typed: '2/10/2019', expected: { startValue: new Date(2019, 1, 10) } },
      { field: 'end', typed: '3/10/2019', expected: { endValue: new Date(2019, 2, 10) } }
    ] as const)(
      'commits a typed $field date and closes the dialog on Enter, keeping focus in the field',
      async ({ field, typed, expected }) => {
        const onChangeSpy = jest.fn();
        const { getByRole, getByTestId } = render(
          <Example
            startValue={new Date(2019, 1, 5)}
            endValue={new Date(2019, 2, 5)}
            onChange={onChangeSpy}
          />
        );
        const input = getByTestId(field);

        await user.click(input);
        await user.clear(input);
        await user.type(input, typed, { skipClick: true });

        expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

        await user.keyboard('{Enter}');

        expect(onChangeSpy).toHaveBeenCalledWith(expect.objectContaining(expected));
        expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
        expect(input).toHaveFocus();
      }
    );

    it('closes the dialog on Escape when focus never left the End field', async () => {
      const onChangeSpy = jest.fn();
      const { getByRole, getByTestId } = render(<Example onChange={onChangeSpy} />);
      const endInput = getByTestId('end');

      await user.click(endInput);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
      expect(endInput).toHaveFocus();

      await user.keyboard('{Escape}');

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
      expect(onChangeSpy).not.toHaveBeenCalled();
    });

    it('closes the dialog when clicking outside of the widget', async () => {
      const { getByRole, getByTestId } = render(<Example />);

      await user.click(getByTestId('trigger'));

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      await user.click(getByTestId('outside'));

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
    });

    it('closes the dialog when clicking a non-interactive element outside the widget', async () => {
      const { getByRole, getByTestId } = render(<Example />);

      await user.click(getByTestId('trigger'));

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      await user.click(getByTestId('outside-background'));

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
    });

    it('closes the dialog and returns focus to the End field once both dates are selected', async () => {
      mockDate.set(new Date(2019, 1, 5));

      const ControlledExample = ({
        startValue: initialStartValue,
        endValue: initialEndValue,
        ...props
      }: IDatePickerRangeProps) => {
        const [startValue, setStartValue] = useState(initialStartValue);
        const [endValue, setEndValue] = useState(initialEndValue);

        return (
          <Example
            {...props}
            startValue={startValue}
            endValue={endValue}
            onChange={value => {
              setStartValue(value.startValue);
              setEndValue(value.endValue);
            }}
          />
        );
      };

      const { getAllByRole, getByRole, getByTestId } = render(<ControlledExample />);
      const endInput = getByTestId('end');

      await user.click(getByTestId('trigger'));

      const days = getAllByRole('gridcell');

      await user.click(days[10]);
      await user.click(days[11]);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
      expect(endInput).toHaveFocus();

      mockDate.reset();
    });

    describe('when the range is completed from the keyboard', () => {
      let onChangeSpy: jest.Mock;

      const renderCompletable = () =>
        render(
          <Example startValue={new Date(2019, 1, 5)} endValue={undefined} onChange={onChangeSpy} />
        );

      beforeEach(() => {
        onChangeSpy = jest.fn();
      });

      it('selects, closes, and returns focus to the End field on Enter', async () => {
        const { getAllByRole, getByRole, getByTestId } = renderCompletable();

        await user.click(getByTestId('trigger'));

        getAllByRole('gridcell')[14].focus(); // February 10, 2019
        await user.keyboard('{Enter}');

        expect(onChangeSpy).toHaveBeenCalledWith({
          startValue: new Date(2019, 1, 5),
          endValue: new Date(2019, 1, 10)
        });
        expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
        expect(getByTestId('end')).toHaveFocus();
      });

      it('selects on Space, keeping the dialog open and focus on the day', async () => {
        const { getAllByRole, getByRole, getByTestId } = renderCompletable();

        await user.click(getByTestId('trigger'));

        const day = getAllByRole('gridcell')[14]; // February 10, 2019

        day.focus();
        await user.keyboard(' ');

        expect(onChangeSpy).toHaveBeenCalledWith({
          startValue: new Date(2019, 1, 5),
          endValue: new Date(2019, 1, 10)
        });
        expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
        expect(day).toHaveFocus();
      });
    });

    describe.each([
      { field: 'start', tabs: 1 },
      { field: 'end', tabs: 2 }
    ])(
      'when the $field field is clicked while it already has focus and the dialog is closed',
      ({ field, tabs }) => {
        it.each([
          {
            label: 'after tabbing into it',
            focus: async () => {
              await user.keyboard('{Tab}'.repeat(tabs));
            }
          },
          {
            label: 'after closing the dialog with Escape',
            focus: async (input: HTMLElement) => {
              await user.click(input);
              await user.keyboard('{Escape}');
            }
          },
          {
            label: 'after closing the dialog with Enter',
            focus: async (input: HTMLElement) => {
              await user.click(input);
              await user.keyboard('{Enter}');
            }
          }
        ])('opens the dialog $label', async ({ focus }) => {
          const { getByRole, getByTestId } = render(<Example />);
          const input = getByTestId(field);

          await focus(input);

          expect(input).toHaveFocus();
          expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');

          await user.click(input);

          expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
          expect(input).toHaveFocus();
        });
      }
    );

    it.each(['start', 'end'])(
      'closes the dialog when the %s field is clicked while it is open, keeping focus in the field',
      async field => {
        const { getByRole, getByTestId } = render(<Example />);
        const input = getByTestId(field);

        await user.click(input);

        expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

        await user.click(input);

        expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
        expect(input).toHaveFocus();
      }
    );

    it('reopens on a second click of the already-focused End field after completing the range', async () => {
      mockDate.set(new Date(2019, 1, 5));

      const ControlledExample = ({
        startValue: initialStartValue,
        endValue: initialEndValue,
        ...props
      }: IDatePickerRangeProps) => {
        const [startValue, setStartValue] = useState(initialStartValue);
        const [endValue, setEndValue] = useState(initialEndValue);

        return (
          <Example
            {...props}
            startValue={startValue}
            endValue={endValue}
            onChange={value => {
              setStartValue(value.startValue);
              setEndValue(value.endValue);
            }}
          />
        );
      };

      const { getAllByRole, getByRole, getByTestId } = render(<ControlledExample />);
      const endInput = getByTestId('end');

      await user.click(getByTestId('trigger'));

      const days = getAllByRole('gridcell');

      await user.click(days[10]);
      await user.click(days[11]);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
      expect(endInput).toHaveFocus();

      await user.click(endInput);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      mockDate.reset();
    });

    it('closes the dialog and returns focus to the Start field once an invalid Start value is fixed while End is already valid', async () => {
      mockDate.set(new Date(2019, 1, 5));

      const ControlledExample = ({
        startValue: initialStartValue,
        endValue: initialEndValue,
        ...props
      }: IDatePickerRangeProps) => {
        const [startValue, setStartValue] = useState(initialStartValue);
        const [endValue, setEndValue] = useState(initialEndValue);

        return (
          <Example
            {...props}
            startValue={startValue}
            endValue={endValue}
            onChange={value => {
              setStartValue(value.startValue);
              setEndValue(value.endValue);
            }}
          />
        );
      };

      const { getAllByRole, getByRole, getByTestId } = render(
        <ControlledExample endValue={new Date(2019, 2, 5)} onValueSettled={jest.fn()} />
      );
      const startInput = getByTestId('start');
      const endInput = getByTestId('end');

      await user.click(startInput);
      await user.type(startInput, 'not a date');
      await user.click(endInput);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      const days = getAllByRole('gridcell');

      await user.click(days[10]);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
      expect(startInput).toHaveFocus();

      mockDate.reset();
    });

    it('sets the End date first when End is opened before Start, then sets Start, closes, and returns focus to Start on the second pick', async () => {
      mockDate.set(new Date(2019, 1, 5));

      const ControlledExample = ({
        startValue: initialStartValue,
        endValue: initialEndValue,
        ...props
      }: IDatePickerRangeProps) => {
        const [startValue, setStartValue] = useState(initialStartValue);
        const [endValue, setEndValue] = useState(initialEndValue);

        return (
          <Example
            {...props}
            startValue={startValue}
            endValue={endValue}
            onChange={value => {
              setStartValue(value.startValue);
              setEndValue(value.endValue);
            }}
          />
        );
      };

      const { getAllByRole, getByRole, getByTestId } = render(<ControlledExample />);
      const startInput = getByTestId('start');
      const endInput = getByTestId('end');

      await user.click(endInput);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      const days = getAllByRole('gridcell');

      await user.click(days[11]);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
      expect(endInput).toHaveValue('February 7, 2019');
      expect(startInput).toHaveValue('');

      await user.click(days[10]);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
      expect(startInput).toHaveFocus();
      expect(startInput).toHaveValue('February 6, 2019');
      expect(endInput).toHaveValue('February 7, 2019');

      mockDate.reset();
    });
  });

  describe('Escape propagation', () => {
    const escapeCalls = (spy: jest.Mock) =>
      spy.mock.calls.filter(([e]) => e.key === 'Escape').length;

    it.each(['trigger', 'start', 'end'] as const)(
      'keeps an Escape that closes the dialog, opened from %s, from reaching ancestors, e.g. a Modal',
      async opener => {
        const onAncestorKeyDown = jest.fn();
        const { getByRole, getByTestId } = render(
          // eslint-disable-next-line jsx-a11y/no-static-element-interactions
          <div onKeyDown={onAncestorKeyDown}>
            <Example />
          </div>
        );

        await user.click(getByTestId(opener));
        await user.keyboard('{Escape}');

        expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
        expect(escapeCalls(onAncestorKeyDown)).toBe(0);
      }
    );

    it('lets Escape reach ancestors while the dialog is closed', async () => {
      const onAncestorKeyDown = jest.fn();
      const { getByTestId } = render(
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        <div onKeyDown={onAncestorKeyDown}>
          <Example />
        </div>
      );

      await user.click(getByTestId('start'));
      await user.keyboard('{Escape}');
      await user.keyboard('{Escape}');

      expect(escapeCalls(onAncestorKeyDown)).toBe(1);
    });
  });

  describe('Automatic combobox wiring', () => {
    it('opens the dialog when Start is clicked', async () => {
      const { getByRole, getByTestId } = render(
        <DatePickerRange>
          <DatePickerRange.Start>
            <input data-test-id="start" />
          </DatePickerRange.Start>
          <DatePickerRange.End>
            <input data-test-id="end" />
          </DatePickerRange.End>
          <DatePickerRange.Trigger data-test-id="trigger" />
          <DatePickerRange.Dialog>
            <DatePickerRange.Calendar />
          </DatePickerRange.Dialog>
        </DatePickerRange>
      );
      const startInput = getByTestId('start');

      await user.click(startInput);

      expect(startInput).toHaveAttribute('aria-expanded', 'true');
      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
    });
  });

  describe('Focus containment', () => {
    it('does not close when mousedown lands on non-interactive toolbar space', async () => {
      const { getByTestId, getByRole } = render(<Example />);

      await user.click(getByTestId('trigger'));

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      await user.pointer([{ target: getByRole('toolbar'), keys: '[MouseLeft]' }]);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
    });
  });

  describe('Focus trapping', () => {
    // jsdom does no layout, so getClientRects() is always empty and `tabbable()`
    // (used by the focus jail) treats every element as display:none, finding no
    // tabbables. Give elements a rect so the jail's Tab wrap can be exercised.
    // Precedent: ColorSwatchDialog's spec patches HTMLElement.prototype.matches
    // for a similar jsdom gap (`:focus-visible`).
    let getClientRectsSpy: jest.SpyInstance;

    beforeEach(() => {
      getClientRectsSpy = jest
        .spyOn(HTMLElement.prototype, 'getClientRects')
        .mockReturnValue([{ width: 1, height: 1 }] as unknown as DOMRectList);
    });

    afterEach(() => {
      getClientRectsSpy.mockRestore();
    });

    it('wraps Tab from the focused day cell back to the first tabbable element, keeping the dialog open', async () => {
      mockDate.set(new Date(2019, 1, 5));

      const { getByRole, getByTestId } = render(<Example />);

      await user.click(getByTestId('trigger'));

      // focusIntoDialog focuses today's cell when no value is selected, the
      // dialog's last tabbable element.
      const today = getByRole('gridcell', { current: 'date' });

      expect(today).toHaveFocus();

      await user.tab();

      expect(getByRole('button', { name: /^Previous year/u })).toHaveFocus();
      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
      expect(getByTestId('outside')).not.toHaveFocus();

      mockDate.reset();
    });

    it('wraps Shift+Tab from the first tabbable element back to the day cell, keeping the dialog open', async () => {
      mockDate.set(new Date(2019, 1, 5));

      const { getByRole, getByTestId } = render(<Example />);

      await user.click(getByTestId('trigger'));

      await user.tab();
      expect(getByRole('button', { name: /^Previous year/u })).toHaveFocus();

      await user.tab({ shift: true });

      const today = getByRole('gridcell', { current: 'date' });

      expect(today).toHaveFocus();
      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      mockDate.reset();
    });
  });

  describe('Roving tabindex invariant', () => {
    it('keeps exactly one day cell tabindex="0", matching the actually-focused cell, when reopening via ArrowDown after both values are selected', async () => {
      mockDate.set(new Date(2019, 1, 5));

      const ControlledExample = ({
        startValue: initialStartValue,
        endValue: initialEndValue,
        ...props
      }: IDatePickerRangeProps) => {
        const [startValue, setStartValue] = useState(initialStartValue);
        const [endValue, setEndValue] = useState(initialEndValue);

        return (
          <Example
            {...props}
            startValue={startValue}
            endValue={endValue}
            onChange={value => {
              setStartValue(value.startValue);
              setEndValue(value.endValue);
            }}
          />
        );
      };

      const { getAllByRole, getByRole, getByTestId } = render(<ControlledExample />);
      const startInput = getByTestId('start');

      await user.click(getByTestId('trigger'));

      const days = getAllByRole('gridcell');

      await user.click(days[10]);
      await user.click(days[11]);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');

      await user.click(startInput);
      await user.keyboard('{ArrowDown}');

      const focusableDays = getAllByRole('gridcell').filter(
        day => day.getAttribute('tabindex') === '0'
      );

      expect(focusableDays).toHaveLength(1);
      expect(focusableDays[0]).toHaveFocus();

      mockDate.reset();
    });

    it('focuses the selected End date, not the Start date, when reopening via ArrowDown from the End field', async () => {
      mockDate.set(new Date(2019, 1, 5));

      const ControlledExample = ({
        startValue: initialStartValue,
        endValue: initialEndValue,
        ...props
      }: IDatePickerRangeProps) => {
        const [startValue, setStartValue] = useState(initialStartValue);
        const [endValue, setEndValue] = useState(initialEndValue);

        return (
          <Example
            {...props}
            startValue={startValue}
            endValue={endValue}
            onChange={value => {
              setStartValue(value.startValue);
              setEndValue(value.endValue);
            }}
          />
        );
      };

      const { getAllByRole, getByRole, getByTestId } = render(<ControlledExample />);
      const endInput = getByTestId('end');

      await user.click(getByTestId('trigger'));

      const days = getAllByRole('gridcell');

      await user.click(days[10]);
      await user.click(days[11]);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');

      await user.click(endInput);
      await user.keyboard('{ArrowDown}');

      const focusableDays = getAllByRole('gridcell').filter(
        day => day.getAttribute('tabindex') === '0'
      );

      expect(focusableDays).toHaveLength(1);
      expect(focusableDays[0]).toHaveFocus();
      expect(focusableDays[0]).toHaveAttribute('data-test-end', 'true');

      mockDate.reset();
    });
  });

  describe('Consumer passthrough props', () => {
    it('applies a consumer className to StyledMenu, not the outer positioned wrapper', async () => {
      const { getByRole, getByTestId } = render(
        <Example dialogProps={{ className: 'consumer-class' }} />
      );

      await user.click(getByTestId('trigger'));

      const dialog = getByRole('dialog', { hidden: true });

      expect(dialog).not.toHaveClass('consumer-class');
      expect(dialog.firstChild).toHaveClass('consumer-class');
    });

    it('does not let a consumer-supplied style.transform override the floating-ui positioning transform', async () => {
      const { getByRole, getByTestId } = render(
        <Example dialogProps={{ style: { transform: 'translate(9999px, 9999px)' } }} />
      );

      await user.click(getByTestId('trigger'));

      expect(getByRole('dialog', { hidden: true }).style.transform).not.toBe(
        'translate(9999px, 9999px)'
      );
    });
  });

  describe('Combobox semantics', () => {
    it('exposes combobox semantics on Start/End once a Dialog is composed, tracking isOpen', async () => {
      const { getByRole, getByTestId } = render(<Example />);
      const startInput = getByTestId('start');
      const dialog = getByRole('dialog', { hidden: true });

      expect(startInput).toHaveAttribute('role', 'combobox');
      expect(startInput).toHaveAttribute('aria-haspopup', 'dialog');
      expect(startInput).toHaveAttribute('aria-controls', dialog.id);
      expect(startInput).toHaveAttribute('aria-expanded', 'false');

      await user.click(getByTestId('trigger'));

      expect(startInput).toHaveAttribute('aria-expanded', 'true');

      await user.keyboard('{Escape}');

      expect(startInput).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('Accessible name', () => {
    it('has a default accessible name', async () => {
      const { getByTestId, getByRole } = render(<Example />);

      await user.click(getByTestId('trigger'));

      expect(getByRole('dialog', { name: 'Choose dates' })).toBeInTheDocument();
    });

    it('reflects a consumer-provided aria-label', async () => {
      const { getByTestId, getByRole } = render(
        <Example dialogProps={{ 'aria-label': 'Custom label' }} />
      );

      await user.click(getByTestId('trigger'));

      expect(getByRole('dialog', { name: 'Custom label' })).toBeInTheDocument();
    });
  });

  describe('Mount/animation behavior', () => {
    it('stays mounted while closed, hidden via aria-hidden, without rendering its children', () => {
      const { queryByRole, getByRole } = render(<Example />);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('aria-hidden', 'true');
      expect(queryByRole('toolbar', { hidden: true })).not.toBeInTheDocument();
    });

    it('renders its children and clears aria-hidden once open', async () => {
      const { queryByRole, getByRole, getByTestId } = render(<Example />);

      await user.click(getByTestId('trigger'));

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
      expect(getByRole('dialog', { hidden: true })).not.toHaveAttribute('aria-hidden');
      expect(queryByRole('toolbar', { hidden: true })).toBeInTheDocument();
    });

    it('is inert while closed, including during its exit animation, so nothing inside it can take focus', async () => {
      const { queryByRole, getByRole, getByTestId } = render(<Example />);
      const dialog = getByRole('dialog', { hidden: true });

      expect(dialog).toHaveAttribute('inert', '');

      await user.click(getByTestId('trigger'));

      expect(dialog).not.toHaveAttribute('inert');

      await user.keyboard('{Escape}');

      expect(queryByRole('toolbar', { hidden: true })).toBeInTheDocument();
      expect(dialog).toHaveAttribute('inert', '');
    });

    it('keeps rendering its children briefly after closing to allow the exit animation, then removes them', async () => {
      const { queryByRole, getByRole, getByTestId } = render(<Example />);

      await user.click(getByTestId('trigger'));
      await user.keyboard('{Escape}');

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
      expect(queryByRole('toolbar', { hidden: true })).toBeInTheDocument();

      act(() => {
        jest.advanceTimersByTime(200);
      });

      expect(queryByRole('toolbar', { hidden: true })).not.toBeInTheDocument();
    });

    it('removes its children immediately on close when isAnimated is false', async () => {
      const { queryByRole, getByTestId } = render(<Example dialogProps={{ isAnimated: false }} />);

      await user.click(getByTestId('trigger'));
      await user.keyboard('{Escape}');

      expect(queryByRole('toolbar', { hidden: true })).not.toBeInTheDocument();
    });
  });

  describe('Cross-field focus', () => {
    it('stays open when focus moves directly from Start to End', async () => {
      const { getByRole, getByTestId } = render(<Example />);

      await user.click(getByTestId('start'));

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      await user.click(getByTestId('end'));

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
    });

    it('stays open on Tab from Start, moving focus to End', async () => {
      const { getByRole, getByTestId } = render(<Example />);

      await user.click(getByTestId('start'));
      await user.tab();

      expect(getByTestId('end')).toHaveFocus();
      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
    });

    it('closes on Tab from End, moving focus past the dialog rather than into it', async () => {
      const { getByRole, getByTestId } = render(<Example dialogProps={{ isAnimated: false }} />);

      await user.click(getByTestId('end'));
      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      await user.tab();

      expect(getByTestId('outside')).toHaveFocus();
      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'false');
    });

    it('stays open when focus moves directly from End to Start', async () => {
      const { getByRole, getByTestId } = render(<Example />);

      await user.click(getByTestId('end'));

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      await user.click(getByTestId('start'));

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
    });

    it('stays open when focus moves from Start, through its own ClearableInput clear button, to End', async () => {
      const { getByRole, getByTestId } = render(
        <DatePickerRange onChange={jest.fn()}>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <DatePickerRange.Start>
              <ClearableInput data-test-id="start" />
            </DatePickerRange.Start>
            <DatePickerRange.End>
              <input data-test-id="end" />
            </DatePickerRange.End>
            <DatePickerRange.Dialog>
              <DatePickerRange.Calendar />
            </DatePickerRange.Dialog>
          </div>
        </DatePickerRange>
      );

      const startInput = getByTestId('start');

      await user.click(startInput);
      await user.type(startInput, '2/5/2019', { skipClick: true });

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      await user.tab();

      expect(getByRole('button', { name: 'Clear' })).toHaveFocus();
      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      await user.tab();

      expect(getByTestId('end')).toHaveFocus();
      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
    });
  });

  describe('Multiple triggers', () => {
    const TwoTriggerExample = (props: IDatePickerRangeProps) => (
      <DatePickerRange {...props}>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <DatePickerRange.Start>
            <input data-test-id="start" />
          </DatePickerRange.Start>
          <DatePickerRange.Trigger data-test-id="start-trigger" />
          <DatePickerRange.End>
            <input data-test-id="end" />
          </DatePickerRange.End>
          <DatePickerRange.Trigger data-test-id="end-trigger" />
          <DatePickerRange.Dialog>
            <DatePickerRange.Calendar />
          </DatePickerRange.Dialog>
        </div>
      </DatePickerRange>
    );

    it('stays open when focus moves directly between two Trigger buttons', async () => {
      const { getByRole, getByTestId } = render(<TwoTriggerExample />);

      await user.click(getByTestId('end-trigger'));

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');

      // Moves focus directly (no click), so Trigger's own unconditional
      // open-on-click can't mask a tracking bug in the blur handler itself.
      act(() => {
        getByTestId('start-trigger').focus();
      });

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
    });
  });

  describe('RTL', () => {
    it('applies LTR classes by default', () => {
      const { getByRole } = render(<Example />);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-rtl', 'false');
    });

    it('applies RTL classes if provided', () => {
      const { getByRole } = renderRtl(<Example />);

      expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-rtl', 'true');
    });
  });

  describe('appendToNode', () => {
    it('portals as expected', () => {
      const { container, rerender } = render(<Example />);
      expect(within(container).queryByRole('dialog', { hidden: true })).not.toBeNull();

      const node = document.createElement('div');

      document.body.appendChild(node);
      rerender(<Example dialogProps={{ appendToNode: node }} />);

      expect(within(container).queryByRole('dialog', { hidden: true })).toBeNull();
      expect(within(node).queryByRole('dialog', { hidden: true })).not.toBeNull();
    });
  });

  describe('default anchor', () => {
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

    it("anchors to Start's group, not the input inside it, when Start is in a StartGroup", async () => {
      const { getByRole, getByTestId } = render(
        <DatePickerRange>
          <DatePickerRange.StartGroup data-test-id="start-group">
            <DatePickerRange.Start>
              <input data-test-id="start" />
            </DatePickerRange.Start>
            <DatePickerRange.Trigger data-test-id="trigger" />
          </DatePickerRange.StartGroup>
          <DatePickerRange.End>
            <input data-test-id="end" />
          </DatePickerRange.End>
          <DatePickerRange.Dialog>
            <DatePickerRange.Calendar />
          </DatePickerRange.Dialog>
        </DatePickerRange>
      );

      mockRect(getByTestId('start-group'), 120);
      mockRect(getByTestId('start'), 160);

      await user.click(getByTestId('trigger'));

      await waitFor(() => {
        const match = getByRole('dialog', { hidden: true }).style.transform.match(
          /translate\((?<x>[-\d.]+)px/u
        );

        expect(match ? parseFloat(match.groups!.x) : NaN).toBe(120);
      });
    });

    describe('inside a FieldsWrapper', () => {
      /** Stacked fields: the wrapper spans both groups and starts left of them. */
      const mockBox = (element: HTMLElement, { left, top, bottom }: Record<string, number>) => {
        element.getBoundingClientRect = jest.fn(
          () =>
            ({
              width: 100,
              height: bottom - top,
              top,
              left,
              bottom,
              right: left + 100,
              x: left,
              y: top
            }) as DOMRect
        );
      };

      /**
       * Only `x` tells the anchors apart: jsdom has no viewport height, so `flip()` always
       * places the dialog above its anchor and `y` is the anchor's top.
       */
      const getTranslateX = (dialog: HTMLElement) => {
        const match = dialog.style.transform.match(/translate\((?<x>[-\d.]+)px/u);

        return match ? parseFloat(match.groups!.x) : NaN;
      };

      const WrappedExample = ({
        hasFieldsWrapper = true,
        isEdgeToEdge,
        dialogProps
      }: {
        hasFieldsWrapper?: boolean;
        isEdgeToEdge?: boolean;
        dialogProps?: Partial<ComponentProps<typeof Dialog>>;
      }) => {
        const fields = (
          <>
            <DatePickerRange.StartGroup data-test-id="start-group">
              <DatePickerRange.Start>
                <input data-test-id="start" />
              </DatePickerRange.Start>
              <DatePickerRange.Trigger data-test-id="start-trigger" />
            </DatePickerRange.StartGroup>
            <DatePickerRange.EndGroup data-test-id="end-group">
              <DatePickerRange.End>
                <input data-test-id="end" />
              </DatePickerRange.End>
              <DatePickerRange.Trigger data-test-id="end-trigger" />
            </DatePickerRange.EndGroup>
          </>
        );

        return (
          <DatePickerRange>
            {hasFieldsWrapper ? (
              <DatePickerRange.FieldsWrapper
                data-test-id="fields-wrapper"
                isEdgeToEdge={isEdgeToEdge}
              >
                {fields}
              </DatePickerRange.FieldsWrapper>
            ) : (
              fields
            )}
            <DatePickerRange.Dialog {...dialogProps}>
              <DatePickerRange.Calendar />
            </DatePickerRange.Dialog>
          </DatePickerRange>
        );
      };

      const mockStackedLayout = (getByTestId: (id: string) => HTMLElement) => {
        mockBox(getByTestId('fields-wrapper'), { left: 40, top: 100, bottom: 160 });
        mockBox(getByTestId('start-group'), { left: 120, top: 100, bottom: 110 });
        mockBox(getByTestId('end-group'), { left: 120, top: 130, bottom: 140 });
      };

      it.each([
        { field: 'start', trigger: 'start-trigger' },
        { field: 'end', trigger: 'end-trigger' }
      ] as const)(
        "anchors to the FieldsWrapper, not Start's group, when $field's Trigger opens the dialog",
        async ({ trigger }) => {
          const { getByRole, getByTestId } = render(<WrappedExample />);

          mockStackedLayout(getByTestId);

          await user.click(getByTestId(trigger));

          await waitFor(() => {
            expect(getTranslateX(getByRole('dialog', { hidden: true }))).toBe(40);
          });
        }
      );

      it.each(['start', 'end'] as const)(
        'anchors to the FieldsWrapper when clicking %s opens the dialog',
        async field => {
          const { getByRole, getByTestId } = render(<WrappedExample />);

          mockStackedLayout(getByTestId);

          await user.click(getByTestId(field));

          await waitFor(() => {
            expect(getTranslateX(getByRole('dialog', { hidden: true }))).toBe(40);
          });
        }
      );

      it('anchors to the FieldsWrapper with isEdgeToEdge too', async () => {
        const { getByRole, getByTestId } = render(<WrappedExample isEdgeToEdge />);

        mockStackedLayout(getByTestId);

        await user.click(getByTestId('end-trigger'));

        await waitFor(() => {
          expect(getTranslateX(getByRole('dialog', { hidden: true }))).toBe(40);
        });
      });

      it("falls back to Start's group once the FieldsWrapper is removed", async () => {
        const { getByRole, getByTestId, rerender } = render(<WrappedExample />);

        rerender(<WrappedExample hasFieldsWrapper={false} />);

        mockBox(getByTestId('start-group'), { left: 120, top: 100, bottom: 110 });
        mockBox(getByTestId('end-group'), { left: 120, top: 130, bottom: 140 });

        await user.click(getByTestId('end-trigger'));

        await waitFor(() => {
          expect(getTranslateX(getByRole('dialog', { hidden: true }))).toBe(120);
        });
      });

      it('lets a referenceElement override the FieldsWrapper', async () => {
        const referenceElement = document.createElement('div');

        document.body.appendChild(referenceElement);
        mockBox(referenceElement, { left: 500, top: 500, bottom: 510 });

        const { getByRole, getByTestId } = render(
          <WrappedExample dialogProps={{ referenceElement }} />
        );

        mockStackedLayout(getByTestId);

        await user.click(getByTestId('end-trigger'));

        await waitFor(() => {
          expect(getTranslateX(getByRole('dialog', { hidden: true }))).toBe(500);
        });

        document.body.removeChild(referenceElement);
      });
    });
  });

  describe('referenceElement override', () => {
    let customReferenceElement: HTMLButtonElement;

    beforeEach(() => {
      customReferenceElement = document.createElement('button');
      document.body.appendChild(customReferenceElement);
      customReferenceElement.getBoundingClientRect = jest.fn(
        () =>
          ({
            width: 10,
            height: 10,
            top: 500,
            left: 500,
            bottom: 510,
            right: 510,
            x: 500,
            y: 500
          }) as DOMRect
      );
    });

    afterEach(() => {
      document.body.removeChild(customReferenceElement);
    });

    it('anchors to a consumer-provided referenceElement instead of the default Start/End/Trigger chain', async () => {
      const {
        getByTestId: getByDefaultTestId,
        getByRole: getByDefaultRole,
        unmount
      } = render(<Example />);

      await user.click(getByDefaultTestId('trigger'));

      const defaultTransform = getByDefaultRole('dialog', { hidden: true }).style.transform;

      unmount();

      const { getByTestId: getByOverrideTestId, getByRole: getByOverrideRole } = render(
        <Example dialogProps={{ referenceElement: customReferenceElement }} />
      );

      await user.click(getByOverrideTestId('trigger'));

      await waitFor(() => {
        expect(getByOverrideRole('dialog', { hidden: true }).style.transform).not.toBe(
          defaultTransform
        );
      });
    });

    it('falls back to the default Start/End/Trigger chain when referenceElement is undefined', async () => {
      const {
        getByTestId: getByDefaultTestId,
        getByRole: getByDefaultRole,
        unmount
      } = render(<Example />);

      await user.click(getByDefaultTestId('trigger'));

      const defaultTransform = getByDefaultRole('dialog', { hidden: true }).style.transform;

      unmount();

      const { getByTestId: getByExplicitTestId, getByRole: getByExplicitRole } = render(
        <Example dialogProps={{ referenceElement: undefined }} />
      );

      await user.click(getByExplicitTestId('trigger'));

      await waitFor(() => {
        expect(getByExplicitRole('dialog', { hidden: true }).style.transform).toBe(
          defaultTransform
        );
      });
    });
  });

  describe('viewport overflow', () => {
    let referenceElement: HTMLButtonElement;

    beforeEach(() => {
      Object.defineProperty(document.documentElement, 'clientWidth', {
        configurable: true,
        value: 300
      });
      Object.defineProperty(document.documentElement, 'clientHeight', {
        configurable: true,
        value: 800
      });

      referenceElement = document.createElement('button');
      document.body.appendChild(referenceElement);
      referenceElement.getBoundingClientRect = jest.fn(
        () =>
          ({
            width: 10,
            height: 10,
            top: 100,
            left: 250,
            bottom: 110,
            right: 260,
            x: 250,
            y: 100
          }) as DOMRect
      );
    });

    afterEach(() => {
      document.body.removeChild(referenceElement);
      delete (document.documentElement as { clientWidth?: number }).clientWidth;
      delete (document.documentElement as { clientHeight?: number }).clientHeight;
    });

    it('constrains its own max size to the available viewport space, in LTR', async () => {
      const { getByRole, getByTestId } = render(<Example dialogProps={{ referenceElement }} />);

      const dialog = getByRole('dialog', { hidden: true });

      await user.click(getByTestId('trigger'));

      await waitFor(() => {
        const maxWidth = parseFloat(dialog.style.maxWidth);

        expect(maxWidth).not.toBeNaN();
        expect(maxWidth).toBeLessThanOrEqual(300);
      });
    });

    it('constrains its own max size to the available viewport space, in RTL', async () => {
      const { getByRole, getByTestId } = renderRtl(<Example dialogProps={{ referenceElement }} />);

      const dialog = getByRole('dialog', { hidden: true });

      await user.click(getByTestId('trigger'));

      await waitFor(() => {
        const maxWidth = parseFloat(dialog.style.maxWidth);

        expect(maxWidth).not.toBeNaN();
        expect(maxWidth).toBeLessThanOrEqual(300);
      });
    });

    it('does not move the dialog away from its reference element, unlike shift()', async () => {
      const { getByRole, getByTestId } = render(<Example dialogProps={{ referenceElement }} />);

      const dialog = getByRole('dialog', { hidden: true });

      await user.click(getByTestId('trigger'));

      await waitFor(() => {
        const match = dialog.style.transform.match(/translate\((?<x>[-\d.]+)px/u);
        const x = match ? parseFloat(match.groups!.x) : NaN;

        expect(x).not.toBeNaN();
        expect(x).toBe(250);
      });
    });

    it("does not clip its own overflow, so it never hides StyledMenu's box-shadow or fights the open animation's transform - StyledRangeCalendar's own overflow: auto is the actual scroll container", async () => {
      const { getByRole, container, getByTestId } = render(
        <Example dialogProps={{ referenceElement }} />
      );

      const dialog = getByRole('dialog', { hidden: true });

      await user.click(getByTestId('trigger'));

      await waitFor(() => {
        expect(dialog.style.maxWidth).not.toBe('');
        expect(dialog.style.overflow).not.toBe('hidden');

        const calendar = container.querySelector<HTMLElement>(
          "[data-garden-id='datepickers.range_calendar']"
        );

        expect(calendar && window.getComputedStyle(calendar).overflow).toBe('auto');
      });
    });

    it("also caps StyledMenu (the wrapper's inline-block child) to its parent's now-constrained width, so the constraint actually reaches the calendar instead of StyledMenu shrink-to-fitting past it", async () => {
      const { container, getByTestId } = render(<Example dialogProps={{ referenceElement }} />);

      await user.click(getByTestId('trigger'));

      await waitFor(() => {
        const menu = container.querySelector<HTMLElement>("[data-garden-id='datepickers.menu']");

        expect(menu?.style.maxWidth).toBe('100%');
        expect(menu?.style.maxHeight).toBe('100%');
      });
    });

    it('leaves a gap between the dialog and the viewport edge, instead of touching it exactly', async () => {
      const { getByRole, getByTestId } = render(<Example dialogProps={{ referenceElement }} />);

      const dialog = getByRole('dialog', { hidden: true });

      await user.click(getByTestId('trigger'));

      await waitFor(() => {
        const maxWidth = parseFloat(dialog.style.maxWidth);
        const edgeToEdgeWidth = 300 - 250;

        expect(maxWidth).not.toBeNaN();
        expect(maxWidth).toBeLessThan(edgeToEdgeWidth);
      });
    });

    it('uses a smaller gap when compact, leaving more available space than the default spacing', async () => {
      const {
        getByTestId: getByDefaultTestId,
        getByRole: getByDefaultRole,
        unmount
      } = render(<Example dialogProps={{ referenceElement }} />);

      await user.click(getByDefaultTestId('trigger'));

      let defaultMaxWidth: number;

      await waitFor(() => {
        defaultMaxWidth = parseFloat(getByDefaultRole('dialog', { hidden: true }).style.maxWidth);
        expect(defaultMaxWidth).not.toBeNaN();
      });

      unmount();

      const { getByTestId: getByCompactTestId, getByRole: getByCompactRole } = render(
        <Example isCompact dialogProps={{ referenceElement }} />
      );

      await user.click(getByCompactTestId('trigger'));

      await waitFor(() => {
        const compactMaxWidth = parseFloat(
          getByCompactRole('dialog', { hidden: true }).style.maxWidth
        );

        expect(compactMaxWidth).not.toBeNaN();
        expect(compactMaxWidth).toBeGreaterThan(defaultMaxWidth);
      });
    });
  });
});
