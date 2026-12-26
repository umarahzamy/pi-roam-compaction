// The plugin's texts.

import { compactionPlugin } from "./plugin.ts";

/** The plugin's messages, by key. */
export const messages = compactionPlugin.messages({
	en: {
		title: "Compaction policy",
		tickRead: "Read compaction policy",
		tickUse: "Apply compaction policy",
		tickEdit: "Change compaction policy",
		targetLabel: "Target tokens",
		targetLine: "Compact when the working context reaches this size.",
		backgroundLabel: "Background offset",
		backgroundLine: "Start background compaction this many tokens before the target.",
		keepRecentLabel: "Keep recent tokens",
		keepRecentLine: "Keep the newest this many tokens verbatim after compaction.",
		note: "Applies to every offered model with a larger context window; smaller models keep Durable's defaults.",
	},
});
