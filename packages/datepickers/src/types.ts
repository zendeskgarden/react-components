/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import {
  ButtonHTMLAttributes,
  FocusEventHandler,
  HTMLAttributes,
  HTMLProps,
  MouseEventHandler,
  ReactElement,
  RefAttributes,
  Ref,
  RefObject
} from 'react';
import { PLACEMENT as BASE_PLACEMENT } from '@zendeskgarden/react-theming';

export const WEEK_STARTS_ON = [0, 1, 2, 3, 4, 5, 6] as const;

export const PLACEMENT = ['auto', ...BASE_PLACEMENT] as const;

export type GardenPlacement = (typeof PLACEMENT)[number];

export type DatePickerInvalidReason = 'required' | 'malformed' | 'out-of-range';

export type DatePickerRangeInvalidReason = DatePickerInvalidReason | 'out-of-order';

export interface IDatePickerValueSettledResult {
  /** The parsed or selected date, if valid **/
  date?: Date;
  /** The input's current displayed value **/
  inputValue: string;
  /** Whether the current value is valid **/
  valid: boolean;
  /** Why the value is invalid, present only when `valid` is `false` **/
  reason?: DatePickerInvalidReason;
}

export type DatePickerRangeField = 'start' | 'end';

/** Mirrors a `DatePickerRange` field input's native `disabled`/`readOnly`. */
export interface IDatePickerRangeFieldState {
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
}

export interface IDatePickerRangeValueSettledResult extends Omit<
  IDatePickerValueSettledResult,
  'reason'
> {
  /** Which input settled **/
  field: DatePickerRangeField;
  /** Why the value is invalid, present only when `valid` is `false`. `'out-of-order'` means the typed value conflicts with the other field's current value (e.g. a typed end date before the current start date) **/
  reason?: DatePickerRangeInvalidReason;
}

export interface IDatePickerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Appends the calendar to the element provided **/
  appendToNode?: Element | DocumentFragment;
  /** Sets the selected date **/
  value?: Date;
  /**
   * Handles date change
   *
   * @param {Date} date The selected date
   **/
  onChange?: (date: Date) => void;
  /**
   * Called when the input value settles - when focus leaves the field, whether or not it
   * was edited; on Enter or Escape while the calendar is open; as soon as the input is
   * emptied; or when a date is selected from the calendar - reporting whether the current
   * value is valid. With a handler, the field keeps what was typed when it settles (invalid
   * text, an emptied field, or a valid date in the format it was typed in) so you can explain
   * an error, e.g. in a `Field.Message`. Without one, the field shows the committed value, as
   * in earlier versions: invalid text reverts, an emptied field is restored, and a valid date
   * is reformatted.
   *
   * @param {Object} result The settled value
   * @param {Date} [result.date] The parsed or selected date, if valid
   * @param {string} result.inputValue The input's current displayed value
   * @param {boolean} result.valid Whether the current value is valid
   * @param {string} [result.reason] Why the value is invalid, present only when `valid` is `false`
   **/
  onValueSettled?: (result: IDatePickerValueSettledResult) => void;
  /**
   * Customizes the input element's date formatting
   *
   *  @param {Date} date The selected date
   *  @returns {string} a formatted date string
   **/
  formatDate?: (date: Date) => string;
  /** Applies locale-based formatting. Accepts all valid `Intl` [locales](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl#Locale_identification_and_negotiation). **/
  locale?: string;
  /** Overrides the locale default start day of week **/
  weekStartsOn?: (typeof WEEK_STARTS_ON)[number];
  /** Disables dates before this value on the calendar. A typed date before it doesn't call `onChange`, and `onValueSettled` reports it as `out-of-range` **/
  minValue?: Date;
  /** Disables dates after this value on the calendar. A typed date after it doesn't call `onChange`, and `onValueSettled` reports it as `out-of-range` **/
  maxValue?: Date;
  /** Applies compact styling **/
  isCompact?: boolean;
  /**
   * Overrides default date parsing
   *
   * @param {string} inputValue A localized input value
   * @returns {Date} the parsed date
   **/
  customParseDate?: (inputValue: string) => Date;
  /** Defines the ref key used to position the calendar **/
  refKey?: string;
  /** Adjusts the position of the calendar **/
  placement?: GardenPlacement;
  /** Animates the calendar **/
  isAnimated?: boolean;
  /** Sets the `z-index` of the calendar **/
  zIndex?: number;
  /**
   * Renders a calendar button grouped with the input. Use with `Input`/`ClearableInput`,
   * not with `MediaInput`, `isBare`, or a native `<input>`. Defaults to `false`; the
   * default becomes `true` in v10, so set it explicitly to keep the current rendering.
   **/
  hasTrigger?: boolean;
  /** Provides a customized/translated label for the calendar trigger button - or, with `hasTrigger={false}`, for the calendar dialog itself **/
  toggleCalendarLabel?: string;
  /** Provides a customized/translated label for the previous month button, optionally as a function of the target date and its formatted "month year" **/
  previousMonthLabel?: ToolbarDateLabel;
  /** Provides a customized/translated label for the next month button, optionally as a function of the target date and its formatted "month year" **/
  nextMonthLabel?: ToolbarDateLabel;
  /** Provides a customized/translated label for the previous year button, optionally as a function of the target date and its formatted "month year" **/
  previousYearLabel?: ToolbarDateLabel;
  /** Provides a customized/translated label for the next year button, optionally as a function of the target date and its formatted "month year" **/
  nextYearLabel?: ToolbarDateLabel;
  /** Provides a customized/translated accessible name for the header's month/year navigation toolbar **/
  toolbarLabel?: string;
  /** Provides a customized/translated `aria-roledescription` announced on each selectable day cell **/
  selectableCellRoleDescription?: string;
  /** @ignore ReactNode override **/
  children: ReactElement;
}

export interface IDatePickerRangeProps extends Pick<
  IDatePickerProps,
  | 'locale'
  | 'weekStartsOn'
  | 'minValue'
  | 'maxValue'
  | 'formatDate'
  | 'isCompact'
  | 'previousMonthLabel'
  | 'nextMonthLabel'
  | 'previousYearLabel'
  | 'nextYearLabel'
  | 'toolbarLabel'
  | 'selectableCellRoleDescription'
> {
  /** Sets the start date **/
  startValue?: Date;
  /** Sets the end date **/
  endValue?: Date;
  /** Provides a customized/translated label, added to the accessible name of each day inside the selected range **/
  inRangeLabel?: string;
  /** See `inRangeLabel` - labels the range's start day **/
  startOfRangeLabel?: string;
  /** See `inRangeLabel` - labels the range's end day **/
  endOfRangeLabel?: string;
  /**
   * Handles start and end date changes
   *
   * @param {Object} values The selected dates
   * @param {Date} [values.startValue] Optional start date
   * @param {Date} [values.endValue] Optional end date
   **/
  onChange?: (values: { startValue?: Date; endValue?: Date }) => void;
  /**
   * Overrides the default date parsing
   *
   * @param {string} inputValue A date string
   * @returns {Date} the parsed date
   **/
  customParseDate?: (inputValue?: string) => Date;
  /**
   * Called when either input's value settles - when focus leaves the field, whether or not
   * it was edited; on Enter; as soon as the input is emptied; or when a date is selected
   * from the calendar - reporting which field settled and whether its current value is valid.
   * With a handler, a field keeps what was typed when it settles (invalid or out-of-order
   * text, an emptied field, or a valid date in the format it was typed in) so you can explain
   * an error, e.g. in a `Field.Message`. Without one, a field shows its committed value, as in
   * earlier versions: invalid text reverts, an emptied field is restored, and a valid date is
   * reformatted.
   *
   * @param {Object} result The settled value
   * @param {'start'|'end'} result.field Which input settled
   * @param {Date} [result.date] The parsed or selected date, if valid
   * @param {string} result.inputValue The input's current displayed value
   * @param {boolean} result.valid Whether the current value is valid
   * @param {string} [result.reason] Why the value is invalid, present only when `valid` is `false`
   **/
  onValueSettled?: (result: IDatePickerRangeValueSettledResult) => void;
}

/** `React.HTMLProps<T>` resolves to `AllHTMLAttributes<T>`, the union of every attribute across every HTML element regardless of `T`, which collides with Garden's own strictly-typed props (e.g. Button's `size`) when spread directly onto a styled component in JSX. This narrows to the attributes actually common to any element, properly scoped by `T`, using the modern `Ref<T>` (not `React.ClassAttributes`' legacy string ref). **/
export type ElementProps<T extends Element> = HTMLAttributes<T> & { ref?: Ref<T> };

/** This type matches definition required by date-fns utilities **/
export type DateFnsIndex = IDatePickerProps['weekStartsOn'];

export interface IUseDatePickerProps {
  idPrefix?: string;
  value?: Date;
  minValue?: Date;
  maxValue?: Date;
  locale?: string;
  weekStartsOn?: DateFnsIndex;
  rtl?: boolean;
  formatDate?: (date: Date) => string;
  customParseDate?: (inputValue: string) => Date;
  required?: boolean;
  /** Whether a trigger button (and its group) is rendered alongside the input - otherwise the input is the whole widget. Defaults to `false`. **/
  hasTrigger?: boolean;
  /** Whether the input keeps what was typed when it settles, rather than showing the committed value. `DatePicker` sets it to `onValueSettled !== undefined`. Defaults to `true`. **/
  keepTypedInput?: boolean;
  /** Mirrors the input's native `disabled` - the calendar can't be opened while set. **/
  disabled?: boolean;
  /** Mirrors the input's native `readOnly` - the calendar can't be opened while set. **/
  readOnly?: boolean;
  onChange?: (date: Date) => void;
  onValueSettled?: (result: IDatePickerValueSettledResult) => void;
  /** The rendered text input, created by the caller since it's merged with a consumer-supplied ref. **/
  inputRef: RefObject<HTMLInputElement | null>;
  /** The element named by `DatePicker`'s `refKey`, when it isn't the input - positions the calendar instead of the input or group. **/
  referenceRef?: RefObject<HTMLElement | null>;
}

export interface IGetCellPropsOptions extends ElementProps<HTMLTableCellElement> {
  date: Date;
}

export interface IUseDatePickerReturnValue {
  isOpen: boolean;
  previewDate: Date;
  inputValue: string;
  /** True when the most recent blur/settle commit was rejected (malformed or out of range), leaving `value` stale - consumed to suppress that stale value's calendar selection. **/
  isValueInvalid: boolean;
  menuId: string;
  buttonId: string;
  headingId: string;
  dialogRef: RefObject<HTMLDivElement | null>;
  getGroupProps: (props?: ElementProps<HTMLDivElement>) => ElementProps<HTMLDivElement>;
  getInputProps: (props?: HTMLProps<HTMLInputElement>) => HTMLProps<HTMLInputElement>;
  getTriggerProps: (props?: ElementProps<HTMLButtonElement>) => ElementProps<HTMLButtonElement>;
  getDialogProps: (props?: ElementProps<HTMLDivElement>) => ElementProps<HTMLDivElement>;
  /** Resolves the element the dialog should float relative to. **/
  getReferenceElement: () => Element | null;
  getCalendarProps: (props?: ElementProps<HTMLDivElement>) => ElementProps<HTMLDivElement>;
  getGridProps: (props?: ElementProps<HTMLTableElement>) => ElementProps<HTMLTableElement>;
  getHeadingProps: (props?: ElementProps<HTMLHeadingElement>) => ElementProps<HTMLHeadingElement>;
  getCellProps: (props: IGetCellPropsOptions) => ElementProps<HTMLTableCellElement>;
  getPreviousMonthButtonProps: (
    props?: ElementProps<HTMLButtonElement>
  ) => ElementProps<HTMLButtonElement>;
  getNextMonthButtonProps: (
    props?: ElementProps<HTMLButtonElement>
  ) => ElementProps<HTMLButtonElement>;
  getPreviousYearButtonProps: (
    props?: ElementProps<HTMLButtonElement>
  ) => ElementProps<HTMLButtonElement>;
  getNextYearButtonProps: (
    props?: ElementProps<HTMLButtonElement>
  ) => ElementProps<HTMLButtonElement>;
  focusPreviousMonth: () => void;
  focusNextMonth: () => void;
  focusPreviousYear: () => void;
  focusNextYear: () => void;
  settleValue: (inputValue?: string) => void;
}

export interface IUseDatePickerRangeProps {
  idPrefix?: string;
  startValue?: Date;
  endValue?: Date;
  minValue?: Date;
  maxValue?: Date;
  locale?: string;
  weekStartsOn?: DateFnsIndex;
  rtl?: boolean;
  formatDate?: (date: Date) => string;
  customParseDate?: (inputValue?: string) => Date;
  /** Whether a field keeps what was typed when it settles, rather than showing that field's committed value. `DatePickerRange` sets it to `onValueSettled !== undefined`. Defaults to `true`. **/
  keepTypedInput?: boolean;
  onChange?: (values: { startValue?: Date; endValue?: Date }) => void;
  onValueSettled?: (result: IDatePickerRangeValueSettledResult) => void;
  /** The rendered Start/End text inputs, created by the caller since they're merged with consumer-supplied refs. **/
  startInputRef: RefObject<HTMLInputElement | null>;
  endInputRef: RefObject<HTMLInputElement | null>;
}

export interface IGetRangeCellPropsOptions extends ElementProps<HTMLTableCellElement> {
  date: Date;
}

/** `HTMLProps<T>`'s `ref` field is `LegacyRef<T>`, which requires a non-null `RefObject<T>`, incompatible with the `RefObject<T | null>` `useRef(null)` actually produces. `getStartInputProps`/`getEndInputProps` set `ref` directly (Start/End have no separate ref-merge step of their own), so this widens just that one field to accept it. **/
export type IFieldInputProps = Omit<HTMLProps<HTMLInputElement>, 'ref'> & {
  ref?: RefObject<HTMLInputElement | null>;
};

export interface IUseDatePickerRangeReturnValue {
  previewDate: Date;
  focusedDate: Date;
  hoverDate?: Date;
  startInputValue?: string;
  endInputValue?: string;
  /** True when the most recent blur commit for `Start` was rejected (malformed or out of range), leaving `startValue` stale - consumed to suppress that stale value's calendar selection/highlighting. **/
  isStartValueInvalid: boolean;
  /** See `isStartValueInvalid` - the `End` equivalent. **/
  isEndValueInvalid: boolean;
  calendarId: string;
  /** Opt-in dialog mode, unused by default (`DatePickerRange.Calendar` always renders inline regardless of `isOpen`), for a consumer composing DatePickerRange's calendar inside a popover, mirroring `useDatePicker`'s own dialog pattern. **/
  isOpen: boolean;
  /** True once a `DatePickerRange.Dialog` has been mounted, so `Start`/`End` know whether they're paired with a real, toggleable popup - determines whether they expose combobox semantics (`role`, `aria-haspopup`, `aria-expanded`) at all. **/
  hasDialog: boolean;
  /** Called by `DatePickerRange.Dialog` on mount to flip `hasDialog` true; returns a cleanup that flips it back false on unmount. **/
  registerDialog: () => () => void;
  /** Called by `Start`/`End` whenever their input's native `disabled`/`readOnly`/`required` changes; returns a cleanup that clears it on unmount. The calendar can't be opened from a disabled or read-only field. **/
  registerFieldState: (
    field: DatePickerRangeField,
    state: IDatePickerRangeFieldState
  ) => () => void;
  /** Called by `Start`/`End` with their own `wrapperRef` - the element bounding that field - once mounted; returns a cleanup that unregisters it. **/
  registerFieldWrapperRef: (
    field: DatePickerRangeField,
    wrapperRef: RefObject<HTMLElement | null>
  ) => () => void;
  /** Both fields are disabled: the calendar displays the range, with no tab stops and a disabled toolbar. **/
  isCalendarDisabled: boolean;
  /** Neither field can change, but at least one is read-only: the calendar can still be browsed, but not selected from. **/
  isCalendarReadOnly: boolean;
  /** For a composite child (e.g. `ClearableInput`) that renders extra focusable elements alongside its own input - merged into that child's own `wrapperRef`/`wrapperProps`, so `Start` itself renders no wrapper of its own. **/
  getStartWrapperProps: (props?: Omit<ElementProps<HTMLDivElement>, 'ref'>) => {
    ref: RefObject<HTMLDivElement | null>;
    onBlur: FocusEventHandler;
    onClick: MouseEventHandler;
  };
  /** See `getStartWrapperProps` - the `End` equivalent. **/
  getEndWrapperProps: (props?: Omit<ElementProps<HTMLDivElement>, 'ref'>) => {
    ref: RefObject<HTMLDivElement | null>;
    onBlur: FocusEventHandler;
    onClick: MouseEventHandler;
  };
  /** Spread onto a consumer-authored `InputGroup` (e.g. `DatePickerRange.StartGroup`) pairing `Start` with its own `Trigger`, so that group's own padding/border also focuses the start input when clicked. **/
  getStartGroupProps: (props?: ElementProps<HTMLDivElement>) => ElementProps<HTMLDivElement>;
  /** See `getStartGroupProps` - the `End` equivalent. **/
  getEndGroupProps: (props?: ElementProps<HTMLDivElement>) => ElementProps<HTMLDivElement>;
  getStartInputProps: (props?: IFieldInputProps) => IFieldInputProps;
  getEndInputProps: (props?: IFieldInputProps) => IFieldInputProps;
  /** Spread onto any field (in addition to getStartInputProps/getEndInputProps) that should open/focus the opt-in dialog. **/
  getFieldTriggerProps: (props?: IFieldInputProps) => IFieldInputProps;
  /** Called by `Trigger` with its button's ref once mounted, so more than one `Trigger` may be composed at once (e.g. one per field) without breaking blur/focus detection; returns a cleanup that unregisters it. **/
  registerTriggerRef: (ref: RefObject<HTMLButtonElement | null>) => () => void;
  /** The button is disabled while its `field` is disabled or read-only - or, with no `field`, while both are. **/
  getTriggerProps: (
    props?: ElementProps<HTMLButtonElement> & { field?: DatePickerRangeField }
  ) => ElementProps<HTMLButtonElement>;
  getDialogProps: (
    props: { 'aria-label': string } & ElementProps<HTMLDivElement>
  ) => ElementProps<HTMLDivElement>;
  dialogRef: RefObject<HTMLDivElement | null>;
  /** Resolves the element the dialog should float relative to: `Start`'s field - its `StartGroup`, else its `ClearableInput` wrapper, else its input - then the same for `End`, then the first rendered `Trigger` button. **/
  getReferenceElement: () => Element | null;
  getCalendarProps: (props?: ElementProps<HTMLDivElement>) => ElementProps<HTMLDivElement>;
  getGridProps: (
    props: { offset: 0 | 1 } & ElementProps<HTMLTableElement>
  ) => ElementProps<HTMLTableElement>;
  getHeadingProps: (
    props: { offset: 0 | 1 } & ElementProps<HTMLHeadingElement>
  ) => ElementProps<HTMLHeadingElement>;
  getCellProps: (props: IGetRangeCellPropsOptions) => ElementProps<HTMLTableCellElement>;
  getPreviousMonthButtonProps: (
    props?: ElementProps<HTMLButtonElement>
  ) => ElementProps<HTMLButtonElement>;
  getNextMonthButtonProps: (
    props?: ElementProps<HTMLButtonElement>
  ) => ElementProps<HTMLButtonElement>;
  getPreviousYearButtonProps: (
    props?: ElementProps<HTMLButtonElement>
  ) => ElementProps<HTMLButtonElement>;
  getNextYearButtonProps: (
    props?: ElementProps<HTMLButtonElement>
  ) => ElementProps<HTMLButtonElement>;
  setHoverDate: (date: Date | undefined) => void;
  focusPreviousMonth: () => void;
  focusNextMonth: () => void;
  focusPreviousYear: () => void;
  focusNextYear: () => void;
}

export interface IDatePickerCalendarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  value?: Date;
  minValue?: Date;
  maxValue?: Date;
  isCompact?: boolean;
  locale?: string;
  weekStartsOn?: DateFnsIndex;
  previousMonthLabel?: ToolbarDateLabel;
  nextMonthLabel?: ToolbarDateLabel;
  previousYearLabel?: ToolbarDateLabel;
  nextYearLabel?: ToolbarDateLabel;
  toolbarLabel?: string;
  selectableCellRoleDescription?: string;
}

export interface IDatePickerMonthProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  value?: Date;
  minValue?: Date;
  maxValue?: Date;
  isCompact?: boolean;
  locale?: string;
  weekStartsOn?: DateFnsIndex;
  selectableCellRoleDescription?: string;
}

export interface IDatePickerTriggerProps {
  isCompact?: boolean;
  toggleCalendarLabel?: string;
}

export interface IDatePickerDialogProps extends HTMLAttributes<HTMLDivElement> {
  appendToNode?: Element | DocumentFragment;
  placement?: GardenPlacement;
  isAnimated?: boolean;
  zIndex?: number;
  isCompact?: boolean;
  /** Without a trigger button to take its name from, the dialog is labelled by `toggleCalendarLabel` itself. */
  hasTrigger?: boolean;
  toggleCalendarLabel?: string;
}

export interface IDatePickerInputProps {
  element: ReactElement & RefAttributes<HTMLInputElement>;
  refKey: string;
  /** Receives the element under `refKey`, when `refKey` isn't `'ref'`. **/
  referenceRef: RefObject<HTMLElement | null>;
  /** Whether the input sits inside DatePicker's own group, alongside a trigger button. */
  hasTrigger?: boolean;
}

export interface IDatePickerRangeMonthProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange'
> {
  displayDate: Date;
  offset: 0 | 1;
  gridColumn: string;
}

export interface IDatePickerRangeTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Provides a customized/translated label for the calendar trigger button **/
  toggleCalendarLabel?: string;
}

export interface IDatePickerRangeDialogProps extends HTMLAttributes<HTMLDivElement> {
  /** Appends the dialog to the element provided **/
  appendToNode?: Element | DocumentFragment;
  /** Adjusts the position of the dialog **/
  placement?: GardenPlacement;
  /** Animates the dialog **/
  isAnimated?: boolean;
  /** Sets the `z-index` of the dialog **/
  zIndex?: number;
  /** Overrides the default Start/End/Trigger anchor chain, positioning the dialog relative to the provided element instead **/
  referenceElement?: Element | null;
}

export interface ICalendarButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  isCompact?: boolean;
  toggleCalendarLabel?: string;
  getTriggerProps: (props?: ElementProps<HTMLButtonElement>) => ElementProps<HTMLButtonElement>;
}

/** Called with the paddle's target date and that date's formatted "month year" (e.g. "September 2025"), to build the full label. */
export type ToolbarDateLabel = string | ((date: Date, formattedMonthYear: string) => string);

export interface IToolbarProps {
  previewDate: Date;
  locale?: string;
  isCompact?: boolean;
  previousMonthLabel?: ToolbarDateLabel;
  nextMonthLabel?: ToolbarDateLabel;
  previousYearLabel?: ToolbarDateLabel;
  nextYearLabel?: ToolbarDateLabel;
  toolbarLabel?: string;
  /** Disables every paddle, e.g. for a calendar whose fields are all disabled. */
  isDisabled?: boolean;
  onPreviousYear: () => void;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onNextYear: () => void;
}

export interface IWeekdayHeaderRowProps {
  startDate: Date;
  locale?: string;
  isCompact?: boolean;
}
