# Changelog

## [0.1.0]

### Added

- Initial release: global Pi Roam compaction policy targeting a 330k working context for every offered model.
- Per-model `reserveTokens` calculated as `contextWindow - 330000`, so models of any context size hit the same target.
- Background compaction starts 30k tokens early (around 300k) and keeps the newest 30k tokens verbatim.
