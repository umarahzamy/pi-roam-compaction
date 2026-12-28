# Compaction policy

A Pi Roam plugin: one global auto-compaction policy for every session and every offered model, configurable from the
**Compaction policy** Settings face.

## Defaults

- working context target: **300k tokens**
- background compaction starts **30k tokens earlier** (around 270k)
- the newest **30k tokens** are kept verbatim after a compaction
- each model's context window is unchanged

The Settings face offers presets for the three values:

- **Target tokens:** 200k, 300k, 400k
- **Background offset:** 20k, 30k, 40k
- **Keep recent tokens:** 20k, 30k, 40k

A picked value saves at once. **Background offset** is how many tokens *before* the target background compaction
starts (200k target + 20k offset → background starts at 180k; 400k target + 40k offset → 360k). Values outside the presets remain visible in the picker
and can be set through the kind's `configure` method.

## How it works

The plugin declares the seeded thing kind `umarahzamy.compaction.policy` (one thing in Pi, no make):
`contract.ts` holds its state and `configure` method, `server.ts` serves it with `thingServer`, and `web.tsx`
registers its Settings face with `thingPage` and `LimitRow` preset pickers.

For every model the session can use, `worker.ts` computes a `modelOverrides` entry keyed by `provider/modelId`
with `reserveTokens = contextWindow - targetTokens`. Durable's blocking threshold is
`contextWindow - reserveTokens`, so 1M-token models, 500k models such as `grok-4.7`, and 4M models such as
`subq-savant-1.4-free` all compact around the same target. Models whose context window is not larger than the target
are left on Durable's defaults.

The worker reads the policy thing through `thingHarness` and `withTicks`, and follows changes with `againWhen`, so a
change applies to existing session workers as well as new ones. The calculation lives in `policy.ts` and is covered
by `test/policy.test.ts`.

Compaction replaces only the active context with a summary; the full transcript stays in the session and remains
searchable through the context tools. Estimates are the harness's token estimates, and cuts are at message boundaries.

## Install

From a terminal on the Pi's machine:

```sh
pi-roam plugin install https://github.com/umarahzamy/pi-roam-compaction
```

Or add `https://github.com/umarahzamy/pi-roam-compaction` on the Plugins page. Pi Roam loads the plugin's source
directly; it has no dependencies beyond Pi Roam itself.

## Adjusting

Open the Pi workspace's **Settings** face and choose **Compaction policy** under Configuration/Things, then pick the
target, background offset or keep-recent value.

## Develop

Use Node.js 26.15.1 or newer:

```sh
npm install --ignore-scripts
npm test
npm run check
```

See [AGENTS.md](AGENTS.md) for repository rules and [docs/policy.md](docs/policy.md) for the full contract and worker
calculation.
