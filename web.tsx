// The compaction plugin on the page: the Compaction policy Settings face, with preset choices for each value.

import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import {
	ErrorLine,
	RowList,
	RowNote,
	SettingsIcon,
	type ThingSettingsProps,
	thingPage,
	useAction,
	useMessages,
	useWatch,
} from "@earendil-works/pi-roam/v1/web";
import { LimitRow } from "@earendil-works/pi-roam/v1/web/harness";
import { CompactionKind } from "./contract.ts";
import { messages } from "./messages.ts";

/** Target working contexts offered, in tokens. */
const TARGET_PRESETS = [200_000, 300_000, 400_000] as const;

/** Background offsets offered, in tokens. */
const BACKGROUND_PRESETS = [20_000, 30_000, 50_000] as const;

/** Verbatim tails offered, in tokens. */
const KEEP_RECENT_PRESETS = [20_000, 30_000, 50_000] as const;

const formatTokens = (tokens: number): string => `${tokens / 1000}k`;

/** Compaction policy's Settings part: three preset pickers, each saving only its own field. */
export function CompactionSettings({ held, readOnly }: ThingSettingsProps<typeof CompactionKind>) {
	const targetTokens = useWatch(held.can.read?.targetTokens);
	const backgroundTokens = useWatch(held.can.read?.backgroundTokens);
	const keepRecentTokens = useWatch(held.can.read?.keepRecentTokens);
	const edit = readOnly ? undefined : held.can.edit;
	const targetAction = useAction(held);
	const backgroundAction = useAction(held);
	const keepRecentAction = useAction(held);
	const { t } = useMessages(messages);
	if (targetTokens === undefined || backgroundTokens === undefined || keepRecentTokens === undefined) return null;
	return (
		<>
			<RowList data={{ "data-compaction-settings": "" }}>
				<LimitRow
					data={{ "data-compaction-target": "" }}
					description={t("targetLine")}
					format={formatTokens}
					label={t("targetLabel")}
					onPick={
						edit === undefined
							? undefined
							: (value) => void targetAction.run((ctx) => edit.configure({ targetTokens: value }, ctx))
					}
					pending={targetAction.pending}
					presets={TARGET_PRESETS}
					value={targetTokens}
				/>
				{targetAction.error === undefined ? null : (
					<li>
						<ErrorLine text={targetAction.error} />
					</li>
				)}
				<LimitRow
					data={{ "data-compaction-background": "" }}
					description={t("backgroundLine")}
					format={formatTokens}
					label={t("backgroundLabel")}
					onPick={
						edit === undefined
							? undefined
							: (value) => void backgroundAction.run((ctx) => edit.configure({ backgroundTokens: value }, ctx))
					}
					pending={backgroundAction.pending}
					presets={BACKGROUND_PRESETS}
					value={backgroundTokens}
				/>
				{backgroundAction.error === undefined ? null : (
					<li>
						<ErrorLine text={backgroundAction.error} />
					</li>
				)}
				<LimitRow
					data={{ "data-compaction-keep-recent": "" }}
					description={t("keepRecentLine")}
					format={formatTokens}
					label={t("keepRecentLabel")}
					onPick={
						edit === undefined
							? undefined
							: (value) => void keepRecentAction.run((ctx) => edit.configure({ keepRecentTokens: value }, ctx))
					}
					pending={keepRecentAction.pending}
					presets={KEEP_RECENT_PRESETS}
					value={keepRecentTokens}
				/>
				{keepRecentAction.error === undefined ? null : (
					<li>
						<ErrorLine text={keepRecentAction.error} />
					</li>
				)}
			</RowList>
			<RowNote>{t("note")}</RowNote>
		</>
	);
}

export default defineFacet((_host, self) => {
	thingPage(self, CompactionKind, {
		title: messages.message("title"),
		icon: SettingsIcon,
		views: [],
		configuration: true,
		settings: { component: CompactionSettings },
	});
	self.contribute(Translations, messages.translations);
});
