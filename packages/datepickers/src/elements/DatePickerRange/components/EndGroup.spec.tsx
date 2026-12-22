/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React from 'react';
import userEvent from '@testing-library/user-event';
import { fireEvent, render } from 'garden-test-utils';
import { DEFAULT_THEME } from '@zendeskgarden/react-theming';
import { Input } from '@zendeskgarden/react-forms';
import { DatePickerRange } from '../DatePickerRange';

jest.useFakeTimers();

describe('DatePickerRange.EndGroup', () => {
  const user = userEvent.setup({ delay: null });

  const renderInFieldsWrapper = ({
    isEdgeToEdge,
    start = {},
    end = {}
  }: {
    isEdgeToEdge?: boolean;
    start?: React.ComponentProps<typeof Input>;
    end?: React.ComponentProps<typeof Input>;
  } = {}) =>
    render(
      <DatePickerRange>
        <DatePickerRange.FieldsWrapper isEdgeToEdge={isEdgeToEdge}>
          <DatePickerRange.StartGroup data-test-id="start-group">
            <DatePickerRange.Start>
              <Input {...start} />
            </DatePickerRange.Start>
          </DatePickerRange.StartGroup>
          <DatePickerRange.EndGroup data-test-id="end-group">
            <DatePickerRange.End>
              <Input {...end} />
            </DatePickerRange.End>
          </DatePickerRange.EndGroup>
        </DatePickerRange.FieldsWrapper>
      </DatePickerRange>
    );

  const renderOutsideFieldsWrapper = () =>
    render(
      <DatePickerRange>
        <DatePickerRange.StartGroup data-test-id="start-group">
          <DatePickerRange.Start>
            <Input />
          </DatePickerRange.Start>
        </DatePickerRange.StartGroup>
        <DatePickerRange.EndGroup data-test-id="end-group">
          <DatePickerRange.End>
            <Input />
          </DatePickerRange.End>
        </DatePickerRange.EndGroup>
      </DatePickerRange>
    );

  it('focuses the end input when its own wrapper is clicked, not just the input itself', () => {
    const { container, getByTestId } = render(
      <DatePickerRange>
        <DatePickerRange.Start>
          <input data-test-id="start" />
        </DatePickerRange.Start>
        <DatePickerRange.EndGroup>
          <DatePickerRange.End>
            <input data-test-id="end" />
          </DatePickerRange.End>
          <DatePickerRange.Trigger toggleCalendarLabel="Choose end date" />
        </DatePickerRange.EndGroup>
      </DatePickerRange>
    );

    const group = container.querySelector("[data-garden-id='forms.input_group']");

    fireEvent.click(group!);

    expect(getByTestId('end')).toHaveFocus();
  });

  it('also opens the dialog when clicked, if one is composed', async () => {
    const { getByRole, getByTestId } = render(
      <DatePickerRange>
        <DatePickerRange.Start>
          <input data-test-id="start" />
        </DatePickerRange.Start>
        <DatePickerRange.EndGroup data-test-id="end-group">
          <DatePickerRange.End>
            <input data-test-id="end" />
          </DatePickerRange.End>
          <DatePickerRange.Trigger toggleCalendarLabel="Choose end date" />
        </DatePickerRange.EndGroup>
        <DatePickerRange.Dialog>
          <DatePickerRange.Calendar />
        </DatePickerRange.Dialog>
      </DatePickerRange>
    );

    await user.click(getByTestId('end-group'));

    expect(getByRole('dialog', { hidden: true })).toHaveAttribute('data-test-open', 'true');
  });

  describe('when joined edge to edge in FieldsWrapper', () => {
    it('zeroes its leading corner radius, so it shares one border with the preceding StartGroup', () => {
      const { getByTestId } = renderInFieldsWrapper({ isEdgeToEdge: true });

      expect(getByTestId('end-group')).toHaveStyleRule('border-start-start-radius', '0', {
        modifier: '&&'
      });
      expect(getByTestId('end-group')).toHaveStyleRule('border-end-start-radius', '0', {
        modifier: '&&'
      });
    });

    it('overlaps the preceding StartGroup by one border width, so the two share a single visible border', () => {
      const { getByTestId } = renderInFieldsWrapper({ isEdgeToEdge: true });

      expect(getByTestId('end-group')).toHaveStyleRule(
        'margin-inline-start',
        `-${DEFAULT_THEME.borderWidths.sm}`,
        { modifier: '&&' }
      );
    });

    it("widens by that border width, so the overlap doesn't leave its Field's last pixel uncovered past the trailing edge", () => {
      const { getByTestId } = renderInFieldsWrapper({ isEdgeToEdge: true });

      expect(getByTestId('end-group')).toHaveStyleRule(
        'width',
        `calc(100% + ${DEFAULT_THEME.borderWidths.sm})`,
        { modifier: '&&' }
      );
    });

    it('declares its z-index once, from a level one above its validation level at rest, which each state changes', () => {
      const { getByTestId } = renderInFieldsWrapper({ isEdgeToEdge: true });

      expect(getByTestId('end-group')).toHaveStyleRule(
        '--zd-joined-group-z-index',
        'calc(var(--zd-input-group-validation-z-index, 0) + 1)',
        { modifier: '&&' }
      );
      expect(getByTestId('end-group')).toHaveStyleRule(
        'z-index',
        'var(--zd-joined-group-z-index)',
        {
          modifier: '&&'
        }
      );
    });

    it.each(['success', 'warning', 'error'] as const)(
      'sits above StartGroup at rest when only this field shows %s validation, so StartGroup does not cover its colored border',
      validation => {
        const { getByTestId } = renderInFieldsWrapper({ isEdgeToEdge: true, end: { validation } });

        expect(getByTestId('end-group')).toHaveStyleRule(
          '--zd-input-group-validation-z-index',
          '1'
        );
        expect(getByTestId('start-group')).not.toHaveStyleRule(
          '--zd-input-group-validation-z-index',
          expect.any(String)
        );
      }
    );

    it("keeps forms' own transition, leaving z-index out, so a focused group rises before its focus ring draws over a hovered neighbor", () => {
      const { getByTestId } = renderInFieldsWrapper({ isEdgeToEdge: true });
      const group = getByTestId('end-group');

      expect(group).not.toHaveStyleRule('transition', expect.anything(), { modifier: '&&' });
      expect(group).toHaveStyleRule('transition', expect.not.stringContaining('z-index'));
    });

    it.each(['border-color 0.25s ease-in-out', 'box-shadow 0.1s ease-in-out'])(
      "transitions %s, from forms' unified-group transition",
      transition => {
        const { getByTestId } = renderInFieldsWrapper({ isEdgeToEdge: true });

        expect(getByTestId('end-group')).toHaveStyleRule(
          'transition',
          expect.stringContaining(transition)
        );
      }
    );

    it('rises on hover above an abutting group, even a validated one, as InputGroup lifts a hovered item over a validated input', () => {
      const { getByTestId } = renderInFieldsWrapper({ isEdgeToEdge: true });

      expect(getByTestId('end-group')).toHaveStyleRule('--zd-joined-group-z-index', '3', {
        modifier: '&&:hover'
      });
    });

    it('rises above a hovered neighbor on focus-within, so a focused border is never re-covered by a merely-hovered one', () => {
      const { getByTestId } = renderInFieldsWrapper({ isEdgeToEdge: true });

      expect(getByTestId('end-group')).toHaveStyleRule('--zd-joined-group-z-index', '4', {
        modifier: '&&:focus-within'
      });
    });

    it('drops below an enabled StartGroup while disabled, even with validation or on hover, without going below 0, so an opaque Field background between it and FieldsWrapper cannot cover it', () => {
      const { getByTestId } = renderInFieldsWrapper({
        isEdgeToEdge: true,
        end: { validation: 'error', disabled: true }
      });

      expect(getByTestId('end-group')).toHaveStyleRule('--zd-joined-group-z-index', '0', {
        modifier: '&&:has(input:disabled)'
      });
    });
  });

  describe.each([
    ['outside FieldsWrapper', renderOutsideFieldsWrapper],
    ['in FieldsWrapper without isEdgeToEdge', () => renderInFieldsWrapper()]
  ])('when not joined (%s)', (_, renderUnjoined) => {
    it('applies no join overrides', () => {
      const { getByTestId } = renderUnjoined();
      const group = getByTestId('end-group');

      expect(group).not.toHaveStyleRule('border-start-start-radius', '0', { modifier: '&&' });
      expect(group).not.toHaveStyleRule('border-end-start-radius', '0', { modifier: '&&' });
      expect(group).not.toHaveStyleRule('margin-inline-start', expect.any(String), {
        modifier: '&&'
      });
    });

    it('sets no z-index, so it never needs a stacking context', () => {
      const { getByTestId } = renderUnjoined();
      const group = getByTestId('end-group');

      expect(group).not.toHaveStyleRule('z-index', expect.any(String), { modifier: '&&' });
      expect(group).not.toHaveStyleRule('transition', expect.any(String), { modifier: '&&' });

      ['&&:hover', '&&:focus-within', '&&:has(input:disabled)'].forEach(modifier => {
        expect(group).not.toHaveStyleRule('--zd-joined-group-z-index', expect.any(String), {
          modifier
        });
      });
    });
  });

  it('forwards a ref to its own DOM node', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { getByTestId } = render(
      <DatePickerRange>
        <DatePickerRange.Start>
          <input data-test-id="start" />
        </DatePickerRange.Start>
        <DatePickerRange.EndGroup ref={ref} data-test-id="end-group">
          <DatePickerRange.End>
            <input data-test-id="end" />
          </DatePickerRange.End>
        </DatePickerRange.EndGroup>
      </DatePickerRange>
    );

    expect(ref.current).toBe(getByTestId('end-group'));
  });
});
