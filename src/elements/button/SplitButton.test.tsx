/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { render } from '../../test/render';
import DEFAULT_THEME from '../../theming/elements/theme';
import { StyledSplitButton } from '../../views/button/StyledSplitButton';
import { Button } from './Button';
import { ChevronButton } from './ChevronButton';
import { SplitButton } from './SplitButton';

describe('SplitButton', () => {
  it('renders child buttons as expected', () => {
    const { getByTestId } = render(
      <SplitButton>
        <Button data-test-id="button">Test</Button>
        <ChevronButton data-test-id="chevron" />
      </SplitButton>
    );

    expect(getByTestId('button')).not.toBeNull();
    expect(getByTestId('chevron')).not.toBeNull();
  });

  describe('Chevron icon size', () => {
    const svgModifier = `${StyledSplitButton} && svg`;

    it('renders a compact chevron at small size', () => {
      const { getByTestId } = render(
        <SplitButton>
          <Button size="small">Test</Button>
          <ChevronButton data-test-id="chevron" size="small" aria-label="more" />
        </SplitButton>
      );

      ['width', 'height'].forEach(property => {
        expect(getByTestId('chevron')).toHaveStyleRule(property, DEFAULT_THEME.iconSizes.md, {
          modifier: svgModifier
        });
      });
    });

    it.each(['medium', 'large'] as const)('renders the default icon size at %s size', size => {
      const { getByTestId } = render(
        <SplitButton>
          <Button size={size}>Test</Button>
          <ChevronButton data-test-id="chevron" size={size} aria-label="more" />
        </SplitButton>
      );

      ['width', 'height'].forEach(property => {
        expect(getByTestId('chevron')).toHaveStyleRule(property, DEFAULT_THEME.space.md, {
          modifier: svgModifier
        });
      });
    });
  });
});
