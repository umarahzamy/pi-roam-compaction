// The compaction policy kind: one global policy seated in Pi (the only one, no make), read by session workers and
// edited from its Settings face. Data only: every facet imports it.

import { admin, editor, type IdOf, int, method, obj, opt, type Static, str, viewer } from "@earendil-works/pi-roam/v1";
import { messages } from "./messages.ts";
import { compactionPlugin } from "./plugin.ts";
import { DEFAULT_COMPACTION } from "./policy.ts";

/** Target working context in tokens: compact when the context reaches this size. */
export const TargetTokens = int({ min: 10_000, max: 4_000_000 });

/** How many tokens before the target background compaction starts. */
export const BackgroundTokens = int({ min: 0, max: 1_000_000 });

/** The newest tokens kept verbatim after compaction. */
export const KeepRecentTokens = int({ min: 0, max: 1_000_000 });

/** The compaction policy's values. */
export const CompactionValues = obj({
	targetTokens: TargetTokens,
	backgroundTokens: BackgroundTokens,
	keepRecentTokens: KeepRecentTokens,
});

/** The compaction policy's values (see `CompactionValues`). */
export type CompactionValues = Static<typeof CompactionValues>;

/** The fields of a change of compaction policy values, for a call's arguments too. */
export const COMPACTION_CHANGE_FIELDS = {
	targetTokens: opt(TargetTokens),
	backgroundTokens: opt(BackgroundTokens),
	keepRecentTokens: opt(KeepRecentTokens),
};

/** A change of compaction policy values: each field given replaces its own. */
export const CompactionChange = obj(COMPACTION_CHANGE_FIELDS);

/** The kind's first values: the policy before anything was changed. */
export const FIRST_COMPACTION: CompactionValues = { ...DEFAULT_COMPACTION };

/** What a make hands over: each field left out takes the kind's first state. */
export const CompactionInput = obj({
	targetTokens: opt(TargetTokens),
	backgroundTokens: opt(BackgroundTokens),
	keepRecentTokens: opt(KeepRecentTokens),
});

/** The global compaction policy: seeded once in Pi; read by session workers through Use and edited with Edit. */
export const CompactionKind = compactionPlugin.thing("policy", {
	version: 1,
	state: { targetTokens: int(), backgroundTokens: int(), keepRecentTokens: int() },
	methods: {
		// The values given changed in its value's transaction, the others kept. Answers the values then.
		configure: method(CompactionChange, CompactionValues),
	},
	ticks: {
		read: {
			label: messages.message("tickRead"),
			gives: ["targetTokens", "backgroundTokens", "keepRecentTokens"],
			atLeast: viewer,
		},
		use: { label: messages.message("tickUse"), for: "agents", gives: ["read"], atLeast: viewer },
		// An editing tick gives the reading one (target §3).
		edit: {
			label: messages.message("tickEdit"),
			gives: ["read", "configure"],
			atLeast: { people: editor, agents: admin },
		},
	},
	input: CompactionInput,
	seed: { name: "Compaction policy", input: {} },
});

/** A compaction policy thing's id. */
export type CompactionId = IdOf<typeof CompactionKind>;

/** A compaction policy thing's id as a schema (see `CompactionKind`). */
export const CompactionId = str<CompactionId>();
