// The plugin on a session's worker: one global compaction policy for every offered model, with each model's
// `reserveTokens` computed from its own context window.

import { contribute, defineFacet, until } from "@earendil-works/pi-roam/v1";
import { SessionModels } from "@earendil-works/pi-roam/v1/providers";
import { WorkerRuntime } from "@earendil-works/pi-roam/v1/worker";
import { HarnessSettings, type RunSettings } from "@earendil-works/pi-roam/v1/worker/harness";
import { compactionPlugin } from "./plugin.ts";
import { BACKGROUND_TOKENS, compactionOverrides, KEEP_RECENT_TOKENS } from "./policy.ts";

export default defineFacet((host) => {
	contribute(host, compactionPlugin.id("settings"), (self) => {
		const runtime = self.registry(WorkerRuntime);
		const session = runtime.value.session;
		const run = self.writable<RunSettings>({
			compaction: {
				enabled: true,
				backgroundTokens: BACKGROUND_TOKENS,
				keepRecentTokens: KEEP_RECENT_TOKENS,
			},
		});

		self.onLive(async (ctx) => {
			try {
				const models = await ctx.get(SessionModels, { workspace: session, agents: "own" });
				await until(models.complete, (complete) => complete, ctx);
				const rows = await models.list({}, ctx);
				run.set({
					compaction: {
						enabled: true,
						backgroundTokens: BACKGROUND_TOKENS,
						keepRecentTokens: KEEP_RECENT_TOKENS,
						modelOverrides: compactionOverrides(rows),
					},
				});
			} catch (error) {
				console.error("umarahzamy.compaction: failed", error);
				throw error;
			}
		});

		self.contribute(HarnessSettings, run);
	});
});
