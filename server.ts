// The compaction plugin on the server: the compaction policy kind registered with the things layer (`thingServer`),
// over its values per thing (`CompactionSettingsValue`), seeded once in Pi. Changes merge field by field in the
// value's transaction.

import { defineFacet } from "@earendil-works/pi-roam/v1";
import { thingServer } from "@earendil-works/pi-roam/v1/server";
import { CompactionKind, CompactionValues, FIRST_COMPACTION } from "./contract.ts";
import { compactionPlugin } from "./plugin.ts";

/** Each compaction policy thing's values, written by making and changed in the value's transaction. */
const CompactionSettingsValue = compactionPlugin.thingValue(CompactionKind, "settings", {
	version: 1,
	schema: CompactionValues,
	empty: FIRST_COMPACTION,
});

export default defineFacet((host) => {
	thingServer(host, CompactionKind, {
		values: [CompactionSettingsValue],
		implement: ({ thing, self }) => {
			const value = CompactionSettingsValue.at(self, thing);
			const stored = value.value;
			return {
				targetTokens: () => self.derive([stored], ([{ targetTokens }]) => targetTokens),
				backgroundTokens: () => self.derive([stored], ([{ backgroundTokens }]) => backgroundTokens),
				keepRecentTokens: () => self.derive([stored], ([{ keepRecentTokens }]) => keepRecentTokens),
				configure: async (change, ctx) => {
					let written: CompactionValues = { ...FIRST_COMPACTION };
					await value.update((now) => {
						now.targetTokens = change.targetTokens ?? now.targetTokens;
						now.backgroundTokens = change.backgroundTokens ?? now.backgroundTokens;
						now.keepRecentTokens = change.keepRecentTokens ?? now.keepRecentTokens;
						written = {
							targetTokens: now.targetTokens,
							backgroundTokens: now.backgroundTokens,
							keepRecentTokens: now.keepRecentTokens,
						};
						return now;
					}, ctx);
					return written;
				},
			};
		},
		making: async ({ thing, input }, ctx) => {
			await CompactionSettingsValue.start(
				thing,
				{
					targetTokens: input.targetTokens ?? FIRST_COMPACTION.targetTokens,
					backgroundTokens: input.backgroundTokens ?? FIRST_COMPACTION.backgroundTokens,
					keepRecentTokens: input.keepRecentTokens ?? FIRST_COMPACTION.keepRecentTokens,
				},
				ctx,
			);
		},
	});
});
