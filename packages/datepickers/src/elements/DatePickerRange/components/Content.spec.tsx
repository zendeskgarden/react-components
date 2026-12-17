/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React from 'react';
import { render } from 'garden-test-utils';
import { DatePickerRange } from '../DatePickerRange';

describe('DatePickerRange.Content', () => {
  const renderContent = (props: React.ComponentProps<typeof DatePickerRange.Content> = {}) =>
    render(
      <DatePickerRange>
        <DatePickerRange.Content data-test-id="content" {...props}>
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
        </DatePickerRange.Content>
      </DatePickerRange>
    );

  it('renders a themeable div with no role, since StartGroup and EndGroup carry the semantics', () => {
    const { getByTestId } = renderContent();
    const content = getByTestId('content');

    expect(content.nodeName).toBe('DIV');
    expect(content).toHaveAttribute('data-garden-id', 'datepickers.range_content');
    expect(content).not.toHaveAttribute('role');
  });

  it("creates its own stacking context, so the joined groups' z-index levels stay inside it", () => {
    const { getByTestId } = renderContent();

    expect(getByTestId('content')).toHaveStyleRule('isolation', 'isolate');
  });

  it('does not change layout or positioning, leaving those to the consumer', () => {
    const { getByTestId } = renderContent();
    const content = getByTestId('content');

    expect(content).not.toHaveStyleRule('display', expect.any(String));
    expect(content).not.toHaveStyleRule('position', expect.any(String));
    expect(content).not.toHaveStyleRule('z-index', expect.any(String));
  });

  it('joins StartGroup and EndGroup when isEdgeToEdge is set', () => {
    const { getByTestId } = renderContent({ isEdgeToEdge: true });

    expect(getByTestId('start-group')).toHaveStyleRule('border-start-end-radius', '0', {
      modifier: '&&'
    });
    expect(getByTestId('end-group')).toHaveStyleRule('border-start-start-radius', '0', {
      modifier: '&&'
    });
  });

  it('does not join StartGroup and EndGroup by default', () => {
    const { getByTestId } = renderContent();

    expect(getByTestId('start-group')).not.toHaveStyleRule('border-start-end-radius', '0', {
      modifier: '&&'
    });
    expect(getByTestId('end-group')).not.toHaveStyleRule('border-start-start-radius', '0', {
      modifier: '&&'
    });
  });

  it('passes other attributes through to its div', () => {
    const { getByTestId } = renderContent({ className: 'custom', id: 'range-content' });
    const content = getByTestId('content');

    expect(content).toHaveClass('custom');
    expect(content).toHaveAttribute('id', 'range-content');
  });

  it('forwards a ref to its own DOM node', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { getByTestId } = renderContent({ ref });

    expect(ref.current).toBe(getByTestId('content'));
  });
});
