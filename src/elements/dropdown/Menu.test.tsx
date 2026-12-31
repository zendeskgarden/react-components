/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { act } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { forwardRef, createRef } from 'react';
import { vi } from 'vitest';

import { RTL_THEME, render } from '../../test/render';
import PALETTE from '../../theming/elements/palette';
import DEFAULT_THEME from '../../theming/elements/theme';
import { getColor } from '../../theming/utils/getColor';
import { IMenuProps } from '../../types/elements';
import { Menu } from './Menu';

interface TestMenuProps extends Omit<IMenuProps, 'button'> {
  button?: IMenuProps['button'];
}

const TestMenu = forwardRef<HTMLUListElement, TestMenuProps>(
  ({ button = 'trigger', children, ...props }, ref) => (
    <Menu data-test-id="menu" button={button} {...props} ref={ref}>
      {children}
    </Menu>
  )
);

TestMenu.displayName = 'TestMenu';

/**
 * Flush floating-ui-related microtasks before interacting with test fixture
 * https://floating-ui.com/docs/react#testing
 */
// eslint-disable-next-line require-await
const floating = async () => {
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  return act(async () => {});
};

describe('Menu', () => {
  const user = userEvent.setup();

  it('passes ref to underlying DOM element', async () => {
    const ref = createRef<HTMLUListElement>();
    const { getByTestId } = render(<TestMenu ref={ref} />);

    await floating();
    const menu = getByTestId('menu');

    expect(menu).toBe(ref.current);
  });

  it('renders in rtl', async () => {
    const { getByTestId } = render(
      <TestMenu>
        <Menu.Item value="item" />
      </TestMenu>,
      {
        theme: RTL_THEME
      }
    );

    await floating();

    expect(getByTestId('menu')).toBeTruthy();
  });

  it('renders with button label', async () => {
    const { getByRole } = render(<TestMenu button="click me" />);

    await floating();
    const button = getByRole('button');

    expect(button).toHaveTextContent('click me');
  });

  it('renders with button callback', async () => {
    const { getByTestId } = render(
      <TestMenu
        button={props => (
          <span {...props} data-test-id="custom-trigger">
            Custom trigger
          </span>
        )}
      />
    );

    await floating();
    const trigger = getByTestId('custom-trigger');

    expect(trigger).toBeTruthy();
    expect(trigger).toHaveAttribute('role', 'button');
  });

  it('passes disabled from buttonProps to container props', async () => {
    const { getByRole } = render(<TestMenu button="click me" buttonProps={{ disabled: true }} />);

    await floating();
    const trigger = getByRole('button');

    expect(trigger).toHaveAttribute('disabled');
  });

  it('passes handlers from buttonProps to container props', async () => {
    const onClick = vi.fn();
    const onKeyDown = vi.fn();
    const { getByRole } = render(
      <TestMenu button="click me" buttonProps={{ onClick, onKeyDown }} />
    );

    await floating();
    const trigger = getByRole('button');

    await user.click(trigger);
    expect(onClick).toHaveBeenCalled();

    trigger.focus();
    await user.keyboard(' ');
    expect(onKeyDown).toHaveBeenCalled();
  });

  it('merges an object ref from buttonProps with the trigger ref', async () => {
    const ref = createRef<HTMLButtonElement>();
    const { getByRole } = render(
      <TestMenu
        button={props => (
          <button type="button" {...props}>
            Custom trigger
          </button>
        )}
        buttonProps={{ ref }}
      >
        <Menu.Item value="Flower" />
      </TestMenu>
    );

    await floating();
    const trigger = getByRole('button', { name: 'Custom trigger' });

    expect(ref.current).toBe(trigger);

    trigger.focus();
    await user.keyboard('{ArrowDown}');
    expect(getByRole('menuitem', { name: 'Flower' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(trigger).toHaveFocus();
  });

  it('merges a callback ref from buttonProps with the trigger ref', async () => {
    const ref = vi.fn();
    const { getByRole } = render(
      <TestMenu
        button={props => (
          <button type="button" {...props}>
            Custom trigger
          </button>
        )}
        buttonProps={{ ref }}
      >
        <Menu.Item value="Flower" />
      </TestMenu>
    );

    await floating();
    const trigger = getByRole('button', { name: 'Custom trigger' });

    expect(ref).toHaveBeenCalledWith(trigger);

    trigger.focus();
    await user.keyboard('{ArrowDown}');
    expect(getByRole('menuitem', { name: 'Flower' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(trigger).toHaveFocus();
  });

  it('applies `defaultExpanded`', async () => {
    const { getByText } = render(
      <TestMenu defaultExpanded>
        <Menu.Item value="Flower" />
      </TestMenu>
    );

    await floating();
    const item = getByText('Flower');

    expect(item).toBeVisible();
  });

  it('applies `defaultFocusedValue` after a keyboard event opens the menu', async () => {
    const { getByTestId, getByRole } = render(
      <TestMenu defaultFocusedValue="Cactus">
        <Menu.Item value="Flower" data-test-id="item-01">
          Flower
          <Menu.ItemMeta>Smooth</Menu.ItemMeta>
        </Menu.Item>
        <Menu.Separator />
        <Menu.Item value="Cactus" data-test-id="item-02">
          Cactus
          <Menu.ItemMeta>Pointy</Menu.ItemMeta>
        </Menu.Item>
      </TestMenu>
    );

    await floating();
    const trigger = getByRole('button');

    // open menu with onClick
    await user.click(trigger);
    const item = getByTestId('item-02');
    // focus remains on trigger with mouseEvents
    expect(trigger).toHaveFocus();

    // close menu
    await user.click(trigger);
    expect(item).not.toBeVisible();

    // open menu with keyboard
    trigger.focus();
    await user.keyboard(' ');
    // focus is on the focused item associated with `defaultFocusedValue`
    expect(item).toHaveFocus();
  });

  it('applies `isCompact` styling', async () => {
    const renderButton = vi.fn();

    const { getByTestId } = render(
      <TestMenu isCompact isExpanded button={renderButton}>
        <Menu.Item value="Flower" data-test-id="item-01" />
        <Menu.Item value="Cactus" data-test-id="item-02" />
      </TestMenu>
    );

    await floating();
    const item = getByTestId('item-01');

    expect(renderButton).toHaveBeenCalledWith(expect.objectContaining({ size: 'small' }));
    expect(item).toHaveStyleRule('min-height', '28px');
  });

  it('portals the menu with `appendToNode`', async () => {
    const { container, rerender } = render(<TestMenu />);

    await floating();

    expect(container.querySelector('[role="menu"]')).not.toBeNull();

    const node = document.createElement('DIV');

    document.body.appendChild(node);

    rerender(<TestMenu appendToNode={node} />);
    await floating();

    expect(container.querySelector('[role="menu"]')).toBeNull();
    expect(node.querySelector('[role="menu"]')).not.toBeNull();
  });

  it('renders with correct `maxHeight`', async () => {
    const { getByRole } = render(
      <TestMenu maxHeight="100px" defaultExpanded>
        {['Apple', 'Cherry', 'Aster', 'Daisy', 'Ivy', 'Poppy'].map(item => (
          <Menu.Item value={item} key={item}>
            {item}
          </Menu.Item>
        ))}
      </TestMenu>
    );

    await floating();
    const menu = getByRole('menu');

    expect(menu).toHaveStyleRule('max-height', '100px');
  });

  it('renders with correct `minHeight`', async () => {
    const { getByRole } = render(
      <TestMenu minHeight="150px" defaultExpanded>
        {['Apple', 'Cherry', 'Aster', 'Daisy', 'Ivy', 'Poppy'].map(item => (
          <Menu.Item value={item} key={item}>
            {item}
          </Menu.Item>
        ))}
      </TestMenu>
    );

    await floating();
    const menu = getByRole('menu');

    expect(menu).toHaveStyleRule('min-height', '150px');
  });

  it('renders with correct `zIndex`', async () => {
    const { getByRole } = render(
      <TestMenu zIndex={50} defaultExpanded>
        <Menu.Item value="item-01">Apple</Menu.Item>
      </TestMenu>
    );

    await floating();
    const floatingElement = getByRole('menu').parentElement!;

    expect(floatingElement).toHaveStyleRule('z-index', '50');
  });

  it('keeps its padding over the wrapper menu styles', async () => {
    const { getByRole } = render(
      <TestMenu defaultExpanded>
        <Menu.Item value="item-01" />
      </TestMenu>
    );

    await floating();
    const { paddingTop, paddingRight, paddingBottom, paddingLeft } = getComputedStyle(
      getByRole('menu')
    );

    [paddingTop, paddingRight, paddingBottom, paddingLeft].forEach(padding =>
      expect(padding).toBe(DEFAULT_THEME.space.xxs)
    );
  });

  it('separates rows with a gap, except at the start and around separators', async () => {
    const { getByTestId } = render(
      <TestMenu defaultExpanded>
        <Menu.Item value="item-01" data-test-id="first" />
        <Menu.Item value="item-02" data-test-id="second" />
        <Menu.Separator data-test-id="separator" />
        <Menu.Item value="item-03" data-test-id="after-separator" />
        <Menu.Item value="item-04" href="#" data-test-id="link" />
        <Menu.ItemGroup legend="Plants" data-test-id="group">
          <Menu.Item value="Flower" />
        </Menu.ItemGroup>
      </TestMenu>
    );

    await floating();
    const gap = (testId: string) =>
      getComputedStyle(getByTestId(testId)).getPropertyValue('margin-block-start');

    expect(gap('first')).toBe('');
    expect(gap('second')).toBe('2px');
    expect(gap('separator')).toBe('');
    expect(gap('after-separator')).toBe('');
    expect(gap('link')).toBe('2px');
    expect(gap('group')).toBe('2px');
  });

  describe('Menu.Item', () => {
    it('renders with icon', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.Item value="item-01" icon={<svg data-test-id="icon" />} data-test-id="item">
            Apple
          </Menu.Item>
        </TestMenu>
      );

      await floating();
      const item = getByTestId('item');
      const icon = getByTestId('icon');

      expect(icon).not.toBeNull();
      expect(icon.closest('[role="menuitem"]')).toBe(item);
    });

    it('renders as disabled', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.Item value="item-01" isDisabled data-test-id="item">
            Apple
          </Menu.Item>
        </TestMenu>
      );

      await floating();
      const item = getByTestId('item');

      expect(item).toHaveAttribute('aria-disabled', 'true');
    });

    it('renders as "next" type', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.Item value="item-01" type="next" data-test-id="item">
            Apple
          </Menu.Item>
        </TestMenu>
      );

      await floating();
      const icon = getByTestId('item').querySelector('svg')!;

      expect(icon).toBeVisible();
    });

    it('renders as "previous" type', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.Item value="item-01" type="previous" data-test-id="item">
            Apple
          </Menu.Item>
        </TestMenu>
      );

      await floating();
      const icon = getByTestId('item').querySelector('svg')!;

      expect(icon).toBeVisible();
    });

    it('renders as "danger" type', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.Item value="item-01" type="danger" data-test-id="item">
            Apple
          </Menu.Item>
        </TestMenu>
      );

      await floating();
      const item = getByTestId('item');
      const icon = item.querySelector('svg')!;

      expect(item).toHaveStyleRule('color', PALETTE.red[700]);
      expect(icon).not.toBeVisible();
    });

    it('renders as "add" type', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.Item value="item-01" type="add" data-test-id="item">
            Apple
          </Menu.Item>
        </TestMenu>
      );

      await floating();
      const icon = getByTestId('item').querySelector('svg')!;

      expect(icon).toBeVisible();
    });

    it('has rounded corners', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.Item value="item-01" data-test-id="item">
            Apple
          </Menu.Item>
        </TestMenu>
      );

      await floating();
      const item = getByTestId('item');

      expect(item).toHaveStyleRule('border-radius', DEFAULT_THEME.borderRadii.sm);
      expect(item).not.toHaveStyleRule('overflow', 'hidden');
      expect(item).not.toHaveStyleRule('position', 'absolute', { modifier: '&::before' });
    });

    it('renders a stripe on the active item', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded focusedValue="item-01">
          <Menu.Item value="item-01" data-test-id="item">
            Apple
          </Menu.Item>
        </TestMenu>
      );

      await floating();
      const item = getByTestId('item');
      const modifier = '&::before';

      expect(item).toHaveStyleRule('box-shadow', 'none');
      expect(item).toHaveStyleRule('overflow', 'hidden');
      expect(item).toHaveStyleRule('position', 'absolute', { modifier });
      expect(item).toHaveStyleRule('inset-inline-start', '0', { modifier });
      expect(item).toHaveStyleRule('width', `${DEFAULT_THEME.space.base}px`, { modifier });
      expect(item).toHaveStyleRule(
        'background-color',
        getColor({ theme: DEFAULT_THEME, variable: 'border.primaryEmphasis' }),
        { modifier }
      );
      expect(item).toHaveStyleRule(
        'border-inline-end',
        `${DEFAULT_THEME.borderWidths.sm} solid ${getColor({ theme: DEFAULT_THEME, variable: 'background.default' })}`,
        { modifier }
      );
    });

    it('renders the stripe on the active item in rtl', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded focusedValue="item-01">
          <Menu.Item value="item-01" data-test-id="item">
            Apple
          </Menu.Item>
        </TestMenu>,
        { theme: RTL_THEME }
      );

      await floating();

      expect(getByTestId('item')).toHaveStyleRule('inset-inline-start', '0', {
        modifier: '&::before'
      });
    });

    it('does not render a stripe on a disabled item', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded focusedValue="item-01">
          <Menu.Item value="item-01" isDisabled data-test-id="item">
            Apple
          </Menu.Item>
        </TestMenu>
      );

      await floating();

      expect(getByTestId('item')).toHaveStyleRule('display', 'none', {
        modifier: "&[aria-disabled='true']::before"
      });
    });

    it('applies `items` with default selection', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded defaultFocusedValue="Cactus">
          <Menu.ItemGroup legend="Plants" type="checkbox">
            <Menu.Item value="Flower" data-test-id="flower" />
            <Menu.Item value="Cactus" data-test-id="cactus" isSelected />
          </Menu.ItemGroup>
        </TestMenu>
      );

      await floating();
      const itemOne = getByTestId('flower').querySelector('svg');
      const itemTwo = getByTestId('cactus').querySelector('svg');

      expect(itemOne).not.toBeVisible();
      expect(itemTwo).toBeVisible();
    });
  });

  describe('Menu.ItemMeta', () => {
    it('throws if rendered outside of a Menu.Item component', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

      expect(() => {
        render(
          <TestMenu defaultExpanded>
            <Menu.ItemMeta>Meta</Menu.ItemMeta>
          </TestMenu>
        );
      }).toThrow('Error: this component must be rendered within a <Menu.Item>.');

      consoleSpy.mockRestore();
    });
  });

  describe('Menu.ItemGroup', () => {
    it('renders with legend', async () => {
      const { getByText } = render(
        <TestMenu defaultExpanded>
          <Menu.ItemGroup legend="Plants">
            <Menu.Item value="Flower" />
            <Menu.Item value="Cactus" />
          </Menu.ItemGroup>
        </TestMenu>
      );

      await floating();
      const legend = getByText('Plants');

      expect(legend).toBeVisible();
    });

    it('renders separator with legend', async () => {
      const { getByRole } = render(
        <TestMenu defaultExpanded>
          <Menu.ItemGroup data-test-id="group" legend="Plants">
            <Menu.Item value="Flower" />
            <Menu.Item value="Cactus" />
          </Menu.ItemGroup>
        </TestMenu>
      );

      await floating();
      const separator = getByRole('group').firstElementChild!;

      expect(separator).toBeVisible();
      expect(separator).toBeEmptyDOMElement();
    });

    it('rounds the legend and not the group', async () => {
      const { getByTestId, getByText } = render(
        <TestMenu defaultExpanded>
          <Menu.ItemGroup data-test-id="group" legend="Plants">
            <Menu.Item value="Flower" />
          </Menu.ItemGroup>
        </TestMenu>
      );

      await floating();

      expect(getByTestId('group')).not.toHaveStyleRule('border-radius');
      expect(getByText('Plants').closest('[data-garden-id="dropdowns.menu.item"]')).toHaveStyleRule(
        'border-radius',
        DEFAULT_THEME.borderRadii.sm
      );
    });

    it('separates the rows of a group with a gap, except around separators', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.ItemGroup legend="Plants">
            <Menu.Item value="Flower" data-test-id="first" />
            <Menu.Item value="Cactus" data-test-id="second" />
            <Menu.Separator data-test-id="separator" />
            <Menu.Item value="Fern" data-test-id="after-separator" />
          </Menu.ItemGroup>
        </TestMenu>
      );

      await floating();
      const gap = (testId: string) =>
        getComputedStyle(getByTestId(testId)).getPropertyValue('margin-block-start');

      expect(gap('first')).toBe('');
      expect(gap('second')).toBe('2px');
      expect(gap('separator')).toBe('');
      expect(gap('after-separator')).toBe('');
    });

    it('renders with aria-label', async () => {
      const { getByRole } = render(
        <TestMenu defaultExpanded>
          <Menu.ItemGroup data-test-id="group" type="checkbox" aria-label="Select a plant">
            <Menu.Item value="Flower" />
            <Menu.Item value="Cactus" />
          </Menu.ItemGroup>
        </TestMenu>
      );

      await floating();
      const group = getByRole('group');

      expect(group).toHaveAttribute('aria-label', 'Select a plant');
    });

    it('renders with legend icon', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.ItemGroup icon={<svg data-test-id="icon" />} legend="Plants">
            <Menu.Item value="Flower" />
            <Menu.Item value="Cactus" />
          </Menu.ItemGroup>
        </TestMenu>
      );

      await floating();
      const icon = getByTestId('icon');

      expect(icon).toBeVisible();
    });

    it('overrides label with content if provided', async () => {
      const { getByText } = render(
        <TestMenu defaultExpanded>
          <Menu.ItemGroup legend="Plants" content="stnalP">
            <Menu.Item value="Flower" />
            <Menu.Item value="Cactus" />
          </Menu.ItemGroup>
        </TestMenu>
      );

      await floating();
      const content = getByText('stnalP');

      expect(content).toBeVisible();
    });

    it('does not render icon without visual label', async () => {
      const { queryByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.ItemGroup icon={<svg data-test-id="group-icon" />} aria-label="Plants">
            <Menu.Item value="Flower" />
            <Menu.Item value="Cactus" />
          </Menu.ItemGroup>
        </TestMenu>
      );

      await floating();
      const icon = queryByTestId('group-icon');

      expect(icon).toBeNull();
    });

    it('renders icon with content', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.ItemGroup icon={<svg data-test-id="group-icon" />} legend="Plants">
            <Menu.Item value="Flower" />
            <Menu.Item value="Cactus" />
          </Menu.ItemGroup>
        </TestMenu>
      );

      await floating();
      const icon = getByTestId('group-icon');

      expect(icon).toBeVisible();
    });
  });

  /**
   * These are meant to validate that container-menu is
   * hooked up correctly and in the correct places, rather
   * than exhaustive functional tests
   */
  describe('Menu.Separator', () => {
    it('has horizontal margin', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.Item value="item-01" />
          <Menu.Separator data-test-id="separator" />
          <Menu.Item value="item-02" />
        </TestMenu>
      );

      await floating();
      const { marginTop, marginRight, marginBottom, marginLeft } = getComputedStyle(
        getByTestId('separator')
      );

      expect([marginTop, marginRight, marginBottom, marginLeft]).toEqual([
        DEFAULT_THEME.space.xxs,
        DEFAULT_THEME.space.xs,
        DEFAULT_THEME.space.xxs,
        DEFAULT_THEME.space.xs
      ]);
    });
  });

  describe('interaction', () => {
    it('opens menu on button click', async () => {
      const { queryByTestId, getByRole } = render(
        <TestMenu>
          <Menu.Item value="Flower" data-test-id="item-01" />
          <Menu.Item value="Cactus" />
        </TestMenu>
      );

      await floating();
      const button = getByRole('button');

      await act(async () => {
        await user.click(button);
      });

      expect(queryByTestId('item-01')).not.toBeNull();
    });

    it('closes menu on item click', async () => {
      const { getByTestId, getByRole, queryByRole } = render(
        <TestMenu>
          <Menu.Item value="Flower" data-test-id="item-01" />
          <Menu.Item value="Cactus" />
        </TestMenu>
      );

      await floating();
      const button = getByRole('button');

      await act(async () => {
        await user.click(button);
      });

      const item = getByTestId('item-01')!;

      expect(button).toHaveAttribute('aria-expanded', 'true');
      expect(queryByRole('menuitem', { name: 'Flower' })).toBe(item);

      await act(async () => {
        await user.click(item);
      });

      expect(button).toHaveAttribute('aria-expanded', 'false');
      expect(queryByRole('menuitem', { name: 'Flower' })).toBeNull();
    });

    it('correctly selects checkbox item', async () => {
      const { getByTestId } = render(
        <TestMenu isExpanded>
          <Menu.ItemGroup type="checkbox" aria-label="Plants">
            <Menu.Item value="Flower" data-test-id="flower" />
            <Menu.Item value="Cactus" />
          </Menu.ItemGroup>
        </TestMenu>
      );

      await floating();
      const item = getByTestId('flower');

      await act(async () => {
        await user.click(item);
      });

      expect(item).toHaveAttribute('aria-checked', 'true');
    });

    it('correctly selects radio item', async () => {
      const { getByTestId } = render(
        <TestMenu isExpanded>
          <Menu.ItemGroup type="radio" aria-label="Plants">
            <Menu.Item value="Flower" name="plants" data-test-id="flower" />
            <Menu.Item value="Cactus" name="plants" />
          </Menu.ItemGroup>
        </TestMenu>
      );

      await floating();
      const item1 = getByTestId('flower');

      await act(async () => {
        await user.click(item1);
      });

      expect(item1).toHaveAttribute('aria-checked', 'true');
    });

    it('correctly moves radio item selection', async () => {
      const { getByTestId } = render(
        <TestMenu isExpanded>
          <Menu.ItemGroup type="radio" aria-label="Plants">
            <Menu.Item value="Flower" name="plants" data-test-id="flower" />
            <Menu.Item value="Cactus" name="plants" data-test-id="cactus" />
          </Menu.ItemGroup>
        </TestMenu>
      );

      await floating();
      const item1 = getByTestId('flower');
      const item2 = getByTestId('cactus');

      await act(async () => {
        await user.click(item1);
      });

      expect(item1).toHaveAttribute('aria-checked', 'true');

      await act(async () => {
        await user.click(item2);
      });

      expect(item1).toHaveAttribute('aria-checked', 'false');
      expect(item2).toHaveAttribute('aria-checked', 'true');
    });

    it('renders with `fallbackPlacements`', async () => {
      const { getByRole } = render(
        <TestMenu defaultExpanded fallbackPlacements={['top-start']}>
          <Menu.Item value="item" />
        </TestMenu>
      );

      await floating();

      expect(getByRole('menu')).toBeTruthy();
    });
  });

  describe('controlled', () => {
    const handleChange = vi.fn();

    beforeEach(() => {
      handleChange.mockReset();
    });

    it('calls onChange as expected', async () => {
      const { getByRole, getByTestId } = render(
        <TestMenu isExpanded focusedValue="Cactus" onChange={handleChange}>
          <Menu.Item value="Flower" data-test-id="flower" />
          <Menu.Item value="Cactus" />
        </TestMenu>
      );

      await floating();
      const trigger = getByRole('button');
      const item1 = getByTestId('flower');

      await act(async () => {
        await user.click(item1);
      });

      const changeTypes = handleChange.mock.calls.map(([change]) => change.type);

      expect(changeTypes).toMatchObject(['menuItem:mouseMove', 'menuItem:click']);
      expect(trigger).toHaveFocus();
    });

    it('handles `focusedValue` and `isExpanded` as expected', async () => {
      const { getByTestId, getByRole } = render(
        <TestMenu isExpanded focusedValue="Cactus">
          <Menu.Item value="Flower" />
          <Menu.Item value="Cactus" data-test-id="cactus" />
        </TestMenu>
      );

      await floating();
      const focusedItem = getByTestId('cactus');

      expect(getByRole('menu')).toBeVisible();
      expect(focusedItem).toHaveFocus();
    });

    it('handles `selectedItems` as expected', async () => {
      const { getByTestId } = render(
        <TestMenu
          isExpanded
          selectedItems={[
            { value: 'Apple', type: 'checkbox' },
            { value: 'Grape', type: 'checkbox' }
          ]}
        >
          <Menu.ItemGroup type="checkbox" aria-label="Fruits">
            <Menu.Item value="Apple" data-test-id="apple" />
            <Menu.Item value="Orange" />
            <Menu.Item value="Grape" data-test-id="grape" />
          </Menu.ItemGroup>
        </TestMenu>
      );

      await floating();
      expect(getByTestId('apple')).toHaveAttribute('aria-checked', 'true');
      expect(getByTestId('grape')).toHaveAttribute('aria-checked', 'true');
    });
  });

  describe('`data-garden-id` attribute', () => {
    it('has the correct `data-garden-id`', async () => {
      const { getByRole } = render(<TestMenu button="click me" />);

      await floating();
      const button = getByRole('button');

      expect(button).toHaveAttribute('data-garden-id', 'buttons.button');
    });
  });

  describe('Item link behavior', () => {
    it('renders with href as anchor tag', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.Item value="item-01" href="https://example.com" isExternal data-test-id="item">
            Example Link
          </Menu.Item>
        </TestMenu>
      );
      await floating();
      const item = getByTestId('item');
      const link = item.firstChild!;

      expect(item.nodeName).toBe('LI');
      expect(link.nodeName).toBe('A');
      expect(link).toHaveAttribute('href', 'https://example.com');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('has rounded corners and an active stripe', async () => {
      const { getByTestId, rerender } = render(
        <TestMenu defaultExpanded>
          <Menu.Item value="item-01" href="https://example.com" data-test-id="item">
            Example Link
          </Menu.Item>
        </TestMenu>
      );

      await floating();
      const link = getByTestId('item').firstElementChild!;

      expect(link).toHaveStyleRule('border-radius', DEFAULT_THEME.borderRadii.sm);
      expect(link).not.toHaveStyleRule('overflow', 'hidden');

      rerender(
        <TestMenu defaultExpanded focusedValue="item-01">
          <Menu.Item value="item-01" href="https://example.com" data-test-id="item">
            Example Link
          </Menu.Item>
        </TestMenu>
      );
      await floating();
      const activeLink = getByTestId('item').firstElementChild!;

      expect(activeLink).toHaveStyleRule('overflow', 'hidden');
      expect(activeLink).toHaveStyleRule('position', 'absolute', { modifier: '&::before' });
      expect(activeLink).toHaveStyleRule('display', 'none', {
        modifier: "&[aria-disabled='true']::before"
      });
    });

    it('renders with isExternal=false correctly', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.Item
            value="item-01"
            href="https://example.com"
            isExternal={false}
            data-test-id="item"
          >
            Internal Link
          </Menu.Item>
        </TestMenu>
      );
      await floating();
      const item = getByTestId('item');
      const link = item.firstChild!;

      expect(item.nodeName).toBe('LI');
      expect(link.nodeName).toBe('A');
      expect(link).toHaveAttribute('href', 'https://example.com');
      expect(link).not.toHaveAttribute('target');
      expect(link).not.toHaveAttribute('rel');
    });

    it('renders with isSelected correctly', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded>
          <Menu.Item value="item-01" href="https://example.com" isSelected data-test-id="item">
            Example Link
          </Menu.Item>
        </TestMenu>
      );
      await floating();
      const link = getByTestId('item').firstChild!;

      expect(link.nodeName).toBe('A');
      expect(link).toHaveAttribute('href', 'https://example.com');
      expect(link).toHaveAttribute('aria-current', 'page');
    });

    it('renders with controlled selection correctly', async () => {
      const { getByTestId } = render(
        <TestMenu defaultExpanded selectedItems={[{ value: 'item-01' }]}>
          <Menu.Item value="item-01" href="#01" isSelected data-test-id="item-01">
            Link 1
          </Menu.Item>
          <Menu.Item value="item-02" href="#02" isSelected data-test-id="item-02">
            Link 2
          </Menu.Item>
        </TestMenu>
      );
      await floating();

      expect(getByTestId('item-01').firstChild).toHaveAttribute('aria-current', 'page');
      expect(getByTestId('item-02').firstChild).not.toHaveAttribute('aria-current');
    });

    it('throws error when href is used with a selection type', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

      expect(() => {
        render(
          <TestMenu defaultExpanded>
            <Menu.ItemGroup type="checkbox" aria-label="Plants">
              <Menu.Item value="Flower" href="https://example.com" />
            </Menu.ItemGroup>
          </TestMenu>
        );
      }).toThrow("Error: expected useMenu anchor item 'Flower' to not use 'checkbox'");

      consoleSpy.mockRestore();
    });

    it('throws error when href is used with option type', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

      expect(() => {
        render(
          <TestMenu defaultExpanded>
            <Menu.Item value="item-01" href="https://example.com" type="add" />
          </TestMenu>
        );
      }).toThrow(/can't use type/u);

      consoleSpy.mockRestore();
    });
  });
});
