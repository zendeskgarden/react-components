/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import React, { forwardRef, useMemo } from 'react';
import PropTypes from 'prop-types';
import SortStrokeIcon from '@zendeskgarden/svg-icons/src/12/sort-stroke.svg';
import SortFillIcon from '@zendeskgarden/svg-icons/src/12/sort-fill.svg';
import { useId } from '@zendeskgarden/container-utilities';
import { useText } from '@zendeskgarden/react-theming';
import { ISortableCellProps, SORT } from '../types';
import {
  StyledHeaderCell,
  StyledSortableButton,
  StyledSortableStrokeIconWrapper,
  StyledSortableFillIconWrapper,
  StyledSortableStatus
} from '../styled';

/**
 * @deprecated use `Table.SortableCell` instead
 *
 * @extends ButtonHTMLAttributes<HTMLButtonElement>
 */
export const SortableCell = forwardRef<HTMLButtonElement, ISortableCellProps>(
  (
    {
      sort,
      cellProps = {},
      width,
      ascendingLabel: ascendingLabelProp,
      descendingLabel: descendingLabelProp,
      children,
      ...sortableButtonProps
    },
    ref
  ) => {
    const { isMinimum, isTruncated, hasOverflow, ...otherCellProps } = cellProps;
    const labelId = useId();
    let ariaSortValue = 'none';

    if (sort === 'asc') {
      ariaSortValue = 'ascending';
    } else if (sort === 'desc') {
      ariaSortValue = 'descending';
    }

    const SortIcon = sort === undefined ? SortStrokeIcon : SortFillIcon;

    /* Only the label for the current sort state is evaluated (and validated) */
    const ascendingLabel = useText(
      SortableCell,
      { ascendingLabel: ascendingLabelProp },
      'ascendingLabel',
      'sorted ascending',
      sort === 'asc'
    );
    const descendingLabel = useText(
      SortableCell,
      { descendingLabel: descendingLabelProp },
      'descendingLabel',
      'sorted descending',
      sort === 'desc'
    );
    let sortLabel: string | undefined;

    if (sort === 'asc') {
      sortLabel = ascendingLabel;
    } else if (sort === 'desc') {
      sortLabel = descendingLabel;
    }

    /* The label is on the icon, so it is part of the button name without an extra element */
    const iconProps = useMemo(
      () =>
        sortLabel
          ? { role: 'img', 'aria-label': sortLabel, 'aria-hidden': undefined, focusable: 'false' }
          : {},
      [sortLabel]
    );

    return (
      <StyledHeaderCell
        aria-sort={ariaSortValue}
        /* Name the column header by its text only, so the sort label (on the icon
           and in the live region) is not repeated in the header's accessible name */
        aria-labelledby={labelId}
        width={width}
        $isMinimum={isMinimum}
        $isTruncated={isTruncated}
        $hasOverflow={hasOverflow}
        {...otherCellProps}
      >
        <StyledSortableButton $sort={sort} ref={ref} {...sortableButtonProps}>
          <span id={labelId}>{children}</span>
          <StyledSortableStrokeIconWrapper>
            <SortIcon />
          </StyledSortableStrokeIconWrapper>
          <StyledSortableFillIconWrapper>
            {/* Re-mount since in-place `aria-label` mutation can leave a stale cached name in the accessibility tree */}
            <SortFillIcon key={sort || 'none'} {...iconProps} />
          </StyledSortableFillIconWrapper>
        </StyledSortableButton>
        {/* Announces the new sort state while the button keeps focus. VoiceOver with Safari
            does not announce `aria-sort` changes, and the button name alone is only read on focus.
            Do not give this region `role="status"` (or use `<output>`); when visually hidden
            it is announced twice by VoiceOver with Safari. */}
        <StyledSortableStatus>{sortLabel}</StyledSortableStatus>
      </StyledHeaderCell>
    );
  }
);

SortableCell.displayName = 'Table.SortableCell';

SortableCell.propTypes = {
  sort: PropTypes.oneOf(SORT),
  cellProps: PropTypes.any,
  ascendingLabel: PropTypes.string,
  descendingLabel: PropTypes.string,
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
};
