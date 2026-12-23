/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React from 'react';
import { render } from 'garden-test-utils';
import { DatePickerRange } from '../DatePickerRange';

describe('DatePickerRange.FieldsWrapper', () => {
  const renderFieldsWrapper = (
    props: React.ComponentProps<typeof DatePickerRange.FieldsWrapper> = {}
  ) =>
    render(
      <DatePickerRange>
        <DatePickerRange.FieldsWrapper data-test-id="fields-wrapper" {...props}>
          <DatePickerRange.StartGroup data-test-id="start-group">
            <DatePickerRange.Start>
              <input />
            </DatePickerRange.Start>
          </DatePickerRange.StartGroup>
          <DatePickerRange.EndGroup data-test-id="end-group">
            <DatePickerRange.End>
              <input />
            </DatePickerRange.End>
          </DatePickerRange.EndGroup>
        </DatePickerRange.FieldsWrapper>
      </DatePickerRange>
    );

  it('renders a themeable div with no role, since StartGroup and EndGroup carry the semantics', () => {
    const { getByTestId } = renderFieldsWrapper();
    const fieldsWrapper = getByTestId('fields-wrapper');

    expect(fieldsWrapper.nodeName).toBe('DIV');
    expect(fieldsWrapper).toHaveAttribute('data-garden-id', 'datepickers.range_fields_wrapper');
    expect(fieldsWrapper).not.toHaveAttribute('role');
  });

  it("creates its own stacking context when isEdgeToEdge is set, so the joined groups' z-index levels stay inside it", () => {
    const { getByTestId } = renderFieldsWrapper({ isEdgeToEdge: true });

    expect(getByTestId('fields-wrapper')).toHaveStyleRule('isolation', 'isolate');
  });

  it("creates no stacking context by default, since unjoined groups set no z-index, leaving the consumer's stacking order alone", () => {
    const { getByTestId } = renderFieldsWrapper();

    expect(getByTestId('fields-wrapper')).not.toHaveStyleRule('isolation', expect.any(String));
  });

  it('does not change layout or positioning, leaving those to the consumer', () => {
    const { getByTestId } = renderFieldsWrapper();
    const fieldsWrapper = getByTestId('fields-wrapper');

    expect(fieldsWrapper).not.toHaveStyleRule('display', expect.any(String));
    expect(fieldsWrapper).not.toHaveStyleRule('position', expect.any(String));
    expect(fieldsWrapper).not.toHaveStyleRule('z-index', expect.any(String));
  });

  it('joins StartGroup and EndGroup when isEdgeToEdge is set', () => {
    const { getByTestId } = renderFieldsWrapper({ isEdgeToEdge: true });

    expect(getByTestId('start-group')).toHaveStyleRule('border-start-end-radius', '0', {
      modifier: '&&'
    });
    expect(getByTestId('end-group')).toHaveStyleRule('border-start-start-radius', '0', {
      modifier: '&&'
    });
  });

  it('does not join StartGroup and EndGroup by default', () => {
    const { getByTestId } = renderFieldsWrapper();

    expect(getByTestId('start-group')).not.toHaveStyleRule('border-start-end-radius', '0', {
      modifier: '&&'
    });
    expect(getByTestId('end-group')).not.toHaveStyleRule('border-start-start-radius', '0', {
      modifier: '&&'
    });
  });

  it('passes other attributes through to its div', () => {
    const { getByTestId } = renderFieldsWrapper({
      className: 'custom',
      id: 'range-fields-wrapper'
    });
    const fieldsWrapper = getByTestId('fields-wrapper');

    expect(fieldsWrapper).toHaveClass('custom');
    expect(fieldsWrapper).toHaveAttribute('id', 'range-fields-wrapper');
  });

  it('forwards a ref to its own DOM node', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { getByTestId } = renderFieldsWrapper({ ref });

    expect(ref.current).toBe(getByTestId('fields-wrapper'));
  });
});
