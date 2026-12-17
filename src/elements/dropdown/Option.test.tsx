/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { userEvent } from '@testing-library/user-event';
import { HTMLAttributes, forwardRef, createRef } from 'react';
import { vi } from 'vitest';

import { render } from '../../test/render';
import PALETTE from '../../theming/elements/palette';
import { IOptionProps } from '../../types/elements';
import { StyledOption } from '../../views/dropdown/StyledOption';
import { Field } from '../form/Field';
import { Combobox } from './Combobox';

interface ITestOptionProps extends Partial<IOptionProps> {
  optionTestId?: string;
}

const TestOption = forwardRef<HTMLLIElement, ITestOptionProps>(
  ({ optionTestId = 'option', value = 'test', tagProps, children, ...props }, ref) => (
    <Field>
      <Combobox defaultExpanded isMultiselectable>
        <Combobox.Option
          data-test-id={optionTestId}
          tagProps={{ 'data-test-id': 'tag', ...tagProps } as HTMLAttributes<HTMLDivElement>}
          value={value}
          {...props}
          ref={ref}
        >
          {children}
        </Combobox.Option>
      </Combobox>
    </Field>
  )
);

TestOption.displayName = 'TestOption';

describe('Combobox.Option', () => {
  it('throws if rendered outside of a Combobox component', () => {
    const originalError = console.error;

    console.error = vi.fn();

    expect(() => {
      render(<Combobox.Option value="value" />);
    }).toThrow('Error: this component must be rendered within a <Combobox>.');

    console.error = originalError;
  });

  it('passes ref to underlying DOM element', () => {
    const ref = createRef<HTMLLIElement>();
    const { getByTestId } = render(<TestOption ref={ref} />);
    const option = getByTestId('option');

    expect(option).toBe(ref.current);
  });

  it('renders icon if provided', () => {
    const { getByTestId } = render(<TestOption icon={<svg data-test-id="icon" />} />);
    const icon = getByTestId('icon');

    expect(icon).not.toBeNull();
  });

  it('renders disabled icon styling', () => {
    const { getByTestId } = render(<TestOption isDisabled icon={<svg data-test-id="icon" />} />);
    const icon = getByTestId('icon');

    expect(icon).toHaveStyleRule('color', PALETTE.grey[600]);
  });

  it('renders danger icon styling', () => {
    const { getByTestId } = render(<TestOption type="danger" icon={<svg data-test-id="icon" />} />);
    const icon = getByTestId('icon');

    expect(icon).toHaveStyleRule('color', PALETTE.red[700]);
  });

  it('renders add icon styling', () => {
    const { getByTestId } = render(<TestOption type="add" icon={<svg data-test-id="icon" />} />);
    const icon = getByTestId('icon');

    expect(icon).toHaveStyleRule('color', PALETTE.blue[700]);
  });

  it('scrolls into view on activation', async () => {
    const user = userEvent.setup();
    const { getByTestId } = render(<TestOption />);
    const option = getByTestId('option');
    const scrollIntoView = vi.fn();

    option.scrollIntoView = scrollIntoView;

    await user.hover(option);

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' });
  });

  it('renders selected as expected', () => {
    const { getByTestId } = render(<TestOption isSelected />);
    const option = getByTestId('option');
    const tag = getByTestId('tag');

    expect(option).toHaveAttribute('aria-selected', 'true');
    expect(option.firstChild).toHaveStyleRule('opacity', '1', {
      modifier: `${StyledOption}[aria-selected='true']>&`
    });
    expect(tag).toHaveAttribute('tabindex', '0');
  });

  it('renders disabled as expected', () => {
    const { getByTestId } = render(<TestOption isDisabled isSelected />);
    const option = getByTestId('option');
    const tag = getByTestId('tag');

    expect(option).toHaveAttribute('aria-disabled', 'true');
    expect(option).toHaveStyleRule('color', PALETTE.grey[600], {
      modifier: '[aria-disabled="true"]'
    });
    expect(tag).not.toHaveAttribute('tabindex');
  });

  it('renders hidden as expected', () => {
    const { getByTestId } = render(<TestOption isHidden isSelected tagProps={{ isPill: true }} />);
    const option = getByTestId('option');
    const tag = getByTestId('tag');

    expect(option).toHaveAttribute('aria-hidden', 'true');
    expect(option).toHaveStyleRule('clip', 'rect(0 0 0 0)', { modifier: '[aria-hidden="true"]' });
    expect(tag).toHaveStyleRule('border-radius', '100px');
  });

  it('renders value text as expected', () => {
    const { getByTestId } = render(<TestOption />);
    const option = getByTestId('option');

    expect(option).toHaveTextContent('test');
  });

  it('sets label as expected', () => {
    const { getByTestId } = render(<TestOption label="Test" />);
    const option = getByTestId('option');

    expect(option).toHaveTextContent('Test');
  });

  it('overrides the label with `children`', () => {
    const { getByTestId } = render(<TestOption label="Test">Override</TestOption>);
    const option = getByTestId('option');

    expect(option).toHaveTextContent('Override');
  });

  describe('types', () => {
    it('renders "previous" as expected', () => {
      const { getByTestId } = render(<TestOption type="previous" />);
      const option = getByTestId('option');

      expect(option.firstChild).toHaveStyleRule('opacity', '1');
      expect(option.firstChild).toHaveStyleRule('color', PALETTE.grey[700]);
      expect(option.firstChild).toHaveStyleRule('left', '12px');
    });

    it('renders "next" as expected', () => {
      const { getByTestId } = render(<TestOption type="next" />);
      const option = getByTestId('option');

      expect(option.firstChild).toHaveStyleRule('opacity', '1');
      expect(option.firstChild).toHaveStyleRule('color', PALETTE.grey[700]);
      expect(option.firstChild).toHaveStyleRule('right', '12px');
    });

    it('renders "add" as expected', () => {
      const { getByTestId } = render(<TestOption type="add" />);
      const option = getByTestId('option');

      expect(option).toHaveStyleRule('color', PALETTE.blue[700]);
    });

    it('renders "danger" as expected', () => {
      const { getByTestId } = render(<TestOption type="danger" />);
      const option = getByTestId('option');

      expect(option).toHaveStyleRule('color', PALETTE.red[700]);
    });

    it('renders "hasSelection" as expected', () => {
      const { getByTestId, rerender } = render(<TestOption hasSelection />);
      const option = getByTestId('option');

      // Icon doesn't render when `type` is missing
      expect(option.firstChild).not.toHaveStyleRule('width', '12px');

      rerender(<TestOption hasSelection type="next" />);

      // Icon renders when `type` is "next"
      expect(option.firstChild).toHaveStyleRule('width', '12px');
    });
  });

  describe('Combobox.OptionMeta', () => {
    it('throws if rendered outside of a Combobox.Option component', () => {
      const originalError = console.error;

      console.error = vi.fn();

      expect(() => {
        render(<Combobox.OptionMeta />);
      }).toThrow('Error: this component must be rendered within a <Combobox.Option>.');

      console.error = originalError;
    });

    it('renders as expected', () => {
      const { getByTestId } = render(
        <TestOption>
          <Combobox.OptionMeta data-test-id="meta">Meta</Combobox.OptionMeta>
        </TestOption>
      );
      const meta = getByTestId('meta');

      expect(meta).toHaveStyleRule('color', PALETTE.grey[700]);
    });
  });
});
