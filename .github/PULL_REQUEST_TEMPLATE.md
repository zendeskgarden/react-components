<!-- structure the Title above as the first line of a
     https://conventionalcommits.org/ message. example: "feat(buttons):
     add a muted button component". the title informs the semantic
     version bump if this PR is merged. -->

                                                                                                                      <!-- 🎗add a PR label 🎗-->

## Description

<!-- a summary of the changes introduced by this PR. this description
     may populate the commit body and versioned changelog if the PR is
     merged. -->

## Detail

<!-- supporting details; screen shot, code, etc. -->

<!-- closes GITHUB_ISSUE -->

## Checklist

<!-- check the items below that will be completed prior to merge.
     strikethrough any item text that does not apply to this PR. -->

- [ ] :ok_hand: design updates will be Garden Designer approved (add the designer as a reviewer)
- [ ] :globe_with_meridians: demo is up-to-date (`pnpm start`)
- [ ] :arrow_left: renders as expected with reversed (RTL) direction
- [ ] :black_circle: renders as expected in dark mode
- [ ] :metal: renders as expected with Bedrock CSS (Bedrock toolbar toggle)
- [ ] :guardsman: includes new unit tests and doesn't lower coverage
- [ ] :white_check_mark: `pnpm lint:ci` and `pnpm test run` pass locally
- [ ] :wheelchair: tested for WCAG 2.2 AA accessibility compliance, with no new Storybook a11y addon violations
- [ ] :memo: tested in the latest two versions of Chrome, Firefox, Safari, and Edge
