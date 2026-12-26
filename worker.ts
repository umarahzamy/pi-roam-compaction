// The plugin on a session's worker: one global compaction policy for every offered model, read from the Compaction
// policy thing in effect and applied to HarnessSettings. The thing's values are followed live with `againWhen`.

import { contribute, defineFacet, until, withTicks } from "@earendil-works/pi-roam/v1";
import { SessionModels } from "@earendil-works/pi-roam/v1/providers";
import { WorkerRuntime } from "@earendil-works/pi-roam/v1/worker";
import { againWhen, HarnessSettings, type RunSettings, thingHarness } from "@earendil-works/pi-roam/v1/worker/harness";
import { CompactionKind } from "./contract.ts";
import { compactionPlugin } from "./plugin.ts";
import { type CompactionPolicy, compactionOverrides, DEFAULT_COMPACTION, type ModelRows } from "./policy.ts";

export default defineFacet((host) => {
	contribute(host, compactionPlugin.id("settings"), (self) => {
		const runtime = self.registry(WorkerRuntime);
		const session = runtime.value.session;
		let policy: CompactionPolicy = DEFAULT_COMPACTION;
		let rows: ModelRows | undefined;
		const run = self.writable<RunSettings>({
			compaction: {
				enabled: true,
				backgroundTokens: DEFAULT_COMPACTION.backgroundTokens,
				keepRecentTokens: DEFAULT_COMPACTION.keepRecentTokens,
			},
		});

		const apply = () => {
			run.set({
				compaction: {
					enabled: true,
					backgroundTokens: policy.backgroundTokens,
					keepRecentTokens: policy.keepRecentTokens,
					...(rows === undefined ? {} : { modelOverrides: compactionOverrides(rows, policy) }),
				},
			});
		};

		self.onLive(async (ctx) => {
			try {
				const models = withTicks(await ctx.get(SessionModels, { workspace: session, agents: "own" }), "worker");
				if (models === undefined) throw new Error("compaction: session models are not granted");
				await until(models.complete, (complete) => complete, ctx);
				rows = await models.list({}, ctx);
				apply();
			} catch (error) {
				console.error("umarahzamy.compaction: failed", error);
				throw error;
			}
		});

		thingHarness(self, CompactionKind, (things) => {
			const nearest = things.at(-1);
			const use = nearest === undefined ? undefined : withTicks(nearest.ref, "use");
			if (nearest === undefined || use === undefined) {
				policy = DEFAULT_COMPACTION;
				apply();
				return {};
			}
			policy = {
				targetTokens: use.targetTokens.value,
				backgroundTokens: use.backgroundTokens.value,
				keepRecentTokens: use.keepRecentTokens.value,
			};
			apply();
			return {
				again: againWhen([use.targetTokens, use.backgroundTokens, use.keepRecentTokens], (value) => value),
			};
		});

		self.contribute(HarnessSettings, run);
	});
});
