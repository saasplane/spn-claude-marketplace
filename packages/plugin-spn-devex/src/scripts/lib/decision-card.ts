// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Command grammar
//           RULE.DEVEX.WORKSPACE.792, a card is raised from a template and one refusal names every missing part
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// THE CARD OF A WORKSTREAM OF RECORDS: what a decision holds beside its words, so its page draws the whole question. It is why the answer matters, the views,
// the options with their costs, the one recommended, and the code where the options show some. Support's `SPDevExWorkstreamDecisionCard` is its contract. The file
// `decision raise --file` takes is the one an arc's card is written in, so one habit serves both: an option may say `leaveIt` or `isLeaveIt`.

import { LENSES, lensOf } from "./order-records.ts";

export type CardOption = { key: string; title: string; does: string; costs: string; isLeaveIt: boolean; code: string | null };
export type DecisionCard = {
  why: string;
  viewsLead: string | null;
  views: { lens: string; text: string }[];
  options: CardOption[];
  recommended: { key: string; reason: string; scope: string | null };
  preview: { today: string | null; reason: string } | null;
};

const SCOPES = ["CORE", "PERIPHERY"] as const;

/** A complete card, every part and each closed set, for `decision raise <workstream> --template`. */
export const RECORD_CARD_TEMPLATE = {
  title: "<the question, in one line a person can answer>",
  what: "<the question itself, with what is true today; the options stand below, never here>",
  why: "<why the answer matters, and to whom>",
  viewsLead: "<one line saying whose views follow and what they were asked; null with no views>",
  views: [{ lens: `<${LENSES.join(" | ")}>`, text: "<what that role says, in one or two sentences>" }],
  options: [
    { key: "A", title: "<the option in a few words>", does: "<what happens where it is chosen>", costs: "<what it costs>", isLeaveIt: true, code: "<the code it leads to, only what differs; null where it changes none>" },
    { key: "B", title: "<the option in a few words>", does: "<what happens where it is chosen>", costs: "<what it costs>", isLeaveIt: false, code: null },
  ],
  recommended: { key: "A", reason: "<why this one>", scope: "CORE | PERIPHERY, or null where no code changes" },
  preview: { today: "<today's code, or null>", reason: "<why the options read as they do>" },
};

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");
/** The parts that make a file a card and not a question in words alone. */
const PARTS = ["viewsLead", "views", "options", "recommended", "preview"] as const;

/** A card file read: its title, its words (its `what`, else its `why`) and its card, null where the file holds words alone; or every fault it has. */
export function recordCardFrom(value: unknown): { title: string; words: string; card: DecisionCard | null } | { faults: string[] } {
  if (!isObject(value)) return { faults: ["it is not one JSON object"] };
  const faults: string[] = [];
  const title = text(value.title), why = text(value.why), words = text(value.what) || why;
  if (!title) faults.push("no `title`");
  if (!words) faults.push("no `what` and no `why`");
  if (!PARTS.some((part) => value[part] !== undefined && value[part] !== null)) return faults.length ? { faults } : { title, words, card: null };
  if (words && !why) faults.push("no `why`");

  const given = Array.isArray(value.options) ? value.options : [];
  if (given.length < 2) faults.push("fewer than two `options`");
  const options = given.map((one, at): CardOption => {
    const option = isObject(one) ? one : {};
    const key = text(option.key), does = text(option.does), costs = text(option.costs);
    const lacks = [["key", key], ["does", does], ["costs", costs]].filter(([, held]) => !held).map(([name]) => `\`${name}\``);
    if (lacks.length) faults.push(`option ${at + 1} has no ${lacks.join(", no ")}`);
    return { key, title: text(option.title) || does, does, costs, isLeaveIt: option.isLeaveIt === true || option.leaveIt === true, code: typeof option.code === "string" && option.code.trim() ? option.code : null };
  });
  const keys = options.map((one) => one.key).filter(Boolean);
  const twice = [...new Set(keys.filter((key, at) => keys.indexOf(key) !== at))];
  if (twice.length) faults.push(`the key ${twice.join(", ")} on more than one option`);

  const recommended = isObject(value.recommended) ? value.recommended : {};
  const key = text(recommended.key), reason = text(recommended.reason), scope = text(recommended.scope).toUpperCase() || null;
  if (!key || !reason) faults.push("no `recommended` key and reason");
  else if (!keys.includes(key)) faults.push(`\`recommended\` names ${key}, which is none of its options`);
  if (scope !== null && !(SCOPES as readonly string[]).includes(scope)) faults.push(`\`recommended.scope\` is not ${SCOPES.join(" or ")}`);

  const views = (Array.isArray(value.views) ? value.views : []).map((one, at) => {
    const view = isObject(one) ? one : {};
    const lens = lensOf(text(view.lens).replace(/\s+/g, "-")), said = text(view.text);
    if (!(LENSES as readonly string[]).includes(lens)) faults.push(`view ${at + 1} names no lens (one of ${LENSES.join(", ")})`);
    if (!said) faults.push(`view ${at + 1} has no \`text\``);
    return { lens, text: said };
  });
  const viewsLead = text(value.viewsLead) || null;
  if (views.length && !viewsLead) faults.push("`views` with no `viewsLead`");

  let preview: DecisionCard["preview"] = null;
  if (isObject(value.preview)) {
    const today = typeof value.preview.today === "string" && value.preview.today.trim() ? value.preview.today : null, because = text(value.preview.reason);
    if (because) preview = { today, reason: because };
    else if (today) faults.push("`preview` with no `reason`");
  }
  if (!preview && options.some((one) => one.code !== null)) faults.push("options with code and no `preview.reason`");
  return faults.length ? { faults } : { title, words, card: { why, viewsLead, views, options, recommended: { key, reason, scope }, preview } };
}

/** Why a chosen key is not one the decision offers, or null. */
export function choiceFault(card: DecisionCard | null | undefined, choice: string): string | null {
  const keys = (card?.options ?? []).map((one) => one.key);
  if (!keys.length) return "it holds no options, so it takes no `--choice`: the answer is its `--words`";
  return keys.includes(choice) ? null : `\`${choice}\` is none of its options (${keys.join(", ")})`;
}

/** Whether a question's words offer a choice: they letter options, name them as options, or ask one thing or another. */
export const readsAsChoice = (words: string): boolean =>
  /(?:^|[\s(])A[).:]\s[\s\S]*[\s(]B[).:]\s/.test(words) || /\boptions?\s+(?:A|1|one)\b/i.test(words) || /\bor\b[^.?!]*\?/i.test(words);

/** The card as a person reads it in the terminal. */
export function cardLines(card: DecisionCard): string[] {
  const indented = (code: string): string[] => code.replace(/\n+$/, "").split("\n").map((line) => `       ${line}`);
  return [
    `  Why: ${card.why}`,
    ...(card.viewsLead ? [`  Views: ${card.viewsLead}`] : []),
    ...card.views.map((view) => `    ${view.lens}: ${view.text}`),
    "  Options:",
    ...card.options.flatMap((one) => [`    ${one.key} · ${one.title}${one.isLeaveIt ? " (leave it)" : ""}${one.key === card.recommended.key ? " · recommended" : ""}`,
      ...(one.does === one.title ? [] : [`       ${one.does}`]), `       Costs: ${one.costs}`, ...(one.code ? indented(one.code) : [])]),
    `  Recommended: ${card.recommended.key}, ${card.recommended.reason}`,
    ...(card.preview?.today ? ["  Today:", ...indented(card.preview.today)] : []),
    ...(card.preview ? [`  Preview: ${card.preview.reason}`] : []),
  ];
}
