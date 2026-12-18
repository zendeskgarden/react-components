# Releasing Garden

This guide is for Garden
[maintainers](https://github.com/orgs/zendeskgarden/teams/maintainers).
Releases are cut from `main`, and only `main` publishes to npm.

## Before you release

Make sure `main` is green and contains everything you want to ship. Each
merged pull request carries one `PR:` label (Breaking Change, New Feature, Bug
Fix, Docs, or Internal), which decides its section in the changelog. Set
`GITHUB_TOKEN` in your shell: the release script uses it to build the
changelog and create the GitHub release.

## Release

1. On an up-to-date `main`, run `pnpm tag`. When no bump is passed, the script
   lists the commits since the last tag and runs `lerna version`, which works
   out the bump from their Conventional Commit messages, without pushing.
   While the current version is a prerelease (e.g. `10.0.0-next.4`), plain
   `pnpm tag` continues incrementing `-next.N` using the `next` preid from
   `lerna.json`. To graduate to a stable release or override the bump, pass an
   explicit version or bump, e.g. `pnpm tag 10.0.0`, `pnpm tag prerelease`, or
   `pnpm tag 10.1.0`.
1. The script generates the changelog and opens it in your git editor. Review
   it, save, and close the editor to commit it.
1. The script asks you to confirm. Answer no to roll back the tag and the two
   commits; if the script errors after `lerna version`, clean up the version
   commit and tag by hand. Once confirmed, it pushes the version commit, then
   `main` with the new tag, and creates a draft GitHub release with the
   changelog.
1. CI's `publish` job picks up the version commit on `main`, downloads the
   built `dist/`, and runs `lerna publish from-git`. Prereleases go to the
   `next` dist-tag, and stable versions to `latest`.

## After you release

1. Once npm publishing succeeds, approve and publish the draft GitHub release
   from the URL printed by the script.
1. Check that the new version shows up on
   [npm](https://www.npmjs.com/package/@zendeskgarden/react-components) under
   the expected dist-tag.
