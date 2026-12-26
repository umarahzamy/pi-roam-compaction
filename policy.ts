// The compaction policy, kept pure so it can be tested without a Pi Roam worker.

/** The settings a compaction policy applies: target, background offset and verbatim tail, in tokens. */
export type CompactionPolicy = {
	readonly targetTokens: number;
	readonly backgroundTokens: number;
	readonly keepRecentTokens: number;
};

/** The policy used before the Compaction policy thing is read. */
export const DEFAULT_COMPACTION: CompactionPolicy = {
	targetTokens: 330_000,
	backgroundTokens: 30_000,
	keepRecentTokens: 30_000,
};

/** Compatibility aliases for the original defaults. */
export const TARGET_TOKENS = DEFAULT_COMPACTION.targetTokens;
export const BACKGROUND_TOKENS = DEFAULT_COMPACTION.backgroundTokens;
export const KEEP_RECENT_TOKENS = DEFAULT_COMPACTION.keepRecentTokens;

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
 * `reserveTokens = contextWindow - targetTokens`. Models that cannot hold the target are left to the defaults.
 */
export function compactionOverrides(
	rows: ModelRows,
	policy: CompactionPolicy = DEFAULT_COMPACTION,
): Record<string, TokenPolicy> {
	const overrides: Record<string, TokenPolicy> = {};
	for (const provider of rows) {
		for (const model of provider.models) {
			if (model.contextWindow <= policy.targetTokens) continue;
			overrides[`${provider.provider}/${model.model}`] = {
				enabled: true,
				reserveTokens: model.contextWindow - policy.targetTokens,
				backgroundTokens: policy.backgroundTokens,
				keepRecentTokens: policy.keepRecentTokens,
			};
		}
	}
	return overrides;
}
