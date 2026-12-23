/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import {
  RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState
} from 'react';
import { addDays } from 'date-fns/addDays';
import { subDays } from 'date-fns/subDays';
import { addMonths } from 'date-fns/addMonths';
import { subMonths } from 'date-fns/subMonths';
import { addYears } from 'date-fns/addYears';
import { subYears } from 'date-fns/subYears';
import { startOfWeek } from 'date-fns/startOfWeek';
import { endOfWeek } from 'date-fns/endOfWeek';
import { isToday } from 'date-fns/isToday';
import { isSameDay } from 'date-fns/isSameDay';
import { isBefore } from 'date-fns/isBefore';
import { isAfter } from 'date-fns/isAfter';
import { isValid } from 'date-fns/isValid';
import { useFocusJail } from '@zendeskgarden/container-focusjail';
import { KEYS, composeEventHandlers, useId } from '@zendeskgarden/container-utilities';
import {
  DatePickerRangeField,
  ElementProps,
  IDatePickerRangeFieldState,
  IFieldInputProps,
  IGetRangeCellPropsOptions,
  IUseDatePickerRangeProps,
  IUseDatePickerRangeReturnValue
} from '../../../types';
import { getStartOfWeek, isDateWithinRange, readFieldDate } from '../../../utils/calendar-utils';
import {
  composeActionButtonProps,
  followFocusOut,
  followRemoval,
  isControlOf,
  resolveWidgetBlur,
  restoreLostFocus,
  shouldOpenOnGroupClick
} from '../../../utils/dialog-trigger-utils';
import {
  datepickerRangeReducer,
  formatValue,
  parseInputValue,
  resolveRangeSelection,
  resolveSettledValue,
  retrieveInitialState
} from './date-picker-range-reducer';

/**
 * Follows the `@zendeskgarden/container-*` prop-getter convention (see
 * `useCombobox`).
 */
export function useDatePickerRange({
  idPrefix,
  startValue,
  endValue,
  minValue,
  maxValue,
  locale = 'en-US',
  weekStartsOn,
  rtl,
  formatDate,
  customParseDate,
  keepTypedInput = true,
  onChange,
  onValueSettled,
  startInputRef,
  endInputRef
}: IUseDatePickerRangeProps): IUseDatePickerRangeReturnValue {
  const prefix = useId(idPrefix);
  const calendarId = `${prefix}--calendar`;
  const dialogId = `${prefix}--dialog`;
  const headingId0 = `${prefix}--heading-0`;
  const headingId1 = `${prefix}--heading-1`;

  const preferredWeekStartsOn = weekStartsOn ?? getStartOfWeek(locale);

  const [state, dispatch] = useReducer(
    datepickerRangeReducer,
    { startValue, endValue, locale, formatDate },
    retrieveInitialState
  );

  /** Set once an emptied field has been reported, so leaving it afterwards doesn't report the same clear again. */
  const isStartEmptyReportedRef = useRef(false);
  const isEndEmptyReportedRef = useRef(false);

  useEffect(() => {
    isStartEmptyReportedRef.current = false;
    dispatch({
      type: 'CONTROLLED_START_VALUE_CHANGE',
      value: startValue,
      locale,
      formatDate,
      customParseDate
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startValue]);

  useEffect(() => {
    isEndEmptyReportedRef.current = false;
    dispatch({
      type: 'CONTROLLED_END_VALUE_CHANGE',
      value: endValue,
      locale,
      formatDate,
      customParseDate
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endValue]);

  useEffect(() => {
    dispatch({ type: 'CONTROLLED_LOCALE_CHANGE', startValue, endValue, locale, formatDate });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  // Spans both months' grids, since arrow-key navigation can cross between them.
  const calendarWrapperRef = useRef<HTMLDivElement>(null);
  const pendingGridFocusRef = useRef(false);

  useEffect(() => {
    if (!pendingGridFocusRef.current) {
      return;
    }

    pendingGridFocusRef.current = false;
    calendarWrapperRef.current
      ?.querySelector<HTMLTableCellElement>('[role="gridcell"][tabindex="0"]')
      ?.focus();
  }, [state.focusedDate]);

  // Deferring the click's own focus() to the next commit keeps a currently-focused field's
  // blur - which would commit stale input text - from flushing after this click's CLICK_DATE
  // and clobbering its onChange. The counter forces that deferred commit even on the one
  // CLICK_DATE branch that intentionally returns the same state reference.
  const pendingCellFocusRef = useRef<HTMLElement | null>(null);
  const [cellFocusRequestId, setCellFocusRequestId] = useState(0);

  useEffect(() => {
    if (pendingCellFocusRef.current) {
      pendingCellFocusRef.current.focus();
      pendingCellFocusRef.current = null;
    }
  }, [cellFocusRequestId]);

  const requestCellFocus = useCallback((target: HTMLElement | null | undefined) => {
    pendingCellFocusRef.current = target ?? null;
    setCellFocusRequestId(id => id + 1);
  }, []);

  /**
   * A direct `ClearableInput` child's own wrapper (its visible box), for the dialog to float
   * relative to (see `getReferenceElement`). Only positioning uses it. Focus handling finds the
   * clear button through its `aria-controls`, however the `ClearableInput` is composed.
   */
  const startReferenceRef = useRef<HTMLDivElement>(null);
  const endReferenceRef = useRef<HTMLDivElement>(null);
  /** `FieldsWrapper`'s own `div`, which spans both fields, for the dialog to float relative to. */
  const fieldsWrapperRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  // A consumer may compose more than one `Trigger` at once (e.g. one per field), so refs are
  // collected into a `Set` rather than a single ref.
  const triggerRefsRef = useRef<Set<RefObject<HTMLButtonElement | null>>>(new Set());
  const startGroupRef = useRef<HTMLDivElement>(null);
  const endGroupRef = useRef<HTMLDivElement>(null);

  /**
   * The field's `StartGroup`/`EndGroup`, which bounds its input plus any extra focusable elements
   * around it, so focus moving between them isn't treated as leaving the field. A control of the
   * input, like a `ClearableInput`'s clear button, is part of the field with or without a group
   * (see `isInsideField`).
   */
  const getFieldBoundary = useCallback(
    (field: DatePickerRangeField): HTMLElement | null =>
      (field === 'start' ? startGroupRef : endGroupRef).current,
    []
  );

  const getFieldInput = useCallback(
    (field: DatePickerRangeField) => (field === 'start' ? startInputRef : endInputRef).current,
    [startInputRef, endInputRef]
  );

  /**
   * True for the field's input, its boundary and any control of its input (read from the DOM
   * through `aria-controls`). A group's own `Trigger` isn't part of its field, so moving focus to
   * it still commits the field.
   */
  const isInsideField = useCallback(
    (field: DatePickerRangeField, node: Node | null) => {
      if (!node || [...triggerRefsRef.current].some(ref => ref.current?.contains(node))) {
        return false;
      }

      const input = getFieldInput(field);

      return (
        node === input || !!getFieldBoundary(field)?.contains(node) || isControlOf(node, input)
      );
    },
    [getFieldBoundary, getFieldInput]
  );

  const getWidgetRefs = useCallback(
    () => [
      startGroupRef,
      endGroupRef,
      startInputRef,
      endInputRef,
      dialogRef,
      ...triggerRefsRef.current
    ],
    [startInputRef, endInputRef]
  );

  const [isOpen, setIsOpen] = useState(false);
  const [hasDialog, setHasDialog] = useState(false);
  const [fieldStates, setFieldStates] = useState<
    Record<DatePickerRangeField, IDatePickerRangeFieldState>
  >({
    start: {},
    end: {}
  });
  const disabledOrReadOnlyFields = useMemo(
    () => ({
      start: !!(fieldStates.start.disabled || fieldStates.start.readOnly),
      end: !!(fieldStates.end.disabled || fieldStates.end.readOnly)
    }),
    [fieldStates]
  );
  /** Once neither field can change, the calendar only displays the range - disabled if both fields are, otherwise read-only, so a read-only value stays browsable. */
  const isCalendarDisabled = !!(fieldStates.start.disabled && fieldStates.end.disabled);
  const isCalendarReadOnly =
    !isCalendarDisabled && disabledOrReadOnlyFields.start && disabledOrReadOnlyFields.end;

  /** With no `field` (e.g. a `Trigger` outside either group), only true once both fields are. */
  const isDisabledOrReadOnly = useCallback(
    (field?: DatePickerRangeField) =>
      field === undefined
        ? disabledOrReadOnlyFields.start && disabledOrReadOnlyFields.end
        : disabledOrReadOnlyFields[field],
    [disabledOrReadOnlyFields]
  );

  const getDisabledOrReadOnlyField = useCallback((): DatePickerRangeField | undefined => {
    if (disabledOrReadOnlyFields.start !== disabledOrReadOnlyFields.end) {
      return disabledOrReadOnlyFields.start ? 'start' : 'end';
    }

    return undefined;
  }, [disabledOrReadOnlyFields]);

  const getInputField = useCallback(
    (element: EventTarget): DatePickerRangeField | undefined => {
      if (element === startInputRef.current) {
        return 'start';
      }

      return element === endInputRef.current ? 'end' : undefined;
    },
    [startInputRef, endInputRef]
  );
  const shouldFocusDialogRef = useRef(false);
  const previousActiveElementRef = useRef<Element | null>(null);
  const lastActiveFieldRef = useRef<HTMLElement | null>(null);
  /** What had focus when a field was pressed, so clicking the other field while the dialog is open moves to it rather than closing the dialog. */
  const fieldMouseDownActiveElementRef = useRef<Element | null>(null);

  const { getContainerProps: getFocusJailProps } = useFocusJail({
    containerRef: dialogRef,
    focusOnMount: false,
    restoreFocus: false
  });

  const openOrFocusDialog = useCallback(
    (field?: DatePickerRangeField) => {
      if (isDisabledOrReadOnly(field)) {
        return;
      }

      const openDate =
        (state.isEndFocused ? (endValue ?? startValue) : (startValue ?? endValue)) ?? new Date();

      dispatch({ type: 'FOCUS_DATE', value: openDate });

      if (isOpen) {
        pendingGridFocusRef.current = true;
      } else {
        setIsOpen(true);
        shouldFocusDialogRef.current = true;
      }
    },
    [isDisabledOrReadOnly, isOpen, state.isEndFocused, startValue, endValue]
  );

  // Closes a dialog that's already open once neither field can change anymore, returning focus
  // to the field it opened from when that field can still take focus (i.e. it's read-only).
  // A layout effect, so focus is checked before the browser drops it from newly-disabled elements.
  useLayoutEffect(() => {
    if (!(isOpen && isDisabledOrReadOnly())) {
      return;
    }

    const isFocusInside = !!dialogRef.current?.contains(document.activeElement);
    const field = lastActiveFieldRef.current ?? startInputRef.current;

    setIsOpen(false);

    if (isFocusInside && field && !(field as HTMLInputElement).disabled) {
      field.focus();
    }
  }, [isOpen, isDisabledOrReadOnly, startInputRef]);

  // When an inline calendar becomes disabled, move focus to the grid it was in (or the first
  // grid, from the toolbar) instead of dropping it - none of its parts can keep it. A layout
  // effect, for the same reason as above.
  useLayoutEffect(() => {
    const calendarWrapper = calendarWrapperRef.current;
    const activeElement = document.activeElement;

    if (!isCalendarDisabled || hasDialog || !calendarWrapper?.contains(activeElement)) {
      return;
    }

    (
      activeElement!.closest<HTMLElement>('[role="grid"]') ??
      calendarWrapper.querySelector<HTMLElement>('[role="grid"]')
    )?.focus();
  }, [isCalendarDisabled, hasDialog]);

  useEffect(() => {
    if (isOpen && shouldFocusDialogRef.current) {
      calendarWrapperRef.current
        ?.querySelector<HTMLTableCellElement>('[role="gridcell"][tabindex="0"]')
        ?.focus();
      shouldFocusDialogRef.current = false;
    }
  }, [isOpen]);

  /** Closes the dialog once focus moves to `relatedTarget` outside the widget. */
  const closeOnFocusLeave = useCallback(
    (relatedTarget: Node | null) => {
      const { shouldClose } = resolveWidgetBlur({
        relatedTarget,
        widgetRefs: getWidgetRefs(),
        inputs: [startInputRef.current, endInputRef.current]
      });

      if (shouldClose && isOpen) {
        setIsOpen(false);
      }
    },
    [isOpen, getWidgetRefs, startInputRef, endInputRef]
  );

  const handleWidgetBlur = useCallback(
    (e: React.FocusEvent | FocusEvent) => closeOnFocusLeave(e.relatedTarget as Node | null),
    [closeOnFocusLeave]
  );

  const registerDialog = useCallback(() => {
    setHasDialog(true);

    return () => setHasDialog(false);
  }, []);

  const registerFieldState = useCallback(
    (field: DatePickerRangeField, { disabled, readOnly, required }: IDatePickerRangeFieldState) => {
      setFieldStates(states =>
        !!states[field].disabled === !!disabled &&
        !!states[field].readOnly === !!readOnly &&
        !!states[field].required === !!required
          ? states
          : { ...states, [field]: { disabled, readOnly, required } }
      );

      return () => setFieldStates(states => ({ ...states, [field]: {} }));
    },
    []
  );

  const registerTriggerRef = useCallback((ref: RefObject<HTMLButtonElement | null>) => {
    triggerRefsRef.current.add(ref);

    return () => {
      triggerRefsRef.current.delete(ref);
    };
  }, []);

  const toggleDialog = useCallback(
    (field?: DatePickerRangeField) => {
      if (isOpen) {
        setIsOpen(false);

        let fieldInputRef: RefObject<HTMLInputElement | null> | undefined;

        if (field === 'start') {
          fieldInputRef = startInputRef;
        } else if (field === 'end') {
          fieldInputRef = endInputRef;
        }

        (fieldInputRef?.current ?? lastActiveFieldRef.current ?? startInputRef.current)?.focus();
      } else {
        openOrFocusDialog(field);
      }
    },
    [isOpen, startInputRef, endInputRef, openOrFocusDialog]
  );

  const getTriggerProps = useCallback(
    (props: ElementProps<HTMLButtonElement> & { field?: DatePickerRangeField } = {}) => {
      const { onClick, onBlur, field, ...other } = props;

      return {
        // Without a Dialog, the calendar is inline and the button has no popup to describe.
        ...(hasDialog
          ? {
              'aria-haspopup': 'dialog' as const,
              'aria-expanded': isOpen,
              'aria-controls': dialogId
            }
          : {}),
        disabled: isDisabledOrReadOnly(field),
        onClick: composeEventHandlers(onClick, () => toggleDialog(field)),
        onBlur: composeEventHandlers(onBlur, handleWidgetBlur),
        ...other
      };
    },
    [hasDialog, isOpen, dialogId, isDisabledOrReadOnly, toggleDialog, handleWidgetBlur]
  );

  const getDialogProps = useCallback(
    (props: { 'aria-label': string } & ElementProps<HTMLDivElement>) => {
      const { onBlur, onKeyDown, ...other } = props;

      const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === KEYS.ESCAPE) {
          e.stopPropagation();
          setIsOpen(false);
          (lastActiveFieldRef.current ?? startInputRef.current)?.focus();
        }
      };

      const { onKeyDown: focusJailKeyDown } = getFocusJailProps();

      return {
        ref: dialogRef,
        id: dialogId,
        role: 'dialog' as const,
        'aria-modal': 'true' as const,
        onBlur: composeEventHandlers(onBlur, handleWidgetBlur),
        onKeyDown: composeEventHandlers(onKeyDown, handleKeyDown, focusJailKeyDown),
        ...other
      };
    },
    [dialogId, handleWidgetBlur, startInputRef, getFocusJailProps]
  );

  const getReferenceElement = useCallback(() => {
    const [firstTriggerRef] = triggerRefsRef.current;

    return (
      fieldsWrapperRef.current ??
      startGroupRef.current ??
      startReferenceRef.current ??
      startInputRef.current ??
      endGroupRef.current ??
      endReferenceRef.current ??
      endInputRef.current ??
      firstTriggerRef?.current ??
      null
    );
  }, [startInputRef, endInputRef]);

  const getFieldTriggerProps = useCallback(
    (props: IFieldInputProps = {}) => {
      const { onMouseDown, onFocus, onClick, onKeyDown, ...other } = props;

      const handleMouseDown = () => {
        fieldMouseDownActiveElementRef.current = document.activeElement;
      };

      const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
        lastActiveFieldRef.current = e.currentTarget;
      };

      const handleClick = (e: React.MouseEvent<HTMLInputElement>) => {
        const field = getInputField(e.currentTarget);
        const previousActiveElement = fieldMouseDownActiveElementRef.current;

        fieldMouseDownActiveElementRef.current = null;

        if (isOpen) {
          const otherField = field === 'start' ? 'end' : 'start';
          const otherFieldBoundary =
            getFieldBoundary(otherField) ??
            (otherField === 'start' ? startInputRef : endInputRef).current;
          const isMovingBetweenFields =
            !!previousActiveElement && !!otherFieldBoundary?.contains(previousActiveElement);

          if (!isMovingBetweenFields) {
            setIsOpen(false);
          }
        } else if (!isDisabledOrReadOnly(field)) {
          setIsOpen(true);
        }
      };

      const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === KEYS.DOWN) {
          openOrFocusDialog(getInputField(e.currentTarget));
        }
      };

      return {
        onMouseDown: composeEventHandlers(onMouseDown, handleMouseDown),
        onFocus: composeEventHandlers(onFocus, handleFocus),
        onClick: composeEventHandlers(onClick, handleClick),
        onKeyDown: composeEventHandlers(onKeyDown, handleKeyDown),
        ...other
      };
    },
    [
      isOpen,
      isDisabledOrReadOnly,
      getInputField,
      getFieldBoundary,
      startInputRef,
      endInputRef,
      openOrFocusDialog
    ]
  );

  const getOpenOnClickProps = useCallback(
    (field: DatePickerRangeField) => {
      const handleMouseDown = () => {
        previousActiveElementRef.current = document.activeElement;
      };

      const handleClick = (e: React.MouseEvent) => {
        if (!hasDialog || isDisabledOrReadOnly(field)) {
          return;
        }

        const previousActiveElement = previousActiveElementRef.current;

        previousActiveElementRef.current = null;

        if (
          shouldOpenOnGroupClick({
            isOpen,
            target: e.target,
            previousActiveElement,
            widgetRefs: getWidgetRefs(),
            inputs: [startInputRef.current, endInputRef.current]
          })
        ) {
          setIsOpen(true);
        }
      };

      return { onMouseDown: handleMouseDown, onClick: handleClick };
    },
    [hasDialog, isOpen, isDisabledOrReadOnly, getWidgetRefs, startInputRef, endInputRef]
  );

  const startIsBlurPendingRef = useRef(false);
  const reportStartSettled = useCallback(
    (inputValue: string = state.startInputValue ?? '') => {
      const settled = resolveSettledValue({
        inputValue,
        required: fieldStates.start.required,
        minValue,
        maxValue,
        notAfter: endValue,
        customParseDate,
        inputDate: inputValue === state.startInputValue ? state.startInputDate : undefined
      });

      if (!(inputValue === '' && isStartEmptyReportedRef.current)) {
        onValueSettled?.({ field: 'start', ...settled });
      }

      isStartEmptyReportedRef.current = inputValue === '';
    },
    [
      state.startInputValue,
      endValue,
      minValue,
      maxValue,
      customParseDate,
      onValueSettled,
      fieldStates.start.required,
      state.startInputDate
    ]
  );

  const commitStartBlur = useCallback(() => {
    const parsedDate = readFieldDate({
      inputDate: state.startInputDate,
      parse: () =>
        customParseDate
          ? customParseDate(state.startInputValue)
          : parseInputValue({ inputValue: state.startInputValue })
    });
    const isParsedDateValid =
      isValid(parsedDate) &&
      isDateWithinRange(parsedDate, minValue, maxValue) &&
      !(endValue !== undefined && isAfter(parsedDate, endValue));

    const isRejected = !isParsedDateValid && !!state.startInputValue;

    dispatch({
      type: 'START_BLUR',
      isRejected,
      settledInputValue: keepTypedInput
        ? undefined
        : formatValue({ value: isParsedDateValid ? parsedDate : startValue, locale, formatDate }),
      settledDate: isParsedDateValid ? parsedDate : startValue
    });

    if (isParsedDateValid && !isSameDay(parsedDate, startValue!)) {
      onChange?.({ startValue: parsedDate, endValue });
    } else if (!state.startInputValue && keepTypedInput && startValue !== undefined) {
      onChange?.({ startValue: undefined, endValue });
    }

    reportStartSettled();
  }, [
    onChange,
    startValue,
    endValue,
    minValue,
    maxValue,
    customParseDate,
    state.startInputValue,
    state.startInputDate,
    reportStartSettled,
    keepTypedInput,
    locale,
    formatDate
  ]);

  /** Stops following focus on each field's control (see `followFieldControl`). */
  const stopFollowingControlRef = useRef<Partial<Record<DatePickerRangeField, () => void>>>({});
  /** Lets a control's listeners reach the latest handlers (set below, once they exist). */
  const controlFocusOutHandlersRef = useRef<Record<DatePickerRangeField, (e: FocusEvent) => void>>({
    start: () => undefined,
    end: () => undefined
  });
  const controlRemovedHandlersRef = useRef<Record<DatePickerRangeField, () => void>>({
    start: () => undefined,
    end: () => undefined
  });

  useEffect(
    () => () => Object.values(stopFollowingControlRef.current).forEach(stop => stop?.()),
    []
  );

  const stopFollowingControl = useCallback((field: DatePickerRangeField) => {
    stopFollowingControlRef.current[field]?.();
    stopFollowingControlRef.current[field] = undefined;
  }, []);

  /**
   * Follows focus onto a control of the field's input (e.g. a `ClearableInput`'s clear button),
   * which can disappear under focus. Outside the field's group (e.g. with no `StartGroup`), no
   * handler here listens there either, so this also lets the field settle once focus leaves the
   * control. Any other `node` stops following.
   */
  const followFieldControl = useCallback(
    (field: DatePickerRangeField, node: Node | null) => {
      stopFollowingControl(field);

      if (node instanceof Element && isControlOf(node, getFieldInput(field))) {
        const stops = [followRemoval(node, () => controlRemovedHandlersRef.current[field]())];

        if (!getFieldBoundary(field)?.contains(node)) {
          stops.push(followFocusOut(node, e => controlFocusOutHandlersRef.current[field](e)));
        }

        stopFollowingControlRef.current[field] = () => stops.forEach(stop => stop());
      }
    },
    [getFieldBoundary, getFieldInput, stopFollowingControl]
  );

  /**
   * Where focus goes when a field's focused control disappears, if it's lost: the field's own
   * input, then a `Trigger` outside both groups. A `Trigger` inside a group belongs to that
   * group's field, so it's left out.
   */
  const getFocusRestoreTargets = useCallback(
    (field: DatePickerRangeField) => [
      getFieldInput(field),
      ...[...triggerRefsRef.current]
        .map(ref => ref.current)
        .filter(
          trigger =>
            !!trigger &&
            !startGroupRef.current?.contains(trigger) &&
            !endGroupRef.current?.contains(trigger)
        )
    ],
    [getFieldInput]
  );

  const handleStartBlur = useCallback(
    (relatedTarget: Element | null = null) => {
      followFieldControl('start', relatedTarget);

      if (isInsideField('start', relatedTarget)) {
        startIsBlurPendingRef.current = true;
      } else {
        startIsBlurPendingRef.current = false;
        commitStartBlur();
      }
    },
    [commitStartBlur, isInsideField, followFieldControl]
  );

  const handleStartControlFocusOut = useCallback(
    (e: FocusEvent) => {
      if (startIsBlurPendingRef.current) {
        handleStartBlur(e.relatedTarget as Element | null);
      }

      handleWidgetBlur(e);
    },
    [handleStartBlur, handleWidgetBlur]
  );

  const handleStartBoundaryBlur = useCallback(
    (e: React.FocusEvent) => {
      if (
        e.target !== startInputRef.current &&
        startIsBlurPendingRef.current &&
        !isInsideField('start', e.relatedTarget as Node | null)
      ) {
        stopFollowingControl('start');
        startIsBlurPendingRef.current = false;
        commitStartBlur();
      }

      handleWidgetBlur(e);
    },
    [isInsideField, startInputRef, commitStartBlur, handleWidgetBlur, stopFollowingControl]
  );

  const getStartGroupProps = useCallback(
    (props: ElementProps<HTMLDivElement> = {}) => {
      const { onMouseDown, onClick, onBlur, ...other } = props;
      const openOnClickProps = getOpenOnClickProps('start');

      return {
        ref: startGroupRef,
        onBlur: composeEventHandlers(onBlur, handleStartBoundaryBlur),
        onMouseDown: composeEventHandlers(onMouseDown, openOnClickProps.onMouseDown),
        onClick: composeEventHandlers(
          onClick,
          () => startInputRef.current?.focus(),
          openOnClickProps.onClick
        ),
        ...other
      };
    },
    [startInputRef, getOpenOnClickProps, handleStartBoundaryBlur]
  );

  const getStartInputProps = useCallback(
    (props: IFieldInputProps = {}) => {
      const { onChange: onInputChange, onFocus, onKeyDown, onBlur, ...other } = props;

      const onChangeCallback = (e: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value;

        dispatch({ type: 'START_INPUT_ONCHANGE', value: inputValue });

        if (inputValue !== '') {
          isStartEmptyReportedRef.current = false;
        } else if (state.startInputValue !== '') {
          reportStartSettled(inputValue);
        }
      };

      const onFocusCallback = () => {
        dispatch({ type: 'START_FOCUS', startValue });
      };

      const onKeyDownCallback = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === KEYS.ENTER) {
          e.preventDefault();
          handleStartBlur();
          setIsOpen(false);
        } else if (e.key === KEYS.ESCAPE && isOpen) {
          e.stopPropagation();
          setIsOpen(false);
        }
      };

      const onBlurCallback = (e: React.FocusEvent<HTMLInputElement>) => {
        handleStartBlur(e.relatedTarget as Element | null);
        handleWidgetBlur(e);
      };

      return {
        ...(hasDialog
          ? {
              role: 'combobox' as const,
              'aria-autocomplete': 'none' as const,
              'aria-haspopup': 'dialog' as const,
              'aria-expanded': isOpen,
              'aria-controls': dialogId
            }
          : {}),
        autoComplete: 'off',
        ...other,
        value: state.startInputValue || '',
        ref: startInputRef,
        onChange: composeEventHandlers(onInputChange, onChangeCallback),
        onFocus: composeEventHandlers(onFocus, onFocusCallback),
        onKeyDown: composeEventHandlers(onKeyDown, onKeyDownCallback),
        onBlur: composeEventHandlers(onBlur, onBlurCallback)
      };
    },
    [
      hasDialog,
      isOpen,
      dialogId,
      state.startInputValue,
      reportStartSettled,
      handleStartBlur,
      handleWidgetBlur,
      startInputRef,
      startValue
    ]
  );

  const endIsBlurPendingRef = useRef(false);
  const reportEndSettled = useCallback(
    (inputValue: string = state.endInputValue ?? '') => {
      const settled = resolveSettledValue({
        inputValue,
        required: fieldStates.end.required,
        minValue,
        maxValue,
        notBefore: startValue,
        customParseDate,
        inputDate: inputValue === state.endInputValue ? state.endInputDate : undefined
      });

      if (!(inputValue === '' && isEndEmptyReportedRef.current)) {
        onValueSettled?.({ field: 'end', ...settled });
      }

      isEndEmptyReportedRef.current = inputValue === '';
    },
    [
      state.endInputValue,
      startValue,
      minValue,
      maxValue,
      customParseDate,
      onValueSettled,
      fieldStates.end.required,
      state.endInputDate
    ]
  );

  const commitEndBlur = useCallback(() => {
    const parsedDate = readFieldDate({
      inputDate: state.endInputDate,
      parse: () =>
        customParseDate
          ? customParseDate(state.endInputValue)
          : parseInputValue({ inputValue: state.endInputValue })
    });
    const isParsedDateValid =
      isValid(parsedDate) &&
      isDateWithinRange(parsedDate, minValue, maxValue) &&
      !(startValue !== undefined && isBefore(parsedDate, startValue));

    const isRejected = !isParsedDateValid && !!state.endInputValue;

    dispatch({
      type: 'END_BLUR',
      isRejected,
      settledInputValue: keepTypedInput
        ? undefined
        : formatValue({ value: isParsedDateValid ? parsedDate : endValue, locale, formatDate }),
      settledDate: isParsedDateValid ? parsedDate : endValue
    });

    if (isParsedDateValid && !isSameDay(parsedDate, endValue!)) {
      onChange?.({ startValue, endValue: parsedDate });
    } else if (!state.endInputValue && keepTypedInput && endValue !== undefined) {
      onChange?.({ startValue, endValue: undefined });
    }

    reportEndSettled();
  }, [
    onChange,
    startValue,
    endValue,
    minValue,
    maxValue,
    customParseDate,
    state.endInputValue,
    state.endInputDate,
    reportEndSettled,
    keepTypedInput,
    locale,
    formatDate
  ]);

  const handleEndBlur = useCallback(
    (relatedTarget: Element | null = null) => {
      followFieldControl('end', relatedTarget);

      if (isInsideField('end', relatedTarget)) {
        endIsBlurPendingRef.current = true;
      } else {
        endIsBlurPendingRef.current = false;
        commitEndBlur();
      }
    },
    [commitEndBlur, isInsideField, followFieldControl]
  );

  const handleEndControlFocusOut = useCallback(
    (e: FocusEvent) => {
      if (endIsBlurPendingRef.current) {
        handleEndBlur(e.relatedTarget as Element | null);
      }

      handleWidgetBlur(e);
    },
    [handleEndBlur, handleWidgetBlur]
  );

  controlFocusOutHandlersRef.current = {
    start: handleStartControlFocusOut,
    end: handleEndControlFocusOut
  };

  /**
   * The field's focused control is gone, so no `focusout` may come. If focus is lost, it moves
   * to the field's input when that can take focus (e.g. once it's read-only), so the field
   * settles when it's left. Otherwise it moves to a `Trigger` outside both groups, or stays lost,
   * and the field settles now. If the input is gone too, the date picker is unmounting, so
   * nothing settles.
   */
  const handleControlRemoved = (field: DatePickerRangeField) => {
    stopFollowingControl(field);

    const isBlurPending = (field === 'start' ? startIsBlurPendingRef : endIsBlurPendingRef).current;

    if (!getFieldInput(field)?.isConnected || !isBlurPending) {
      return;
    }

    const activeElement = restoreLostFocus(getFocusRestoreTargets(field));

    (field === 'start' ? handleStartBlur : handleEndBlur)(activeElement);
    closeOnFocusLeave(activeElement);
  };

  controlRemovedHandlersRef.current = {
    start: () => handleControlRemoved('start'),
    end: () => handleControlRemoved('end')
  };

  const handleEndBoundaryBlur = useCallback(
    (e: React.FocusEvent) => {
      if (
        e.target !== endInputRef.current &&
        endIsBlurPendingRef.current &&
        !isInsideField('end', e.relatedTarget as Node | null)
      ) {
        stopFollowingControl('end');
        endIsBlurPendingRef.current = false;
        commitEndBlur();
      }

      handleWidgetBlur(e);
    },
    [isInsideField, endInputRef, commitEndBlur, handleWidgetBlur, stopFollowingControl]
  );

  const getEndGroupProps = useCallback(
    (props: ElementProps<HTMLDivElement> = {}) => {
      const { onMouseDown, onClick, onBlur, ...other } = props;
      const openOnClickProps = getOpenOnClickProps('end');

      return {
        ref: endGroupRef,
        onBlur: composeEventHandlers(onBlur, handleEndBoundaryBlur),
        onMouseDown: composeEventHandlers(onMouseDown, openOnClickProps.onMouseDown),
        onClick: composeEventHandlers(
          onClick,
          () => endInputRef.current?.focus(),
          openOnClickProps.onClick
        ),
        ...other
      };
    },
    [endInputRef, getOpenOnClickProps, handleEndBoundaryBlur]
  );

  const getEndInputProps = useCallback(
    (props: IFieldInputProps = {}) => {
      const { onChange: onInputChange, onFocus, onKeyDown, onBlur, ...other } = props;

      const onChangeCallback = (e: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value;

        dispatch({ type: 'END_INPUT_ONCHANGE', value: inputValue });

        if (inputValue !== '') {
          isEndEmptyReportedRef.current = false;
        } else if (state.endInputValue !== '') {
          reportEndSettled(inputValue);
        }
      };

      const onFocusCallback = () => {
        dispatch({ type: 'END_FOCUS', endValue });
      };

      const onKeyDownCallback = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === KEYS.ENTER) {
          e.preventDefault();
          handleEndBlur();
          setIsOpen(false);
        } else if ((e.key === KEYS.ESCAPE || (e.key === KEYS.TAB && !e.shiftKey)) && isOpen) {
          if (e.key === KEYS.ESCAPE) {
            e.stopPropagation();
          }

          setIsOpen(false);
        }
      };

      const onBlurCallback = (e: React.FocusEvent<HTMLInputElement>) => {
        handleEndBlur(e.relatedTarget as Element | null);
        handleWidgetBlur(e);
      };

      return {
        ...(hasDialog
          ? {
              role: 'combobox' as const,
              'aria-autocomplete': 'none' as const,
              'aria-haspopup': 'dialog' as const,
              'aria-expanded': isOpen,
              'aria-controls': dialogId
            }
          : {}),
        autoComplete: 'off',
        ...other,
        value: state.endInputValue || '',
        ref: endInputRef,
        onChange: composeEventHandlers(onInputChange, onChangeCallback),
        onFocus: composeEventHandlers(onFocus, onFocusCallback),
        onKeyDown: composeEventHandlers(onKeyDown, onKeyDownCallback),
        onBlur: composeEventHandlers(onBlur, onBlurCallback)
      };
    },
    [
      hasDialog,
      isOpen,
      dialogId,
      state.endInputValue,
      reportEndSettled,
      handleEndBlur,
      handleWidgetBlur,
      endInputRef,
      endValue
    ]
  );

  const getCalendarProps = useCallback((props: ElementProps<HTMLDivElement> = {}) => {
    const { onMouseDown, ...other } = props;
    const handleMouseDown = (e: React.MouseEvent) => {
      /** Stop focus from escaping input */
      e.preventDefault();
    };

    return {
      ref: calendarWrapperRef,
      onMouseDown: composeEventHandlers(onMouseDown, handleMouseDown),
      ...other
    };
  }, []);

  const getGridProps = useCallback(
    ({ offset, onMouseLeave, ...other }: { offset: 0 | 1 } & ElementProps<HTMLTableElement>) => {
      const handleMouseLeave = () => {
        dispatch({ type: 'HOVER_DATE', value: undefined });
      };

      return {
        role: 'grid' as const,
        'aria-labelledby': offset === 0 ? headingId0 : headingId1,
        'aria-disabled': isCalendarDisabled || undefined,
        'aria-readonly': isCalendarReadOnly || undefined,
        /** Only so focus can land here when the calendar becomes disabled - never a tab stop. */
        tabIndex: isCalendarDisabled ? -1 : undefined,
        'data-test-id': 'calendar-internal-wrapper',
        onMouseLeave: composeEventHandlers(onMouseLeave, handleMouseLeave),
        ...other
      };
    },
    [headingId0, headingId1, isCalendarDisabled, isCalendarReadOnly]
  );

  const getHeadingProps = useCallback(
    ({ offset, ...other }: { offset: 0 | 1 } & ElementProps<HTMLHeadingElement>) => ({
      id: offset === 0 ? headingId0 : headingId1,
      'aria-live': 'polite' as const,
      ...other
    }),
    [headingId0, headingId1]
  );

  const getCellProps = useCallback(
    ({ date, onClick, onKeyDown, ...other }: IGetRangeCellPropsOptions) => {
      const isSelected =
        (startValue !== undefined && isSameDay(date, startValue)) ||
        (endValue !== undefined && isSameDay(date, endValue));

      /** Picking a day before a disabled/read-only start value, or after a disabled/read-only end value, would have to move it. */
      const wouldMoveDisabledOrReadOnlyValue =
        (disabledOrReadOnlyFields.start &&
          startValue !== undefined &&
          isBefore(date, startValue) &&
          !isSameDay(date, startValue)) ||
        (disabledOrReadOnlyFields.end &&
          endValue !== undefined &&
          isAfter(date, endValue) &&
          !isSameDay(date, endValue));

      /** A read-only calendar can't select anything, so only genuinely unavailable days are marked - not those that would move a value. */
      const isDisabled =
        !isDateWithinRange(date, minValue, maxValue) ||
        isCalendarDisabled ||
        (!isCalendarReadOnly && wouldMoveDisabledOrReadOnlyValue);

      const isCurrentDate = isToday(date);
      /** A disabled calendar has no tab stops, like the disabled fields it serves. */
      let tabIndex: number | undefined;

      if (!isCalendarDisabled) {
        tabIndex = isSameDay(date, state.focusedDate) ? 0 : -1;
      }

      /** Space selects without closing, per the APG date picker - Enter and clicks select and close. */
      const handleClick = (target?: HTMLTableCellElement | null, keepOpen = false) => {
        if (isDisabled || isCalendarReadOnly) {
          return;
        }

        let selection = resolveRangeSelection({
          date,
          startValue,
          endValue,
          isStartActive: state.isStartFocused || state.isStartValueInvalid,
          isEndActive: state.isEndFocused || state.isEndValueInvalid,
          disabledOrReadOnlyField: getDisabledOrReadOnlyField()
        });

        if (selection.isOutOfOrder && !keepTypedInput) {
          selection = {
            startValue: date,
            endValue: undefined,
            field: 'start',
            isOutOfOrder: false
          };
        }

        const { field, isOutOfOrder, ...result } = selection;

        dispatch({
          type: 'CLICK_DATE',
          selection,
          previousStartValue: startValue,
          previousEndValue: endValue,
          locale,
          formatDate
        });

        if (!isOutOfOrder) {
          onChange?.(result);
        }

        const fieldValue = field === 'start' ? result.startValue : result.endValue;

        onValueSettled?.({
          field,
          date: isOutOfOrder ? undefined : fieldValue,
          inputValue: formatValue({ value: fieldValue, locale, formatDate }),
          valid: !isOutOfOrder,
          ...(isOutOfOrder ? { reason: 'out-of-order' as const } : {})
        });

        if (hasDialog) {
          if (
            !keepOpen &&
            !isOutOfOrder &&
            result.startValue !== undefined &&
            result.endValue !== undefined
          ) {
            setIsOpen(false);
            requestCellFocus((field === 'start' ? startInputRef : endInputRef).current);
          }
        } else {
          requestCellFocus(target);
        }
      };

      const handleKeyDown = (e: React.KeyboardEvent<HTMLTableCellElement>) => {
        if (e.key === KEYS.ENTER || e.key === KEYS.SPACE) {
          e.preventDefault();
          handleClick(e.currentTarget, e.key === KEYS.SPACE);

          return;
        }

        let targetDate: Date;

        switch (e.key) {
          case KEYS.RIGHT:
            targetDate = rtl ? subDays(date, 1) : addDays(date, 1);
            break;
          case KEYS.LEFT:
            targetDate = rtl ? addDays(date, 1) : subDays(date, 1);
            break;
          case KEYS.DOWN:
            targetDate = addDays(date, 7);
            break;
          case KEYS.UP:
            targetDate = subDays(date, 7);
            break;
          case KEYS.HOME:
            targetDate = startOfWeek(date, { weekStartsOn: preferredWeekStartsOn });
            break;
          case KEYS.END:
            targetDate = endOfWeek(date, { weekStartsOn: preferredWeekStartsOn });
            break;
          case KEYS.PAGE_DOWN:
            targetDate = e.shiftKey ? addYears(date, 1) : addMonths(date, 1);
            break;
          case KEYS.PAGE_UP:
            targetDate = e.shiftKey ? subYears(date, 1) : subMonths(date, 1);
            break;
          default:
            return;
        }

        e.preventDefault();
        pendingGridFocusRef.current = true;
        dispatch({ type: 'FOCUS_DATE', value: targetDate });
      };

      return {
        tabIndex,
        'aria-current': isCurrentDate ? ('date' as const) : undefined,
        'aria-disabled': isDisabled || undefined,
        /** `false` marks a day that can be selected, so an unavailable day leaves it out. */
        'aria-selected': isSelected || (isDisabled ? undefined : false),
        onClick: composeEventHandlers(onClick, (e: React.MouseEvent<HTMLTableCellElement>) =>
          handleClick(e.currentTarget)
        ),
        onKeyDown: composeEventHandlers(onKeyDown, handleKeyDown),
        'data-test-id': 'day',
        'data-test-selected': isSelected,
        'data-test-disabled': isDisabled,
        'data-test-today': isCurrentDate,
        'data-test-hidden': 'false',
        ...other
      };
    },
    [
      minValue,
      maxValue,
      startValue,
      endValue,
      state.isStartFocused,
      state.isEndFocused,
      state.isStartValueInvalid,
      state.isEndValueInvalid,
      state.focusedDate,
      onChange,
      onValueSettled,
      preferredWeekStartsOn,
      rtl,
      startInputRef,
      endInputRef,
      hasDialog,
      disabledOrReadOnlyFields,
      isCalendarDisabled,
      isCalendarReadOnly,
      getDisabledOrReadOnlyField,
      keepTypedInput,
      requestCellFocus,
      locale,
      formatDate
    ]
  );

  /** Hovering only previews a selection, so there's nothing to preview once neither field can change. */
  const setHoverDate = useCallback(
    (date: Date | undefined) => {
      if (!(isCalendarDisabled || isCalendarReadOnly)) {
        dispatch({ type: 'HOVER_DATE', value: date });
      }
    },
    [isCalendarDisabled, isCalendarReadOnly]
  );

  const focusPreviousMonth = useCallback(() => {
    dispatch({ type: 'PREVIEW_PREVIOUS_MONTH' });
  }, []);

  const focusNextMonth = useCallback(() => {
    dispatch({ type: 'PREVIEW_NEXT_MONTH' });
  }, []);

  const focusPreviousYear = useCallback(() => {
    dispatch({ type: 'PREVIEW_PREVIOUS_YEAR' });
  }, []);

  const focusNextYear = useCallback(() => {
    dispatch({ type: 'PREVIEW_NEXT_YEAR' });
  }, []);

  const getPreviousMonthButtonProps = useCallback(
    (props?: ElementProps<HTMLButtonElement>) =>
      composeActionButtonProps(focusPreviousMonth, props),
    [focusPreviousMonth]
  );

  const getNextMonthButtonProps = useCallback(
    (props?: ElementProps<HTMLButtonElement>) => composeActionButtonProps(focusNextMonth, props),
    [focusNextMonth]
  );

  const getPreviousYearButtonProps = useCallback(
    (props?: ElementProps<HTMLButtonElement>) => composeActionButtonProps(focusPreviousYear, props),
    [focusPreviousYear]
  );

  const getNextYearButtonProps = useCallback(
    (props?: ElementProps<HTMLButtonElement>) => composeActionButtonProps(focusNextYear, props),
    [focusNextYear]
  );

  return useMemo(
    () => ({
      previewDate: state.previewDate,
      focusedDate: state.focusedDate,
      hoverDate: state.hoverDate,
      startInputValue: state.startInputValue,
      endInputValue: state.endInputValue,
      isStartValueInvalid: state.isStartValueInvalid,
      isEndValueInvalid: state.isEndValueInvalid,
      calendarId,
      isOpen,
      hasDialog,
      registerDialog,
      registerFieldState,
      registerTriggerRef,
      isCalendarDisabled,
      isCalendarReadOnly,
      startReferenceRef,
      endReferenceRef,
      fieldsWrapperRef,
      getStartGroupProps,
      getEndGroupProps,
      getStartInputProps,
      getEndInputProps,
      getFieldTriggerProps,
      getTriggerProps,
      getDialogProps,
      dialogRef,
      getReferenceElement,
      getCalendarProps,
      getGridProps,
      getHeadingProps,
      getCellProps,
      getPreviousMonthButtonProps,
      getNextMonthButtonProps,
      getPreviousYearButtonProps,
      getNextYearButtonProps,
      setHoverDate,
      focusPreviousMonth,
      focusNextMonth,
      focusPreviousYear,
      focusNextYear
    }),
    [
      state.previewDate,
      state.focusedDate,
      state.hoverDate,
      state.startInputValue,
      state.endInputValue,
      state.isStartValueInvalid,
      state.isEndValueInvalid,
      calendarId,
      isOpen,
      hasDialog,
      registerDialog,
      registerFieldState,
      registerTriggerRef,
      isCalendarDisabled,
      isCalendarReadOnly,
      startReferenceRef,
      endReferenceRef,
      fieldsWrapperRef,
      getStartGroupProps,
      getEndGroupProps,
      getStartInputProps,
      getEndInputProps,
      getFieldTriggerProps,
      getTriggerProps,
      getDialogProps,
      dialogRef,
      getReferenceElement,
      getCalendarProps,
      getGridProps,
      getHeadingProps,
      getCellProps,
      getPreviousMonthButtonProps,
      getNextMonthButtonProps,
      getPreviousYearButtonProps,
      getNextYearButtonProps,
      setHoverDate,
      focusPreviousMonth,
      focusNextMonth,
      focusPreviousYear,
      focusNextYear
    ]
  );
}
