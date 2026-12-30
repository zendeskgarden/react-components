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
  StyledSortableFillIconWrapper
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
    const {
      isMinimum,
      isTruncated,
      hasOverflow,
      'aria-label': cellAriaLabel,
      'aria-labelledby': cellAriaLabelledBy,
      ...otherCellProps
    } = cellProps;
    const labelId = useId();

    /* `aria-labelledby` always wins over `aria-label`, so it is only set when no
       label is provided. Fall back to the button's own label (for example, an
       icon-only button), then to the column text. */
    let headerAriaLabel = cellAriaLabel;
    let headerAriaLabelledBy = cellAriaLabelledBy;

    if (!headerAriaLabelledBy && !headerAriaLabel) {
      headerAriaLabelledBy = sortableButtonProps['aria-labelledby'];

      if (!headerAriaLabelledBy) {
        headerAriaLabel = sortableButtonProps['aria-label'];
        headerAriaLabelledBy = headerAriaLabel ? undefined : labelId;
      }
    }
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
        width={width}
        $isMinimum={isMinimum}
        $isTruncated={isTruncated}
        $hasOverflow={hasOverflow}
        {...otherCellProps}
        /* Name the column header without the sort label on the icon, so the sort
           state is not repeated in the header's name */
        aria-label={headerAriaLabel}
        aria-labelledby={headerAriaLabelledBy}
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
        {/* No live region: NVDA announces `aria-sort` changes, so a live region would
            announce each change twice. VoiceOver with Safari does not announce them. */}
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
