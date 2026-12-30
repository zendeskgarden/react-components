# @zendeskgarden/react-tables [![npm version](https://flat.badgen.net/npm/v/@zendeskgarden/react-tables)](https://www.npmjs.com/package/@zendeskgarden/react-tables)

This package includes components relating to tables in the
[Garden Design System](https://zendeskgarden.github.io/).

## Installation

```sh
npm install @zendeskgarden/react-tables

# Peer Dependencies - Also Required
npm install react react-dom styled-components @zendeskgarden/react-theming
```

## Usage

```jsx
import { ThemeProvider } from '@zendeskgarden/react-theming';
import { Table } from '@zendeskgarden/react-tables';

/**
 * Place a `ThemeProvider` at the root of your React application
 */
<ThemeProvider>
  <Table>
    <Table.Caption>Your Unsolved Tickets</Table.Caption>
    <Table.Head>
      <Table.HeaderRow>
        <Table.HeaderCell>Subject</Table.HeaderCell>
        <Table.HeaderCell>Requester</Table.HeaderCell>
        <Table.HeaderCell>Requested</Table.HeaderCell>
        <Table.HeaderCell>Type</Table.HeaderCell>
      </Table.HeaderRow>
    </Table.Head>
    <Table.Body>
      <Table.Row>
        <Table.Cell>Where are my shoes?</Table.Cell>
        <Table.Cell>John Smith</Table.Cell>
        <Table.Cell>15 minutes ago</Table.Cell>
        <Table.Cell>Ticket</Table.Cell>
      </Table.Row>
      <Table.Row>
        <Table.Cell>I was charged twice!</Table.Cell>
        <Table.Cell>Jane Doe</Table.Cell>
        <Table.Cell>25 minutes ago</Table.Cell>
        <Table.Cell>Call</Table.Cell>
      </Table.Row>
    </Table.Body>
  </Table>
</ThemeProvider>;
```

### Sortable columns

`Table.SortableCell` renders a native button in the column header and sets
`aria-sort` on the header cell. When the column is sorted, the sort state is
also added to the button's accessible name. Provide translated text with the
`ascendingLabel` and `descendingLabel` props.

Sort changes are announced through `aria-sort`, which NVDA supports. VoiceOver
with Safari does not announce `aria-sort` changes, so VoiceOver users hear the
new sort state when they next move to the button. A live region is not used,
since it would make screen readers that support `aria-sort` announce each change
twice.

To let screen reader users know that the columns can be sorted, follow the
[APG sortable table example](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/)
and add a visually hidden, translated hint to the table caption.

```jsx
import { Span } from '@zendeskgarden/react-typography';

<Table>
  <Table.Caption>
    Your Unsolved Tickets
    <Span hidden> Activate a column name to sort.</Span>
  </Table.Caption>
  <Table.Head>
    <Table.HeaderRow>
      <Table.SortableCell
        sort={sort}
        ascendingLabel="sorted ascending"
        descendingLabel="sorted descending"
        onClick={onSort}
      >
        Requested
      </Table.SortableCell>
    </Table.HeaderRow>
  </Table.Head>
</Table>;
```
