// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § A suggestion is recorded the moment it is raised
//           RULE.DEVEX.WORKSPACE.486, a question is named Q<n> and a suggestion S<n>, with a capital letter, wherever a person reads it
//           RULE.DEVEX.WORKSPACE.488, a suggestion belongs to an arc, as a card does, and the arc's sheet cites it
//           RULE.DEVEX.WORKSPACE.491 and .492, a proposal starts from the construct that exists, and its views are fresh and on record; RULE.DEVEX.AGENT.168
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
// Input takes either case (`q28`, `Q28`, `036/Q28`); a stored id stays lowercase and everything printed or logged names the card with the capital.
//
//   spn-devex workstream decision raise <workstream>[/<arc>] --kind SUGGESTION "<title>" [--preview …] [--about CODE|FLOW|OTHER] [--file card.json]   raise the next one, against the arc it names
//   spn-devex workstream decision state set [<workstream>/]S<n> <state> [--words "…"] [--arc <arc>] [--changes-work] [--landed-in <doc>[#line]]   move it on; shaped or decided with --arc sets or moves its arc; parked with --changes-work marks that it changes how you work
//   spn-devex workstream decision edit [<workstream>/]S<n> [--title …] [--preview …]         change its title or its preview
//   spn-devex workstream decision land [<workstream>/]S<n> --in <doc>[#line]                  the line of the docs that took a decided suggestion
//   spn-devex workstream decision drop [<workstream>/]S<n> --words "…"                        the one verb that removes
//
// THIS FILE IS THE SUGGESTION KIND OF `decision` (RULE.DEVEX.WORKSPACE.791): `decision.ts` is the one command and calls the functions below for a
// SUGGESTION of an arc-shaped workstream. It is a helper (its name starts with `_`), so the entry never dispatches it. A suggestion is raised, shaped,
// decided, parked or dropped, and `state set` is the only way to move it; `drop` is `state set dropped` with the reason as `--words`.

import { basename } from "node:path";
import { FLAG, VALUE, UsageFault, readAddress, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PANELS_BLIND, raiseFaults, runningWorkFault } from "../../checks/questions.ts";
import { panelsVisible } from "../../checks/split-plan.ts";
import { precedentLines } from "../../lib/precedent.ts";
import { followUpArcOf, readArc, readJsonl, resolveRef, suggestionsFileOf, workspaceOf, writeJsonl } from "../../lib/workstream.ts";
import { ABOUT, RECORD_VERSION, SUGGESTION_ID, SUGGESTION_STATES, cardAbout, cardFaults, cardId, cardName, suggestionFaults, suggestionRaisedFaults, type Card, type Suggestion } from "../../lib/workstream-schema.ts";
import { arcNamed, typed, workstreamNamed } from "./_shared.ts";

/** The states `decision state set` moves a suggestion to: every state but the one a suggestion is raised in. */
const MOVES = SUGGESTION_STATES.filter((one) => one !== "raised");



/** The workstream a reference names, and the arc where it is `<workstream>/<arc>` (RULE.DEVEX.WORKSPACE.488); a suggestion raised against the workstream alone belongs to its `follow-ups` arc where it holds that folder, else to none. */
function placeOf(ref: string | undefined): { ws: string; arc: string | null } {
  if (ref && ref.includes("/")) {
    const { ws, arc } = arcNamed(ref);
    return { ws, arc };
  }
  const ws = workstreamNamed(ref);
  return { ws, arc: followUpArcOf(ws) };
}

/** The suggestion an address names (`S<n>` or `<workstream>/S<n>`), with its workstream's records. */
function locate(ref: string | undefined): { file: string; records: Suggestion[]; record: Suggestion; ws: string } {
  if (!ref) throw new UsageFault("needs a suggestion, as `S<n>` or `<workstream>/S<n>`.");
  const address = readAddress(cardId(ref));
  const { ws, id } = typed(() => resolveRef(address.workstream ? `${address.workstream}/${address.id}` : address.id, (folder, one) => readJsonl(suggestionsFileOf(folder)).some((line) => (line as Suggestion | undefined)?.id === one)));
  const file = suggestionsFileOf(ws);
  const records = readJsonl(file).filter((line): line is Suggestion => !!line && typeof line === "object");
  if (!SUGGESTION_ID.test(id)) throw new UsageFault(`reads \`${id}\` as no suggestion — a suggestion is \`S<n>\`.`);
  const record = records.find((one) => one.id === id);
  if (!record) throw new UsageFault(`finds no ${cardName(id)} in ${basename(ws)}.`);
  return { file, records, record, ws };
}

function save(file: string, records: Suggestion[], record: Suggestion): number {
  const faults = suggestionFaults(record, cardName(record.id));
  if (faults.length) throw new UsageFault(`${faults.join("; ")}.`);
  writeJsonl(file, records);
  console.log(`${cardName(record.id)} · ${record.state}`);
  return 0;
}

/** `decision raise <workstream>[/<arc>] --kind SUGGESTION "<title>"`: the next `S<n>`, raised. */
export function raiseSuggestion(args: string[]): number {
  const words = readWords(args, { preview: VALUE, file: VALUE, about: VALUE, kind: VALUE, template: FLAG });
  const [ref, given, ...more] = words.paths;
  // A suggestion MAY CARRY THE SAME CARD A QUESTION DOES (RULE.DEVEX.WORKSPACE.491); the title-only form stays for one raised without it.
  const cardFile = words.value("file");
  let card: (Card & { title?: string; preview?: unknown }) | null = null;
  if (cardFile) {
    try { card = JSON.parse(readFileSync(resolve(cardFile), "utf8")); } catch { throw new UsageFault(`reads no JSON at \`${cardFile}\`.`); }
  }
  const title = given ?? card?.title;
  if (!title?.trim() || more.length) throw new UsageFault("takes a workstream, or an arc as `<workstream>/<arc>`, and one title: `decision raise <workstream>[/<arc>] --kind SUGGESTION \"<title>\" [--preview …]`.");
  const place = placeOf(ref);
  const file = suggestionsFileOf(place.ws);
  const records = readJsonl(file).filter((line): line is Suggestion => !!line && typeof line === "object");
  const running = runningWorkFault(place.ws, title);
  if (running) throw new UsageFault(running);
  let kept: Card | null = null;
  // THE CHOICE A SUGGESTION SHOWS follows a card's shape (RULE.DEVEX.WORKSPACE.491): the lookup runs and prints what it finds before any refusal,
  // a suggestion about code needs its preview (the fragment of each option, or a link), and one that carries a card or names what it is about
  // needs its `settled` block. A title alone stays a thought, as it was.
  const about = words.value("about");
  if (about !== null && !(ABOUT as readonly string[]).includes(about)) throw new UsageFault(`takes \`--about\` as one of ${ABOUT.join(" · ")}: \`${about}\` is none.`);
  const found = precedentLines(workspaceOf(), [title, card?.what].filter(Boolean).join(" "), 5, !!card || about !== null);
  const shown = (): void => { for (const line of found) console.log(line); };
  const settled = card?.settled;
  const derived = card ? cardAbout({ about: about ?? card.about, nearest: card.nearest }) : about;
  if (card) {
    if (!place.arc || !ref?.includes("/")) throw new UsageFault("takes a card against an arc, `decision raise <workstream>/<arc> --kind SUGGESTION \"<title>\" --file card.json`: its fresh views are on record for that arc.");
    const { title: _title, ...rest } = card;
    if (typeof rest.preview === "string") delete rest.preview;
    const root = workspaceOf();
    const shape = cardFaults(rest);
    const raised = raiseFaults(place.ws, place.arc, rest, root);
    const unsettled = suggestionRaisedFaults({ settled });
    if (shape.length || raised.faults.length || unsettled.length) { shown(); throw new UsageFault(`refuses a card with a part missing: ${[...shape, ...raised.faults, ...unsettled].join("; ")}.`); }
    rest.signs = raised.signs;
    kept = rest;
    if (root && !panelsVisible(root) && rest.views.some((view) => view.made === "FRESH")) console.log(PANELS_BLIND);
  } else if (about !== null) {
    shown();
    throw new UsageFault(`refuses a suggestion about ${about} with no \`settled\` block: ${suggestionRaisedFaults({}, "it").join("; ")}.`);
  }
  // THE PREVIEW is the fragment of each option, a link to the page that shows it, or the card's option code set side by side.
  const optionCode = (card?.options ?? []).filter((option) => option.code?.trim()).map((option) => `${option.key}: ${option.code!.trim()}`).join("\n");
  const preview = words.value("preview") ?? (typeof card?.preview === "string" ? card.preview : optionCode || null);
  const next = Math.max(0, ...records.map((one) => Number(/^s(\d+)$/.exec(one.id)?.[1] ?? 0))) + 1;
  const record: Suggestion = { v: RECORD_VERSION, id: `s${next}`, title, state: "raised", preview, words: null, arc: place.arc, ...(derived && derived !== "OTHER" ? { about: derived } : {}), ...(settled ? { settled } : {}), ...(kept ? { card: kept } : {}) };
  records.push(record);
  const faults = suggestionFaults(record, cardName(record.id));
  if (faults.length) shown();
  const saved = save(file, records, record);
  if (!faults.length) shown();
  return saved;
}

/** `decision state set [<workstream>/]S<n> <state>`: move a suggestion on, or drop it with `--words`. */
export function stateSet(args: string[]): number {
  const words = readWords(args, { words: VALUE, arc: VALUE, "changes-work": FLAG, "landed-in": VALUE });
  const [ref, to, ...more] = words.paths;
  if (!ref || !to || more.length) throw new UsageFault(`takes a suggestion and a state: \`decision state set [<workstream>/]S<n> <${MOVES.join(" · ")}> [--words "…"]\`.`);
  if (!(MOVES as readonly string[]).includes(to)) throw new UsageFault(`reads \`${to}\` as no state to move to — one of ${MOVES.join(" · ")}. (A suggestion is raised by \`decision raise --kind SUGGESTION\`.)`);
  const { file, records, record, ws } = locate(ref);
  // `--arc` sets or moves the arc a suggestion belongs to (RULE.DEVEX.WORKSPACE.488), and goes with the moves that give an arc its plan.
  const arc = words.value("arc");
  if (arc !== null) {
    if (to !== "shaped" && to !== "decided") throw new UsageFault(`takes \`--arc\` only with \`shaped\` or \`decided\`: ${cardName(record.id)} moves to ${to}, and an arc takes up a suggestion it shapes or decides.`);
    const named = arcNamed(`${basename(ws)}/${arc}`);
    if (!readArc(named.ws, named.arc)) throw new UsageFault(`finds no arc ${arc} in ${basename(named.ws)}.`);
    record.arc = named.arc;
  }
  // PARKING TAKES THE MARK (035 Q34): `--changes-work` says the suggestion changes how the developer works, and the next window's start shows it until it is decided or dropped.
  if (words.given("changes-work")) {
    if (to !== "parked") throw new UsageFault(`takes \`--changes-work\` only with \`parked\`: ${cardName(record.id)} moves to ${to}, and the mark is what a parked suggestion carries to the next window's start.`);
    record.changesWork = true;
  }
  const landed = words.value("landed-in");
  if (landed !== null) {
    if (to !== "decided") throw new UsageFault(`takes \`--landed-in\` only with \`decided\`: ${cardName(record.id)} moves to ${to}, and only a decision names the line of the docs that took it.`);
    record.landedIn = landed.trim();
  }
  const said = words.value("words");
  if (to === "dropped" && !said?.trim()) throw new UsageFault("drops a suggestion with `--words \"…\"`, the reason in your words.");
  record.state = to as Suggestion["state"];
  if (said !== null) record.words = said;
  return save(file, records, record);
}

/** `decision land <workstream> S<n> --in <doc>[#line]`: record the document and line that took a decided suggestion (RULE.DEVEX.WORKSPACE.676). */
export function land(args: string[]): number {
  const words = readWords(args, { in: VALUE });
  const [ref, ...more] = words.paths;
  if (!ref || more.length) throw new UsageFault("takes one suggestion: `decision land [<workstream>/]S<n> --in <doc>[#line]`.");
  const where = words.value("in");
  if (!where || !where.trim()) throw new UsageFault("needs `--in <doc>[#line]`: the document, and the line, that states the decision.");
  const { file, records, record } = locate(ref);
  if (record.state !== "decided") throw new UsageFault(`records where a decision landed, and ${cardName(record.id)} is ${record.state}.`);
  record.landedIn = where.trim();
  return save(file, records, record);
}

/** `decision edit [<workstream>/]S<n> [--title …] [--preview …]`: a suggestion's title or preview, never its state. */
export function edit(args: string[]): number {
  const words = readWords(args, { title: VALUE, preview: VALUE });
  const [ref, ...more] = words.paths;
  if (!ref || more.length) throw new UsageFault("takes one suggestion: `decision edit [<workstream>/]S<n> [--title …] [--preview …]`.");
  const title = words.value("title");
  const preview = words.value("preview");
  if (title === null && preview === null) throw new UsageFault("changes its title or its preview: give `--title …`, `--preview …`, or both.");
  const { file, records, record } = locate(ref);
  if (title !== null) record.title = title;
  if (preview !== null) record.preview = preview;
  return save(file, records, record);
}

/** The suggestions of one workstream in one state, as the lines `decision list` prints. `open` is every suggestion not yet decided, parked or dropped. */
export function suggestionLines(ws: string, state: string): string[] {
  const found = readJsonl(suggestionsFileOf(ws)).filter((line): line is Suggestion => !!line && typeof line === "object")
    .filter((one) => state === "all" || one.state === state || (state === "open" && (one.state === "raised" || one.state === "shaped")));
  return [`${basename(ws)} · ${found.length} ${state === "all" ? "" : `${state} `}suggestion(s)`,
    ...found.map((one) => `  ${cardName(one.id)} · ${one.arc ?? "no arc"} · ${one.title}${state === "all" || state === "open" ? ` · ${one.state}` : ""}`)];
}
