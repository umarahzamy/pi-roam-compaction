# Repository rules

## Identity

- Plugin id: `umarahzamy.compaction`
- Title: `Compaction policy`
- Requires: `pi.harness`
- Public contract export: `./contract.ts`
- Source: `git:github.com/umarahzamy/pi-roam-compaction`

## Files

- `contract.ts` — public contract: value schemas, `CompactionKind`, `CompactionId`, seeded thing definition, ticks, input.
- `policy.ts` — pure policy defaults and `compactionOverrides` model calculation.
- `server.ts` — `thingServer` registration, value `"settings"` version 1, seeded make defaults, transactional field-by-field `configure`.
- `worker.ts` — reads the nearest policy thing through `thingHarness`/`withTicks`, follows changes with `againWhen`, contributes `HarnessSettings.compaction`.
- `web.tsx` — configuration Settings face with three `LimitRow` preset pickers.
- `messages.ts` — user-facing labels and notes.
- `test/policy.test.ts` — pure policy tests.
- `docs/policy.md` — policy and worker behavior reference.

## Stable contracts

- Policy kind: `umarahzamy.compaction.policy`, version 1, seeded once in Pi as **Compaction policy** with empty input.
- Stored values: `targetTokens`, `backgroundTokens`, `keepRecentTokens`; schema ranges:
  - target: 10,000–4,000,000
  - background offset: 0–1,000,000
  - keep recent: 0–1,000,000
- Defaults: target 300,000; background 30,000; keep recent 30,000 (`DEFAULT_COMPACTION`, with compatibility aliases `TARGET_TOKENS`, `BACKGROUND_TOKENS`, `KEEP_RECENT_TOKENS`).
- Ticks: `read` at viewer gives all three fields; `use` for agents gives `read`; `edit` at editor for people and admin for agents gives `read` + `configure`.
- Method: `configure(CompactionChange) -> CompactionValues`; each supplied field replaces only itself, answers the resulting values.
- Server value: name `"settings"`, version 1, schema `CompactionValues`, empty `FIRST_COMPACTION`.
- Worker behavior:
  - Uses nearest policy thing in effect; no policy falls back to defaults.
  - Seeds `HarnessSettings.compaction` with `enabled: true`, background and keep-recent tokens.
  - For each offered model with `contextWindow > targetTokens`, emits `modelOverrides[provider/modelId] = { enabled: true, reserveTokens: contextWindow - targetTokens, backgroundTokens, keepRecentTokens }`; models with `contextWindow <= targetTokens` stay on Durable defaults.
  - Follows live changes through `againWhen` on the three read fields.
- Settings presets: target 200k/300k/400k, background 20k/30k/40k, keep recent 20k/30k/40k. Values outside presets must remain visible and editable via `configure`.
- DOM hooks used by Settings UI/tests: `[data-compaction-settings]`, `[data-compaction-target]`, `[data-compaction-background]`, `[data-compaction-keep-recent]`.

## Constraints

- Keep `policy.ts` pure and testable without a Pi Roam worker; do not move Pi/worker APIs into it.
- Do not change a model's context window; only produce Durable overrides.
- Do not add runtime dependencies beyond Pi Roam/the host.
- If the kind state or value shape changes after release, bump its version and add a migration + test opening the old store; never edit released shape in place.
- Do not modify built-in plugins; use public Pi Roam contracts.

## Checks

Use Node >= 26.15.1 (the shell default may be older):

```sh
PATH="$HOME/.local/share/pi/install/current/node/bin:$PATH" npm test
PATH="$HOME/.local/share/pi/install/current/node/bin:$PATH" npm run check
```

`npm test` runs `test/policy.test.ts`; `npm run check` runs TypeScript, Biome with warnings as errors, and `pi-roam plugin check .`. For Settings/worker changes, smoke test in a running Pi: change each preset, confirm persistence, and confirm a worker applies the new policy without restart.

## Changes and releases

- Commit subjects: one-line Conventional Commit, no scope.
- Behavior changes: bump `package.json` and `plugin.json` together (minor for new capability, patch for fixes), add `## [<version>]` to `CHANGELOG.md`, and update README/docs.
- Docs-only or repository-hygiene changes do not bump versions.
- After pushing:

```sh
pi-roam plugin update git:github.com/umarahzamy/pi-roam-compaction
```

Verify `~/.local/share/pi/pis/default/server/last-apply.json` has no `failed` entries, `stopped: null`, `restartNeeded: []`.

## Stop and ask

- Stop before changing `CompactionKind`, its stored value shape/version, tick permissions, or defaults.
- Stop if a Pi update changes `HarnessSettings`, `thingHarness`, `againWhen`, or `LimitRow` contracts.
- Do not remove intentional validation bounds or presets without confirmation.
- Do not force-push or rewrite history.
