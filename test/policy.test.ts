import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_TOKENS, compactionOverrides, KEEP_RECENT_TOKENS, TARGET_TOKENS } from "../policy.ts";

test("computes reserveTokens from each model's context window", () => {
	const overrides = compactionOverrides([
		{
			provider: "provider-a",
			models: [
				{ model: "one-million", contextWindow: 1_048_576 },
				{ model: "five-hundred-k", contextWindow: 500_000 },
				{ model: "too-small", contextWindow: TARGET_TOKENS },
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
		reserveTokens: 1_048_576 - TARGET_TOKENS,
		backgroundTokens: BACKGROUND_TOKENS,
		keepRecentTokens: KEEP_RECENT_TOKENS,
	});
	assert.equal(overrides["provider-a/five-hundred-k"]?.reserveTokens, 170_000);
	assert.equal(overrides["provider-b/large"]?.reserveTokens, 4_194_304 - TARGET_TOKENS);
	assert.equal(overrides["provider-a/too-small"], undefined);
});
