# Versioning

Garden components are distributed as a single package,
[`@zendeskgarden/react-components`](https://www.npmjs.com/package/@zendeskgarden/react-components).
The package follows [semantic versioning](https://semver.org/). We publish
patch versions for bug fixes, minor versions for new features, and major
versions for any breaking changes. When there are meaningful changes, a new
version ships weekly. Breaking changes are kept to a minimum, usually once a
year or when the library has evolved significantly.

While it's feasible to backport bug fixes to previous major versions, this
should be avoided whenever possible. The core Garden team reviews backport
requests on a per-case basis. Please
[open an issue](https://github.com/zendeskgarden/react-components/issues/new)
with your particular versioning concerns. We will do our best to accommodate
your needs.

The supported `react`, `react-dom`, and `styled-components` versions are the
peer dependency ranges listed in the [README](/README.md#installation).
