# @zendeskgarden/react-datepickers [![npm version](https://flat.badgen.net/npm/v/@zendeskgarden/react-datepickers)](https://www.npmjs.com/package/@zendeskgarden/react-datepickers)

This package includes components relating to datepickers in the
[Garden Design System](https://zendeskgarden.github.io/).

## Installation

```sh
npm install @zendeskgarden/react-datepickers

# Peer Dependencies - Also Required
npm install react react-dom styled-components @zendeskgarden/react-theming
```

## Usage

The `<DatePicker>` component allows users to select a
date with a dropdown selection or a variety of localizable
text formats. Internally, the `<DatePicker>` uses [date-fns](https://date-fns.org/)
for it's date calculations and the [Intl.DateTimeFormat utility](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DateTimeFormat)
for localization support.

```jsx
import { ThemeProvider } from '@zendeskgarden/react-theming';
import { Field, Input } from '@zendeskgarden/react-forms';
import { DatePicker } from '@zendeskgarden/react-datepickers';

/**
 * Place a `ThemeProvider` at the root of your React application
 */
<ThemeProvider>
  <Field>
    <Field.Label>Example datepicker</Field.Label>
    <DatePicker hasTrigger value={new Date()} onChange={selectedDate => console.log(selectedDate)}>
      <Input />
    </DatePicker>
  </Field>
</ThemeProvider>;
```

### Date format hint

Users can type a date as well as pick one, so tell them which format to use
with a `Field.Hint`. Inside a `Field`, the hint is linked to the input through
`aria-describedby`, so screen readers announce it along with the label:

```jsx
<Field>
  <Field.Label>Start date</Field.Label>
  <Field.Hint>Use M/D/YYYY format</Field.Hint>
  <DatePicker hasTrigger value={new Date()} onChange={selectedDate => console.log(selectedDate)}>
    <Input />
  </DatePicker>
</Field>
```

For a `DatePickerRange`, give each field its own hint, or put a shared hint on
the enclosing `Fieldset` and reference its `id` from each input's
`aria-describedby`.

### Validating typed dates

Users can type dates the calendar won't let them pick: text that doesn't
parse, a date outside `minValue`/`maxValue`, a required field left empty, or,
in a `DatePickerRange`, an End before Start. `onChange` isn't called for these,
so without an `onValueSettled` handler you can't tell people what went wrong.
Showing them the error helps them fix it, and WCAG requires it ([3.3.1 Error
Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification)),
so handle `onValueSettled` and show its `reason` in a `Field.Message`.

`onValueSettled` is called when a field settles (focus leaves it,
<kbd>Enter</kbd>, the field is emptied, or a day is picked) with
`{ date, inputValue, valid, reason }`, plus `field` for a `DatePickerRange`.
`reason` is `'malformed'`, `'out-of-range'`, `'required'` or (`DatePickerRange`
only) `'out-of-order'`.

Handling `onValueSettled` also changes what a field shows once it settles:

- **With a handler**, the field keeps what was typed, so users can see and fix
  it next to your message. A valid date keeps the format it was typed in, and
  an emptied `DatePickerRange` field commits `undefined`.
- **Without one**, the field shows the committed value, as in earlier
  versions. Invalid text reverts, an emptied field is restored, and a valid
  date is reformatted.

```jsx
import { DatePicker } from '@zendeskgarden/react-datepickers';

const MESSAGES = {
  malformed: 'Enter a date in M/D/YYYY format.',
  'out-of-range': 'Enter a date in 2026.',
  required: 'Enter a date.'
};

const [value, setValue] = useState();
const [reason, setReason] = useState();

<Field>
  <Field.Label>Date</Field.Label>
  <Field.Hint>Use M/D/YYYY format</Field.Hint>
  <DatePicker
    hasTrigger
    value={value}
    onChange={setValue}
    minValue={new Date(2026, 0, 1)}
    maxValue={new Date(2026, 11, 31)}
    onValueSettled={result => setReason(result.reason)}
  >
    <Input validation={reason ? 'error' : undefined} />
  </DatePicker>
  {reason && <Field.Message validation="error">{MESSAGES[reason]}</Field.Message>}
</Field>;
```

The pattern stories show each `reason`, for both `DatePicker` and
`DatePickerRange`.

### Sizing

By default, `<DatePicker>` renders the input as provided, and width styles on it
apply as before. With `hasTrigger`, the input and the calendar button share a
group that fills the width of its container, and width styles on the input no
longer size the date picker. Size it through its layout container instead, e.g. a
`Grid` column:

```jsx
import { Grid } from '@zendeskgarden/react-grid';

<Grid>
  <Grid.Row>
    <Grid.Col sm={4}>
      <Field>
        <Field.Label>Example datepicker</Field.Label>
        <DatePicker
          hasTrigger
          value={new Date()}
          onChange={selectedDate => console.log(selectedDate)}
        >
          <Input />
        </DatePicker>
      </Field>
    </Grid.Col>
  </Grid.Row>
</Grid>;
```

To group the input with a calendar button, set `hasTrigger`. Use it with `Input`
or `ClearableInput`, not with `MediaInput`, `isBare` or a native `<input>`. With
or without the button, the input opens the calendar when clicked or on
<kbd>Down Arrow</kbd>. `hasTrigger` defaults to `false`; the default becomes
`true` in v10, so set it explicitly to keep the current rendering.

### Using a `MediaInput`

A `MediaInput` with its own calendar icon keeps working with `DatePicker`. For
new work, or when you're revisiting a date picker, prefer an `Input` or
`ClearableInput` with `hasTrigger`. The button is focusable and named, so
keyboard and screen reader users can find the calendar and hear whether it's
open. The icon is decorative and gives them nothing to find. They must already
know that <kbd>Down Arrow</kbd> opens the calendar from the input.

`DatePicker` only sees the `<input>` inside a `MediaInput`, so it needs some
help. Keep `hasTrigger={false}` (it'll be required once the default becomes
`true` in v10), and add:

- `refKey="wrapperRef"` positions the calendar against the `MediaInput`'s
  outer box rather than the `<input>` inside it.
- `wrapperProps` handlers make a click on the icon (or the padding around the
  `<input>`) behave like a click on the `<input>`, and keep pressing them from
  moving focus out of the field.

```jsx
import { Field, MediaInput } from '@zendeskgarden/react-forms';
import CalendarIcon from '@zendeskgarden/svg-icons/src/16/calendar-stroke.svg';

const inputRef = useRef();

<Field>
  <Field.Label>Date</Field.Label>
  <DatePicker value={value} onChange={setValue} hasTrigger={false} refKey="wrapperRef">
    <MediaInput
      ref={inputRef}
      end={<CalendarIcon />}
      wrapperProps={{
        onMouseDown: e => {
          if (e.target !== inputRef.current) {
            e.preventDefault();
          }
        },
        onClick: e => {
          if (e.target !== inputRef.current) {
            inputRef.current?.click();
          }
        }
      }}
    />
  </DatePicker>
</Field>;
```

Don't put a `MediaInput` inside a `DatePickerRange.StartGroup` or `EndGroup`,
where it renders as a box inside a box.

### Calendar buttons in a `DatePickerRange`

`DatePickerRange` renders no calendar button by default. To add one, compose a
`DatePickerRange.Trigger` with a `DatePickerRange.Dialog`, usually one `Trigger`
per field inside its `StartGroup` or `EndGroup`. As with `hasTrigger`, use it
with `Input` or `ClearableInput`, not with `MediaInput`, `isBare` or a native
`<input>`.

### Joining the range fields

To join a `StartGroup` and `EndGroup` into one control, wrap them in a
`DatePickerRange.Content` with `isEdgeToEdge`. The two groups then share one
border, and `Content` keeps the right border on top where they meet: a focused
or hovered field's, then a validated field's, and never a disabled field's over
an enabled one.

`Content` renders a plain `div` with no role, so keep the range in a `Fieldset`
for its accessible name. It doesn't apply any layout, so style it as you need,
e.g. as a flex row. Set `isEdgeToEdge` only while the fields sit side by side,
not once they wrap onto separate lines.

```jsx
<DatePickerRange startValue={startValue} endValue={endValue} onChange={onChange}>
  <Fieldset>
    <Fieldset.Legend>Date range</Fieldset.Legend>
    <DatePickerRange.Content isEdgeToEdge style={{ display: 'flex' }}>
      <Field>
        <Field.Label hidden>Start date</Field.Label>
        <DatePickerRange.StartGroup>
          <DatePickerRange.Start>
            <ClearableInput />
          </DatePickerRange.Start>
          <DatePickerRange.Trigger toggleCalendarLabel="Choose start date" />
        </DatePickerRange.StartGroup>
      </Field>
      <Field>
        <Field.Label hidden>End date</Field.Label>
        <DatePickerRange.EndGroup>
          <DatePickerRange.End>
            <ClearableInput />
          </DatePickerRange.End>
          <DatePickerRange.Trigger toggleCalendarLabel="Choose end date" />
        </DatePickerRange.EndGroup>
      </Field>
    </DatePickerRange.Content>
  </Fieldset>
  <DatePickerRange.Dialog>
    <DatePickerRange.Calendar />
  </DatePickerRange.Dialog>
</DatePickerRange>
```
