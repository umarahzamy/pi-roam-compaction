// The compaction policy, kept pure so it can be tested without a Pi Roam worker.

/** Target working context in tokens: compact when the context reaches this size. */
export const TARGET_TOKENS = 330_000;
/** Start background compaction this many tokens before the blocking threshold. */
export const BACKGROUND_TOKENS = 30_000;
/** Keep the newest this many tokens verbatim after compaction. */
export const KEEP_RECENT_TOKENS = 30_000;

/** The provider/model shape read from `SessionModels.list`. */
export type ModelRows = readonly {
	readonly provider: string;
	readonly models: readonly { readonly model: string; readonly contextWindow: number }[];
}[];

/** One model's compaction policy override, keyed by `provider/modelId`. */
export type TokenPolicy = {
	readonly enabled: boolean;
	readonly reserveTokens: number;
	readonly backgroundTokens: number;
	readonly keepRecentTokens: number;
};

/**
 * Build per-model overrides: Durable's blocking threshold is `contextWindow - reserveTokens`, so each model gets
 * `reserveTokens = contextWindow - TARGET_TOKENS`. Models that cannot hold `TARGET_TOKENS` are left to the defaults.
 */
export function compactionOverrides(rows: ModelRows): Record<string, TokenPolicy> {
	const overrides: Record<string, TokenPolicy> = {};
	for (const provider of rows) {
		for (const model of provider.models) {
			if (model.contextWindow <= TARGET_TOKENS) continue;
			overrides[`${provider.provider}/${model.model}`] = {
				enabled: true,
				reserveTokens: model.contextWindow - TARGET_TOKENS,
				backgroundTokens: BACKGROUND_TOKENS,
				keepRecentTokens: KEEP_RECENT_TOKENS,
			};
		}
	}
	return overrides;
}
