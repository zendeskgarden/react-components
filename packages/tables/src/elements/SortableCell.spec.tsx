/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React from 'react';
import { css } from 'styled-components';
import { hideVisually } from 'polished';
import { render } from 'garden-test-utils';

import { Table } from './Table';
import { Head } from './Head';
import { HeaderRow } from './HeaderRow';
import { SortableCell } from './SortableCell';
import { StyledSortableButton } from '../styled';

describe('SortableCell', () => {
  it('passes ref to underlying DOM element', () => {
    const ref = React.createRef<HTMLButtonElement>();
    const { getByTestId } = render(
      <Table>
        <Head>
          <HeaderRow>
            <SortableCell data-test-id="sortable" ref={ref} />
          </HeaderRow>
        </Head>
      </Table>
    );

    expect(getByTestId('sortable')).toBe(ref.current);
  });

  it('applies correct accessibility value when asc', () => {
    const { getByTestId } = render(
      <Table>
        <Head>
          <HeaderRow>
            <SortableCell data-test-id="sortable" sort="asc" />
          </HeaderRow>
        </Head>
      </Table>
    );

    expect(getByTestId('sortable').parentElement).toHaveAttribute('aria-sort', 'ascending');
  });

  it('applies correct accessibility value when desc', () => {
    const { getByTestId } = render(
      <Table>
        <Head>
          <HeaderRow>
            <SortableCell data-test-id="sortable" sort="desc" />
          </HeaderRow>
        </Head>
      </Table>
    );

    expect(getByTestId('sortable').parentElement).toHaveAttribute('aria-sort', 'descending');
  });

  it('handles truncation as expected', () => {
    const { getByTestId } = render(
      <Table>
        <Head>
          <HeaderRow>
            <SortableCell data-test-id="sortable" cellProps={{ isTruncated: true }} />
          </HeaderRow>
        </Head>
      </Table>
    );

    expect(getByTestId('sortable').parentElement).toHaveStyleRule('text-overflow', 'ellipsis', {
      modifier: css`
        ${StyledSortableButton}
      ` as any
    });
  });

  describe('accessibility', () => {
    const renderCell = (props = {}, text = 'Updated date') =>
      render(
        <Table>
          <Head>
            <HeaderRow>
              <SortableCell {...props}>{text}</SortableCell>
            </HeaderRow>
          </Head>
        </Table>
      );

    it('keeps the plain column name when unsorted', () => {
      const { getByRole } = renderCell();

      expect(getByRole('button')).toHaveAccessibleName('Updated date');
    });

    /* `aria-roledescription` would replace the screen reader's own localized role name */
    it('keeps the native button role description', () => {
      const unsorted = renderCell();

      expect(unsorted.getByRole('button')).not.toHaveAttribute('aria-roledescription');
      unsorted.unmount();

      const asc = renderCell({ sort: 'asc' });

      expect(asc.getByRole('button')).not.toHaveAttribute('aria-roledescription');
    });

    it('names the column header by its text only, whatever the sort state', () => {
      const unsorted = renderCell();

      expect(unsorted.getByRole('columnheader')).toHaveAccessibleName('Updated date');
      unsorted.unmount();

      const asc = renderCell({ sort: 'asc' });

      expect(asc.getByRole('columnheader')).toHaveAccessibleName('Updated date');
      expect(asc.getByRole('columnheader')).toHaveAttribute('aria-sort', 'ascending');
      asc.unmount();

      const desc = renderCell({ sort: 'desc' });

      expect(desc.getByRole('columnheader')).toHaveAccessibleName('Updated date');
      expect(desc.getByRole('columnheader')).toHaveAttribute('aria-sort', 'descending');
    });

    it('lets cellProps override the column header labelling', () => {
      const { getByRole } = renderCell({
        sort: 'asc',
        cellProps: { 'aria-labelledby': undefined, 'aria-label': 'Custom header' }
      });

      expect(getByRole('columnheader')).toHaveAccessibleName('Custom header');
    });

    it('adds the sort state to the button name when ascending', () => {
      const { getByRole } = renderCell({ sort: 'asc' });

      expect(getByRole('button')).toHaveAccessibleName('Updated date sorted ascending');
    });

    it('adds the sort state to the button name when descending', () => {
      const { getByRole } = renderCell({ sort: 'desc' });

      expect(getByRole('button')).toHaveAccessibleName('Updated date sorted descending');
    });

    it('labels only one icon, so the state is announced once', () => {
      const { getAllByRole } = renderCell({ sort: 'asc' });

      expect(getAllByRole('img')).toHaveLength(1);
    });

    it('does not expose an image when unsorted', () => {
      const { queryByRole } = renderCell();

      expect(queryByRole('img')).not.toBeInTheDocument();
    });

    it('keeps the button name in sync when the sort state changes', () => {
      const tree = (sort?: 'asc' | 'desc') => (
        <Table>
          <Head>
            <HeaderRow>
              <SortableCell sort={sort}>Updated date</SortableCell>
            </HeaderRow>
          </Head>
        </Table>
      );
      const { getByRole, rerender } = render(tree('asc'));

      expect(getByRole('button')).toHaveAccessibleName('Updated date sorted ascending');

      rerender(tree('desc'));

      expect(getByRole('button')).toHaveAccessibleName('Updated date sorted descending');

      rerender(tree('asc'));

      expect(getByRole('button')).toHaveAccessibleName('Updated date sorted ascending');

      rerender(tree());

      expect(getByRole('button')).toHaveAccessibleName('Updated date');
    });

    it('replaces the labelled icon when the sort state changes', () => {
      const tree = (sort: 'asc' | 'desc') => (
        <Table>
          <Head>
            <HeaderRow>
              <SortableCell sort={sort}>Updated date</SortableCell>
            </HeaderRow>
          </Head>
        </Table>
      );
      const { getByRole, rerender } = render(tree('asc'));
      const before = getByRole('img');

      rerender(tree('desc'));

      const after = getByRole('img');

      expect(after).not.toBe(before);
      expect(after).toHaveAttribute('aria-label', 'sorted descending');
    });

    describe('live region', () => {
      const tree = (props: { sort?: 'asc' | 'desc'; descendingLabel?: string } = {}) => (
        <Table>
          <Head>
            <HeaderRow>
              <SortableCell {...props}>Updated date</SortableCell>
            </HeaderRow>
          </Head>
        </Table>
      );

      const getRegion = (container: HTMLElement) => {
        const region = container.querySelector<HTMLElement>('[aria-live]');

        expect(region).toBeInTheDocument();

        return region as HTMLElement;
      };

      it('renders a polite live region as a sibling of the button', () => {
        const { container, getByRole } = render(tree({ sort: 'asc' }));
        const button = getByRole('button');
        const region = getRegion(container);

        expect(region).toHaveAttribute('aria-live', 'polite');
        expect(region.parentElement).toBe(button.parentElement);
        expect(button).not.toContainElement(region);
      });

      /* A visually hidden `role="status"` (or `<output>`) is announced twice by VoiceOver with Safari */
      it('does not use the status role or an output element', () => {
        const { container, queryByRole } = render(tree({ sort: 'asc' }));
        const region = getRegion(container);

        expect(region).not.toHaveAttribute('role');
        expect(region.tagName).not.toBe('OUTPUT');
        expect(queryByRole('status')).not.toBeInTheDocument();
      });

      it('announces the active sort label and is empty when unsorted', () => {
        const { container, rerender } = render(tree());

        expect(getRegion(container)).toBeEmptyDOMElement();

        rerender(tree({ sort: 'asc' }));

        expect(getRegion(container)).toHaveTextContent('sorted ascending');

        rerender(tree({ sort: 'desc' }));

        expect(getRegion(container)).toHaveTextContent('sorted descending');

        rerender(tree());

        expect(getRegion(container)).toBeEmptyDOMElement();
      });

      it('keeps the same element across sort changes so the change is announced', () => {
        const { container, rerender } = render(tree({ sort: 'asc' }));
        const before = getRegion(container);

        rerender(tree({ sort: 'desc' }));

        expect(getRegion(container)).toBe(before);
      });

      it('uses customized text', () => {
        const { container } = render(tree({ sort: 'desc', descendingLabel: 'orden descendente' }));

        expect(getRegion(container)).toHaveTextContent('orden descendente');
      });

      it('is visually hidden but not removed from the accessibility tree', () => {
        const { container } = render(tree({ sort: 'asc' }));
        const region = getRegion(container);

        expect(region).toHaveStyle(hideVisually());
        expect(region).not.toHaveAttribute('hidden');
        expect(region).not.toHaveStyle('display: none');
      });
    });

    it('applies customized text', () => {
      const props = { ascendingLabel: 'orden ascendente', descendingLabel: 'orden descendente' };
      const unsorted = renderCell(props, 'Fecha');

      expect(unsorted.getByRole('button')).toHaveAccessibleName('Fecha');
      unsorted.unmount();

      const asc = renderCell({ ...props, sort: 'asc' }, 'Fecha');

      expect(asc.getByRole('button')).toHaveAccessibleName('Fecha orden ascendente');
      asc.unmount();

      const desc = renderCell({ ...props, sort: 'desc' }, 'Fecha');

      expect(desc.getByRole('button')).toHaveAccessibleName('Fecha orden descendente');
    });

    it('does not pass the label props to the DOM', () => {
      const { getByRole } = renderCell({ ascendingLabel: 'asc', descendingLabel: 'desc' });
      const button = getByRole('button');

      expect(button).not.toHaveAttribute('ascendinglabel');
      expect(button).not.toHaveAttribute('descendinglabel');
    });

    it('passes an explicit aria-roledescription through to the button', () => {
      const { getByRole } = renderCell({ 'aria-roledescription': 'custom' });

      expect(getByRole('button')).toHaveAttribute('aria-roledescription', 'custom');
    });

    it('requires a non-empty customized text value', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined);

      expect(() => renderCell({ sort: 'asc', ascendingLabel: '' })).toThrow();
      expect(() => renderCell({ sort: 'desc', descendingLabel: '' })).toThrow();

      spy.mockRestore();
    });
  });
});
