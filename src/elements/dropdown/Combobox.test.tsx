/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { fireEvent, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { rgba } from 'polished';
import { HTMLAttributes, InputHTMLAttributes, forwardRef, createRef } from 'react';
import { vi } from 'vitest';

import { RTL_THEME, render } from '../../test/render';
import PALETTE from '../../theming/elements/palette';
import DEFAULT_THEME from '../../theming/elements/theme';
import { IComboboxProps, ISelectedOption } from '../../types/elements';
import { Fieldset } from '../form/Fieldset';
import { Tag } from '../tag/Tag';
import { Combobox } from './Combobox';
import { Field } from './Field';

interface ITestComboboxProps extends IComboboxProps {
  fieldTestId?: string;
  labelTestId?: string;
  hintTestId?: string;
  comboboxTestId?: string;
  inputTestId?: string;
  messageTestId?: string;
  validationLabel?: string;
}

const TestCombobox = forwardRef<HTMLDivElement, ITestComboboxProps>(
  (
    {
      fieldTestId = 'field',
      labelTestId = 'label',
      hintTestId = 'hint',
      comboboxTestId = 'combobox',
      inputTestId = 'input',
      messageTestId = 'message',
      inputProps,
      validation,
      validationLabel,
      children,
      ...props
    },
    ref
  ) => (
    <Field data-test-id={fieldTestId}>
      <Field.Label data-test-id={labelTestId}>Label</Field.Label>
      <Field.Hint data-test-id={hintTestId}>Hint</Field.Hint>
      <Combobox
        data-test-id={comboboxTestId}
        inputProps={
          { 'data-test-id': inputTestId, ...inputProps } as InputHTMLAttributes<HTMLInputElement>
        }
        validation={validation}
        {...props}
        ref={ref}
      >
        {children}
      </Combobox>
      <Field.Message
        data-test-id={messageTestId}
        validation={validation}
        validationLabel={validationLabel}
      >
        Message
      </Field.Message>
    </Field>
  )
);

TestCombobox.displayName = 'TestCombobox';

describe('Combobox', () => {
  const user = userEvent.setup();

  it('throws if rendered outside of a Field component', () => {
    const originalError = console.error;

    console.error = vi.fn();

    expect(() => {
      render(<Combobox />);
    }).toThrow('Error: this component must be rendered within a <Field>.');

    console.error = originalError;
  });

  it('passes ref to underlying DOM element', () => {
    const ref = createRef<HTMLDivElement>();
    const { getByTestId } = render(<TestCombobox ref={ref} />);
    const combobox = getByTestId('combobox');

    expect(combobox).toBe(ref.current);
  });

  it('applies correct styling on label hover', async () => {
    const { getByTestId } = render(<TestCombobox />);
    const label = getByTestId('label');
    const combobox = getByTestId('combobox');

    await user.hover(label);

    expect(combobox.firstChild).toHaveStyleRule('border-color', PALETTE.blue[700], {
      modifier: ':hover'
    });

    await user.unhover(label);
  });

  it('focuses input on label click', async () => {
    const { getByTestId } = render(<TestCombobox />);
    const label = getByTestId('label');
    const input = getByTestId('input');

    await user.click(label);

    expect(input).toHaveFocus();
  });

  it('renders icons if provided', () => {
    const { getByTestId } = render(
      <TestCombobox
        startIcon={<svg data-test-id="start-icon" />}
        endIcon={<svg data-test-id="end-icon" />}
      />
    );

    expect(getByTestId('start-icon')).not.toBeNull();
    expect(getByTestId('end-icon')).not.toBeNull();
  });

  it('handles `defaultExpanded` as expected', () => {
    const { getByTestId } = render(<TestCombobox defaultExpanded />);
    const input = getByTestId('input');

    expect(input).toHaveAttribute('aria-expanded', 'true');
  });

  it('handles `defaultActiveIndex` as expected', () => {
    const { getByTestId } = render(
      <TestCombobox defaultExpanded defaultActiveIndex={1}>
        <Combobox.Option value="inactive" />
        <Combobox.Option data-test-id="option" value="active" />
      </TestCombobox>
    );
    const input = getByTestId('input');
    const option = getByTestId('option');

    expect(input).toHaveAttribute('aria-activedescendant', option.id);
    expect(option).toHaveStyleRule('box-shadow', expect.stringContaining('inset 3px'));
    expect(option).not.toHaveStyleRule('border-radius');
    expect(option).not.toHaveStyleRule('position', 'absolute', { modifier: '&::before' });
  });

  it('handles active index RTL as expected', () => {
    const { getByTestId } = render(
      <TestCombobox defaultExpanded defaultActiveIndex={0}>
        <Combobox.Option data-test-id="option" value="active" />
      </TestCombobox>,
      {
        theme: RTL_THEME
      }
    );
    const option = getByTestId('option');

    expect(option).toHaveStyleRule('box-shadow', expect.stringContaining('inset -3px'));
  });

  it('applies `id` as expected', () => {
    const { getByTestId } = render(<TestCombobox id="test" />);
    const combobox = getByTestId('combobox');

    expect(combobox).toHaveAttribute('id', 'test');
  });

  it('renders the combobox ids on the label, hint and message', () => {
    const { getByTestId } = render(<TestCombobox />);

    expect(getByTestId('label')).toHaveAttribute('data-garden-id', 'dropdowns.combobox.label');
    expect(getByTestId('hint')).toHaveAttribute('data-garden-id', 'dropdowns.combobox.hint');
    expect(getByTestId('message')).toHaveAttribute('data-garden-id', 'dropdowns.combobox.message');
  });

  it('does not let props override the label, hint and message attributes', () => {
    const { getByTestId } = render(
      <Field>
        <Field.Label data-test-id="label" data-garden-id="custom" data-garden-version="custom">
          Label
        </Field.Label>
        <Field.Hint data-test-id="hint" data-garden-id="custom" data-garden-version="custom">
          Hint
        </Field.Hint>
        <Combobox />
        <Field.Message data-test-id="message" data-garden-id="custom" data-garden-version="custom">
          Message
        </Field.Message>
      </Field>
    );

    ['label', 'hint', 'message'].forEach(name => {
      expect(getByTestId(name)).toHaveAttribute('data-garden-id', `dropdowns.combobox.${name}`);
      expect(getByTestId(name)).not.toHaveAttribute('data-garden-version', 'custom');
    });
  });

  it('renders a regular label within a Fieldset', () => {
    const { getByTestId } = render(
      <Fieldset>
        <TestCombobox />
      </Fieldset>
    );

    expect(getByTestId('label')).toHaveStyleRule(
      'font-weight',
      DEFAULT_THEME.fontWeights.regular.toString()
    );
  });

  it('renders a bold label by default and a regular label with `isRegular`', () => {
    const { getByTestId } = render(
      <Field>
        <Field.Label data-test-id="bold">Bold</Field.Label>
        <Field.Label data-test-id="regular" isRegular>
          Regular
        </Field.Label>
        <Combobox />
      </Field>
    );

    expect(getByTestId('bold')).toHaveStyleRule(
      'font-weight',
      DEFAULT_THEME.fontWeights.semibold.toString()
    );
    expect(getByTestId('regular')).toHaveStyleRule(
      'font-weight',
      DEFAULT_THEME.fontWeights.regular.toString()
    );
  });

  it('applies `inputProps` as expected', () => {
    const { getByTestId } = render(<TestCombobox inputProps={{ type: 'search' }} />);
    const input = getByTestId('input');

    expect(input).toHaveAttribute('type', 'search');
  });

  it('renders `isAutocomplete` as expected', async () => {
    const { getByTestId, rerender } = render(<TestCombobox />);
    const trigger = getByTestId('combobox').firstChild as HTMLElement;
    const input = getByTestId('input');

    await user.click(trigger);

    expect(input).not.toHaveAttribute('aria-autocomplete');
    expect(input).toHaveAttribute('aria-expanded', 'false');

    rerender(<TestCombobox isAutocomplete />);

    await user.click(trigger);

    expect(input).toHaveAttribute('aria-autocomplete', 'list');
    expect(input).toHaveAttribute('aria-expanded', 'true');
  });

  it('renders `isBare` styling as expected', () => {
    const { getByTestId, rerender } = render(<TestCombobox isBare />);
    const combobox = getByTestId('combobox');

    expect(combobox.firstChild).toHaveStyleRule('border', 'none');
    expect(combobox.firstChild).toHaveStyleRule('overflow-y', 'visible');

    rerender(<TestCombobox isBare isMultiselectable />);
    expect(combobox.firstChild).toHaveStyleRule('overflow-y', 'auto');
  });

  it('renders `isCompact` styling as expected', () => {
    const tagProps = { 'data-test-id': 'tag' } as HTMLAttributes<HTMLDivElement>;
    const { getByTestId, rerender } = render(
      <TestCombobox defaultExpanded isMultiselectable>
        <Combobox.Option data-test-id="option" isSelected tagProps={tagProps} value="test" />
      </TestCombobox>
    );
    const combobox = getByTestId('combobox');
    const option = getByTestId('option');

    expect(combobox.firstChild).toHaveStyleRule('min-height', '40px');
    expect(option).toHaveStyleRule('min-height', '36px');
    expect(getByTestId('tag')).toHaveStyleRule('height', '32px');

    rerender(
      <TestCombobox isCompact defaultExpanded isMultiselectable>
        <Combobox.Option data-test-id="option" isSelected tagProps={tagProps} value="test" />
      </TestCombobox>
    );

    expect(combobox.firstChild).toHaveStyleRule('min-height', '32px');
    expect(option).toHaveStyleRule('min-height', '28px');
    expect(getByTestId('tag')).toHaveStyleRule('height', '20px');
  });

  it('renders disabled as expected', () => {
    const { getByTestId } = render(<TestCombobox isDisabled />);
    const trigger = getByTestId('combobox').firstChild;
    const input = getByTestId('input');

    expect(trigger).toHaveAttribute('aria-disabled', 'true');
    expect(trigger).toHaveStyleRule(
      'background-color',
      rgba(PALETTE.grey[700], DEFAULT_THEME.opacity[100]),
      {
        modifier: '[aria-disabled="true"]'
      }
    );
    expect(input).toHaveAttribute('disabled');
  });

  it('renders non-editable as expected', () => {
    const { getByTestId } = render(<TestCombobox isEditable={false} />);
    const combobox = getByTestId('combobox');
    const input = getByTestId('input');

    expect(combobox).toHaveAttribute('tabIndex', '-1');
    expect(input).toHaveAttribute('readonly');
    expect(input).toHaveAttribute('hidden');
    expect(input).toHaveAttribute('aria-hidden', 'true');
    expect(input).toHaveStyleRule('display', 'none', { modifier: '&[aria-hidden="true"]' });
  });

  it('renders `isMultiselectable` as expected', () => {
    const tagProps = { 'data-test-id': 'tag' } as HTMLAttributes<HTMLDivElement>;
    const { getByTestId } = render(
      <TestCombobox isMultiselectable>
        <Combobox.Option isSelected tagProps={tagProps} value="test" />
      </TestCombobox>
    );
    const tag = getByTestId('tag');

    expect(tag).toHaveTextContent('test');
  });

  it('renders the tag id as expected', () => {
    const tagProps = { 'data-test-id': 'tag' } as HTMLAttributes<HTMLDivElement>;
    const { getByTestId } = render(
      <TestCombobox isMultiselectable>
        <Combobox.Option isSelected tagProps={tagProps} value="test" />
      </TestCombobox>
    );
    const tag = getByTestId('tag');

    expect(tag).toHaveAttribute('data-garden-id', 'dropdowns.combobox.tag');
    expect(tag.querySelector('button')).toHaveAttribute('data-garden-id', 'tags.close');
  });

  it('renders square tag styling by default', () => {
    const tagProps = { 'data-test-id': 'tag' } as HTMLAttributes<HTMLDivElement>;
    const { getByTestId, rerender } = render(
      <TestCombobox isMultiselectable>
        <Combobox.Option isSelected tagProps={tagProps} value="test" />
      </TestCombobox>
    );

    expect(getByTestId('tag')).toHaveStyleRule('border-radius', DEFAULT_THEME.borderRadii.sm);

    rerender(
      <TestCombobox isMultiselectable>
        <Combobox.Option isSelected tagProps={{ ...tagProps, isPill: true }} value="test" />
      </TestCombobox>
    );

    expect(getByTestId('tag')).toHaveStyleRule('border-radius', '100px');
  });

  it('renders round tag styling when tagProps sets isRound', () => {
    // `isRound` is omitted from the tag props type but forwarded at runtime
    const tagProps = {
      'data-test-id': 'tag',
      isRound: true
    } as unknown as HTMLAttributes<HTMLDivElement>;
    const { getByTestId } = render(
      <TestCombobox isMultiselectable>
        <Combobox.Option isSelected tagProps={tagProps} value="test" />
      </TestCombobox>
    );

    expect(getByTestId('tag')).toHaveStyleRule('border-radius', '50%');
  });

  it('does not forward a stray size prop to the tag DOM', () => {
    // the combobox owns tag sizing; a consumer-passed `size` is dropped
    const tagProps = {
      'data-test-id': 'tag',
      size: 'small'
    } as unknown as HTMLAttributes<HTMLDivElement>;
    const { getByTestId } = render(
      <TestCombobox isMultiselectable>
        <Combobox.Option isSelected tagProps={tagProps} value="test" />
      </TestCombobox>
    );
    const tag = getByTestId('tag');

    expect(tag).not.toHaveAttribute('size');
    expect(tag).toHaveStyleRule('height', `${DEFAULT_THEME.space.base * 8}px`);
  });

  it('portals the listbox as expected', () => {
    const { container, rerender } = render(<TestCombobox />);

    expect(container.querySelector('[role="listbox"]')).not.toBeNull();

    const node = document.createElement('DIV');

    document.body.appendChild(node);

    rerender(<TestCombobox listboxAppendToNode={node} />);

    expect(container.querySelector('[role="listbox"]')).toBeNull();
    expect(node.querySelector('[role="listbox"]')).not.toBeNull();
  });

  it('applies `listboxAriaLabel` as expected', () => {
    const { container } = render(<TestCombobox listboxAriaLabel="test" />);
    const listbox = container.querySelector('[role="listbox"]');

    expect(listbox).toHaveAttribute('aria-label', 'test');
  });

  it('applies `listboxMaxHeight` as expected', () => {
    const { container, rerender } = render(<TestCombobox />);
    const listbox = container.querySelector('[role="listbox"]');

    expect(listbox).toHaveStyleRule('max-height', '400px');

    rerender(<TestCombobox listboxMaxHeight="100px" />);

    expect(listbox).toHaveStyleRule('max-height', '100px');
  });

  it('applies `listboxMinHeight` as expected', () => {
    const { container, rerender } = render(<TestCombobox />);
    const listbox = container.querySelector('[role="listbox"]');

    expect(listbox).toHaveStyleRule('min-height', '44px');

    rerender(<TestCombobox listboxMinHeight="100px" />);

    expect(listbox).toHaveStyleRule('min-height', '100px');

    rerender(<TestCombobox listboxMinHeight={null} />);

    expect(listbox).not.toHaveStyleRule('min-height');
  });

  it('applies `listboxZIndex` as expected', () => {
    const { container, rerender } = render(<TestCombobox />);
    const listbox = container.querySelector('[role="listbox"]');

    expect(listbox?.parentElement).toHaveStyleRule('z-index', '1000');

    rerender(<TestCombobox listboxZIndex={0} />);

    expect(listbox?.parentElement).toHaveStyleRule('z-index', '0');
  });

  it('applies `maxHeight` as expected', () => {
    const { getByTestId, rerender } = render(<TestCombobox />);

    expect(getByTestId('combobox').firstChild).toHaveStyleRule('max-height', '40px');

    rerender(<TestCombobox maxHeight="100px" />);

    expect(getByTestId('combobox').firstChild).toHaveStyleRule('max-height', '100px');
  });

  it('handles max tags as expected', () => {
    const tagProps = { 'data-test-id': 'tag' } as HTMLAttributes<HTMLDivElement>;
    const { getByTestId, rerender } = render(
      <TestCombobox isMultiselectable>
        <Combobox.Option isSelected value="value" />
        <Combobox.Option isSelected tagProps={tagProps} value="test" />
      </TestCombobox>
    );

    expect(getByTestId('tag')).not.toHaveAttribute('hidden');

    rerender(
      <TestCombobox isMultiselectable maxTags={1}>
        <Combobox.Option isSelected value="value" />
        <Combobox.Option isSelected tagProps={tagProps} value="test" />
      </TestCombobox>
    );

    expect(getByTestId('tag')).toHaveAttribute('hidden');
  });

  it('applies `placeholder` as expected', () => {
    const { getByTestId } = render(<TestCombobox placeholder="test" />);
    const input = getByTestId('input');

    expect(input).toHaveAttribute('placeholder', 'test');
    expect(input.previousSibling).toHaveTextContent('test');
  });

  it('applies `renderExpandTags` as expected', () => {
    const tagProps = { 'data-test-id': 'tag' } as HTMLAttributes<HTMLDivElement>;
    const { getByTestId } = render(
      <TestCombobox isMultiselectable maxTags={1} renderExpandTags={value => `test-${value}`}>
        <Combobox.Option isSelected value="value" />
        <Combobox.Option isSelected tagProps={tagProps} value="test" />
      </TestCombobox>
    );
    const button = getByTestId('tag').nextSibling;

    expect(button).toHaveTextContent('test-1');
  });

  it('handles tag group expansion as expected', async () => {
    const tagProps = { 'data-test-id': 'tag' } as HTMLAttributes<HTMLDivElement>;
    const { getByTestId } = render(
      <TestCombobox isMultiselectable maxTags={1}>
        <Combobox.Option isSelected value="one" />
        <Combobox.Option isSelected tagProps={tagProps} value="two" />
      </TestCombobox>
    );
    const combobox = getByTestId('combobox');
    const trigger = combobox.firstChild as HTMLElement;
    const input = getByTestId('input');
    const tag = getByTestId('tag');
    const button = tag.nextSibling as HTMLElement;

    expect(tag).toHaveAttribute('hidden');
    expect(button).not.toHaveAttribute('hidden');

    await user.click(button);

    expect(tag).not.toHaveAttribute('hidden');
    expect(button).toHaveAttribute('hidden');
    expect(input).toHaveFocus();

    await user.keyboard('{Tab}');

    expect(tag).toHaveAttribute('hidden');
    expect(button).not.toHaveAttribute('hidden');

    await user.click(trigger);

    expect(tag).not.toHaveAttribute('hidden');
    expect(button).toHaveAttribute('hidden');
    expect(input).toHaveFocus();
  });

  describe('`renderValue`', () => {
    it('handles custom value as expected', async () => {
      const { getByTestId } = render(
        <TestCombobox
          renderValue={({ selection }) => `test-${(selection as ISelectedOption).value}`}
        >
          <Combobox.Option isSelected value="value" />
        </TestCombobox>
      );
      const combobox = getByTestId('combobox');
      const trigger = combobox.firstChild as HTMLElement;
      const input = getByTestId('input');

      await user.click(trigger);

      expect(input).not.toHaveAttribute('hidden');
      expect(input).toHaveValue('value');
      expect(input.previousSibling).toHaveTextContent('test-value');
    });

    it('handles disabled with custom value as expected', async () => {
      const { getByTestId } = render(
        <TestCombobox
          isDisabled
          renderValue={({ selection }) => `test-${(selection as ISelectedOption).value}`}
        >
          <Combobox.Option isSelected value="value" />
        </TestCombobox>
      );
      const combobox = getByTestId('combobox');
      const trigger = combobox.firstChild as HTMLElement;
      const input = getByTestId('input');

      await user.click(trigger);

      expect(input).toHaveAttribute('hidden');
      expect(input).toHaveValue('value');
      expect(input.previousSibling).toHaveTextContent('test-value');
    });
  });

  describe('validation', () => {
    it('renders `success` styling as expected', () => {
      const { getByTestId } = render(<TestCombobox validation="success" />);
      const combobox = getByTestId('combobox');
      const message = getByTestId('message');

      expect(combobox.firstChild).toHaveStyleRule('border-color', PALETTE.green[700]);
      expect(message).toHaveStyleRule('color', PALETTE.green[700]);
      expect(message.firstChild).not.toBeNull();
    });

    it('renders `warning` styling as expected', () => {
      const { getByTestId } = render(<TestCombobox validation="warning" />);
      const combobox = getByTestId('combobox');
      const message = getByTestId('message');

      expect(combobox.firstChild).toHaveStyleRule('border-color', PALETTE.yellow[700]);
      expect(message).toHaveStyleRule('color', PALETTE.yellow[700]);
      expect(message.firstChild).not.toBeNull();
    });

    it('renders `error` styling as expected', () => {
      const { getByTestId } = render(<TestCombobox validation="error" />);
      const combobox = getByTestId('combobox');
      const message = getByTestId('message');

      expect(combobox.firstChild).toHaveStyleRule('border-color', PALETTE.red[700]);
      expect(message).toHaveStyleRule('color', PALETTE.red[700]);
      expect(message.firstChild).not.toBeNull();
    });

    it('labels the message icon by default and with `validationLabel`', () => {
      const { getByTestId, rerender } = render(<TestCombobox validation="error" />);

      expect(getByTestId('message').firstChild).toHaveAttribute('aria-label', 'error');

      rerender(<TestCombobox validation="error" validationLabel="Invalid" />);

      expect(getByTestId('message').firstChild).toHaveAttribute('aria-label', 'Invalid');
    });

    it('renders no message icon without validation', () => {
      const { getByTestId } = render(<TestCombobox />);

      expect(getByTestId('message').querySelector('svg')).toBeNull();
    });
  });

  describe('interaction', () => {
    it('retains expansion on `Listbox` click', async () => {
      const { getByTestId } = render(
        <TestCombobox isAutocomplete>
          <Combobox.Option data-test-id="option" value="test" />
        </TestCombobox>
      );
      const combobox = getByTestId('combobox');
      const trigger = combobox.firstChild as HTMLElement;
      const input = getByTestId('input');

      await user.click(trigger);

      expect(input).toHaveAttribute('aria-expanded', 'true');

      const listbox = combobox.querySelector('[role="listbox"]') as HTMLElement;

      await user.click(listbox);

      expect(input).toHaveAttribute('aria-expanded', 'true');

      await user.click(getByTestId('option'));

      expect(input).toHaveAttribute('aria-expanded', 'false');
    });

    it('sets the correct aria attributes on `ListBox` when expanded or collapsed', async () => {
      const { getByTestId } = render(
        <TestCombobox isAutocomplete>
          <Combobox.Option data-test-id="option" value="test" />
        </TestCombobox>
      );
      const combobox = getByTestId('combobox');
      const trigger = combobox.firstChild as HTMLElement;

      await user.click(trigger);

      const listbox = combobox.querySelector('[role="listbox"]') as HTMLElement;

      expect(listbox).toHaveAttribute('aria-hidden', 'false');

      await user.click(trigger);

      expect(listbox).toHaveAttribute('aria-hidden', 'true');
    });

    it('retains expansion on `Combobox.OptGroup` click', async () => {
      const { getByTestId } = render(
        <TestCombobox isAutocomplete>
          <Combobox.OptGroup data-test-id="optgroup">
            <Combobox.Option data-test-id="option" value="test" />
          </Combobox.OptGroup>
        </TestCombobox>
      );
      const combobox = getByTestId('combobox');
      const trigger = combobox.firstChild as HTMLElement;
      const input = getByTestId('input');

      await user.click(trigger);

      expect(input).toHaveAttribute('aria-expanded', 'true');

      await user.click(getByTestId('option'));

      expect(input).toHaveAttribute('aria-expanded', 'false');

      await user.click(trigger);

      expect(input).toHaveAttribute('aria-expanded', 'true');

      await user.click(getByTestId('optgroup'));

      expect(input).toHaveAttribute('aria-expanded', 'true');
    });

    it('handles tag removal as expected', async () => {
      const tagProps = { 'data-test-id': 'tag' } as HTMLAttributes<HTMLDivElement>;
      const { getByTestId, queryByTestId } = render(
        <TestCombobox isMultiselectable>
          <Combobox.Option isSelected tagProps={tagProps} value="value" />
        </TestCombobox>
      );
      const tag = getByTestId('tag');

      expect(tag).not.toBeNull();

      await user.click(tag.querySelector('button') as HTMLElement);

      expect(queryByTestId('tag')).toBeNull();
    });

    it('renders and removes a tag with standalone Tag.Avatar via tagProps', async () => {
      const { getByRole, queryByRole } = render(
        <TestCombobox isMultiselectable>
          <Combobox.Option
            isSelected
            tagProps={{
              removeLabel: 'Remove first',
              children: (
                <>
                  <Tag.Avatar>
                    <img alt="First avatar" src="first.png" />
                  </Tag.Avatar>
                  <span>first</span>
                </>
              )
            }}
            value="first"
          />
          <Combobox.Option
            isSelected
            tagProps={{
              removeLabel: 'Remove second',
              children: (
                <>
                  <Tag.Avatar>
                    <img alt="Second avatar" src="second.png" />
                  </Tag.Avatar>
                  <span>second</span>
                </>
              )
            }}
            value="second"
          />
        </TestCombobox>
      );
      const firstAvatar = getByRole('img', { name: 'First avatar' });
      const firstTag = firstAvatar.closest('[data-garden-id="dropdowns.combobox.tag"]');
      const firstRemoveButton = getByRole('button', { name: 'Remove first' });

      expect(firstTag).not.toBeNull();
      expect(firstAvatar).toHaveAttribute('data-garden-id', 'tags.avatar');
      expect(firstTag).toContainElement(firstRemoveButton);

      await user.click(firstRemoveButton);

      expect(queryByRole('img', { name: 'First avatar' })).toBeNull();

      const secondAvatar = getByRole('img', { name: 'Second avatar' });
      const secondTag = secondAvatar.closest(
        '[data-garden-id="dropdowns.combobox.tag"]'
      ) as HTMLElement;

      secondTag.focus();
      await user.keyboard('{Backspace}');

      expect(queryByRole('img', { name: 'Second avatar' })).toBeNull();
    });

    it('focuses input on expand tags click', async () => {
      const { getByTestId, getByText } = render(
        <TestCombobox isMultiselectable maxTags={1} renderExpandTags={() => 'test'}>
          <Combobox.Option isSelected value="value-1" />
          <Combobox.Option isSelected value="value-2" />
        </TestCombobox>
      );
      const button = getByText('test');
      const input = getByTestId('input');

      await user.click(button);

      expect(input).toHaveFocus();
    });

    it('focuses trigger on non-editable expand tags click', async () => {
      const { getByTestId, getByText } = render(
        <TestCombobox
          isEditable={false}
          isMultiselectable
          maxTags={1}
          renderExpandTags={() => 'test'}
        >
          <Combobox.Option isSelected value="value-1" />
          <Combobox.Option isSelected value="value-2" />
        </TestCombobox>
      );
      const button = getByText('test');
      const combobox = getByTestId('combobox');
      const trigger = combobox.firstChild as HTMLElement;

      await user.click(button);

      expect(trigger).toHaveFocus();
      expect(trigger).toHaveAttribute('aria-expanded', 'true');

      await user.click(document.body);

      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('focuses input on value click', async () => {
      const { getByTestId } = render(<TestCombobox />);
      const input = getByTestId('input');

      await user.click(input.previousElementSibling as HTMLElement);

      expect(input).toHaveFocus();
    });

    it('hides input on blur', async () => {
      const { getByTestId } = render(<TestCombobox />);
      const combobox = getByTestId('combobox');
      const input = getByTestId('input');

      await user.click(combobox.firstChild as HTMLElement);

      expect(input).not.toHaveAttribute('hidden');

      await user.keyboard('{Tab}');

      // Input hiding is deferred to the next task so transient blurs are ignored
      await waitFor(() => expect(input).toHaveAttribute('hidden'));
    });

    it('does not hide input on transient blur when focus returns to the trigger', async () => {
      const { getByTestId } = render(<TestCombobox />);
      const combobox = getByTestId('combobox');
      const input = getByTestId('input');

      await user.click(combobox.firstChild as HTMLElement);

      expect(input).not.toHaveAttribute('hidden');

      // Simulate a transient blur (null `relatedTarget`) as fired when Floating
      // UI repositions the listbox at high browser zoom, with focus returning
      // within the same task
      fireEvent.focusOut(input, { relatedTarget: null });
      fireEvent.focusIn(input);

      // Wait past the deferred blur response
      await new Promise(resolve => {
        setTimeout(resolve, 10);
      });

      expect(input).not.toHaveAttribute('hidden');
    });

    it('does not hide input on spurious blur when focus never left the combobox', async () => {
      const { getByTestId } = render(<TestCombobox />);
      const combobox = getByTestId('combobox');
      const input = getByTestId('input');

      await user.click(combobox.firstChild as HTMLElement);

      expect(input).not.toHaveAttribute('hidden');

      // `fireEvent.focusOut` dispatches without moving `document.activeElement`,
      // simulating a spurious blur where focus never actually left the input
      fireEvent.focusOut(input, { relatedTarget: null });

      await new Promise(resolve => {
        setTimeout(resolve, 10);
      });

      expect(input).not.toHaveAttribute('hidden');
    });
  });

  describe('controlled', () => {
    const handleChange = vi.fn();

    beforeEach(() => {
      handleChange.mockReset();
    });

    it('calls onChange as expected', async () => {
      const { getByTestId } = render(
        <TestCombobox onChange={handleChange}>
          <Combobox.Option value="value" />
        </TestCombobox>
      );
      const trigger = getByTestId('combobox').firstChild as HTMLElement;

      await user.click(trigger);
      await user.keyboard('{ArrowDown}');

      expect(handleChange).toHaveBeenCalledTimes(1);

      const changeTypes = handleChange.mock.calls.map(([change]) => change.type);

      expect(changeTypes).toMatchObject(['input:keyDown:ArrowDown']);
    });

    it('handles `activeIndex` and `isExpanded` as expected', () => {
      const { getByTestId } = render(
        <TestCombobox activeIndex={0} isExpanded>
          <Combobox.Option data-test-id="option" value="value" />
        </TestCombobox>
      );
      const input = getByTestId('input');
      const option = getByTestId('option');

      expect(input).toHaveAttribute('aria-expanded', 'true');
      expect(input).toHaveAttribute('aria-activedescendant', option.id);
    });

    it('handles single `selectionValue` as expected', () => {
      const { getByTestId } = render(
        <TestCombobox defaultExpanded selectionValue="value">
          <Combobox.Option data-test-id="option" value="value" />
        </TestCombobox>
      );
      const option = getByTestId('option');

      expect(option).toHaveAttribute('aria-selected', 'true');
    });

    it('handles multiple `selectionValue` as expected', async () => {
      const { getByTestId } = render(
        <TestCombobox
          defaultExpanded
          isMultiselectable
          onChange={handleChange}
          selectionValue={['value-1', 'value-2']}
        >
          <Combobox.Option data-test-id="option-1" value="value-1" />
          <Combobox.Option data-test-id="option-2" value="value-2" />
        </TestCombobox>
      );
      const option1 = getByTestId('option-1');
      const option2 = getByTestId('option-2');

      expect(option1).toHaveAttribute('aria-selected', 'true');
      expect(option2).toHaveAttribute('aria-selected', 'true');

      await user.click(option1);

      expect(handleChange).toHaveBeenCalledTimes(2); /* option:mouseMove & option:click */

      const selectionValue = handleChange.mock.calls[1]![0].selectionValue;

      expect(selectionValue).toMatchObject(['value-2']);
    });
  });

  describe('scrollIntoView', () => {
    afterEach(() => {
      delete (window.HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
    });

    it('does not scroll the input into view on mount', () => {
      const scrollIntoView = vi.fn();

      window.HTMLElement.prototype.scrollIntoView = scrollIntoView;

      render(
        <TestCombobox>
          <Combobox.Option isSelected value="value" />
        </TestCombobox>
      );

      expect(scrollIntoView).not.toHaveBeenCalled();
    });

    it('does not scroll the input into view on mount with initial selection', () => {
      const scrollIntoView = vi.fn();

      window.HTMLElement.prototype.scrollIntoView = scrollIntoView;

      render(
        <TestCombobox selectionValue="value">
          <Combobox.Option value="value" />
        </TestCombobox>
      );

      expect(scrollIntoView).not.toHaveBeenCalled();
    });

    it('does not scroll the input into view on selection change for single-select', async () => {
      const { getByTestId } = render(
        <TestCombobox defaultExpanded>
          <Combobox.Option data-test-id="option" value="value" />
        </TestCombobox>
      );
      const input = getByTestId('input');
      const scrollInput = vi.fn();

      // Spy the input element directly; `Combobox.Option` scrolls the active `<li>` with
      // `{ block: 'nearest' }`, so a prototype-level mock cannot distinguish the two
      input.scrollIntoView = scrollInput;

      await user.click(getByTestId('option'));

      expect(scrollInput).not.toHaveBeenCalled();
    });

    it('scrolls the input into view on selection change for editable multiselectable', async () => {
      const { getByTestId } = render(
        <TestCombobox isMultiselectable defaultExpanded>
          <Combobox.Option isSelected data-test-id="option-1" value="value-1" />
          <Combobox.Option data-test-id="option-2" value="value-2" />
        </TestCombobox>
      );
      const input = getByTestId('input');
      const scrollInput = vi.fn();

      input.scrollIntoView = scrollInput;

      await user.click(getByTestId('option-2'));

      expect(scrollInput).toHaveBeenCalledWith({ block: 'nearest' });
    });

    it('does not scroll the last tag into view on mount for non-editable multiselectable', () => {
      const scrollIntoView = vi.fn();

      window.HTMLElement.prototype.scrollIntoView = scrollIntoView;

      render(
        <TestCombobox isEditable={false} isMultiselectable selectionValue={['value-1', 'value-2']}>
          <Combobox.Option value="value-1" />
          <Combobox.Option value="value-2" />
        </TestCombobox>
      );

      expect(scrollIntoView).not.toHaveBeenCalled();
    });

    it('scrolls the last tag into view on selection change for non-editable multiselectable', async () => {
      const { getByTestId, getAllByTestId } = render(
        <TestCombobox isEditable={false} isMultiselectable defaultExpanded>
          <Combobox.Option
            isSelected
            data-test-id="option-1"
            tagProps={{ 'data-test-id': 'tag' } as HTMLAttributes<HTMLDivElement>}
            value="value-1"
          />
          <Combobox.Option
            isSelected
            data-test-id="option-2"
            tagProps={{ 'data-test-id': 'tag' } as HTMLAttributes<HTMLDivElement>}
            value="value-2"
          />
        </TestCombobox>
      );
      const input = getByTestId('input');
      const scrollInput = vi.fn();

      input.scrollIntoView = scrollInput;

      const tags = getAllByTestId('tag');
      const lastTag = tags[tags.length - 1]!;
      const scrollLastTag = vi.fn();

      lastTag.scrollIntoView = scrollLastTag;

      // Deselect the first option: the selection changes while the last tag's DOM
      // element remains stable, so the scroll target can be spied directly (a newly
      // added tag would render as a new element that cannot be spied before the scroll)
      await user.click(getByTestId('option-1'));

      expect(scrollLastTag).toHaveBeenCalledWith({ block: 'nearest' });
      expect(scrollInput).not.toHaveBeenCalled();
    });
  });
});
