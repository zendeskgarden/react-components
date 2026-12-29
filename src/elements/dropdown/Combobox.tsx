/**
 * Copyright Zendesk, Inc.
 *
 * Use of this source code is governed under the Apache License, Version 2.0
 * found at http://www.apache.org/licenses/LICENSE-2.0.
 */

import { IUseComboboxReturnValue, useCombobox } from '@zendeskgarden/container-combobox';
import ChevronIcon from '@zendeskgarden/svg-icons/src/chevron-down.svg';
import PropTypes from 'prop-types';
import {
  HTMLAttributes,
  InputHTMLAttributes,
  RefObject,
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';

import { ComboboxProvider } from '../../context/dropdown/ComboboxContext';
import { useFieldContext } from '../../hooks/form/useFieldContext';
import { useGardenTheme } from '../../theming/utils/useGardenTheme';
import { useText } from '../../theming/utils/useText';
import { useWindow } from '../../theming/utils/useWindow';
import { IComboboxProps, IOptionProps, VALIDATION } from '../../types/elements';
import { isInvalid } from '../../utils/form/isInvalid';
import { StyledCombobox } from '../../views/dropdown/StyledCombobox';
import { StyledContainer } from '../../views/dropdown/StyledContainer';
import { StyledInput } from '../../views/dropdown/StyledInput';
import { StyledInputGroup } from '../../views/dropdown/StyledInputGroup';
import { StyledInputIcon } from '../../views/dropdown/StyledInputIcon';
import { StyledTagsButton } from '../../views/dropdown/StyledTagsButton';
import { StyledTrigger } from '../../views/dropdown/StyledTrigger';
import { StyledValue } from '../../views/dropdown/StyledValue';
import { COMPONENT_IDS } from '../utils';
import { toOptions } from './comboboxUtils';
import { Listbox } from './Listbox';
import { OptGroup } from './OptGroup';
import { Option } from './Option';
import { OptionMeta } from './OptionMeta';
import { TagGroup } from './TagGroup';

const MAX_TAGS = 4;

const ComboboxComponent = forwardRef<HTMLDivElement, IComboboxProps>(
  (
    {
      children,
      activeIndex,
      defaultActiveIndex,
      defaultExpanded,
      endIcon,
      focusInset,
      inputProps: _inputProps,
      inputValue: _inputValue,
      isAutocomplete,
      isBare,
      isCompact,
      isDisabled,
      isEditable = true,
      isExpanded: _isExpanded,
      isMultiselectable,
      listboxAppendToNode,
      listboxAriaLabel,
      listboxMaxHeight = '400px',
      listboxMinHeight,
      listboxZIndex = 1000,
      maxHeight,
      maxTags = MAX_TAGS,
      onChange,
      placeholder,
      renderExpandTags,
      renderValue,
      selectionValue,
      startIcon,
      validation,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      ...props
    },
    ref
  ) => {
    const fieldContext = useFieldContext();
    const hasHint = fieldContext?.hasHint;
    const hasMessage = fieldContext?.hasMessage;
    const isLabelHovered = fieldContext?.isLabelHovered ?? false;
    const setComboboxGetters = fieldContext?.setComboboxGetters;
    const [isInputHidden, setIsInputHidden] = useState(true);
    const [isTagGroupExpanded, setIsTagGroupExpanded] = useState(false);
    const [optionTagProps, setOptionTagProps] = useState<Record<string, IOptionProps['tagProps']>>(
      {}
    );
    const options = useMemo(() => {
      const tagProps: Record<string, IOptionProps['tagProps']> = {};
      const retVal = toOptions(children, tagProps);

      if (isMultiselectable) {
        setOptionTagProps(value => ({ ...value, ...tagProps }));
      }

      return retVal;
    }, [children, isMultiselectable]);
    const triggerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listboxRef = useRef<HTMLUListElement>(null);
    const blurTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
    const hasWarnedRef = useRef(false);
    const hasIdWarnedRef = useRef(false);
    const customIdPrefix = props.id ?? fieldContext?.fieldId;
    const initialIdPrefixRef = useRef(customIdPrefix);
    /* istanbul ignore next */
    const theme = useGardenTheme();
    const environment = useWindow(theme);
    const {
      activeValue,
      inputValue,
      isExpanded,
      getTriggerProps,
      getHintProps,
      getInputProps,
      getLabelProps,
      getListboxProps,
      getMessageProps,
      getOptionProps,
      getOptGroupProps,
      getTagProps,
      removeSelection,
      selection
    } = useCombobox({
      idPrefix: props.id ?? fieldContext?.idPrefix,
      triggerRef: triggerRef as RefObject<HTMLElement>,
      inputRef: inputRef as RefObject<HTMLInputElement>,
      listboxRef: listboxRef as RefObject<HTMLElement>,
      options,
      environment,
      hasHint,
      hasMessage,
      isAutocomplete,
      isEditable,
      isMultiselectable,
      disabled: isDisabled,
      inputValue: _inputValue,
      selectionValue,
      isExpanded: _isExpanded,
      defaultExpanded,
      activeIndex,
      defaultActiveIndex,
      onChange
    });
    const contextValue = useMemo(
      () => ({
        activeValue,
        getOptionProps,
        getOptGroupProps,
        getTagProps,
        isCompact,
        removeSelection
      }),
      [activeValue, getOptionProps, getOptGroupProps, getTagProps, isCompact, removeSelection]
    );
    const hasChevron = useMemo(
      () => !isBare && (isAutocomplete || !isEditable),
      [isAutocomplete, isBare, isEditable]
    );
    const expandTags = useText(
      ComboboxComponent,
      { renderExpandTags },
      'renderExpandTags',
      '+ {{value}} more',
      isMultiselectable || false
    );
    const _listboxAriaLabel = useText(
      ComboboxComponent,
      { listboxAriaLabel },
      'listboxAriaLabel',
      'Options'
    );
    /*
     * The name goes on the focusable `role="combobox"` element. `inputProps`
     * naming wins as a pair over root naming; inside a `Field`, fall back to
     * the label id unless `aria-label` is set without a `Field.Label`.
     */
    const {
      'aria-label': inputAriaLabel,
      'aria-labelledby': inputAriaLabelledBy,
      ...restInputProps
    } = _inputProps ?? {};
    const hasInputName = inputAriaLabel !== undefined || inputAriaLabelledBy !== undefined;
    const chosenLabel = hasInputName ? inputAriaLabel : ariaLabel;
    const chosenLabelledBy = hasInputName ? inputAriaLabelledBy : ariaLabelledBy;
    const nameProps = {
      'aria-label': chosenLabel,
      'aria-labelledby':
        chosenLabelledBy ??
        (fieldContext && (chosenLabel === undefined || fieldContext.hasLabel)
          ? getLabelProps().id
          : undefined)
    };
    const triggerProps = getTriggerProps({
      onFocus: () => {
        if (!isDisabled) {
          // Focus (re-)entered the trigger; cancel any pending blur response
          clearTimeout(blurTimeoutRef.current);

          if (isEditable) {
            setIsInputHidden(false);
          }

          if (isMultiselectable) {
            setIsTagGroupExpanded(true);
          }
        }
      },
      onBlur: event => {
        if (event.relatedTarget === null || !triggerRef.current?.contains(event.relatedTarget)) {
          /**
           * Defer the blur response to the next task. `relatedTarget` is `null`
           * for transient blurs — e.g. when Floating UI repositions the listbox
           * at high browser zoom — so re-check where focus actually landed before
           * hiding the input. Hiding an input that still owns focus fires a
           * follow-up blur that downstream state (`useCombobox`) treats as a
           * listbox close.
           */
          clearTimeout(blurTimeoutRef.current);

          blurTimeoutRef.current = setTimeout(() => {
            const activeElement = triggerRef.current?.ownerDocument.activeElement ?? null;
            const isFocusContained =
              !!triggerRef.current?.contains(activeElement) ||
              !!listboxRef.current?.contains(activeElement);

            if (!isFocusContained) {
              if (isEditable) {
                setIsInputHidden(true);
              }

              if (isMultiselectable) {
                setIsTagGroupExpanded(false);
              }
            }
          }, 0);
        }
      }
    }) as HTMLAttributes<HTMLDivElement>;

    // The container only describes the editable input. Use its retained IDs for the trigger.
    const descriptionIds = [];

    if (!isEditable && hasHint) {
      descriptionIds.push(getHintProps().id);
    }

    if (!isEditable && hasMessage) {
      descriptionIds.push(getMessageProps().id);
    }

    const triggerDescription = descriptionIds.join(' ') || undefined;
    const invalid = isInvalid(validation);
    const inputProps = {
      'aria-invalid': isEditable ? invalid : undefined,
      hidden: isInputHidden,
      placeholder,
      ...(getInputProps({
        ...(restInputProps as IUseComboboxReturnValue['getInputProps']),
        ...(isEditable ? nameProps : undefined)
      }) as InputHTMLAttributes<HTMLInputElement>)
    };
    const listboxProps = getListboxProps({
      'aria-label': _listboxAriaLabel!
    }) as HTMLAttributes<HTMLUListElement>;

    useEffect(() => {
      // Cancel a pending deferred blur response on unmount
      return () => clearTimeout(blurTimeoutRef.current);
    }, []);

    useEffect(() => {
      if (!setComboboxGetters) {
        return undefined;
      }

      setComboboxGetters({ getLabelProps, getHintProps, getMessageProps });

      return () => setComboboxGetters(undefined);
    }, [getLabelProps, getHintProps, getMessageProps, setComboboxGetters]);

    useEffect(() => {
      if (process.env.NODE_ENV !== 'development' || hasWarnedRef.current) {
        return;
      }

      const element = isEditable ? inputRef.current : triggerRef.current;

      if (!element) {
        return;
      }

      /*
       * axe skips the name check on a `role="combobox"` element that contains
       * an `<input>`. The `Field` prefix covers `<Combobox id>` in a labelled
       * `Field`, where the label switches to the combobox prefix only after
       * the getters register.
       */
      const ids = (element.getAttribute('aria-labelledby') ?? '').split(/\s+/u).filter(Boolean);

      if (fieldContext && chosenLabelledBy === undefined) {
        ids.push(`${fieldContext.idPrefix}--label`);
      }

      const hasName =
        !!element.getAttribute('aria-label')?.trim() ||
        ids.some(id => {
          const target = element.ownerDocument.getElementById(id);

          return !!(target?.textContent?.trim() || target?.getAttribute('aria-label')?.trim());
        });

      if (!hasName) {
        hasWarnedRef.current = true;
        // eslint-disable-next-line no-console
        console.warn(
          'Warning: <Combobox> has no accessible name. Render a <Field.Label> (it can be `hidden`) or pass `aria-label` or `aria-labelledby`.'
        );
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isEditable]);

    useEffect(() => {
      if (process.env.NODE_ENV !== 'development' || hasIdWarnedRef.current) {
        return;
      }

      // `useCombobox` freezes its ids on the first render.
      if (customIdPrefix !== initialIdPrefixRef.current) {
        hasIdWarnedRef.current = true;
        // eslint-disable-next-line no-console
        console.warn(
          "Warning: <Combobox> id changed after mount. The combobox keeps the ids from its first render, so they no longer match and can duplicate another combobox's ids. Keep the `id` on <Field> and <Combobox> stable, or omit it."
        );
      }
    }, [customIdPrefix]);

    // Derive a stable primitive from selection so the effect only fires when values actually change,
    // not when the selection object/array reference changes on re-render.
    const selectionFingerprint = Array.isArray(selection)
      ? selection.map(o => o.value).join('\0')
      : (selection?.value ?? null);

    const prevSelectionRef = useRef(selectionFingerprint);

    useEffect(() => {
      const selectionChanged = prevSelectionRef.current !== selectionFingerprint;

      prevSelectionRef.current = selectionFingerprint;

      // Only a growing tag list can push the input out of view. Single-select
      // inputs never move on selection. Non-editable inputs are display: none;
      // TagGroup scrolls the last tag in that case.
      if (selectionChanged && isMultiselectable && isEditable) {
        inputRef.current?.scrollIntoView?.({ block: 'nearest' });
      }
    }, [isEditable, isMultiselectable, selectionFingerprint]);

    return (
      <ComboboxProvider value={contextValue}>
        <StyledCombobox
          $isCompact={isCompact}
          tabIndex={-1} // HACK: otherwise screenreaders can't read the label
          {...props}
          data-garden-id={COMPONENT_IDS['dropdowns.combobox']}
          data-garden-version={PACKAGE_VERSION}
          ref={ref}
        >
          <StyledTrigger
            $isAutocomplete={isAutocomplete}
            $isBare={isBare}
            $isCompact={isCompact}
            $isEditable={isEditable}
            $isLabelHovered={isLabelHovered}
            $isMultiselectable={isMultiselectable}
            $maxHeight={maxHeight}
            $focusInset={focusInset}
            $validation={validation}
            aria-describedby={triggerDescription}
            aria-invalid={isEditable ? undefined : invalid}
            {...triggerProps}
            {...(isEditable ? undefined : nameProps)}
            data-garden-id={COMPONENT_IDS['dropdowns.combobox.trigger']}
            data-garden-version={PACKAGE_VERSION}
          >
            <StyledContainer
              data-garden-id={COMPONENT_IDS['dropdowns.combobox.container']}
              data-garden-version={PACKAGE_VERSION}
            >
              {!!startIcon && (
                <StyledInputIcon
                  $isLabelHovered={isLabelHovered}
                  $isCompact={isCompact}
                  data-garden-id={COMPONENT_IDS['dropdowns.combobox.input_icon']}
                  data-garden-version={PACKAGE_VERSION}
                >
                  {startIcon}
                </StyledInputIcon>
              )}
              <StyledInputGroup
                data-garden-id={COMPONENT_IDS['dropdowns.combobox.input_group']}
                data-garden-version={PACKAGE_VERSION}
              >
                {!!isMultiselectable && Array.isArray(selection) && (
                  <TagGroup
                    isDisabled={isDisabled}
                    isEditable={isEditable}
                    isExpanded={isTagGroupExpanded}
                    maxTags={maxTags}
                    optionTagProps={optionTagProps}
                    selection={selection}
                  >
                    {selection.length > maxTags && (
                      <StyledTagsButton
                        $isCompact={isCompact}
                        disabled={isDisabled}
                        hidden={isTagGroupExpanded}
                        onMouseDown={() => {
                          triggerRef.current?.focus();
                        }}
                        tabIndex={-1}
                        type="button"
                        as="button"
                        data-garden-id={COMPONENT_IDS['dropdowns.combobox.tags_button']}
                        data-garden-version={PACKAGE_VERSION}
                      >
                        {(() => {
                          const value = selection.length - maxTags;

                          return renderExpandTags
                            ? renderExpandTags(value)
                            : expandTags?.replace('{{value}}', value.toString());
                        })()}
                      </StyledTagsButton>
                    )}
                  </TagGroup>
                )}
                <StyledValue
                  hidden={!isInputHidden}
                  $isAutocomplete={isAutocomplete}
                  $isBare={isBare}
                  $isCompact={isCompact}
                  $isDisabled={isDisabled}
                  $isEditable={isEditable}
                  $isMultiselectable={isMultiselectable}
                  $isPlaceholder={!(inputValue || renderValue)}
                  data-garden-id={COMPONENT_IDS['dropdowns.combobox.value']}
                  data-garden-version={PACKAGE_VERSION}
                >
                  {renderValue ? renderValue({ selection, inputValue }) : inputValue || placeholder}
                </StyledValue>
                <StyledInput
                  $isBare={isBare}
                  $isCompact={isCompact}
                  $isEditable={isEditable}
                  $isMultiselectable={isMultiselectable}
                  {...inputProps}
                  data-garden-id={COMPONENT_IDS['dropdowns.combobox.input']}
                  data-garden-version={PACKAGE_VERSION}
                />
              </StyledInputGroup>
              {!!(hasChevron || endIcon) && (
                <StyledInputIcon
                  $isCompact={isCompact}
                  $isEnd
                  $isLabelHovered={isLabelHovered}
                  $isRotated={!!(hasChevron && isExpanded)}
                  data-garden-id={COMPONENT_IDS['dropdowns.combobox.input_icon']}
                  data-garden-version={PACKAGE_VERSION}
                >
                  {hasChevron ? <ChevronIcon /> : endIcon}
                </StyledInputIcon>
              )}
            </StyledContainer>
          </StyledTrigger>
          <Listbox
            appendToNode={listboxAppendToNode}
            isCompact={isCompact}
            isExpanded={isExpanded}
            maxHeight={listboxMaxHeight}
            minHeight={listboxMinHeight}
            triggerRef={triggerRef as RefObject<HTMLElement>}
            zIndex={listboxZIndex}
            {...listboxProps}
          >
            {children}
          </Listbox>
        </StyledCombobox>
      </ComboboxProvider>
    );
  }
);

ComboboxComponent.displayName = 'Combobox';

ComboboxComponent.propTypes = {
  activeIndex: PropTypes.number,
  defaultActiveIndex: PropTypes.number,
  defaultExpanded: PropTypes.bool,
  endIcon: PropTypes.any,
  focusInset: PropTypes.bool,
  id: PropTypes.string,
  inputProps: PropTypes.object,
  inputValue: PropTypes.string,
  isAutocomplete: PropTypes.bool,
  isBare: PropTypes.bool,
  isCompact: PropTypes.bool,
  isDisabled: PropTypes.bool,
  isEditable: PropTypes.bool,
  isExpanded: PropTypes.bool,
  isMultiselectable: PropTypes.bool,
  listboxAppendToNode: PropTypes.any,
  listboxAriaLabel: PropTypes.string,
  listboxMaxHeight: PropTypes.string,
  listboxMinHeight: PropTypes.string,
  listboxZIndex: PropTypes.number,
  maxHeight: PropTypes.string,
  maxTags: PropTypes.number,
  onChange: PropTypes.func,
  placeholder: PropTypes.string,
  renderExpandTags: PropTypes.func,
  renderValue: PropTypes.func,
  selectionValue: PropTypes.any,
  startIcon: PropTypes.any,
  validation: PropTypes.oneOf(VALIDATION)
};

/**
 * @extends HTMLAttributes<HTMLDivElement>
 */
export const Combobox = ComboboxComponent as typeof ComboboxComponent & {
  OptGroup: typeof OptGroup;
  Option: typeof Option;
  OptionMeta: typeof OptionMeta;
};

Combobox.OptGroup = OptGroup;
Combobox.Option = Option;
Combobox.OptionMeta = OptionMeta;
