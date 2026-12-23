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

Put any rule a date has to meet in the hint too, such as a range
(`minValue`/`maxValue`) or weekdays only, for example "Use M/D/YYYY format.
Weekdays only." Telling users up front helps them get it right the first time,
and WCAG requires instructions for input with rules like these ([3.3.2 Labels
or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions)).

### Validating typed dates

Users can type dates the calendar won't let them pick: text that doesn't
parse, a date outside `minValue`/`maxValue`, a required field left empty, or,
in a `DatePickerRange`, an End before Start. `onChange` isn't called for these,
so without an `onValueSettled` handler you can't tell people what went wrong.
When an error is detected automatically, WCAG requires you to identify the
field and describe the error in text ([3.3.1 Error
Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification)).
`onValueSettled` tells you which field has an error and why. Describe its
`reason` in a `Field.Message` and set `validation="error"` on the input, as in
the example below. Inside a `Field`, the message is linked to the input through
`aria-describedby`, and `validation="error"` sets `aria-invalid`.

`onValueSettled` is called with `{ date, inputValue, valid, reason }`, plus
`field` for a `DatePickerRange`. `reason` is `'malformed'`, `'out-of-range'`,
`'required'` or (`DatePickerRange` only) `'out-of-order'`. A field settles when
focus leaves it, when a day is picked, when it's emptied, or on some key
presses, which differ between the two date pickers. An emptied field settles
right away, without waiting for focus to leave, so an emptied required field
reports `'required'` as soon as it's cleared.

Handling `onValueSettled` also changes what a field shows once it settles. If
you're building a new date picker, handle it. If you're upgrading an existing
one, leaving it out keeps the experience of earlier versions until you're ready
to switch:

- **With a handler** (recommended for new date pickers), the field keeps what
  was typed, so users can see and fix it next to your message. A valid date
  keeps the format it was typed in. An emptied `DatePickerRange` field commits
  `undefined` through `onChange` once focus leaves it, even when it's required.
  An emptied `DatePicker` field can't, since its `onChange` only takes a
  `Date`, so your `value` keeps the old date. Use the settled result, not
  `value`, to tell that the field is empty.
- **Without one** (the earlier experience), the field shows the committed
  value. Invalid text reverts, an emptied field is restored, and a valid date
  is reformatted. In a `DatePicker`, the committed value is your `value` prop,
  so a typed or picked date that your `onChange` handler hasn't applied yet
  reverts too, and appears once you update `value`.

If your `onChange` handler turns some dates down, for example by ignoring
weekends, those rules need their own message. The date picker can't tell that
your handler rejected a date, so `onValueSettled` still reports it as `valid`.
Check the settled `date` against your rules and show your message in the same
`Field.Message`. Without a handler, the field only reverts to `value`, which
doesn't tell users why. Describe these rules in the field's hint as well, so
users know them before they pick a date.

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
  <Field.Hint>Use M/D/YYYY format. Dates in 2026 only.</Field.Hint>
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

#### Enter and Escape

`DatePicker` follows the [APG date picker
combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-datepicker/).
While the calendar is closed, <kbd>Enter</kbd> and <kbd>Escape</kbd> in the
input are left to the browser. In a form, Enter submits it, as in any other
text field, and the field settles once focus leaves. While the calendar is
open, Enter and Escape close it and settle the field. A typed date doesn't need
Enter to be committed: `onChange` is called as soon as a valid date is typed.

`DatePickerRange` keeps the Enter behavior of earlier versions, so existing
range pickers don't break. Enter settles the field and commits a typed date
through `onChange`, whether or not the calendar is open, and doesn't submit an
enclosing form. Escape only closes the calendar, and the field settles once
focus leaves.

### Disabling a field while it's in use

A field can turn read-only or disabled while someone is using it, for example
when another person saves the same record, or while a save is in progress. If a
`ClearableInput`'s clear button has focus, it disappears with the change (or
when you clear the field's value), so the date picker moves focus for you:

- A read-only or emptied field gets focus back on its input, and settles once
  focus leaves it.
- A disabled field can't take focus, so it settles right away. In a
  `DatePickerRange`, focus moves to a calendar button outside both groups, if
  there is one. Otherwise focus is lost, so move it yourself to something that
  explains the change, such as a message saying the record is saving or locked.

Either way, a valid typed date still reaches your `onChange` handler, so ignore
it if the field is locked.

### Adding a calendar button

To group the input with a calendar button, set `hasTrigger`. The button gives
everyone a visible control to open the calendar, and screen reader users a
named button to find, which tells them whether the calendar is open. It isn't
in the Tab sequence: keyboard users open the calendar from the input with
<kbd>Down Arrow</kbd>, as in the WAI-ARIA date picker pattern.

Use `hasTrigger` with `Input` or `ClearableInput`, not with `MediaInput`,
`isBare` or a native `<input>`. With or without the button, the input opens the
calendar when clicked or on <kbd>Down Arrow</kbd>. `hasTrigger` defaults to
`false`; the default becomes `true` in v10, so set it explicitly to keep the
current rendering.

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

### Using a `MediaInput`

A `MediaInput` with its own calendar icon keeps working with `DatePicker`. For
new work, or when you're revisiting a date picker, prefer an `Input` or
`ClearableInput` with `hasTrigger`. The icon is decorative, so it gives screen
reader users nothing to find.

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

### Using `DatePickerRange` with a dialog

By default, `DatePickerRange` renders its calendar inline, as in earlier
versions. To open the calendar in a dialog instead, as `DatePicker` does, put
the `DatePickerRange.Calendar` in a `DatePickerRange.Dialog`, and wrap each
field in a `DatePickerRange.StartGroup` or `EndGroup`. `Start` and `End` then
become comboboxes that open the dialog when clicked or on
<kbd>Down Arrow</kbd>.

Wrap both fields in a `DatePickerRange.FieldsWrapper`, and the dialog opens
below it, so it covers neither field whether they sit side by side or stack.
`FieldsWrapper` renders a plain `div` and applies no layout, so it fits
whatever layout you give the fields. Without a `FieldsWrapper`, the dialog opens
below `Start`'s group, whichever field opened it, and covers `End` when the
fields stack. Either way, it opens above instead when there isn't room below. To
position the dialog against something else, pass `Dialog` a `referenceElement`.

```jsx
import { ClearableInput, Field, Fieldset } from '@zendeskgarden/react-forms';
import { DatePickerRange } from '@zendeskgarden/react-datepickers';

<DatePickerRange startValue={startValue} endValue={endValue} onChange={onChange}>
  <Fieldset>
    <Fieldset.Legend>Date range</Fieldset.Legend>
    <DatePickerRange.FieldsWrapper>
      <Field>
        <Field.Label>Start date</Field.Label>
        <DatePickerRange.StartGroup>
          <DatePickerRange.Start>
            <ClearableInput />
          </DatePickerRange.Start>
          <DatePickerRange.Trigger toggleCalendarLabel="Choose start date" />
        </DatePickerRange.StartGroup>
      </Field>
      <Field>
        <Field.Label>End date</Field.Label>
        <DatePickerRange.EndGroup>
          <DatePickerRange.End>
            <ClearableInput />
          </DatePickerRange.End>
          <DatePickerRange.Trigger toggleCalendarLabel="Choose end date" />
        </DatePickerRange.EndGroup>
      </Field>
    </DatePickerRange.FieldsWrapper>
  </Fieldset>
  <DatePickerRange.Dialog aria-label="Choose dates">
    <DatePickerRange.Calendar />
  </DatePickerRange.Dialog>
</DatePickerRange>;
```

### Calendar buttons in a `DatePickerRange`

`DatePickerRange` renders no calendar button by default. To add one, compose a
`DatePickerRange.Trigger` with a `DatePickerRange.Dialog`, usually one `Trigger`
per field inside its `StartGroup` or `EndGroup`. As with `hasTrigger`, use it
with `Input` or `ClearableInput`, not with `MediaInput`, `isBare` or a native
`<input>`. The example above has one in each group; leave them out for a
dialog without calendar buttons, which the fields still open.

### Joining the range fields

To join the `StartGroup` and `EndGroup` from the dialog example into one
control, give their `FieldsWrapper` the `isEdgeToEdge` prop. The two groups then
share one border, and `FieldsWrapper` keeps the right border on top where they
meet: a focused or hovered field's, then a validated field's, and never a
disabled field's over an enabled one.

`FieldsWrapper` renders a plain `div` with no role, so keep the range in a
`Fieldset` for its accessible name. It doesn't apply any layout, so style it as
you need, e.g. as a flex row. Set `isEdgeToEdge` only while the fields sit side
by side, not once they wrap onto separate lines.

```jsx
<DatePickerRange startValue={startValue} endValue={endValue} onChange={onChange}>
  <Fieldset>
    <Fieldset.Legend>Date range</Fieldset.Legend>
    <DatePickerRange.FieldsWrapper isEdgeToEdge style={{ display: 'flex' }}>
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
    </DatePickerRange.FieldsWrapper>
  </Fieldset>
  <DatePickerRange.Dialog>
    <DatePickerRange.Calendar />
  </DatePickerRange.Dialog>
</DatePickerRange>
```

## Upgrading from earlier 9.x

Code written against earlier 9.x versions type-checks against this one, and
`DatePicker` renders as before by default. Some behavior changed to follow the
[WAI-ARIA date picker pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-datepicker/):

- **Dependencies:** keep `@zendeskgarden/react-forms` on the same version as
  `@zendeskgarden/react-datepickers`. The date pickers rely on its `InputGroup`
  changes.
- **Calendar button:** opt in with `hasTrigger`, or with
  `DatePickerRange.Trigger`.
- **Typed dates:** handle `onValueSettled` to keep invalid typed text in the
  field and explain the error. Without a handler, the field reverts to the
  committed value or reformats the typed date when it settles, as before.
  Typed dates outside `minValue`/`maxValue`, and typed `DatePickerRange` dates
  that put End before Start, no longer call `onChange`.
- **Keyboard and mouse:**
  - <kbd>Down Arrow</kbd> in the input opens the calendar and moves focus into
    the day grid. <kbd>Up Arrow</kbd> and <kbd>Space</kbd> in the input no
    longer open it, and neither does typing in `DatePicker`'s input.
  - In `DatePicker`, <kbd>Enter</kbd> in the input closes an open calendar and
    settles the field, as before. While the calendar is closed, Enter is left to
    the browser, so a surrounding form submits and the field settles once focus
    leaves.
  - Clicking the input, or its label, opens the calendar. Clicking the input
    again closes it.
  - On a day, <kbd>Enter</kbd> selects it and closes the calendar.
    <kbd>Space</kbd> selects it and keeps the calendar open.
  - <kbd>Escape</kbd> closes only the calendar, not an enclosing `Modal` or
    `Drawer`.
  - In `DatePickerRange`'s inline calendar, the month toolbar and the day grid
    are tab stops, and clicking a day moves focus into the grid.
- **Week start:** the first day of the week comes from the browser's locale
  data, so it may move for some locales. Set `weekStartsOn` to pin it.
- **Translations:** translate the new labels: `toggleCalendarLabel`,
  `previousMonthLabel`, `nextMonthLabel`, `previousYearLabel`,
  `nextYearLabel` and `toolbarLabel`, plus `inRangeLabel`, `startOfRangeLabel`,
  `endOfRangeLabel` and `DatePickerRange.Dialog`'s `aria-label` for
  `DatePickerRange`. Untranslated labels log a development-only warning.
- **Tests:** each day is a `gridcell` named by its full date, e.g.
  `getByRole('gridcell', { name: /^September 5, 2026/u })`. Every earlier
  `data-test-id` still exists, but some are on different elements, so tests
  that query by them may need updating.
