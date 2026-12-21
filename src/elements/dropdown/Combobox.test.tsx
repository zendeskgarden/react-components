/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { fireEvent, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { rgba } from 'polished';
import { HTMLAttributes, InputHTMLAttributes, ReactElement, forwardRef, createRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { vi } from 'vitest';

import { ComboboxField } from '../../index';
import { RTL_THEME, render } from '../../test/render';
import PALETTE from '../../theming/elements/palette';
import DEFAULT_THEME from '../../theming/elements/theme';
import { ThemeProvider } from '../../theming/elements/ThemeProvider';
import { getColor } from '../../theming/utils/getColor';
import { IComboboxProps, ISelectedOption } from '../../types/elements';
import { StyledField } from '../../views/form/StyledField';
import { Field } from '../form/Field';
import { Fieldset } from '../form/Fieldset';
import { Tag } from '../tag/Tag';
import { Combobox } from './Combobox';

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

  // The editable input is hidden from role queries in jsdom until focus.
  const revealEditableInput = (container: HTMLElement, isEditable: boolean) => {
    if (isEditable) {
      fireEvent.focus(container.querySelector('[data-garden-id="dropdowns.combobox.trigger"]')!);
    }
  };

  it('renders, opens and selects outside of a Field component', async () => {
    const onChange = vi.fn();
    const { container, getByRole } = render(
      <Combobox aria-label="Fruit" onChange={onChange}>
        <Combobox.Option value="Apple" />
        <Combobox.Option value="Banana" />
      </Combobox>
    );
    const trigger = container.querySelector('[data-garden-id="dropdowns.combobox.trigger"]')!;

    await user.click(trigger);

    const combobox = getByRole('combobox', { name: 'Fruit' });

    await user.keyboard('{ArrowDown}');

    expect(combobox).toHaveAttribute('aria-expanded', 'true');

    await user.click(getByRole('option', { name: 'Banana' }));

    expect(combobox).toHaveValue('Banana');
    expect(combobox).toHaveAttribute('aria-expanded', 'false');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ selectionValue: 'Banana' }));
  });

  it('passes ref to underlying DOM element', () => {
    const ref = createRef<HTMLDivElement>();
    const { getByTestId } = render(<TestCombobox ref={ref} />);
    const combobox = getByTestId('combobox');

    expect(combobox).toBe(ref.current);
  });

  it('applies correct styling on label hover', async () => {
    const { getByTestId } = render(<TestCombobox startIcon={<svg data-test-id="start-icon" />} />);
    const label = getByTestId('label');
    const combobox = getByTestId('combobox');
    const icon = getByTestId('start-icon');
    const hoverBorderColor = getColor({
      theme: DEFAULT_THEME,
      variable: 'border.primaryEmphasis'
    });
    const iconHoverColor = getColor({
      theme: DEFAULT_THEME,
      variable: 'foreground.subtle',
      dark: { offset: -100 },
      light: { offset: 100 }
    });

    await user.hover(label);

    expect(combobox.firstChild).toHaveStyleRule('border-color', hoverBorderColor);
    expect(combobox.firstChild).toHaveStyleRule('border-color', PALETTE.blue[700], {
      modifier: ':hover'
    });
    expect(icon).toHaveStyleRule('color', iconHoverColor);

    await user.unhover(label);

    expect(combobox.firstChild).not.toHaveStyleRule('border-color', hoverBorderColor);
    expect(icon).not.toHaveStyleRule('color', iconHoverColor);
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

  it('sets `direction` on the standalone wrapper for default and RTL themes', () => {
    const { container, unmount } = render(<Combobox aria-label="Fruit" />);
    const ltrWrapper = container.querySelector('[data-garden-id="dropdowns.combobox"]');

    expect(ltrWrapper).toHaveStyleRule('direction', 'ltr');

    unmount();

    const { container: rtlContainer } = render(<Combobox aria-label="Fruit" />, {
      theme: RTL_THEME
    });
    const rtlWrapper = rtlContainer.querySelector('[data-garden-id="dropdowns.combobox"]');

    expect(rtlWrapper).toHaveStyleRule('direction', 'rtl');
  });

  it('applies `id` as expected', () => {
    const { getByTestId } = render(<TestCombobox id="test" />);
    const combobox = getByTestId('combobox');

    expect(combobox).toHaveAttribute('id', 'test');
  });

  it('renders the forms ids on the field, label, hint and message', () => {
    const { getByTestId } = render(<TestCombobox />);

    expect(getByTestId('field')).toHaveAttribute('data-garden-id', 'forms.field');
    expect(getByTestId('label')).toHaveAttribute('data-garden-id', 'forms.input_label');
    expect(getByTestId('hint')).toHaveAttribute('data-garden-id', 'forms.input_hint');
    expect(getByTestId('message')).toHaveAttribute('data-garden-id', 'forms.input_message');
  });

  it('does not let props override the field, label, hint and message attributes', () => {
    const { getByTestId } = render(
      <Field data-test-id="field" data-garden-id="custom" data-garden-version="custom">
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

    const expectedIds = {
      field: 'forms.field',
      label: 'forms.input_label',
      hint: 'forms.input_hint',
      message: 'forms.input_message'
    } as const;

    (Object.keys(expectedIds) as (keyof typeof expectedIds)[]).forEach(name => {
      expect(getByTestId(name)).toHaveAttribute('data-garden-id', expectedIds[name]);
      expect(getByTestId(name)).not.toHaveAttribute('data-garden-version', 'custom');
    });
  });

  it('renders a regular label and forms Field spacing class within a Fieldset', () => {
    const { getByTestId } = render(
      <Fieldset>
        <TestCombobox />
      </Fieldset>
    );

    expect(getByTestId('label')).toHaveStyleRule(
      'font-weight',
      DEFAULT_THEME.fontWeights.regular.toString()
    );
    expect(
      getByTestId('field').classList.contains(
        (StyledField as unknown as { styledComponentId: string }).styledComponentId
      )
    ).toBe(true);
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
    it.each([true, false])('updates `aria-invalid` on the combobox (isEditable=%s)', isEditable => {
      const { container, getByRole, rerender } = render(
        <TestCombobox isEditable={isEditable} validation="error" />
      );

      revealEditableInput(container, isEditable);
      const combobox = getByRole('combobox', { name: 'Label' });

      expect(combobox).toHaveAttribute('aria-invalid', 'true');

      rerender(<TestCombobox isEditable={isEditable} validation="success" />);
      expect(combobox).toHaveAttribute('aria-invalid', 'false');

      rerender(<TestCombobox isEditable={isEditable} validation="warning" />);
      expect(combobox).toHaveAttribute('aria-invalid', 'true');

      rerender(<TestCombobox isEditable={isEditable} />);
      expect(combobox).toHaveAttribute('aria-invalid', 'false');
    });

    it('validates a standalone trigger without generating a description', () => {
      const { getByRole } = render(
        <Combobox isEditable={false} aria-label="Fruit" validation="error" />
      );
      const trigger = getByRole('combobox', { name: 'Fruit' });

      expect(trigger).not.toHaveAttribute('aria-describedby');
      expect(trigger).toHaveAttribute('aria-invalid', 'true');
    });

    it('preserves explicit editable input overrides for description and validation', () => {
      const { container, getByRole } = render(
        <>
          <span id="custom">Custom description</span>
          <TestCombobox
            validation="error"
            inputProps={{ 'aria-describedby': 'custom', 'aria-invalid': false }}
          />
        </>
      );

      revealEditableInput(container, true);
      const input = getByRole('combobox', { name: 'Label' });

      expect(input).toHaveAccessibleDescription('Custom description');
      expect(input).toHaveAttribute('aria-invalid', 'false');
    });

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

  describe('Field integration', () => {
    it('omits `for`, focuses the trigger and composes consumer `onClick` when `isEditable={false}`', async () => {
      const onLabelClick = vi.fn();
      const { getByText, getByRole } = render(
        <Field>
          <Field.Label onClick={onLabelClick}>Fruit</Field.Label>
          <Combobox isEditable={false}>
            <Combobox.Option value="Apple" />
          </Combobox>
        </Field>
      );
      const label = getByText('Fruit');
      const trigger = getByRole('combobox', { name: 'Fruit' });

      expect(label).not.toHaveAttribute('for');

      await user.click(label);

      expect(trigger).toHaveFocus();
      expect(onLabelClick).toHaveBeenCalledTimes(1);
    });

    it('updates `for` and click behavior when toggling `isEditable` without dropping label `id`', async () => {
      const { getByRole, getByText, getByTestId, rerender } = render(<TestCombobox isEditable />);
      const label = getByText('Label');
      const input = getByTestId('input');
      const trigger = getByTestId('combobox').firstChild as HTMLElement;
      const description = `${getByText('Hint').id} ${getByRole('alert').id}`;
      const calls: string[] = [];
      const origSet = label.setAttribute.bind(label);
      const origRemove = label.removeAttribute.bind(label);

      label.setAttribute = (attr: string, value: string) => {
        if (attr === 'id' || attr === 'for') {
          calls.push(`set ${attr}=${value}`);
        }

        origSet(attr, value);
      };
      label.removeAttribute = (attr: string) => {
        if (attr === 'id' || attr === 'for') {
          calls.push(`remove ${attr}`);
        }

        origRemove(attr);
      };

      expect(label).toHaveAttribute('for', input.id);

      rerender(<TestCombobox isEditable={false} />);

      expect(label).not.toHaveAttribute('for');
      expect(label).toHaveAttribute('id');
      expect(calls).not.toContain('remove id');

      await user.click(label);
      expect(trigger).toHaveFocus();
      expect(trigger).toHaveAttribute('aria-describedby', description);
      expect(trigger).toHaveAttribute('aria-invalid', 'false');
      expect(input).not.toHaveAttribute('aria-describedby');
      expect(input).not.toHaveAttribute('aria-invalid');

      calls.splice(0);
      rerender(<TestCombobox isEditable />);

      expect(label).toHaveAttribute('for', input.id);
      expect(label).toHaveAttribute('id');
      expect(calls).not.toContain('remove id');

      await user.click(label);
      expect(input).toHaveFocus();
      expect(input).toHaveAttribute('aria-describedby', description);
      expect(input).toHaveAttribute('aria-invalid', 'false');
      expect(trigger).not.toHaveAttribute('aria-describedby');
      expect(trigger).not.toHaveAttribute('aria-invalid');
    });

    it('aligns IDs and ARIA references from `<Field id>`', () => {
      const { getByTestId } = render(
        <Field id="field-id">
          <Field.Label data-test-id="label">Fruit</Field.Label>
          <Field.Hint data-test-id="hint">Hint</Field.Hint>
          <Combobox
            inputProps={{ 'data-test-id': 'input' } as InputHTMLAttributes<HTMLInputElement>}
          />
          <Field.Message data-test-id="message">Message</Field.Message>
        </Field>
      );
      const label = getByTestId('label');
      const hint = getByTestId('hint');
      const input = getByTestId('input');
      const message = getByTestId('message');

      expect(label).toHaveAttribute('id', 'field-id--label');
      expect(label).toHaveAttribute('for', 'field-id--input');
      expect(input).toHaveAttribute('id', 'field-id--input');
      expect(input).toHaveAttribute('aria-labelledby', 'field-id--label');
      expect(hint).toHaveAttribute('id', 'field-id--hint');
      expect(message).toHaveAttribute('id', 'field-id--message');
      expect(input).toHaveAttribute('aria-describedby', 'field-id--hint field-id--message');
    });

    it('lets `<Combobox id>` override the prefix while keeping `id` on the combobox wrapper', () => {
      const { getByTestId } = render(
        <Field id="field-id">
          <Field.Label data-test-id="label">Fruit</Field.Label>
          <Combobox
            id="combo-id"
            data-test-id="combobox"
            inputProps={{ 'data-test-id': 'input' } as InputHTMLAttributes<HTMLInputElement>}
          />
        </Field>
      );
      const label = getByTestId('label');
      const combobox = getByTestId('combobox');
      const input = getByTestId('input');

      expect(combobox).toHaveAttribute('id', 'combo-id');
      expect(label).toHaveAttribute('id', 'combo-id--label');
      expect(label).toHaveAttribute('for', 'combo-id--input');
      expect(input).toHaveAttribute('id', 'combo-id--input');
      expect(input).toHaveAttribute('aria-labelledby', 'combo-id--label');
    });

    it('uses the Combobox id before the Field id for the trigger description', () => {
      const { getByRole } = render(
        <Field id="field-id">
          <Field.Label>Fruit</Field.Label>
          <Field.Hint>Hint</Field.Hint>
          <Combobox id="combo-id" isEditable={false} />
          <Field.Message>Message</Field.Message>
        </Field>
      );
      const trigger = getByRole('combobox', { name: 'Fruit' });

      expect(trigger).toHaveAttribute('aria-describedby', 'combo-id--hint combo-id--message');
      expect(trigger).toHaveAccessibleDescription('Hint Message');
    });

    it.each([true, false])(
      'updates `aria-describedby` when `Field.Hint` and `Field.Message` mount and unmount (isEditable=%s)',
      isEditable => {
        const DynamicField = ({ hint, message }: { hint?: boolean; message?: boolean }) => (
          <Field id="dyn">
            <Field.Label>Fruit</Field.Label>
            {hint ? <Field.Hint>Hint</Field.Hint> : null}
            <Combobox isEditable={isEditable} />
            {message ? <Field.Message>Message</Field.Message> : null}
          </Field>
        );
        const { container, getByRole, rerender } = render(<DynamicField />);

        revealEditableInput(container, isEditable);
        const combobox = getByRole('combobox', { name: 'Fruit' });

        expect(combobox).not.toHaveAttribute('aria-describedby');

        rerender(<DynamicField hint />);
        expect(combobox).toHaveAttribute('aria-describedby', 'dyn--hint');

        rerender(<DynamicField hint message />);
        expect(combobox).toHaveAttribute('aria-describedby', 'dyn--hint dyn--message');
        expect(combobox).toHaveAccessibleDescription('Hint Message');

        rerender(<DynamicField message />);
        expect(combobox).toHaveAttribute('aria-describedby', 'dyn--message');

        rerender(<DynamicField />);
        expect(combobox).not.toHaveAttribute('aria-describedby');
      }
    );

    it('keeps `role="alert"` and wires the generated message id by default on `Field.Message`', () => {
      const { container, getByRole } = render(
        <Field id="msg-field">
          <Field.Label>Fruit</Field.Label>
          <Combobox />
          <Field.Message>Default</Field.Message>
        </Field>
      );

      fireEvent.focus(container.querySelector('[data-garden-id="dropdowns.combobox.trigger"]')!);

      const message = getByRole('alert');
      const combobox = getByRole('combobox', { name: 'Fruit' });

      expect(message).toHaveAttribute('role', 'alert');
      expect(message).toHaveAttribute('id', 'msg-field--message');
      expect(combobox).toHaveAttribute('aria-describedby', 'msg-field--message');
    });

    it('honors custom `id` overrides on `Field.Message` while keeping `role="alert"`', () => {
      const { getByRole } = render(
        <Field id="msg-field">
          <Field.Label>Fruit</Field.Label>
          <Combobox />
          <Field.Message id="custom-msg">Custom</Field.Message>
        </Field>
      );
      const message = getByRole('alert');

      expect(message).toHaveAttribute('id', 'custom-msg');
      expect(message).toHaveAttribute('role', 'alert');
    });

    it('exports `ComboboxField` as a deprecated alias of `Field` and interoperates with `Field.Label`', () => {
      expect(ComboboxField).toBe(Field);

      const { container, getByTestId, getByRole } = render(
        <ComboboxField data-test-id="field" id="alias">
          <Field.Label data-test-id="label">Fruit</Field.Label>
          <Combobox>
            <Combobox.Option value="Apple" />
          </Combobox>
        </ComboboxField>
      );

      fireEvent.focus(container.querySelector('[data-garden-id="dropdowns.combobox.trigger"]')!);

      expect(getByTestId('field')).toHaveAttribute('data-garden-id', 'forms.field');
      expect(getByTestId('label')).toHaveAttribute('data-garden-id', 'forms.input_label');
      expect(getByRole('combobox', { name: 'Fruit' })).toHaveAttribute(
        'aria-labelledby',
        'alias--label'
      );
    });

    it('renders matching label, input, hint and message attributes on the server', () => {
      const html = renderToStaticMarkup(
        <ThemeProvider>
          <Field id="ssr">
            <Field.Label>L</Field.Label>
            <Field.Hint>H</Field.Hint>
            <Combobox />
            <Field.Message>M</Field.Message>
          </Field>
        </ThemeProvider>
      );
      const host = document.createElement('div');

      host.innerHTML = html;

      const label = host.querySelector('label');
      const hint = host.querySelector('[data-garden-id="forms.input_hint"]');
      const input = host.querySelector('input');
      const message = host.querySelector('[data-garden-id="forms.input_message"]');

      expect(label).toHaveAttribute('id', 'ssr--label');
      expect(label).toHaveAttribute('for', 'ssr--input');
      expect(input).toHaveAttribute('id', 'ssr--input');
      expect(input).toHaveAttribute('aria-labelledby', 'ssr--label');
      expect(input).not.toHaveAttribute('aria-describedby');
      expect(hint).toHaveAttribute('id', 'ssr--hint');
      expect(message).toHaveAttribute('id', 'ssr--message');
      expect(message).toHaveAttribute('role', 'alert');
    });
  });

  describe('accessible name', () => {
    const renderServerHost = (element: ReactElement) => {
      const host = document.createElement('div');

      host.innerHTML = renderToStaticMarkup(<ThemeProvider>{element}</ThemeProvider>);

      return host;
    };

    it.each([
      ['editable', true],
      ['non-editable', false]
    ] as const)(
      'applies root `aria-label` to the focusable element when standalone (%s)',
      (_mode, isEditable) => {
        const { container, getByLabelText, getByRole, getByTestId } = render(
          <Combobox data-test-id="combobox" isEditable={isEditable} aria-label="Fruit">
            <Combobox.Option value="Apple" />
          </Combobox>
        );

        revealEditableInput(container, isEditable);

        const combobox = getByRole('combobox', { name: 'Fruit' });
        const wrapper = getByTestId('combobox');

        expect(getByLabelText('Fruit')).toBe(combobox);
        expect(combobox).toHaveAttribute('aria-label', 'Fruit');
        expect(combobox).not.toHaveAttribute('aria-labelledby');
        expect(wrapper).not.toHaveAttribute('aria-label');
      }
    );

    it('forwards `inputProps["aria-label"]` to the trigger without naming the hidden input when non-editable', () => {
      const { getAllByLabelText, getByRole, getByTestId } = render(
        <Combobox
          isEditable={false}
          inputProps={
            {
              'aria-label': 'Fruit',
              'data-test-id': 'hidden-input'
            } as InputHTMLAttributes<HTMLInputElement>
          }
        >
          <Combobox.Option value="Apple" />
        </Combobox>
      );
      const trigger = getByRole('combobox', { name: 'Fruit' });
      const labelled = getAllByLabelText('Fruit');
      const hiddenInput = getByTestId('hidden-input');

      expect(labelled).toHaveLength(1);
      expect(labelled[0]).toBe(trigger);
      expect(trigger).toHaveAttribute('aria-label', 'Fruit');
      expect(trigger).not.toHaveAttribute('aria-labelledby');
      expect(hiddenInput.tagName).toBe('INPUT');
      expect(hiddenInput).not.toHaveAttribute('aria-label');
      expect(hiddenInput).not.toHaveAttribute('aria-labelledby');
    });

    it.each([
      ['editable, root', true, 'root'],
      ['non-editable, root', false, 'root'],
      ['editable, inputProps', true, 'inputProps'],
      ['non-editable, inputProps', false, 'inputProps']
    ] as const)(
      'keeps external `aria-labelledby` when standalone (%s)',
      (_mode, isEditable, source) => {
        const { container, getByLabelText, getByRole, getByTestId } = render(
          <div>
            <span id="ext-label">Fruit</span>
            <Combobox
              data-test-id="combobox"
              isEditable={isEditable}
              {...(source === 'root'
                ? { 'aria-labelledby': 'ext-label' }
                : { inputProps: { 'aria-labelledby': 'ext-label' } })}
            >
              <Combobox.Option value="Apple" />
            </Combobox>
          </div>
        );

        revealEditableInput(container, isEditable);

        const combobox = getByRole('combobox', { name: 'Fruit' });

        expect(getByLabelText('Fruit')).toBe(combobox);
        expect(combobox).toHaveAttribute('aria-labelledby', 'ext-label');
        expect(getByTestId('combobox')).not.toHaveAttribute('aria-labelledby');
      }
    );

    it.each([
      ['editable', true],
      ['non-editable', false]
    ] as const)(
      'gives `inputProps["aria-label"]` precedence over root `aria-label` (%s)',
      (_mode, isEditable) => {
        const { container, getByRole } = render(
          <Combobox
            isEditable={isEditable}
            aria-label="Root"
            inputProps={{ 'aria-label': 'Input' }}
          >
            <Combobox.Option value="Apple" />
          </Combobox>
        );

        revealEditableInput(container, isEditable);

        expect(getByRole('combobox', { name: 'Input' })).toBeInTheDocument();
      }
    );

    it.each([
      ['editable', true],
      ['non-editable', false]
    ] as const)(
      'resolves naming as a pair: `inputProps["aria-label"]` overrides root `aria-labelledby` (%s)',
      (_mode, isEditable) => {
        const { container, getByRole } = render(
          <div>
            <span id="root-label">Root</span>
            <Combobox
              isEditable={isEditable}
              aria-labelledby="root-label"
              inputProps={{ 'aria-label': 'Input' }}
            >
              <Combobox.Option value="Apple" />
            </Combobox>
          </div>
        );

        revealEditableInput(container, isEditable);

        const combobox = getByRole('combobox', { name: 'Input' });

        expect(combobox).toHaveAttribute('aria-label', 'Input');
        expect(combobox).not.toHaveAttribute('aria-labelledby');
      }
    );

    it.each([
      ['editable', true],
      ['non-editable', false]
    ] as const)(
      'resolves naming as a pair: `inputProps["aria-labelledby"]` overrides root `aria-label` (%s)',
      (_mode, isEditable) => {
        const { container, getByRole } = render(
          <div>
            <span id="input-label">Input</span>
            <Combobox
              isEditable={isEditable}
              aria-label="Root"
              inputProps={{ 'aria-labelledby': 'input-label' }}
            >
              <Combobox.Option value="Apple" />
            </Combobox>
          </div>
        );

        revealEditableInput(container, isEditable);

        const combobox = getByRole('combobox', { name: 'Input' });

        expect(combobox).toHaveAttribute('aria-labelledby', 'input-label');
        expect(combobox).not.toHaveAttribute('aria-label');
      }
    );

    it.each([
      ['editable, visible label', true, false],
      ['editable, hidden label', true, true],
      ['non-editable, visible label', false, false],
      ['non-editable, hidden label', false, true]
    ] as const)(
      'links `Field.Label` via `aria-labelledby` on client and server (%s)',
      (_mode, isEditable, isLabelHidden) => {
        const element = (
          <Field id="named">
            <Field.Label data-test-id="label" hidden={isLabelHidden}>
              Fruit
            </Field.Label>
            <Combobox isEditable={isEditable}>
              <Combobox.Option value="Apple" />
            </Combobox>
          </Field>
        );
        const { container, getByLabelText, getByRole, getByTestId } = render(element);

        revealEditableInput(container, isEditable);

        const label = getByTestId('label');
        const combobox = getByRole('combobox', { name: 'Fruit' });

        expect(getByLabelText('Fruit')).toBe(combobox);
        expect(combobox).toHaveAttribute('aria-labelledby', label.id);

        const host = renderServerHost(element);
        const serverLabel = host.querySelector('label');
        const serverCombobox = host.querySelector('[role="combobox"]');

        expect(serverCombobox).toHaveAttribute('aria-labelledby', serverLabel?.id);
      }
    );

    it.each([
      ['editable', true],
      ['non-editable', false]
    ] as const)(
      'omits `aria-labelledby` on client and server when `Field` has no label and `aria-label` is set (%s)',
      (_mode, isEditable) => {
        const element = (
          <Field id="no-label">
            <Combobox isEditable={isEditable} aria-label="Fruit">
              <Combobox.Option value="Apple" />
            </Combobox>
          </Field>
        );
        const { container, getByRole } = render(element);

        revealEditableInput(container, isEditable);

        const combobox = getByRole('combobox', { name: 'Fruit' });

        expect(combobox).toHaveAttribute('aria-label', 'Fruit');
        expect(combobox).not.toHaveAttribute('aria-labelledby');

        const host = renderServerHost(element);
        const serverCombobox = host.querySelector('[role="combobox"]');

        expect(serverCombobox).toHaveAttribute('aria-label', 'Fruit');
        expect(serverCombobox).not.toHaveAttribute('aria-labelledby');
      }
    );

    it.each([
      ['editable', true],
      ['non-editable', false]
    ] as const)(
      'uses `aria-label` on the server and lets `Field.Label` win after mount (%s)',
      (_mode, isEditable) => {
        const element = (
          <Field id="both">
            <Field.Label>Fruit</Field.Label>
            <Combobox isEditable={isEditable} aria-label="Other">
              <Combobox.Option value="Apple" />
            </Combobox>
          </Field>
        );
        const host = renderServerHost(element);
        const serverCombobox = host.querySelector('[role="combobox"]');

        expect(serverCombobox).toHaveAttribute('aria-label', 'Other');
        expect(serverCombobox).not.toHaveAttribute('aria-labelledby');

        const { container, getByRole } = render(element);

        revealEditableInput(container, isEditable);

        expect(getByRole('combobox', { name: 'Fruit' })).toHaveAttribute(
          'aria-labelledby',
          'both--label'
        );
      }
    );

    it('preserves the accessible name when toggling `isEditable`', () => {
      const { container, getByRole, rerender } = render(
        <Combobox isEditable aria-label="Fruit">
          <Combobox.Option value="Apple" />
        </Combobox>
      );

      revealEditableInput(container, true);
      expect(getByRole('combobox', { name: 'Fruit' }).tagName).toBe('INPUT');

      rerender(
        <Combobox isEditable={false} aria-label="Fruit">
          <Combobox.Option value="Apple" />
        </Combobox>
      );

      expect(getByRole('combobox', { name: 'Fruit' }).tagName).toBe('DIV');

      rerender(
        <Combobox isEditable aria-label="Fruit">
          <Combobox.Option value="Apple" />
        </Combobox>
      );

      revealEditableInput(container, true);
      expect(getByRole('combobox', { name: 'Fruit' }).tagName).toBe('INPUT');
    });

    /* mirrors the NODE_ENV save/restore pattern in TabList.test.tsx / Actions.test.tsx */
    describe('development warning', () => {
      const WARNING =
        'Warning: <Combobox> has no accessible name. Render a <Field.Label> (it can be `hidden`) or pass `aria-label` or `aria-labelledby`.';
      const ID_WARNING =
        "Warning: <Combobox> id changed after mount. The combobox keeps the ids from its first render, so they no longer match and can duplicate another combobox's ids. Keep the `id` on <Field> and <Combobox> stable, or omit it.";
      const environment = process.env.NODE_ENV;
      const consoleWarning = console.warn;

      const getNameWarnings = (spy: { mock: { calls: unknown[][] } }) =>
        spy.mock.calls.filter(args => String(args[0]).includes('has no accessible name'));
      const getIdWarnings = (spy: { mock: { calls: unknown[][] } }) =>
        spy.mock.calls.filter(args => String(args[0]).includes('id changed after mount'));

      beforeEach(() => {
        process.env.NODE_ENV = 'development';
        console.warn = vi.fn();
      });

      afterEach(() => {
        process.env.NODE_ENV = environment;
        console.warn = consoleWarning;
      });

      it.each([
        ['standalone editable', <Combobox key="1" />],
        ['standalone non-editable', <Combobox key="2" isEditable={false} />],
        [
          'standalone with listboxAriaLabel only',
          <Combobox key="3" isEditable={false} listboxAriaLabel="Fruit" />
        ],
        [
          'Field without a label',
          <Field key="4">
            <Combobox isEditable={false} />
          </Field>
        ],
        [
          'Field with an empty Field.Label',
          <Field key="5">
            <Field.Label />
            <Combobox isEditable={false} />
          </Field>
        ],
        [
          'labelled Field with missing aria-labelledby',
          <Field key="6">
            <Field.Label>Fruit</Field.Label>
            <Combobox isEditable={false} aria-labelledby="missing" />
          </Field>
        ]
      ] as const)('warns once for an unnamed combobox (%s)', (_label, element) => {
        const spy = vi.spyOn(console, 'warn');

        render(element);

        const warnings = getNameWarnings(spy);

        expect(warnings).toHaveLength(1);
        expect(warnings[0]![0]).toBe(WARNING);
      });

      it.each([
        ['standalone editable with root aria-label', <Combobox key="1" aria-label="Fruit" />],
        [
          'standalone non-editable with root aria-label',
          <Combobox key="2" isEditable={false} aria-label="Fruit" />
        ],
        [
          'standalone non-editable with inputProps aria-label',
          <Combobox key="3" isEditable={false} inputProps={{ 'aria-label': 'Fruit' }} />
        ],
        [
          'standalone with external aria-labelledby',
          <div key="4">
            <span id="warn-ext">Fruit</span>
            <Combobox isEditable={false} aria-labelledby="warn-ext" />
          </div>
        ],
        [
          'Field with visible label',
          <Field key="5">
            <Field.Label>Fruit</Field.Label>
            <Combobox />
          </Field>
        ],
        [
          'Field with hidden label',
          <Field key="6">
            <Field.Label hidden>Fruit</Field.Label>
            <Combobox isEditable={false} />
          </Field>
        ],
        [
          'Field with custom Combobox id',
          <Field key="7">
            <Field.Label>Fruit</Field.Label>
            <Combobox id="custom" isEditable={false} />
          </Field>
        ],
        [
          'Field with label rendered after Combobox',
          <Field key="8">
            <Combobox isEditable={false} />
            <Field.Label>Fruit</Field.Label>
          </Field>
        ],
        [
          'outer Field label referenced through inputProps',
          <Field key="9">
            <Field.Label id="outer-label" htmlFor="choice">
              Fruit
            </Field.Label>
            <Field>
              <Combobox
                isMultiselectable
                isAutocomplete
                inputProps={{ id: 'choice', 'aria-labelledby': 'outer-label' }}
              />
            </Field>
          </Field>
        ],
        [
          'standalone with aria-labelledby pointing at element named by aria-label',
          <div key="10">
            <svg aria-label="Fruit" id="warn-aria-label" />
            <Combobox isEditable={false} aria-labelledby="warn-aria-label" />
          </div>
        ]
      ] as const)('does not warn when named (%s)', (_label, element) => {
        const spy = vi.spyOn(console, 'warn');

        render(element);

        expect(getNameWarnings(spy)).toHaveLength(0);
      });

      it('does not warn under NODE_ENV=test', () => {
        process.env.NODE_ENV = 'test';
        const spy = vi.spyOn(console, 'warn');

        render(<Combobox isEditable={false} />);

        expect(getNameWarnings(spy)).toHaveLength(0);
      });

      it('does not warn during server rendering', () => {
        const spy = vi.spyOn(console, 'warn');

        renderToStaticMarkup(
          <ThemeProvider>
            <Combobox isEditable={false} />
          </ThemeProvider>
        );

        expect(getNameWarnings(spy)).toHaveLength(0);
      });

      it('warns only once when `isEditable` toggles', () => {
        const spy = vi.spyOn(console, 'warn');
        const { rerender } = render(<Combobox isEditable />);

        rerender(<Combobox isEditable={false} />);
        rerender(<Combobox isEditable />);

        expect(getNameWarnings(spy)).toHaveLength(1);
      });

      it.each([
        ['editable', true],
        ['non-editable', false]
      ] as const)('warns once when `<Field id>` changes after mount (%s)', (_mode, isEditable) => {
        const spy = vi.spyOn(console, 'warn');
        const { rerender } = render(
          <Field id="a">
            <Field.Label>Fruit</Field.Label>
            <Combobox isEditable={isEditable} />
          </Field>
        );

        expect(getIdWarnings(spy)).toHaveLength(0);

        rerender(
          <Field id="b">
            <Field.Label>Fruit</Field.Label>
            <Combobox isEditable={isEditable} />
          </Field>
        );

        const warnings = getIdWarnings(spy);

        expect(warnings).toHaveLength(1);
        expect(warnings[0]![0]).toBe(ID_WARNING);

        rerender(
          <Field id="c">
            <Field.Label>Fruit</Field.Label>
            <Combobox isEditable={isEditable} />
          </Field>
        );

        expect(getIdWarnings(spy)).toHaveLength(1);
      });

      it('warns once when standalone `<Combobox id>` changes after mount', () => {
        const spy = vi.spyOn(console, 'warn');
        const { rerender } = render(<Combobox id="a" aria-label="Fruit" />);

        expect(getIdWarnings(spy)).toHaveLength(0);

        rerender(<Combobox id="b" aria-label="Fruit" />);

        const warnings = getIdWarnings(spy);

        expect(warnings).toHaveLength(1);
        expect(warnings[0]![0]).toBe(ID_WARNING);

        rerender(<Combobox id="c" aria-label="Fruit" />);

        expect(getIdWarnings(spy)).toHaveLength(1);
      });

      it.each([
        ['added', undefined, 'a'],
        ['removed', 'a', undefined]
      ] as const)('warns when `<Field id>` is %s after mount', (_label, initialId, updatedId) => {
        const spy = vi.spyOn(console, 'warn');
        const { rerender } = render(
          <Field id={initialId}>
            <Field.Label>Fruit</Field.Label>
            <Combobox />
          </Field>
        );

        rerender(
          <Field id={updatedId}>
            <Field.Label>Fruit</Field.Label>
            <Combobox />
          </Field>
        );

        const warnings = getIdWarnings(spy);

        expect(warnings).toHaveLength(1);
        expect(warnings[0]![0]).toBe(ID_WARNING);
      });

      it('warns once when a keyed list reorders with index-derived ids', () => {
        const spy = vi.spyOn(console, 'warn');
        const renderList = (items: string[]) => (
          <>
            {items.map((item, index) => (
              <Field key={item} id={`row${index}`}>
                <Field.Label>{item}</Field.Label>
                <Combobox />
              </Field>
            ))}
          </>
        );
        const { rerender } = render(renderList(['Pear']));

        expect(getIdWarnings(spy)).toHaveLength(0);

        rerender(renderList(['Apple', 'Pear']));

        const warnings = getIdWarnings(spy);

        expect(warnings).toHaveLength(1);
        expect(warnings[0]![0]).toBe(ID_WARNING);
      });

      it('does not warn when a keyed list reorders without ids', () => {
        const spy = vi.spyOn(console, 'warn');
        const renderList = (items: string[]) => (
          <>
            {items.map(item => (
              <Field key={item}>
                <Field.Label>{item}</Field.Label>
                <Combobox />
              </Field>
            ))}
          </>
        );
        const { rerender } = render(renderList(['Pear']));

        rerender(renderList(['Apple', 'Pear']));

        expect(getIdWarnings(spy)).toHaveLength(0);
      });

      it('does not warn when a keyed list reorders with stable item-derived ids', () => {
        const spy = vi.spyOn(console, 'warn');
        const renderList = (items: string[]) => (
          <>
            {items.map(item => (
              <Field key={item} id={`row-${item}`}>
                <Field.Label>{item}</Field.Label>
                <Combobox />
              </Field>
            ))}
          </>
        );
        const { rerender } = render(renderList(['Pear']));

        rerender(renderList(['Apple', 'Pear']));

        expect(getIdWarnings(spy)).toHaveLength(0);
      });

      it('does not warn when `id` is unchanged across rerenders', () => {
        const spy = vi.spyOn(console, 'warn');
        const { rerender } = render(
          <Field id="a">
            <Field.Label>Fruit</Field.Label>
            <Combobox placeholder="First" />
          </Field>
        );

        rerender(
          <Field id="a">
            <Field.Label>Fruit</Field.Label>
            <Combobox placeholder="Second" />
          </Field>
        );

        expect(getIdWarnings(spy)).toHaveLength(0);
      });

      it('does not warn on id change under NODE_ENV=test', () => {
        process.env.NODE_ENV = 'test';
        const spy = vi.spyOn(console, 'warn');
        const { rerender } = render(
          <Field id="a">
            <Field.Label>Fruit</Field.Label>
            <Combobox />
          </Field>
        );

        rerender(
          <Field id="b">
            <Field.Label>Fruit</Field.Label>
            <Combobox />
          </Field>
        );

        expect(getIdWarnings(spy)).toHaveLength(0);
      });
    });
  });
});
