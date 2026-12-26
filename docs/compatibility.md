# Garden compatibility

The package supports React 16.13 through 19 with styled-components 6, and it
serves consumers that load it as an ES module or through CommonJS `require`.
These rules keep it that way.

## ESM and CommonJS

Consumers load the package through bundlers, as a Node ES module, and through
CommonJS `require` (Jest and older tooling), with every TypeScript module
resolution. So `dist/` ships unbundled ES modules and a single CommonJS bundle,
each with its own type definitions. Dropping CommonJS is left to a future
major version.

Some imports break one format or the other, so oxlint blocks them
(`no-restricted-imports` in `.oxlintrc.json`) and its message names the
replacement:

- Use `import { styled, css } from 'styled-components'`. Under Node ESM, the
  default import resolves to the CommonJS exports object.
- Use `mergeRefs` from `src/utils/shared/mergeRefs` instead of
  `react-merge-refs`, which is ESM-only.
- Use the helpers in `src/utils/shared/dom` instead of `dom-helpers`, whose
  subpaths break Node ESM and webpack 5.

As a codebase convention, oxlint also enforces named imports from `react`
rather than the default import.

Before adding a runtime dependency, check that it works through both `import`
and `require`.

## Checks

Every `pnpm build` runs [attw](https://arethetypeswrong.github.io/),
[publint](https://publint.dev/), and `scripts/check-dist.js` against `dist/`.

CI goes one step further with `pnpm check:consumers`. It installs the packed
package in sample consumer projects and type-checks them with several
TypeScript versions, under `skipLibCheck: false`, across the `node10`,
`node16`, `nodenext`, and `bundler` module resolutions, in both ESM and
CommonJS. It fails on any error inside the package's own types or in the sample
consumer code. Because it installs packages from the npm registry, it needs
network access and takes a while. After changing exported types, run it locally
(packing into `.cache` keeps tarballs out of the repo root):

```sh
pnpm build && pnpm pack --pack-destination .cache && pnpm check:consumers .cache/zendeskgarden-react-components-*.tgz
```
