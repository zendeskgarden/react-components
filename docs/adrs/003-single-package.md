# ADR-003: Single package

2026-12-13

## Context

Through version 9, Garden shipped its React components as 22
`@zendeskgarden/react-*` packages, all depending on
`@zendeskgarden/react-theming` as a peer
([ADR-001](001-theming-peer-dependency.md)). Consumers had to keep many
versions aligned, and a mismatch could break rendering at runtime.
Maintainers ran a monorepo with a build and a release per package.

## Decision

From version 10, Garden publishes a single package,
`@zendeskgarden/react-components`, instead of 22, containing every component
and the theming utilities. Source code is organized by layer (`elements`,
`views`, `hooks`, `context`, `types`, `theming`, `utils`), then by component
family.

## Consequences

Consumers install and upgrade one package, and theming can no longer drift
from the components, which supersedes ADR-001. The ESM build and
`sideEffects: false` let bundlers drop unused components, so consumers only
pay for what they import. In exchange, a breaking change in any component
bumps the major version of the whole package. The version 9 packages are
planned for deprecation after the version 10 release.
