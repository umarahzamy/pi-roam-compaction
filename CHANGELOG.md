# Changelog

## [0.2.1]

### Changed

- Default target changed from 330k to 300k tokens.
- Background offset and keep-recent presets changed from 50k to 40k, keeping the 10% spacing with the 200k / 300k / 400k targets.

## [0.2.0]

### Added

- A **Compaction policy** Settings face backed by the seeded `umarahzamy.compaction.policy` thing, with preset
  pickers for:
  - target tokens: 200k / 300k / 400k
  - background offset: 20k / 30k / 50k
  - keep-recent tokens: 20k / 30k / 50k
- Session workers follow the policy thing's values live through `thingHarness`, and the current 330k / 30k / 30k
  defaults remain unchanged until edited.

### Changed

- Refactored the compaction calculation in `policy.ts` to take the target, background offset and keep-recent values
  as a policy object.

## [0.1.0]

### Added

- Initial release: global Pi Roam compaction policy targeting a 330k working context for every offered model.
- Per-model `reserveTokens` calculated as `contextWindow - 330000`, so models of any context size hit the same target.
- Background compaction starts 30k tokens early (around 300k) and keeps the newest 30k tokens verbatim.
