/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import type { IUseAccordionReturnValue } from '@zendeskgarden/container-accordion';
import type { IUseComboboxReturnValue } from '@zendeskgarden/container-combobox';
import type { IUseFieldReturnValue } from '@zendeskgarden/container-field';
import type { IUseModalReturnValue } from '@zendeskgarden/container-modal';
import type { IUseTabsReturnValue } from '@zendeskgarden/container-tabs';
import type { Dispatch, MutableRefObject, ReactNode } from 'react';

import type {
  DatePickerRangeAction,
  IDatePickerRangeState
} from '../elements/datepicker/date-picker-range-reducer';
import type {
  DatePickerAction,
  IDatePickerState
} from '../elements/datepicker/date-picker-reducer';
import type { DateFnsIndex } from '../utils/datepicker/calendar-utils';
import type { ITabData } from '../utils/tab/toTabs';
import type {
  GridNumber,
  IAccordionProps,
  IGlobalAlertProps,
  ISplitterProps,
  ITableProps,
  ITabsProps,
  Orientation,
  Size,
  Space,
  Validation
} from './elements';
//#region accordion
export interface IAccordionContext<Value>
  extends
    Omit<IUseAccordionReturnValue<Value>, 'disabledSections'>,
    Pick<
      IAccordionProps<Value>,
      'level' | 'isCompact' | 'isAnimated' | 'isBare' | 'isCollapsible' | 'isWell'
    > {}

export interface IHeaderContext {
  isHovered: boolean;
  otherTriggerProps: any;
  /** The id of the rendered `Accordion.Description`, if any */
  descriptionId?: string;
  /** Registers the id of the rendered `Accordion.Description` */
  setDescriptionId: (id?: string) => void;
  /** The last native event recorded by `Accordion.Actions`; the header skips the toggle for it */
  actionEventRef: MutableRefObject<Event | null>;
}

export interface IStepContext {
  currentStepIndex: number;
  isActive: boolean;
  isCompleted: boolean;
  isHorizontal: boolean;
}

export interface IStepperContext {
  activeIndex: number;
  isHorizontal: boolean;
}

export interface ITimelineContext {
  isAlternate?: boolean;
}

export interface ITimelineItemContext {
  icon?: ReactNode;
  surfaceColor?: string;
}
//#endregion

//#region datepicker
export interface IDatePickerContext {
  state: IDatePickerState;
  dispatch: Dispatch<DatePickerAction>;
}

export interface IDatePickerRangeContext {
  state: IDatePickerRangeState;
  dispatch: Dispatch<DatePickerRangeAction>;
  locale?: string;
  weekStartsOn?: DateFnsIndex;
  isCompact?: boolean;
  minValue?: Date;
  maxValue?: Date;
  startValue?: Date;
  endValue?: Date;
  onChange?: (values: { startValue?: Date; endValue?: Date }) => void;
  startInputRef: MutableRefObject<HTMLInputElement | undefined>;
  endInputRef: MutableRefObject<HTMLInputElement | undefined>;
  customParseDate?: (inputValue?: string) => Date;
}
//#endregion

//#region draggable
export interface IDraggableListContext {
  isHorizontal?: boolean;
}

export interface IDropzoneContext {
  isVertical?: boolean;
  isDanger?: boolean;
  hasIcon?: boolean;
  setHasIcon?: (hasIcon: boolean) => void;
  hasMessage?: boolean;
  setHasMessage?: (hasMessage: boolean) => void;
}
//#endregion

//#region form
export interface IComboboxFieldGetters {
  getLabelProps: IUseComboboxReturnValue['getLabelProps'];
  getHintProps: IUseComboboxReturnValue['getHintProps'];
  getMessageProps: IUseComboboxReturnValue['getMessageProps'];
}

export interface IFieldContext extends IUseFieldReturnValue {
  idPrefix: string;
  /** The `id` passed to `Field`, if any */
  fieldId?: string;
  getMessageProps: (messageProps: any) => any;
  setComboboxGetters: (getters?: IComboboxFieldGetters) => void;
  isLabelActive: boolean;
  isLabelHovered: boolean;
  setIsLabelHovered: (isLabelHovered: boolean) => void;
  setIsLabelActive: (isLabelActive: boolean) => void;
  setHasHint: (hintPresent: boolean) => void;
  hasHint: boolean;
  setHasMessage: (messagePresent: boolean) => void;
  hasMessage: boolean;
  setHasLabel: (labelPresent: boolean) => void;
  hasLabel: boolean;
}

export interface IFieldsetContext {
  isCompact?: boolean;
}

export interface IFileContext {
  isCompact?: boolean;
}

export type INPUT_CONTEXT_VALUE = 'checkbox' | 'radio' | 'toggle' | undefined;

export type InputGroupValidationId = object;

export interface IInputGroupContext {
  isCompact?: boolean;
  isUnified?: boolean;
  /** Registers a child Input's validation with the nearest unified group. */
  registerValidation: (id: InputGroupValidationId, validation?: Validation) => void;
}
//#endregion

//#region grid
export interface IGridContext {
  columns?: GridNumber;
  gutters?: Space;
  debug?: boolean;
}

export interface IPaneContext {
  id?: string;
  isVisible?: boolean;
  setId: (id: string) => void;
}

export interface IPaneProviderContextData {
  rowState: Record<string, number>;
  columnState: Record<string, number>;
  setRowValue: (isTop: boolean, id: string, value: number) => void;
  setColumnValue: (isStart: boolean, id: string, value: number) => void;
  getColumnValue: (splitterKey: string, isPixels?: boolean) => number;
  getRowValue: (splitterKey: string, isPixels?: boolean) => number;
  totalPanesHeight: number;
  totalPanesWidth: number;
  pixelsPerFr: { rows: number; columns: number };
}

export interface IPaneProviderContext {
  providerId?: string;
  contextData?: Record<string, IPaneProviderContextData>;
}

export interface IPaneSplitterContext {
  orientation?: Orientation;
  min: ISplitterProps['min'];
  max: ISplitterProps['max'];
  layoutKey: ISplitterProps['layoutKey'];
  valueNow?: number;
  size?: number;
  isRow: boolean;
  providerId?: ISplitterProps['providerId'];
}
//#endregion

//#region modal
export interface IModalContext {
  isLarge?: boolean;
  isCloseButtonPresent?: boolean;
  hasHeader: boolean;
  setHasHeader: (hasHeader: boolean) => void;
  getTitleProps: IUseModalReturnValue['getTitleProps'];
  getContentProps: IUseModalReturnValue['getContentProps'];
  getCloseProps: IUseModalReturnValue['getCloseProps'];
  setIsCloseButtonPresent: (isPresent: boolean) => void;
}

export interface ITooltipDialogContext {
  hasTitle: boolean;
  setHasTitle: (isPresent: boolean) => void;
  getTitleProps: IUseModalReturnValue['getTitleProps'];
  getContentProps: IUseModalReturnValue['getContentProps'];
  getCloseProps: IUseModalReturnValue['getCloseProps'];
}
//#endregion

//#region notification
export type GlobalAlertContextProps = Pick<IGlobalAlertProps, 'type'>;
//#endregion

//#region sheet
export interface ISheetContext {
  titleId?: string;
  descriptionId?: string;
  isCloseButtonPresent?: boolean;
  setIsCloseButtonPresent: (isPresent: boolean) => void;
}
//#endregion

//#region tab
export interface ITabsContext extends IUseTabsReturnValue<ITabsProps['selectedItem']> {
  isVertical?: boolean;
  /** Selects a tab by value; the same handler the hook's `onSelect` calls */
  select: (item: ITabsProps['selectedItem']) => void;
  /** The tabs collected from the `Tabs` children, in DOM order */
  tabs: ITabData[];
  /** The number of leading tabs that fit outside the overflow menu (written by `TabList`) */
  visibleCount: number;
  setVisibleCount: (count: number) => void;
  /** The index of the tab that holds the Tab stop, or -1 when no tab is navigable */
  entryIndex: number;
}
//#endregion

//#region table
export interface ITableContext {
  size: NonNullable<ITableProps['size']>;
  isReadOnly: NonNullable<ITableProps['isReadOnly']>;
}

export interface ITableHeadContext {
  /** The height of a sticky head, or `undefined` when the head is not sticky */
  stickyHeadHeight?: number;
  setStickyHeadHeight: (height?: number) => void;
}
//#endregion

//#region typography
export interface IOrderedListContext {
  size: Size;
}

export interface IUnorderedListContext {
  size: Size;
}
//#endregion
