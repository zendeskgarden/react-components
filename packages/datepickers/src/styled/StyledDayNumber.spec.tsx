/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React from 'react';
import { DEFAULT_THEME, PALETTE, getColor } from '@zendeskgarden/react-theming';
import { ThemeProvider } from 'styled-components';
import { getRenderFn, render } from 'garden-test-utils';
import { StyledDayCell } from './StyledDayCell';
import { StyledDayNumber } from './StyledDayNumber';
import { StyledCalendarTable } from './StyledCalendarTable';

const FOCUS_SELECTOR = `${StyledDayCell}:focus-visible &`;

describe('StyledDayNumber', () => {
  it('renders as a plain div with no interactive role or tabIndex of its own', () => {
    const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

    expect(container.firstChild!.nodeName).toBe('DIV');
    expect(container.firstChild).not.toHaveAttribute('role');
    expect(container.firstChild).not.toHaveAttribute('tabindex');
  });

  it('is a 40px circle by default', () => {
    const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

    expect(container.firstChild).toHaveStyleRule('width', '40px');
    expect(container.firstChild).toHaveStyleRule('height', '40px');
    expect(container.firstChild).toHaveStyleRule('border-radius', '50%');
  });

  it('is a 32px circle when compact', () => {
    const { container } = render(<StyledDayNumber $isCompact>5</StyledDayNumber>);

    expect(container.firstChild).toHaveStyleRule('width', '32px');
    expect(container.firstChild).toHaveStyleRule('height', '32px');
  });

  it('is bold when the enclosing cell is aria-current="date"', () => {
    const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

    expect(container.firstChild).toHaveStyleRule(
      'font-weight',
      String(DEFAULT_THEME.fontWeights.semibold),
      {
        modifier: `${StyledDayCell}[aria-current='date'] &`
      }
    );
  });

  it.each<{ mode: 'light' | 'dark'; color: string }>([
    { mode: 'light', color: PALETTE.grey[700] },
    { mode: 'dark', color: PALETTE.grey[500] }
  ])('dims $mode mode foreground color for previous-month days', ({ mode, color }) => {
    const { container } = getRenderFn(mode)(
      <StyledDayNumber $isCompact={false} $isPreviousMonth>
        30
      </StyledDayNumber>
    );

    expect(container.firstChild).toHaveStyleRule('color', color, { modifier: '&&' });
  });

  it('does not dim the foreground color for the current month', () => {
    const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

    expect(container.firstChild).not.toHaveStyleRule('color', PALETTE.grey[700]);
  });

  it.each<{ mode: 'light' | 'dark'; color: string }>([
    { mode: 'light', color: PALETTE.blue[700] },
    { mode: 'dark', color: PALETTE.blue[600] }
  ])(
    'shows a primary $mode mode foreground for current-month days by default',
    ({ mode, color }) => {
      const { container } = getRenderFn(mode)(
        <StyledDayNumber $isCompact={false}>5</StyledDayNumber>
      );

      expect(container.firstChild).toHaveStyleRule('color', color, {
        modifier: `${StyledDayCell}:not([aria-current='date']) &`
      });
    }
  );

  it.each<{ mode: 'light' | 'dark'; background: string; color: string }>([
    { mode: 'light', background: 'rgba(31,115,183,0.08)', color: '#13456d' },
    { mode: 'dark', background: 'rgba(38,148,214,0.08)', color: '#66a0cd' }
  ])(
    'shows a tinted background and a darkened foreground when the enclosing cell is hovered and not selected, outside a read-only grid',
    ({ mode, background, color }) => {
      const { container } = getRenderFn(mode)(
        <StyledDayNumber $isCompact={false}>5</StyledDayNumber>
      );

      expect(container.firstChild).toHaveStyleRule('background-color', background, {
        modifier: `${StyledCalendarTable}:not([aria-readonly='true']) ${StyledDayCell}[aria-selected='false']:not([aria-disabled='true']):hover &`
      });
      expect(container.firstChild).toHaveStyleRule('color', color, {
        modifier: `${StyledCalendarTable}:not([aria-readonly='true']) ${StyledDayCell}[aria-selected='false']:not([aria-disabled='true']):not([aria-current='date']):hover &`
      });
      expect(container.firstChild).not.toHaveStyleRule('background-color', background, {
        modifier: `${StyledDayCell}[aria-selected='false']:not([aria-disabled='true']):hover &`
      });
    }
  );

  /* Like `Button`, keyboard focus adds only the focus ring. A highlighted `DatePickerRange` day keeps showing its highlight, which sits behind the day number. */
  it('keeps its resting background and foreground when the enclosing cell is keyboard-focused', () => {
    const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

    const modifier = `${StyledDayCell}[aria-selected='false']:not([aria-disabled='true']):focus-visible &`;

    expect(container.firstChild).not.toHaveStyleRule('background-color', expect.anything(), {
      modifier
    });
    expect(container.firstChild).not.toHaveStyleRule('color', expect.anything(), { modifier });
  });

  it.each<{ mode: 'light' | 'dark'; background: string; color: string }>([
    { mode: 'light', background: 'rgba(31,115,183,0.16)', color: '#0f3655' },
    { mode: 'dark', background: 'rgba(38,148,214,0.16)', color: '#93bcdc' }
  ])(
    'shows a stronger tinted background and an even darker foreground when the enclosing cell is pressed and not selected, outside a read-only grid',
    ({ mode, background, color }) => {
      const { container } = getRenderFn(mode)(
        <StyledDayNumber $isCompact={false}>5</StyledDayNumber>
      );

      expect(container.firstChild).toHaveStyleRule('background-color', background, {
        modifier: `${StyledCalendarTable}:not([aria-readonly='true']) ${StyledDayCell}[aria-selected='false']:not([aria-disabled='true']):active &`
      });
      expect(container.firstChild).toHaveStyleRule('color', color, {
        modifier: `${StyledCalendarTable}:not([aria-readonly='true']) ${StyledDayCell}[aria-selected='false']:not([aria-disabled='true']):not([aria-current='date']):active &`
      });
    }
  );

  it.each<{ mode: 'light' | 'dark'; background: string; color: string }>([
    { mode: 'light', background: '#1f73b7', color: '#fff' },
    { mode: 'dark', background: '#2694d6', color: '#151a1e' }
  ])(
    'shows a solid $mode mode background when the enclosing cell is selected, regardless of hover/focus state',
    ({ mode, background, color }) => {
      const { container } = getRenderFn(mode)(
        <StyledDayNumber $isCompact={false}>5</StyledDayNumber>
      );

      expect(container.firstChild).toHaveStyleRule('background-color', background, {
        modifier: `${StyledDayCell}[aria-selected='true'] &`
      });
      expect(container.firstChild).toHaveStyleRule('color', color, {
        modifier: `${StyledDayCell}[aria-selected='true'] &`
      });
    }
  );

  it('shows a default cursor within a read-only grid', () => {
    const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

    expect(container.firstChild).toHaveStyleRule('cursor', 'default', {
      modifier: `${StyledCalendarTable}[aria-readonly='true'] &`
    });
  });

  it('shows a pointer cursor by default', () => {
    const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

    expect(container.firstChild).toHaveStyleRule('cursor', 'pointer');
  });

  it('draws the themed focus ring on itself, scoped to the enclosing cell being keyboard-focused', () => {
    const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

    expect(container.firstChild).toHaveStyleRule(
      'box-shadow',
      expect.stringContaining(`${DEFAULT_THEME.shadowWidths.md} ${PALETTE.blue[700]}`),
      { modifier: FOCUS_SELECTOR }
    );
    expect(container.firstChild).toHaveStyleRule(
      'outline',
      expect.stringContaining('2px solid transparent'),
      { modifier: FOCUS_SELECTOR }
    );
  });

  it('transitions its background-color and foreground color like the default Button, so state changes are not harsh', () => {
    const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

    expect(container.firstChild).toHaveStyleRule(
      'transition',
      expect.stringContaining('background-color 0.25s ease-in-out')
    );
    expect(container.firstChild).toHaveStyleRule(
      'transition',
      expect.stringContaining('color 0.25s ease-in-out')
    );
    expect(container.firstChild).toHaveStyleRule(
      'transition',
      expect.stringContaining('box-shadow 0.1s ease-in-out')
    );
  });

  it('shortens the transition while pressed, matching the default Button', () => {
    const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);
    const modifier = `${StyledCalendarTable}:not([aria-readonly='true']) ${StyledDayCell}[aria-selected='false']:not([aria-disabled='true']):active &`;

    expect(container.firstChild).toHaveStyleRule(
      'transition',
      expect.stringContaining('background-color 0.1s ease-in-out'),
      { modifier }
    );
    expect(container.firstChild).toHaveStyleRule(
      'transition',
      expect.stringContaining('color 0.1s ease-in-out'),
      { modifier }
    );
  });

  describe('when the enclosing cell is aria-current="date"', () => {
    /* As in v9, today keeps its own foreground while hovered or pressed, rather than turning blue like other days. */
    it.each<{ state: string; modifier: string }>([
      {
        state: 'hovered',
        modifier: `${StyledCalendarTable}:not([aria-readonly='true']) ${StyledDayCell}[aria-selected='false']:not([aria-disabled='true']):hover &`
      },
      {
        state: 'pressed',
        modifier: `${StyledCalendarTable}:not([aria-readonly='true']) ${StyledDayCell}[aria-selected='false']:not([aria-disabled='true']):active &`
      }
    ])('keeps its own foreground color when $state', ({ modifier }) => {
      const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

      expect(container.firstChild).toHaveStyleRule('background-color', expect.anything(), {
        modifier
      });
      expect(container.firstChild).not.toHaveStyleRule('color', expect.anything(), { modifier });
    });
  });

  describe('when the enclosing cell is aria-disabled', () => {
    const foreground = getColor({ theme: DEFAULT_THEME, variable: 'foreground.disabled' });

    it('shows a default cursor, whether or not it is selected', () => {
      const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

      expect(container.firstChild).toHaveStyleRule('cursor', 'default', {
        modifier: `${StyledDayCell}[aria-disabled='true'] &`
      });
    });

    it('dims the foreground color when it is not selected', () => {
      const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

      expect(container.firstChild).toHaveStyleRule('color', foreground, {
        modifier: `${StyledDayCell}[aria-disabled='true']:not([aria-selected='true']) &`
      });
    });

    it('keeps the primary foreground color when it is within the selected range', () => {
      const { container } = render(
        <StyledDayNumber $isCompact={false} $isInRange>
          5
        </StyledDayNumber>
      );

      expect(container.firstChild).not.toHaveStyleRule('color', foreground, {
        modifier: `${StyledDayCell}[aria-disabled='true']:not([aria-selected='true']) &`
      });
    });

    it('keeps the selected foreground color when it is selected', () => {
      const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

      expect(container.firstChild).not.toHaveStyleRule('color', foreground, {
        modifier: `${StyledDayCell}[aria-disabled='true'] &`
      });
    });

    it('keeps the selected background on hover when it is selected', () => {
      const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

      expect(container.firstChild).not.toHaveStyleRule('background-color', 'transparent', {
        modifier: `${StyledDayCell}[aria-disabled='true']:hover &`
      });
    });
  });

  describe('`data-garden-id` attribute', () => {
    it('has the correct `data-garden-id`', () => {
      const { container } = render(<StyledDayNumber $isCompact={false}>5</StyledDayNumber>);

      expect(container.firstChild).toHaveAttribute('data-garden-id', 'datepickers.day');
    });

    it('applies a theme override for `datepickers.day`', () => {
      const { container } = render(
        <ThemeProvider
          theme={{ ...DEFAULT_THEME, components: { 'datepickers.day': 'outline: 1px solid red;' } }}
        >
          <StyledDayNumber $isCompact={false}>5</StyledDayNumber>
        </ThemeProvider>
      );

      expect(container.firstChild).toHaveStyleRule('outline', '1px solid red');
    });
  });
});
