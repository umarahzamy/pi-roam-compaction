import assert from "node:assert/strict";
import { test } from "node:test";
import { compactionOverrides, DEFAULT_COMPACTION } from "../policy.ts";

test("computes reserveTokens from each model's context window", () => {
	const overrides = compactionOverrides([
		{
			provider: "provider-a",
			models: [
				{ model: "one-million", contextWindow: 1_048_576 },
				{ model: "five-hundred-k", contextWindow: 500_000 },
				{ model: "too-small", contextWindow: DEFAULT_COMPACTION.targetTokens },
			],
		},
		{
			provider: "provider-b",
			models: [{ model: "large", contextWindow: 4_194_304 }],
		},
	]);

	assert.deepEqual(Object.keys(overrides).sort(), [
		"provider-a/five-hundred-k",
		"provider-a/one-million",
		"provider-b/large",
	]);
	assert.deepEqual(overrides["provider-a/one-million"], {
		enabled: true,
		reserveTokens: 1_048_576 - DEFAULT_COMPACTION.targetTokens,
		backgroundTokens: DEFAULT_COMPACTION.backgroundTokens,
		keepRecentTokens: DEFAULT_COMPACTION.keepRecentTokens,
	});
	assert.equal(overrides["provider-a/five-hundred-k"]?.reserveTokens, 200_000);
	assert.equal(overrides["provider-b/large"]?.reserveTokens, 4_194_304 - DEFAULT_COMPACTION.targetTokens);
	assert.equal(overrides["provider-a/too-small"], undefined);
});

test("applies custom target, background offset and verbatim tail", () => {
	const policy = { targetTokens: 400_000, backgroundTokens: 20_000, keepRecentTokens: 50_000 };
	const overrides = compactionOverrides(
		[
			{
				provider: "provider-a",
				models: [
					{ model: "five-hundred-k", contextWindow: 500_000 },
					{ model: "four-hundred-k", contextWindow: 400_000 },
					{ model: "one-million", contextWindow: 1_000_000 },
				],
			},
		],
		policy,
	);

	assert.equal(overrides["provider-a/four-hundred-k"], undefined);
	assert.equal(overrides["provider-a/five-hundred-k"]?.reserveTokens, 100_000);
	assert.deepEqual(overrides["provider-a/one-million"], {
		enabled: true,
		reserveTokens: 600_000,
		backgroundTokens: 20_000,
		keepRecentTokens: 50_000,
	});
});
