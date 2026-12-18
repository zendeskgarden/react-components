/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { RefObject } from 'react';
import { composeEventHandlers } from '@zendeskgarden/container-utilities';
import { ElementProps } from '../types';

/** Focuses the selected date, else today, else the first day cell - in that priority order. */
export const focusIntoDialog = (dialogEl: HTMLElement | null): void => {
  if (!dialogEl) {
    return;
  }

  const target =
    dialogEl.querySelector<HTMLElement>('[role="gridcell"][aria-selected="true"]') ||
    dialogEl.querySelector<HTMLElement>('[aria-current="date"]') ||
    dialogEl.querySelector<HTMLElement>('[role="gridcell"][tabindex]');

  target?.focus();
};

/**
 * True when `node` is a control that operates `input`, per its `aria-controls` (e.g. a
 * `ClearableInput`'s clear button). Read from the DOM, so it holds however the control's
 * component is wrapped or styled.
 */
export const isControlOf = (node: Node | null, input: HTMLElement | null): boolean =>
  !!input?.id &&
  node instanceof Element &&
  (node.getAttribute('aria-controls') ?? '').split(/\s+/u).includes(input.id);

export const isInsideWidget = (
  target: Node,
  widgetRefs: RefObject<HTMLElement | null>[],
  inputs: (HTMLElement | null)[] = []
): boolean =>
  widgetRefs.some(ref => !!ref.current?.contains(target)) ||
  inputs.some(input => isControlOf(target, input));

/**
 * Settle and close when focus leaves the widget entirely, otherwise do nothing (e.g. moving
 * between two fields, from the dialog back to a field, or onto a control of one of `inputs`,
 * like a `ClearableInput`'s own clear button).
 */
export const resolveWidgetBlur = ({
  relatedTarget,
  widgetRefs,
  inputs
}: {
  relatedTarget: Node | null;
  widgetRefs: RefObject<HTMLElement | null>[];
  inputs?: (HTMLElement | null)[];
}): { shouldSettle: boolean; shouldClose: boolean } =>
  !relatedTarget || !isInsideWidget(relatedTarget, widgetRefs, inputs)
    ? { shouldSettle: true, shouldClose: true }
    : { shouldSettle: false, shouldClose: false };

/**
 * Calls `onFocusOut` once, when focus next leaves `element`. For a control outside every element
 * a widget listens on (e.g. the clear button of a `ClearableInput` with no group around it), so
 * the widget still learns when focus moves on. Returns a cleanup that stops listening.
 */
export const followFocusOut = (
  element: Element,
  onFocusOut: (e: FocusEvent) => void
): (() => void) => {
  const handleFocusOut = (e: Event) => onFocusOut(e as FocusEvent);

  element.addEventListener('focusout', handleFocusOut, { once: true });

  return () => element.removeEventListener('focusout', handleFocusOut);
};

/**
 * For a click on a field's group, not the field itself: true only when the click is the group's
 * own. Not one bubbling up from a control inside it (e.g. a `ClearableInput`'s clear button,
 * which should only clear the field), and not one that lands while focus is inside the widget
 * (e.g. clicking the group around a focused field, which is the field's own click semantics).
 */
export const shouldOpenOnGroupClick = ({
  isOpen,
  target,
  previousActiveElement,
  widgetRefs,
  inputs
}: {
  isOpen: boolean;
  target: EventTarget | null;
  previousActiveElement: Element | null;
  widgetRefs: RefObject<HTMLElement | null>[];
  inputs?: (HTMLElement | null)[];
}): boolean =>
  !isOpen &&
  !(target instanceof Element && target.closest('button')) &&
  (!previousActiveElement || !isInsideWidget(previousActiveElement, widgetRefs, inputs));

/** Shared shape for every toolbar paddle getter across both `useDatePicker` and `useDatePickerRange`. */
export const composeActionButtonProps = (
  action: () => void,
  props: ElementProps<HTMLButtonElement> & { type?: 'button' | 'submit' | 'reset' } = {}
): ElementProps<HTMLButtonElement> & { type: 'button' | 'submit' | 'reset' } => {
  const { onClick, type, ...other } = props;

  return {
    type: type ?? 'button',
    onClick: composeEventHandlers(onClick, action),
    ...other
  };
};
