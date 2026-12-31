// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Command grammar
//           RULE.DEVEX.WORKSPACE.791, one `workstream decision` command with two kinds, QUESTION and SUGGESTION, whatever the workstream's age
//           RULE.DEVEX.WORKSPACE.792, a card is raised from a template and one refusal names every missing part
//           RULE.DEVEX.WORKSPACE.790, a name ends in an action, `drop --words` is the one removing verb, and `state set` the one way to change a state
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// THE ONE COMMAND A CARD LIVES UNDER. A card is a QUESTION (open, answered or dropped) or a SUGGESTION (raised, shaped, decided, parked or dropped), and the
// verbs are the same for both and for every workstream: an arc-shaped one keeps its cards in `questions.jsonl` and `suggestions.jsonl` (the helpers
// `_question.ts` and `_suggestion.ts` write them), a workstream of records keeps them as decisions of the `spn-workstreams` dataset (`WORKSTREAMS_DECISION`,
// written below through the dataset command: OPEN until its decider answers it, then ANSWERED, or PARKED or DROPPED). The
// address names which: `Q<n>` and `S<n>` (with `<workstream>/` before them) are the arc-shaped records, and a decision id, a digit string, is the dataset's.
//
//   spn-devex workstream decision raise <workstream>[/<arc>] --kind QUESTION|SUGGESTION --file <card.json> | --template | --words "…"
//   spn-devex workstream decision add <workstream>[/<arc>] --kind QUESTION --answered --words "…" --binds Q<n>      what you told, a question recorded already answered
//   spn-devex workstream decision add <workstream>[/<arc>] --file <file>                                            several at once: lines `quote | binds`
//   spn-devex workstream decision answer <Q<n>> --key A --words "…" [--entries E7,E9]
//   spn-devex workstream decision answer <decision-id> --words "…" [--choice A] [--written-in <page-id>,…]           a decision of the dataset, by the key of an option of its card
//   spn-devex workstream decision drop <Q<n>|S<n>|decision-id> --words "…" [--by <new>]                              the one verb that removes
//   spn-devex workstream decision state set <S<n>|decision-id> shaped|decided|parked|dropped [--words "…"]
//   spn-devex workstream decision reach <decision-id>                     the orders of the dataset a decision reaches; a verb that replaces an answer prints it too
//   spn-devex workstream decision land <decision-id> --in <page-id>,…      the pages an answer of the dataset is written into; the workstream's own id is its Overview
//   spn-devex workstream decision land <Q<n>|S<n>> --in <doc>[#line]      cite · show · brief · edit · list
//   spn-devex workstream decision write <workstream>/<arc> --said "…" --because rule|book|code|purpose --ref <file[:line]> --reverse "…"
//   spn-devex workstream decision list <workstream>/<arc> --calls
//
// An engineering call with a clear recommendation is the agent's: it decides it, logs it with `write` with what settles it and the one line that
// reverses it, and reports it to the developer in one line. `status` counts the calls, so each is reported and reversible.

import { existsSync, readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { type Action, FLAG, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { arcIdsOf, findWorkstream, logEvent, logLinesOf, workspaceOf, workstreamsOf } from "../../lib/workstream.ts";
import { linesFault } from "../../checks/workstream-shape.ts";
import { BECAUSE, DECIDED_KIND, type LogLine } from "../../lib/workstream-schema.ts";
import { windowWorkstreams } from "../../lib/window.ts";
import { isBranchFault } from "../../lib/record-branch.ts";
import { arcNamed } from "./_shared.ts";
import { runningWorkFault } from "../../checks/questions.ts";
import { DECISION_KINDS, all, deciderFault, listFrom, must, nextId, oneOf, parseTold, read, save, workstreamOf, writer, datasetFault, recordsHere, outsideFault, lensesOwed, decisionId, decisionIdsFrom, decisionName } from "../../lib/workstream-records.ts";
import { type DecisionCard, RECORD_CARD_TEMPLATE, cardLines, choiceFault, readsAsChoice, recordCardFrom } from "../../lib/decision-card.ts";
import { contextFrom } from "../../lib/window.ts";
import { reachLines, replacedLines } from "../../lib/decision-reach.ts";
import { LIST_STATES, addAnswered, brief as briefQuestion, cite as citeQuestion, land as landQuestion, questionLines, raise as raiseQuestion, settle, show as showQuestion, recordNamed } from "./_question.ts";
import { edit as editSuggestion, land as landSuggestion, raiseSuggestion, stateSet as stateSetSuggestion, suggestionLines, locate } from "./_suggestion.ts";
import { ARC_ID, SUGGESTION_STATES } from "../../lib/workstream-schema.ts";

export const describe = "a card of a workstream, a QUESTION or a SUGGESTION, from raised to answered, decided or dropped; and an engineering call the agent decided, logged with what settles it";

/** The calls the agent decided on one arc or on every arc of a workstream, in the order they were logged. */
export function decisionsOf(ws: string, arc: string | null = null): LogLine[] {
  return (arc ? [arc] : arcIdsOf(ws)).flatMap((one) => (logLinesOf(ws, one) as LogLine[]).filter((line) => line?.kind === DECIDED_KIND));
}

// ---------------------------------------------------------------------------- the agent's own calls

function write(args: string[]): number {
  const words = readWords(args, { said: VALUE, because: BECAUSE, ref: VALUE, reverse: VALUE });
  if (words.paths.length !== 1) throw new UsageFault("takes one arc: `decision write <workstream>/<arc> --said \"…\" --because rule|book|code|purpose --ref <file[:line]> --reverse \"…\"`.");
  const { ws, arc } = arcNamed(words.paths[0]);
  const said = words.value("said");
  const because = words.value("because");
  const ref = words.value("ref");
  const reverse = words.value("reverse");
  if (!said?.trim() || !because || !ref?.trim() || !reverse?.trim()) throw new UsageFault("needs `--said`, `--because`, `--ref` and `--reverse`: the call, what settles it, the file or rule, and the one line that reverses it.");
  logEvent(ws, arc, DECIDED_KIND, null, said, { because, ref, reverse });
  console.log(`logged · decided by the agent · report it in one line: ${said} (reverse: ${reverse})`);
  return 0;
}

function calls(words: ReturnType<typeof readWords>): number {
  if (words.paths.length !== 1) throw new UsageFault("takes one arc with `--calls`: `decision list <workstream>/<arc> --calls [--json]`.");
  const { ws, arc } = arcNamed(words.paths[0]);
  const found = decisionsOf(ws, arc);
  if (words.given("json")) { console.log(JSON.stringify(found, null, 2)); return 0; }
  if (!found.length) console.log("no call decided by the agent");
  for (const line of found) console.log(`${line.at} · ${String(line.note)} · because ${String(line.because)} (${String(line.ref)}) · reverse: ${String(line.reverse)}`);
  return 0;
}

// ---------------------------------------------------------------------------- which shape a name belongs to

/** The kind of card an address names. `Q<n>` and `S<n>` (with or without `<workstream>/`) are an arc-shaped card where one answers to the name; where none does and the
 * dataset holds decision <n>, they are that decision, the form every message shows it in. Anything else is a decision id of the dataset. */
function addressKind(ref: string | undefined): "Q" | "S" | "D" {
  const id = (ref ?? "").slice((ref ?? "").lastIndexOf("/") + 1);
  const kind = /^[Qq]\d+$/.test(id) ? "Q" : /^[Ss]\d+$/.test(id) ? "S" : "D";
  if (kind === "D" || id !== ref) return kind;
  return !arcCardNamed(ref, kind) && datasetHolds(ref) ? "D" : kind;
}

function datasetHolds(ref: string): boolean {
  // A refusal to change branch is said, never read as a decision nobody holds.
  try { return !!read<any>(writer().records, "decision", decisionId(ref)); } catch (thrown) { if (isBranchFault(thrown)) throw thrown; return false; }
}

function arcCardNamed(ref: string, kind: "Q" | "S"): boolean {
  try { return !!(kind === "Q" ? recordNamed(ref).record : locate(ref).record); } catch { return false; }
}

/** The folder of an arc-shaped workstream a name gives, or null: a workstream of records has no `arcs/` folder. */
function arcShapedFolder(ref: string | undefined): string | null {
  if (!ref) return null;
  const folder = findWorkstream(ref.split("/")[0], workspaceOf());
  return folder !== null && existsSync(join(folder, "arcs")) ? folder : null;
}

/** Whether a name is a workstream of records: no arc-shaped folder answers to it, and it is no arc (`N001`) or `<workstream>/<arc>` either. */
const isRecordWorkstream = (ref: string | undefined): ref is string => ref !== undefined && !ref.includes("/") && !ARC_ID.test(ref) && arcShapedFolder(ref) === null;

const KINDS = ["QUESTION", "SUGGESTION"] as const;

/** The kind of a card asked for: `--kind`, which a card raised or added must name. */
function kindOf(value: string | null, fallback: string | null = null): (typeof KINDS)[number] {
  const given = value ?? fallback;
  if (given === null) throw new UsageFault("needs `--kind QUESTION` or `--kind SUGGESTION`: the two kinds a card has.");
  return oneOf(given, KINDS, "a kind") as (typeof KINDS)[number];
}

// ---------------------------------------------------------------------------- a workstream of records

const ownerOf = (records: string, workstream: string): string | null => workstreamOf(records, workstream)?.owner ?? null;

/** A decision as the contract holds it; its id is the next of the dataset's decisions, which questions, suggestions and directions share. */
export const decisionRecord = (records: string, login: string, workstream: string, over: Record<string, unknown>): any => ({
  id: nextId(records, "decision"), isActive: true, workstreamId: workstream, kind: "QUESTION", status: "OPEN", title: "", words: "", answer: null, decider: null,
  raisedBy: login, deliverableIds: [], raisedAt: new Date().toISOString(), decidedAt: null, ...over,
});

/** A card file for a workstream of records: its title, its words and its card, or one refusal naming every part it is missing (RULE.DEVEX.WORKSPACE.792). */
function cardOf(file: string): { title: string; words: string; card: DecisionCard | null } {
  let value: unknown;
  try { value = JSON.parse(readFileSync(resolve(file), "utf8")); } catch { throw new UsageFault(`reads no JSON at \`${file}\`.`); }
  const read = recordCardFrom(value);
  if ("faults" in read) throw new UsageFault(`refuses the card in \`${file}\`: ${read.faults.join("; ")}. \`decision raise <workstream> --template\` prints a complete one.`);
  return read;
}

/** The pages an answer is written into, refusing one that is not the workstream's own: a page's id, or the workstream's own id for its Overview. */
function pagesNamed(records: string, workstream: string, value: string | null): string[] {
  const pages = [...new Set(listFrom(value))];
  for (const page of pages) if (page !== workstream && read<any>(records, "page", page)?.workstreamId !== workstream) throw new UsageFault(`finds no page \`${page}\` on workstream ${workstream}: name a page by its id, or ${workstream} for the Overview.`);
  return pages;
}

/** THE ORDERS A REPLACED ANSWER REACHES, said by the command that replaces it, so they are not forgotten (RULE.DEVEX.WORKSPACE.459). It holds none of them. */
const sayReach = (records: string, replaced: readonly string[]): void => { for (const line of replacedLines(records, replaced)) console.log(line); };

/** `decision reach`: the orders that carry a decision and those that wait on them, each with its state and why. */
function reach(args: string[]): number {
  const words = readWords(args, {});
  const [ref] = words.paths;
  if (words.paths.length !== 1) throw new UsageFault("takes one decision: `decision reach <decision-id>`.");
  if (addressKind(ref) !== "D") throw new UsageFault("reads a decision of the dataset; what an arc's change reaches is `workstream sheet reach`.");
  const { records } = writer(), id = decisionId(ref);
  if (!read<any>(records, "decision", id)) throw new UsageFault("needs the id of a decision of the dataset.");
  for (const line of reachLines(records, id)) console.log(line);
  return 0;
}

function raiseRecord(args: string[]): number {
  const words = readWords(args, { kind: VALUE, title: VALUE, words: VALUE, file: VALUE, deliverable: VALUE, decider: VALUE, "raised-by": VALUE, replaces: VALUE, template: FLAG });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const card = words.value("file") ? cardOf(words.value("file")!) : { title: words.value("title")?.trim() ?? "", words: words.value("words")?.trim() ?? "", card: null };
  if (!card.title || !card.words) throw new UsageFault("needs `--title` and `--words`, or `--file <card.json>`: what the decision is called and the words it is raised in.");
  const { root, records, login } = writer();
  const retired = linesFault("decision", { title: card.title, words: card.words });
  if (retired) throw new UsageFault(retired);
  if (!words.value("kind")) throw new UsageFault(`needs \`--kind\`: ${DECISION_KINDS.join(", ")}.`);
  const kind = oneOf(words.value("kind"), DECISION_KINDS, "a kind");
  const deliverables = listFrom(words.value("deliverable"));
  const missing = datasetFault(records, workstream) ?? outsideFault(records, workstream, "deliverable", deliverables);
  if (missing) throw new UsageFault(missing);
  const raisedBy = words.value("raised-by");
  // A card raised by command is the agent's unless it is named as the person's own: what a person tells is recorded as answered (`add --answered`).
  if (raisedBy !== null && raisedBy !== "agent" && raisedBy !== login) throw new UsageFault(`\`--raised-by\` is \`agent\`, the default, or \`${login}\` where the person raised it in their own words.`);
  const replaces = decisionIdsFrom(words.value("replaces"));
  const outside = outsideFault(records, workstream, "decision", replaces);
  if (outside) throw new UsageFault(outside);
  // NO CARD ABOUT HOW THE WORK RUNS (RULE.DEVEX.WORKSPACE.468), unless an order of the workstream changes the agent in the builder's workspace.
  const running = runningWorkFault(workstream, card.title, card.card?.options.map((option) => option.does) ?? [], root);
  if (running) { console.error(running); return 1; }
  // AN IDEA OF THE AGENT'S IS ASKED ONCE (RULE.DEVEX.WORKSPACE.824): one already asked on this workstream, whatever became of it, is not raised again.
  const plain = (text: unknown): string => String(text ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const asked = kind === "SUGGESTION" && (raisedBy ?? "agent") === "agent" && !replaces.length
    ? all<any>(records, "decision").find((one) => one.workstreamId === workstream && one.kind === "SUGGESTION" && one.raisedBy === "agent" && (plain(one.title) === plain(card.title) || plain(one.words) === plain(card.words))) : undefined;
  if (asked) throw new UsageFault(`${decisionName(asked)} already asked this and is ${asked.status}; an idea of the agent's is asked once, and one not taken up is gone (rule 824).`);
  const one = decisionRecord(records, login, workstream, { kind, title: card.title, words: card.words, deliverableIds: deliverables, decider: words.value("decider"), raisedBy: raisedBy ?? "agent", ...(card.card ? { card: card.card } : {}), ...(replaces.length ? { replacesIds: replaces } : {}) });
  save(records, "decision", one, login, "raise", { workstream });
  console.log(`ok · ${kind[0]}${one.id} · ${kind} OPEN`);
  if (card.card) for (const line of cardLines(card.card)) console.log(line);
  else if (kind === "QUESTION" && readsAsChoice(card.words)) console.log("Note: its words offer a choice and it holds no options, so its page shows no costs and no recommendation. Drop it and raise it with `--file <card.json>` (`--template` prints one).");
  sayReach(records, replaces);
  return 0;
}

function addRecords(workstream: string, told: readonly { words: string; binds: string | null }[], replaces: string[] = []): number {
  const { records, login } = writer();
  const missing = datasetFault(records, workstream) ?? outsideFault(records, workstream, "decision", replaces);
  if (missing) throw new UsageFault(missing);
  const made: string[] = [];
  for (const one of told) {
    // WHAT YOU TOLD IS ITS OWN ANSWER: the quote is the decision's title, its words and its answer, and what it binds stays on its event line.
    const at = new Date().toISOString();
    const record = decisionRecord(records, login, workstream, { kind: "QUESTION", status: "ANSWERED", title: one.words, words: one.words, answer: one.words, decider: login, decidedAt: at, ...(replaces.length ? { replacesIds: replaces } : {}) });
    save(records, "decision", record, login, "told, recorded answered", { workstream, ...(one.binds ? { binds: one.binds } : {}) });
    made.push(`Q${record.id}`);
  }
  console.log(`ok · ${made.length} told decision(s) recorded as questions already answered: ${made.join(", ")}`);
  sayReach(records, replaces);
  return 0;
}

/** The decision a record id names, with the writer's own login, refusing a person who is not its decider. */
function decisionNamed(ref: string | undefined): { records: string; login: string; one: any } {
  const { records, login } = writer();
  const one = read<any>(records, "decision", decisionId(ref ?? ""));
  if (!one) throw new UsageFault("needs the id of a decision of the dataset, or `Q<n>` or `S<n>` of an arc-shaped workstream.");
  const fault = deciderFault(one, ownerOf(records, one.workstreamId), login);
  if (fault) throw new UsageFault(fault);
  return { records, login, one };
}

/** A decision that replaces another says so on itself; the replaced one keeps its own answer and stays in the records. */
const replacing = (records: string, login: string, next: any, old: string): void =>
  save(records, "decision", { ...next, replacesIds: [...new Set([...(next.replacesIds ?? []), old])] }, login, "replaces", { old });

function moveRecord(to: "ANSWERED" | "PARKED" | "DROPPED", ref: string | undefined, said: string | null, by: string | null = null, choice: string | null = null, changesWork = false, writtenIn: string | null = null, deliverable: string | null = null): number {
  if (!said?.trim()) throw new UsageFault(`needs \`--words "…"\`: ${to === "ANSWERED" ? "the answer, in the decider's words" : "the reason, in your words"}.`);
  if (by && ref) {
    const who = writer(), old = read<any>(who.records, "decision", decisionId(ref)), next = read<any>(who.records, "decision", decisionId(by));
    if (old?.status === "ANSWERED") {
      if (!next) throw new UsageFault(`finds no decision \`${by}\` for \`--by\`: it names the decision that replaces this one, of the dataset.`);
      const decides = old.decider ?? ownerOf(who.records, old.workstreamId);
      if (decides !== null && decides !== who.login) throw new UsageFault(`${decisionName(old)} is ${decides}'s to decide, not ${who.login}'s.`);
      replacing(who.records, who.login, next, old.id);
      console.log(`ok · ${decisionName(next)} replaces ${decisionName(old)}; ${decisionName(old)} keeps its answer and owes no work`);
      sayReach(who.records, [old.id]);
      return 0;
    }
  }
  const { records, login, one } = decisionNamed(ref);
  // A DECISION ABOUT A DELIVERABLE IS ANSWERED ONLY WITH ITS LENSES' FINDINGS RECORDED (RULE.DEVEX.AGENT.242).
  const owed = to === "ANSWERED" ? lensesOwed(records, one.id) : [];
  if (owed.length) throw new UsageFault(`answers ${decisionName(one)} only once its lenses have read it; still owed: ${owed.join(", ")}. Record each with \`workstream finding add ${decisionName(one)} --lens <lens> --words "…"\`.`);
  // A CHOICE IS THE KEY OF AN OPTION THE CARD HOLDS, so its page can mark the one chosen.
  const unoffered = choice ? choiceFault(one.card, choice) : null;
  if (unoffered) throw new UsageFault(`answers ${decisionName(one)} with no such option: ${unoffered}.`);
  const pages = pagesNamed(records, one.workstreamId, writtenIn);
  const touched = [...new Set([...(one.deliverableIds ?? []), ...listFrom(deliverable)])];
  const outside = outsideFault(records, one.workstreamId, "deliverable", listFrom(deliverable));
  if (outside) throw new UsageFault(outside);
  // A decision that replaces this one must exist before anything is written.
  const next = by ? read<any>(records, "decision", decisionId(by)) : null;
  if (by && !next) throw new UsageFault(`finds no decision \`${by}\` for \`--by\`: it names the decision that replaces this one, of the dataset.`);
  // A decision still open that another replaces is taken out of use; the one that replaces it says so.
  save(records, "decision", { ...one, status: to, answer: said.trim(), decidedAt: new Date().toISOString(), ...(by ? { isActive: false } : {}), ...(choice ? { choice } : {}), ...(pages.length ? { writtenInIds: pages } : {}), ...(deliverable ? { deliverableIds: touched } : {}) }, login, by ? "superseded" : to.toLowerCase(), { ...(by ? { by } : {}), ...(changesWork ? { changesWork: true } : {}) });
  if (next) replacing(records, login, next, one.id);
  // THE WORK CONTEXT IS THE ANSWER (RULE.DEVEX.AGENT.213): what the window does next rests on the card it answered.
  if (to === "ANSWERED") contextFrom({ purpose: String(one.title || one.words).slice(0, 200), anchors: [`decision ${decisionName(one)}`, said.trim().slice(0, 160)], scope: [], source: "card" });
  console.log(`ok · ${decisionName(one)} is ${to}${next ? ` · superseded by ${decisionName(next)}` : ""}`);
  if (choice) console.log(`  chosen: ${choice} · ${one.card.options.find((option: { key: string }) => option.key === choice).title}`);
  // PARKING ASKS WHICH PART OF THE WORK IT TOUCHES: Deferred lists a parked suggestion under the domain of its deliverables.
  if (to === "PARKED" && !touched.length) console.log("Note: it names no deliverable, so the Overview's Deferred lists it under Other. Park it with `--deliverable <id>,…` where a part of the work is what it touches.");
  if (to === "ANSWERED") sayReach(records, one.replacesIds ?? []);
  return 0;
}

/** The pages an answered decision of the dataset is written into. The release it rides is read from the change opened from it, never told here. */
function landRecord(ref: string | undefined, pages: string | null): number {
  if (!listFrom(pages).length) throw new UsageFault(`needs \`--in <page-id>,…\`: the pages of the workstream the answer${ref ? ` of ${ref}` : ""} is written into, its own id for the Overview. A decision rides the change opened from it (\`change open --decision\`) and the release that ships that change.`);
  const { records, login } = writer();
  const one = read<any>(records, "decision", decisionId(ref ?? ""));
  if (!one) throw new UsageFault("needs the id of a decision of the dataset.");
  if (one.status !== "ANSWERED") throw new UsageFault(`${decisionName(one)} is ${one.status}; only an ANSWERED decision is written into a page.`);
  const writtenInIds = [...new Set([...(one.writtenInIds ?? []), ...pagesNamed(records, one.workstreamId, pages)])];
  save(records, "decision", { ...one, writtenInIds }, login, "written in", { pages: writtenInIds.join(",") });
  console.log(`ok · ${decisionName(one)} is written into ${writtenInIds.map((page) => (page === one.workstreamId ? "the Overview" : `page ${page}`)).join(", ")}`);
  return 0;
}

/** `decision list` for a workstream of records: its decisions, one line each. */
function recordLines(workstream: string, kind: string | null, state: string): string[] {
  const dir = workspaceOf();
  const records = dir ? recordsHere(dir) : null;
  if (!records) return [];
  const status: Record<string, string> = { open: "OPEN", answered: "ANSWERED", decided: "ANSWERED", parked: "PARKED", dropped: "DROPPED" };
  const found = all<any>(records, "decision").filter((one) => one.workstreamId === workstream && (!kind || one.kind === kind) && (state === "all" || one.status === status[state]));
  return [`${workstream} · ${found.length} ${state === "all" ? "" : `${state} `}decision(s)`,
    ...found.map((one) => `  ${String(one.kind)[0]}${one.id} · ${one.kind} · ${one.status} · ${String(one.title || one.words).slice(0, 100)}`)];
}

// ---------------------------------------------------------------------------- the verbs

/** The lines of a file of told decisions: `quote | binds`. */
/** `decision no-work`: an answered decision that needs no change says why on its record, so it leaves the list (RULE.DEVEX.WORKSPACE.814). */
function noWork(args: string[]): number {
  const words = readWords(args, { reason: VALUE });
  const reason = words.value("reason")?.trim();
  if (!reason || reason.split(/\s+/).length < 3) throw new UsageFault("needs `--reason`: one line that says why it needs no work.");
  // An answered decision is no longer anyone's to answer, so `decisionNamed` refuses it: who may say this is read here.
  const { records, login } = writer();
  const one = read<any>(records, "decision", decisionId(words.paths[0] ?? ""));
  if (!one) throw new UsageFault("needs the id of a decision of the dataset.");
  if (one.status !== "ANSWERED") throw new UsageFault(`${decisionName(one)} is ${one.status}; only an ANSWERED decision is said to need no work.`);
  const decides = one.decider ?? ownerOf(records, one.workstreamId);
  if (decides !== null && decides !== login) throw new UsageFault(`${decisionName(one)} is ${decides}'s to decide, not ${login}'s.`);
  save(records, "decision", { ...one, noWork: reason }, login, "no work", { reason });
  console.log(`ok · ${decisionName(one)} needs no work: ${reason}`);
  return 0;
}

const toldFrom = (file: string): { words: string; binds: string | null }[] => must(parseTold(readFileSync(resolve(file), "utf8")));

function raise(args: string[]): number {
  const words = readWords(args, { kind: VALUE, file: VALUE, template: FLAG, words: VALUE, title: VALUE, preview: VALUE, about: VALUE, deliverable: VALUE, decider: VALUE, "raised-by": VALUE, replaces: VALUE });
  const [ref] = words.paths;
  if (words.given("template") && isRecordWorkstream(ref)) { console.log(JSON.stringify(RECORD_CARD_TEMPLATE, null, 2)); return 0; }
  if (words.given("template")) return raiseQuestion(args);
  if (isRecordWorkstream(ref)) return raiseRecord(args);
  const kind = kindOf(words.value("kind"));
  return kind === "QUESTION" ? raiseQuestion(args) : raiseSuggestion(args);
}

function add(args: string[]): number {
  const words = readWords(args, { kind: VALUE, answered: FLAG, words: VALUE, binds: VALUE, file: VALUE, replaces: VALUE });
  const [ref, ...more] = words.paths;
  if (!ref || more.length) throw new UsageFault("takes one workstream: `decision add <workstream>[/<arc>] --kind QUESTION --answered --words \"…\" --binds Q<n>`, or `--file <file>` for lines `quote | binds`.");
  const file = words.value("file");
  const told = file ? toldFrom(file) : [{ words: words.value("words")?.trim() ?? "", binds: words.value("binds") }];
  if (!file) {
    if (kindOf(words.value("kind"), "QUESTION") !== "QUESTION" || !words.given("answered"))
      throw new UsageFault("adds what you told, a question recorded already answered: `--kind QUESTION --answered --words \"…\" [--binds Q<n>]`. A card to be answered is raised, with `decision raise`.");
    if (!told[0].words) throw new UsageFault("needs `--words \"…\"`: the developer's words, quoted.");
  }
  return isRecordWorkstream(ref) ? addRecords(ref, told, decisionIdsFrom(words.value("replaces"))) : addAnswered(ref, told);
}

function answer(args: string[]): number {
  const words = readWords(args, { key: VALUE, words: VALUE, entries: VALUE, choice: VALUE, "written-in": VALUE });
  const [ref] = words.paths;
  return addressKind(ref) === "Q" ? settle(args, "answered") : addressKind(ref) === "D" ? moveRecord("ANSWERED", ref, words.value("words"), null, words.value("choice")?.trim() || null, false, words.value("written-in")) : refuse("answer", "a question, `Q<n>`; a suggestion is moved with `decision state set`");
}

function drop(args: string[]): number {
  const words = readWords(args, { words: VALUE, by: VALUE });
  const [ref] = words.paths;
  const kind = addressKind(ref);
  if (kind === "Q") return settle(args, "dropped");
  if (kind === "S") return stateSetSuggestion([...words.paths, "dropped", ...(words.value("words") !== null ? ["--words", words.value("words")!] : [])]);
  return moveRecord("DROPPED", ref, words.value("words"), words.value("by"));
}

function stateSet(args: string[]): number {
  const words = readWords(args, { words: VALUE, arc: VALUE, "changes-work": FLAG, deliverable: VALUE });
  const [ref, to] = words.paths;
  const kind = addressKind(ref);
  if (kind === "Q") throw new UsageFault("moves a suggestion or a decision of the dataset: a question is answered with `decision answer` and dropped with `decision drop`.");
  if (kind === "S") return stateSetSuggestion(args);
  const moves: Record<string, "ANSWERED" | "PARKED" | "DROPPED"> = { decided: "ANSWERED", answered: "ANSWERED", parked: "PARKED", dropped: "DROPPED" };
  if (!to || !Object.hasOwn(moves, to)) throw new UsageFault(`moves a decision of the dataset to one of ${Object.keys(moves).join(" · ")}.`);
  // PARKING TAKES THE MARK HERE TOO (RULE.DEVEX.WORKSPACE.503): the record holds no member for it, so it stands on the event that parked the decision.
  if (words.given("changes-work") && moves[to] !== "PARKED") throw new UsageFault("takes `--changes-work` only with `parked`.");
  if (words.given("deliverable") && moves[to] !== "PARKED") throw new UsageFault("takes `--deliverable` only with `parked`: the part of the work a parked suggestion touches.");
  return moveRecord(moves[to], ref, words.value("words"), null, null, words.given("changes-work"), null, words.value("deliverable"));
}

function land(args: string[]): number {
  const words = readWords(args, { in: VALUE });
  const [ref] = words.paths;
  const kind = addressKind(ref);
  return kind === "Q" ? landQuestion(args) : kind === "S" ? landSuggestion(args) : landRecord(ref, words.value("in"));
}

function refuse(verb: string, what: string): number {
  throw new UsageFault(`\`decision ${verb}\` takes ${what}.`);
}

/** A verb of the arc-shaped records only: a card on an arc's page. */
const ofQuestion = (verb: string, run: (args: string[]) => number) => (args: string[]): number => {
  const [ref] = readWords(args, { in: VALUE, entries: VALUE }).paths;
  if (addressKind(ref) !== "Q") return refuse(verb, "a question of an arc-shaped workstream, `Q<n>`");
  return run(args);
};

function edit(args: string[]): number {
  const [ref] = readWords(args, { title: VALUE, preview: VALUE }).paths;
  if (addressKind(ref) !== "S") return refuse("edit", "a suggestion of an arc-shaped workstream, `S<n>`");
  return editSuggestion(args);
}

/** The workstreams `list` reads: the one named, else the ones this window owns, else (with `--every`) every open and backlog one. */
function foldersOf(words: ReturnType<typeof readWords>): string[] | null {
  const root = workspaceOf();
  const every = words.given("every");
  if (every && words.paths.length) throw new UsageFault("takes a workstream or `--every`, never both.");
  if (words.paths.length) return [words.paths[0].split("/")[0]];
  if (!root) throw new UsageFault("finds no workspace here, so it has no workstream to read — name one.");
  if (every) return workstreamsOf(root).map((ws) => basename(ws));
  const session = (process.env.CLAUDE_CODE_SESSION_ID ?? "").trim() || undefined;
  const owned = windowWorkstreams(root, session);
  return owned.length ? owned : null;
}

function list(args: string[]): number {
  const words = readWords(args, { kind: VALUE, state: [...new Set([...LIST_STATES, ...SUGGESTION_STATES, "all"])], every: FLAG, calls: FLAG, json: FLAG });
  if (words.given("calls")) return calls(words);
  if (words.paths.length > 1) throw new UsageFault("takes one workstream at most.");
  const kind = words.value("kind") === null ? null : kindOf(words.value("kind"));
  const state = words.value("state") ?? "open";
  const named = foldersOf(words);
  if (named === null) {
    console.log("this window owns no open workstream, so no cards are listed: name a workstream, or pass --every to read every open and backlog one");
    return 0;
  }
  for (const name of named) {
    const folder = arcShapedFolder(name);
    if (folder === null) {
      const lines = recordLines(name, kind, state);
      if (!lines.length) throw new UsageFault(`finds no workstream \`${name}\`.`);
      for (const line of lines) console.log(line);
      continue;
    }
    // A STATE BELONGS TO A KIND: `answered` and `dropped` are a question's, `shaped`, `decided` and `parked` a suggestion's, and `all` and `open` both.
    if (kind !== "SUGGESTION" && (LIST_STATES as readonly string[]).includes(state)) for (const line of questionLines(folder, state)) console.log(line);
    if (kind !== "QUESTION" && (state === "all" || state === "open" || (SUGGESTION_STATES as readonly string[]).includes(state))) for (const line of suggestionLines(folder, state)) console.log(line);
  }
  return 0;
}

export const actions: Record<string, Action> = {
  raise: { describe: "raise a QUESTION or a SUGGESTION: on a workstream of records an OPEN decision, whose options, views and recommendation stand on its card and are drawn under the site's Questions; on an arc the next number, the record and the card in the approach page's Open, --template prints a complete card for the shape of the workstream named", usage: "<workstream>/<arc> --kind QUESTION|SUGGESTION --file card.json | --template   (a suggestion: \"<title>\" [--preview …] [--about CODE|FLOW|OTHER]; a workstream of records: <workstream> --kind QUESTION|SUGGESTION --file <card.json> | --title \"…\" --words \"…\" [--deliverable <id>,…] [--decider <login>] [--raised-by agent|<your login>] [--replaces <decision-id>,…])", run: raise },
  add: { describe: "record what you told as a question already answered, the words quoted and what they bind", usage: "<workstream>[/<arc>] --kind QUESTION --answered --words \"…\" --binds Q<n> | --file <file> (lines `quote | binds`)", run: add },
  answer: { describe: "answer a question in your words; it leaves every Open and the site's Questions; on an arc with --entries, folded into the What, cited, and the go written again; on a workstream of records with the option chosen and the pages it is written into", usage: "Q<n> --key <option> --words \"…\" [--entries E7,E9] | <decision-id> --words \"…\" [--choice <option key>] [--written-in <page-id>,…]", run: answer },
  "no-work": { describe: "say why an answered decision of the dataset needs no work, so it leaves the list", usage: "<decision-id> --reason <one line>", run: noWork },
  drop: { describe: "drop a card with your words, the one verb that removes; it leaves every Open", usage: "<Q<n>|S<n>|decision-id> --words \"…\" [--by <new-decision-id>]", run: drop },
  "state set": { describe: "move a suggestion or a decision of the dataset on: shaped, decided, parked or dropped, with the words beside the move; one parked names the deliverables it touches, which place it in Deferred", usage: "<S<n>|decision-id> shaped|decided|parked|dropped [--words \"…\"] [--arc <arc>] [--changes-work] [--deliverable <id>,…]", run: stateSet },
  reach: { describe: "list the orders a decision of the dataset reaches: those with a step that carries it or one it replaces, and those that wait on them, each with its state and why; a landed one needs a new order; an order whose change rests on it while no step names it is listed as one to read; holds nothing (`go hold --decision` does)", usage: "<decision-id>", run: reach },
  land: { describe: "record the document and line that took an answered question or a decided suggestion of an arc-shaped workstream (RULE.DEVEX.WORKSPACE.676), or the pages an answered decision of the dataset is written into, the workstream's own id for its Overview", usage: "<Q<n>|S<n>> --in <doc>[#line] | <decision-id> --in <page-id>,…", run: land },
  cite: { describe: "cite an answered question in entries of its arc's sheet, or record with none that it changes no repository file; the go written again", usage: "Q<n> --entries E7,E9|none", run: ofQuestion("cite", citeQuestion) },
  show: { describe: "show an open question on an arc's page, in its Open", usage: "Q<n> --in <notes/<arc>/arc.html>", run: ofQuestion("show", showQuestion) },
  brief: { describe: "print a fresh view's brief from the card: the problem and the constraints first, no options, the proposals to follow", usage: "<workstream>/Q<n>", run: ofQuestion("brief", briefQuestion) },
  edit: { describe: "change a suggestion's title or its preview, never its state", usage: "[<workstream>/]S<n> [--title …] [--preview …]", run: edit },
  list: { describe: "list the cards of this window's own workstreams, or of the one named, in one state; --every reads every open and backlog workstream; --calls prints an arc's logged engineering calls", usage: "[<workstream>] [--kind QUESTION|SUGGESTION] [--state open|answered|shaped|decided|parked|dropped|all] [--every] | <workstream>/<arc> --calls [--json]", run: list },
  write: { describe: "log an engineering call the agent decided, with what settles it and the one line that reverses it", usage: "<workstream>/<arc> --said \"…\" --because rule|book|code|purpose --ref <file[:line]> --reverse \"…\"", run: write },
};
