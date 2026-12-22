# Compaction policy

A Pi Roam plugin: one global auto-compaction policy for every session and every offered model.

- working context target: **330k tokens**
- background compaction starts **30k tokens earlier** (around 300k)
- the newest **30k tokens** are kept verbatim after a compaction
- each model's context window is unchanged

For every model the session can use, it computes a `modelOverrides` entry keyed by `provider/modelId` with
`reserveTokens = contextWindow - 330000`. Durable's blocking threshold is `contextWindow - reserveTokens`, so 1M-token
models, 500k models such as `grok-4.7`, and 4M models such as `subq-savant-1.4-free` all compact around the same 330k
working target.

The policy is contributed through the `pi.harness` settings registry on each session's worker. Models too small to
hold the 330k target are left on Durable's defaults.

## Install

From a terminal on the Pi's machine:

```sh
pi-roam plugin install https://github.com/umarahzamy/pi-roam-compaction
```

Or add `https://github.com/umarahzamy/pi-roam-compaction` on the Plugins page. Pi Roam loads the plugin's source
directly; it has no dependencies beyond Pi Roam itself.

## How it works

`worker.ts` waits for `SessionModels` to complete, reads every offered model, and contributes a `HarnessSettings`
compaction setting:

```ts
{
  enabled: true,
  backgroundTokens: 30000,
  keepRecentTokens: 30000,
  modelOverrides: {
    "provider/model": {
      enabled: true,
      reserveTokens: contextWindow - 330000,
      backgroundTokens: 30000,
      keepRecentTokens: 30000,
    },
  },
}
```

The calculation lives in `policy.ts` and is covered by `test/policy.test.ts`.

Because the model list is read when a session's worker starts, a new provider or model is picked up by new sessions or
after applying the plugin (which reloads workers and pages). Once a session is already above the target when the policy
takes effect, Durable compacts at the next request before continuing.

Compaction replaces only the active context with a summary; the full transcript stays in the session and remains
searchable through the context tools. Estimates are the harness's token estimates, and cuts are at message boundaries.

## Adjusting

Change `TARGET_TOKENS`, `BACKGROUND_TOKENS`, or `KEEP_RECENT_TOKENS` in `policy.ts`, then apply the plugin. Run the pure
policy test with `node --test "test/*.test.ts"`.
