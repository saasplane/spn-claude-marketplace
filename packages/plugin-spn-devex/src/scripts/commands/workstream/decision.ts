// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § One grammar for the plugin's commands
//           RULE.DEVEX.WORKSPACE.791, one `workstream decision` command with two kinds, QUESTION and SUGGESTION, whatever the workstream's age
//           RULE.DEVEX.WORKSPACE.792, a card is raised from a template and one refusal names every missing part
//           RULE.DEVEX.WORKSPACE.790, a name ends in an action, `drop --words` is the one removing verb, and `state set` the one way to change a state
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// THE ONE COMMAND A CARD LIVES UNDER. A card is a QUESTION (open, answered or dropped) or a SUGGESTION (raised, shaped, decided, parked or dropped), and the
// verbs are the same for both and for every workstream: an arc-shaped one keeps its cards in `questions.jsonl` and `suggestions.jsonl` (the helpers
// `_question.ts` and `_suggestion.ts` write them), a workstream of records keeps them as decisions of the `spn-workstreams` dataset (written below). The
// address names which: `Q<n>` and `S<n>` (with `<workstream>/` before them) are the arc-shaped records, and a decision id is the dataset's.
//
//   spn-devex workstream decision raise <workstream>[/<arc>] --kind QUESTION|SUGGESTION --file <card.json> | --template | --words "…"
//   spn-devex workstream decision add <workstream>[/<arc>] --kind QUESTION --answered --words "…" --binds Q<n>      what you told, a question recorded already answered
//   spn-devex workstream decision add <workstream>[/<arc>] --file <file>                                            several at once: lines `quote | binds`
//   spn-devex workstream decision answer <Q<n>|decision-id> --key A --words "…" [--entries E7,E9]
//   spn-devex workstream decision drop <Q<n>|S<n>|decision-id> --words "…" [--by <new>]                              the one verb that removes
//   spn-devex workstream decision state set <S<n>|decision-id> shaped|decided|parked|dropped [--words "…"]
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
import { BECAUSE, DECIDED_KIND, type LogLine } from "../../lib/workstream-schema.ts";
import { windowWorkstreams } from "../../lib/window.ts";
import { recordsOf } from "../../lib/order-records.ts";
import { arcNamed } from "./_shared.ts";
import { all, deciderFault, listFrom, must, nextId, nextQuestion, oneOf, parseTold, read, save, today, writer } from "../../lib/workstream-records.ts";
import { LIST_STATES, addAnswered, brief as briefQuestion, cite as citeQuestion, land as landQuestion, questionLines, raise as raiseQuestion, settle, show as showQuestion } from "./_question.ts";
import { edit as editSuggestion, land as landSuggestion, raiseSuggestion, stateSet as stateSetSuggestion, suggestionLines } from "./_suggestion.ts";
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

/** The kind of card an address names: `Q<n>` and `S<n>` (with or without `<workstream>/`) are arc-shaped records, anything else a decision id of the dataset. */
function addressKind(ref: string | undefined): "Q" | "S" | "D" {
  const id = (ref ?? "").slice((ref ?? "").lastIndexOf("/") + 1);
  if (/^[Qq]\d+$/.test(id)) return "Q";
  if (/^[Ss]\d+$/.test(id)) return "S";
  return "D";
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

const ownerOf = (records: string, workstream: string): string | null => {
  try { return JSON.parse(readFileSync(`${records}/workstreams-workstream/${workstream}.json`, "utf8")).owner ?? null; } catch { return null; }
};

const decisionRecord = (records: string, login: string, workstream: string, over: Record<string, unknown>): any => ({
  id: nextId(records, "decision", login, today()), isActive: true, workstreamId: workstream, kind: "QUESTION", words: "", said: today(), decided: null, decider: null, status: "PROPOSED",
  at: null, by: null, landedIn: null, partIds: [], supersedes: null, neededFor: null, raisedBy: login, number: null, ...over,
});

/** A card file's words for a workstream of records: the title and the why, which is what the record holds of a card. */
function wordsOfCard(file: string): string {
  let card: { title?: string; why?: string };
  try { card = JSON.parse(readFileSync(resolve(file), "utf8")); } catch { throw new UsageFault(`reads no JSON at \`${file}\`.`); }
  const text = [card.title, card.why].filter((one) => typeof one === "string" && one.trim()).join(" — ");
  if (!text) throw new UsageFault(`reads no \`title\` and no \`why\` in \`${file}\`.`);
  return text;
}

function raiseRecord(args: string[]): number {
  const words = readWords(args, { kind: VALUE, words: VALUE, file: VALUE, part: VALUE, decider: VALUE, "needed-for": VALUE, "raised-by": VALUE, template: FLAG });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const text = words.value("words")?.trim() || (words.value("file") ? wordsOfCard(words.value("file")!) : "");
  if (!text) throw new UsageFault("needs `--words`, or `--file <card.json>`: the question or the suggestion.");
  const { records, login } = writer();
  const kind = kindOf(words.value("kind"));
  const raisedBy = words.value("raised-by");
  if (raisedBy !== null && raisedBy !== "agent") throw new UsageFault("`--raised-by` is `agent` for a gap the agent found; a person's own is the signed-in login.");
  const held = all(records, "decision");
  // The `Q<n>` is the decision's `number` (Support 30.0.1): written for a question, null for a suggestion.
  const number = kind === "QUESTION" ? nextQuestion(held, workstream) : null;
  const one = decisionRecord(records, login, workstream, { kind, number, words: text, partIds: listFrom(words.value("part")), decider: words.value("decider"), neededFor: words.value("needed-for"), raisedBy: raisedBy ?? login });
  save(records, "decision", one, login, "raise", { workstream });
  console.log(`ok · ${number === null ? "" : `Q${number} · `}${one.id} · ${kind} PROPOSED`);
  return 0;
}

function addRecords(workstream: string, told: readonly { words: string; binds: string | null }[]): number {
  const { records, login } = writer();
  const made: string[] = [];
  for (const one of told) {
    const held = all(records, "decision");
    const record = decisionRecord(records, login, workstream, { kind: "QUESTION", number: nextQuestion(held, workstream), words: one.words, decided: one.words,
      status: "DECIDED", at: new Date().toISOString(), by: login, neededFor: one.binds ? `binds ${one.binds}` : null });
    save(records, "decision", record, login, "told, recorded answered", { workstream, ...(one.binds ? { binds: one.binds } : {}) });
    made.push(`Q${record.number} ${record.id}`);
  }
  console.log(`ok · ${made.length} told decision(s) recorded as questions already answered: ${made.join(", ")}`);
  return 0;
}

/** The decision a record id names, with the writer's own login, refusing a person who is not its decider. */
function decisionNamed(ref: string | undefined): { records: string; login: string; one: any } {
  const { records, login } = writer();
  const one = read<any>(records, "decision", ref ?? "");
  if (!one) throw new UsageFault("needs the id of a decision of the dataset, or `Q<n>` or `S<n>` of an arc-shaped workstream.");
  const fault = deciderFault(one, ownerOf(records, one.workstreamId), login);
  if (fault) throw new UsageFault(fault);
  return { records, login, one };
}

function moveRecord(to: "DECIDED" | "PARKED" | "DROPPED", ref: string | undefined, said: string | null, by: string | null = null): number {
  if (!said?.trim()) throw new UsageFault(`needs \`--words "…"\`: ${to === "DECIDED" ? "what was decided, in the decider's words" : "the reason, in your words"}.`);
  const { records, login, one } = decisionNamed(ref);
  // A decision that replaces this one must exist before anything is written.
  const next = by ? read<any>(records, "decision", by) : null;
  if (by && !next) throw new UsageFault(`finds no decision \`${by}\` for \`--by\`: it names the decision that replaces this one, of the dataset.`);
  save(records, "decision", { ...one, status: to, decided: said, at: new Date().toISOString(), by: login, ...(by ? { isActive: false } : {}) }, login, by ? "superseded" : to.toLowerCase(), by ? { by } : {});
  if (next) save(records, "decision", { ...next, supersedes: one.id }, login, "supersedes", { old: one.id });
  console.log(`ok · ${one.id} is ${to}${by ? ` · superseded by ${by}` : ""}`);
  return 0;
}

function landRecord(ref: string | undefined, where: string | null): number {
  if (!where?.trim()) throw new UsageFault("needs `--in <doc>[#line]`: the document, and the line, that states the outcome.");
  const { records, login, one } = decisionNamed(ref);
  save(records, "decision", { ...one, landedIn: where.trim() }, login, "landed", { in: where.trim() });
  console.log(`ok · ${one.id} landed in ${where.trim()}`);
  return 0;
}

/** `decision list` for a workstream of records: its decisions, one line each. */
function recordLines(workstream: string, kind: string | null, state: string): string[] {
  const dir = workspaceOf();
  const records = dir ? recordsOf(dir) : null;
  if (!records) return [];
  const status: Record<string, string> = { open: "PROPOSED", answered: "DECIDED", decided: "DECIDED", parked: "PARKED", dropped: "DROPPED" };
  const found = all<any>(records, "decision").filter((one) => one.workstreamId === workstream && (!kind || one.kind === kind) && (state === "all" || one.status === status[state] || (state === "open" && one.status === "PROPOSED")));
  return [`${workstream} · ${found.length} ${state === "all" ? "" : `${state} `}decision(s)`,
    ...found.map((one) => `  ${one.number ? `Q${one.number} · ` : ""}${one.id} · ${one.kind} · ${one.status} · ${String(one.words).slice(0, 100)}`)];
}

// ---------------------------------------------------------------------------- the verbs

/** The lines of a file of told decisions: `quote | binds`. */
const toldFrom = (file: string): { words: string; binds: string | null }[] => must(parseTold(readFileSync(resolve(file), "utf8")));

function raise(args: string[]): number {
  const words = readWords(args, { kind: VALUE, file: VALUE, template: FLAG, words: VALUE, preview: VALUE, about: VALUE, part: VALUE, decider: VALUE, "needed-for": VALUE, "raised-by": VALUE });
  if (words.given("template")) return raiseQuestion(args);
  const kind = kindOf(words.value("kind"));
  const [ref] = words.paths;
  if (isRecordWorkstream(ref)) return raiseRecord(args);
  return kind === "QUESTION" ? raiseQuestion(args) : raiseSuggestion(args);
}

function add(args: string[]): number {
  const words = readWords(args, { kind: VALUE, answered: FLAG, words: VALUE, binds: VALUE, file: VALUE });
  const [ref, ...more] = words.paths;
  if (!ref || more.length) throw new UsageFault("takes one workstream: `decision add <workstream>[/<arc>] --kind QUESTION --answered --words \"…\" --binds Q<n>`, or `--file <file>` for lines `quote | binds`.");
  const file = words.value("file");
  const told = file ? toldFrom(file) : [{ words: words.value("words")?.trim() ?? "", binds: words.value("binds") }];
  if (!file) {
    if (kindOf(words.value("kind"), "QUESTION") !== "QUESTION" || !words.given("answered"))
      throw new UsageFault("adds what you told, a question recorded already answered: `--kind QUESTION --answered --words \"…\" [--binds Q<n>]`. A card to be answered is raised, with `decision raise`.");
    if (!told[0].words) throw new UsageFault("needs `--words \"…\"`: the developer's words, quoted.");
  }
  return isRecordWorkstream(ref) ? addRecords(ref, told) : addAnswered(ref, told);
}

function answer(args: string[]): number {
  const words = readWords(args, { key: VALUE, words: VALUE, entries: VALUE, "landed-in": VALUE });
  const [ref] = words.paths;
  return addressKind(ref) === "Q" ? settle(args, "answered") : addressKind(ref) === "D" ? moveRecord("DECIDED", ref, words.value("words")) : refuse("answer", "a question, `Q<n>`; a suggestion is moved with `decision state set`");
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
  const words = readWords(args, { words: VALUE, arc: VALUE, "changes-work": FLAG, "landed-in": VALUE });
  const [ref, to] = words.paths;
  const kind = addressKind(ref);
  if (kind === "Q") throw new UsageFault("moves a suggestion or a decision of the dataset: a question is answered with `decision answer` and dropped with `decision drop`.");
  if (kind === "S") return stateSetSuggestion(args);
  const moves: Record<string, "DECIDED" | "PARKED" | "DROPPED"> = { decided: "DECIDED", parked: "PARKED", dropped: "DROPPED" };
  if (!to || !Object.hasOwn(moves, to)) throw new UsageFault(`moves a decision of the dataset to one of ${Object.keys(moves).join(" · ")}.`);
  return moveRecord(moves[to], ref, words.value("words"));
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
  raise: { describe: "raise a card of kind QUESTION or SUGGESTION: the next number, the record, the card in the approach page's Open; --template prints a complete card", usage: "<workstream>/<arc> --kind QUESTION|SUGGESTION --file card.json | --template   (a suggestion: \"<title>\" [--preview …] [--about CODE|FLOW|OTHER]; a workstream of records: <workstream> --words \"…\" [--part <id>] [--decider <login>])", run: raise },
  add: { describe: "record what you told as a question already answered, the words quoted and what they bind", usage: "<workstream>[/<arc>] --kind QUESTION --answered --words \"…\" --binds Q<n> | --file <file> (lines `quote | binds`)", run: add },
  answer: { describe: "answer a question in your words; it leaves every Open; with --entries, folded into the What, cited, and the go written again", usage: "<Q<n>|decision-id> --key <option> --words \"…\" [--entries E7,E9]", run: answer },
  drop: { describe: "drop a card with your words, the one verb that removes; it leaves every Open", usage: "<Q<n>|S<n>|decision-id> --words \"…\" [--by <new-decision-id>]", run: drop },
  "state set": { describe: "move a suggestion or a decision of the dataset on: shaped, decided, parked or dropped, with the words beside the move", usage: "<S<n>|decision-id> shaped|decided|parked|dropped [--words \"…\"] [--arc <arc>] [--changes-work] [--landed-in <doc>[#line]]", run: stateSet },
  land: { describe: "record the document and line that took an answered question or a decided suggestion (RULE.DEVEX.WORKSPACE.676)", usage: "<Q<n>|S<n>|decision-id> --in <doc>[#line]", run: land },
  cite: { describe: "cite an answered question in entries of its arc's sheet, or record with none that it changes no repository file; the go written again", usage: "Q<n> --entries E7,E9|none", run: ofQuestion("cite", citeQuestion) },
  show: { describe: "show an open question on an arc's page, in its Open", usage: "Q<n> --in <notes/<arc>/arc.html>", run: ofQuestion("show", showQuestion) },
  brief: { describe: "print a fresh view's brief from the card: the problem and the constraints first, no options, the proposals to follow", usage: "<workstream>/Q<n>", run: ofQuestion("brief", briefQuestion) },
  edit: { describe: "change a suggestion's title or its preview, never its state", usage: "[<workstream>/]S<n> [--title …] [--preview …]", run: edit },
  list: { describe: "list the cards of this window's own workstreams, or of the one named, in one state; --every reads every open and backlog workstream; --calls prints an arc's logged engineering calls", usage: "[<workstream>] [--kind QUESTION|SUGGESTION] [--state open|answered|shaped|decided|parked|dropped|all] [--every] | <workstream>/<arc> --calls [--json]", run: list },
  write: { describe: "log an engineering call the agent decided, with what settles it and the one line that reverses it", usage: "<workstream>/<arc> --said \"…\" --because rule|book|code|purpose --ref <file[:line]> --reverse \"…\"", run: write },
};
