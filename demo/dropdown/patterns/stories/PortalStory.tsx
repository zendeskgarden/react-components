/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { useRef } from 'react';
import { styled } from 'styled-components';

import {
  Combobox,
  ComboboxField as Field,
  IGardenTheme,
  Menu,
  Paragraph
} from '../../../../src/index';
import { getColor } from '../../../../src/theming/utils/getColor';

interface IArgs {
  listboxAppendToNode: boolean;
  menuAppendToNode: boolean;
}

export const StyledContainer = styled.div<{ theme: IGardenTheme }>`
  position: relative;
  border: ${p => p.theme.borders.sm};
  border-radius: ${p => p.theme.borderRadii.md};
  border-color: ${p => getColor({ theme: p.theme, variable: 'border.default' })};
  padding: ${p => p.theme.space.md};
  max-height: 300px;
  overflow: clip;
`;

export const PortalStory = ({ listboxAppendToNode, menuAppendToNode }: IArgs) => {
  const portalNode = useRef<HTMLDivElement>(null);

  return (
    <>
      <div ref={portalNode} />
      <StyledContainer>
        <Field>
          <Field.Label>Listbox portal</Field.Label>
          <Combobox
            isAutocomplete
            isEditable={false}
            listboxAppendToNode={listboxAppendToNode ? portalNode.current || undefined : undefined}
            listboxMinHeight="fit-content"
          >
            <Combobox.Option value="One" />
            <Combobox.Option value="Two" />
            <Combobox.Option value="Three" />
            <Combobox.Option value="Four" />
            <Combobox.Option value="Five" />
            <Combobox.Option value="Six" />
            <Combobox.Option value="Seven" />
            <Combobox.Option value="Eight" />
            <Combobox.Option value="Nine" />
          </Combobox>
        </Field>
        <Paragraph style={{ marginTop: 20 }}>
          Turnip greens yarrow ricebean rutabaga endive cauliflower sea lettuce kohlrabi amaranth
          water spinach avocado daikon napa cabbage asparagus winter purslane kale. Celery potato
          scallion desert raisin horseradish spinach carrot soko. Lotus root water spinach fennel
          kombu maize bamboo shoot green bean swiss chard seakale pumpkin onion chickpea gram corn
          pea. Brussels sprout coriander water chestnut gourd swiss chard wakame kohlrabi beetroot
          carrot watercress. Corn amaranth salsify bunya nuts nori azuki bean chickweed potato bell
          pepper artichoke.
        </Paragraph>
      </StyledContainer>
      <StyledContainer style={{ marginTop: 40 }}>
        <Menu
          button="Menu portal"
          appendToNode={menuAppendToNode ? portalNode.current || undefined : undefined}
          minHeight="fit-content"
        >
          <Menu.Item value="One" />
          <Menu.Item value="Two" />
          <Menu.Item value="Three" />
          <Menu.Item value="Four" />
          <Menu.Item value="Five" />
          <Menu.Item value="Six" />
          <Menu.Item value="Seven" />
          <Menu.Item value="Eight" />
          <Menu.Item value="Nine" />
        </Menu>
        <Paragraph style={{ marginTop: 20 }}>
          Turnip greens yarrow ricebean rutabaga endive cauliflower sea lettuce kohlrabi amaranth
          water spinach avocado daikon napa cabbage asparagus winter purslane kale. Celery potato
          scallion desert raisin horseradish spinach carrot soko. Lotus root water spinach fennel
          kombu maize bamboo shoot green bean swiss chard seakale pumpkin onion chickpea gram corn
          pea. Brussels sprout coriander water chestnut gourd swiss chard wakame kohlrabi beetroot
          carrot watercress. Corn amaranth salsify bunya nuts nori azuki bean chickweed potato bell
          pepper artichoke.
        </Paragraph>
      </StyledContainer>
    </>
  );
};
