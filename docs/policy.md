# Compaction policy reference

## Contract

`contract.ts` defines the shared, data-only public contract:

- `TargetTokens`: integer 10,000–4,000,000
- `BackgroundTokens`: integer 0–1,000,000
- `KeepRecentTokens`: integer 0–1,000,000
- `CompactionValues`: object with `targetTokens`, `backgroundTokens`, `keepRecentTokens`
- `CompactionChange`: optional fields of the same three values
- `CompactionInput`: optional fields used when making/seeding
- `FIRST_COMPACTION`: copy of `DEFAULT_COMPACTION` (`{ targetTokens: 300000, backgroundTokens: 30000, keepRecentTokens: 30000 }`)
- `CompactionKind`: `umarahzamy.compaction.policy`, version 1, seed name `Compaction policy`, input `{}`
  - state stored with raw ints for the three fields
  - method `configure(CompactionChange) -> CompactionValues`
  - ticks:
    - `read` at viewer: gives all three fields
    - `use` for agents at viewer: gives `read`
    - `edit` at editor for people, admin for agents: gives `read` and `configure`

Changing stored fields or semantics requires a new kind/value version plus migration and an old-store test (see Pi Roam `data.md`).

## Server

`server.ts` registers the kind with `thingServer`:

- Value `"settings"` version 1, schema `CompactionValues`, empty `FIRST_COMPACTION`.
- Derived field getters return each stored field independently.
- `configure` updates only provided fields within the value transaction and returns the complete resulting object.
- `making` fills omitted fields from `FIRST_COMPACTION`.

## Worker

`worker.ts` contributes a writable `HarnessSettings` object:

- Default run: `{ compaction: { enabled: true, backgroundTokens: 30000, keepRecentTokens: 30000 } }`.
- Reads models with `SessionModels` and waits for models to be complete.
- Reads nearest policy thing in effect with `thingHarness`; if absent, uses defaults.
- Calls `compactionOverrides(rows, policy)` when models are available.
- Re-applies when the three `read` fields change through `againWhen`.

## Pure calculation (`policy.ts`)

For each provider/model row:

- Skip models where `model.contextWindow <= policy.targetTokens`.
- Otherwise set:
  - `enabled: true`
  - `reserveTokens = model.contextWindow - policy.targetTokens`
  - `backgroundTokens = policy.backgroundTokens`
  - `keepRecentTokens = policy.keepRecentTokens`

Durable's blocking threshold is `contextWindow - reserveTokens`, which makes models compact around the same target regardless of context size. The model's actual context window is never modified.

## Settings face

`web.tsx` registers a configuration Settings face for the kind with three preset pickers:

- Target: 200k / 300k / 400k
- Background offset: 20k / 30k / 40k
- Keep recent: 20k / 30k / 40k

Selecting a preset calls `configure` with only that field. Values outside the presets remain visible and can be changed through the kind's `configure` method. `backgroundTokens` is subtracted from the target for background compaction start (`target - offset`).

## Tests and manual checks

`test/policy.test.ts` covers the pure calculation and default values. For plugin/UI changes, also verify in a running Pi:

1. Settings face lists **Compaction policy** and current values.
2. Picking each preset saves and survives reload.
3. A worker applies changed values without session restart.
4. A model with context window below the target is left unchanged.
