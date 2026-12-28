// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § A card is only for what the rules leave open
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream decision write <workstream>/<arc> --said "…" --because rule|book|code|purpose --ref <file[:line]> --reverse "…"
//   spn-devex workstream decision show <workstream>/<arc> [--json]
//
// A DOMAINS workstream's decisions are records of the workstreams dataset, and the verbs below write them (the arc verbs above are the arc shape's, kept until it migrates, P42):
//   spn-devex workstream decision add <workstream> --kind DIRECTION|QUESTION|SUGGESTION --words "…" [--part <id>…] [--decider <login>] [--needed-for <text>] [--raised-by agent]
//   spn-devex workstream decision batch <workstream> <file> [--dry-run]       lines `quote | decided`; each becomes a DECIDED direction in one write
//   spn-devex workstream decision decide|park|drop <decision-id> [--decided "…"|--reason "…"]
//   spn-devex workstream decision supersede <decision-id> --by <new-decision-id>
//
// An engineering call with a clear recommendation is the agent's: it decides it, logs it here with what settles it and the one line
// that reverses it, and reports it to the developer in one line. `state show` counts the calls, so each is reported and reversible.

import { readFileSync } from "node:fs";
import { type Action, FLAG, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { arcIdsOf, logEvent, logLinesOf } from "../../lib/workstream.ts";
import { BECAUSE, DECIDED_KIND, type LogLine } from "../../lib/workstream-schema.ts";
import { arcNamed } from "./_shared.ts";
import { DECISION_KINDS, all, deciderFault, listFrom, must, nextId, nextQuestion, oneOf, parseBatch, read, save, today, writer } from "../../lib/workstream-records.ts";

export const describe = "an engineering call the agent decided, logged with what settles it and the line that reverses it";

/** The calls the agent decided on one arc or on every arc of a workstream, in the order they were logged. */
export function decisionsOf(ws: string, arc: string | null = null): LogLine[] {
  return (arc ? [arc] : arcIdsOf(ws)).flatMap((one) => (logLinesOf(ws, one) as LogLine[]).filter((line) => line?.kind === DECIDED_KIND));
}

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

function show(args: string[]): number {
  const words = readWords(args, { json: FLAG });
  if (words.paths.length !== 1) throw new UsageFault("takes one arc: `decision show <workstream>/<arc> [--json]`.");
  const { ws, arc } = arcNamed(words.paths[0]);
  const found = decisionsOf(ws, arc);
  if (words.given("json")) { console.log(JSON.stringify(found, null, 2)); return 0; }
  if (!found.length) console.log("no call decided by the agent");
  for (const line of found) console.log(`${line.at} · ${String(line.note)} · because ${String(line.because)} (${String(line.ref)}) · reverse: ${String(line.reverse)}`);
  return 0;
}

const ownerOf = (records: string, workstream: string): string | null => {
  try { return JSON.parse(readFileSync(`${records}/workstreams-workstream/${workstream}.json`, "utf8")).owner ?? null; } catch { return null; }
};

const decisionRecord = (records: string, login: string, workstream: string, over: Record<string, unknown>): any => ({
  id: nextId(records, "decision", login, today()), isActive: true, workstreamId: workstream, kind: "DIRECTION", words: "", said: today(), decided: null, decider: null, status: "PROPOSED",
  at: null, by: null, landedIn: null, partIds: [], supersedes: null, neededFor: null, raisedBy: login, ...over,
});

function addRun(args: string[]): number {
  const words = readWords(args, { kind: VALUE, words: VALUE, part: VALUE, decider: VALUE, "needed-for": VALUE, "raised-by": VALUE });
  const [workstream] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  if (!words.value("words")?.trim()) throw new UsageFault("needs `--words`: the direction, question or suggestion.");
  const { records, login } = writer();
  const kind = oneOf(words.value("kind") ?? "DIRECTION", DECISION_KINDS, "a kind");
  const raisedBy = words.value("raised-by");
  if (raisedBy !== null && raisedBy !== "agent") throw new UsageFault("`--raised-by` is `agent` for a gap the agent found; a person's own is the signed-in login.");
  const held = all(records, "decision");
  // The `Q<n>` is shown here and never written: the contract of Support 30.0.0 has no field for a decision's number (30.0.1 holds one), and a record carries no field a reader refuses.
  const number = kind === "QUESTION" ? nextQuestion(held, workstream) : null;
  const one = decisionRecord(records, login, workstream, { kind, words: words.value("words"), partIds: listFrom(words.value("part")), decider: words.value("decider"), neededFor: words.value("needed-for"), raisedBy: raisedBy ?? login });
  save(records, "decision", one, login, "add", { workstream });
  console.log(`ok · ${number === null ? "" : `Q${number} · `}${one.id} · ${kind} PROPOSED`);
  return 0;
}

function batchRun(args: string[]): number {
  const words = readWords(args, { "dry-run": FLAG });
  const [workstream, file] = words.paths;
  if (!workstream || !file) throw new UsageFault("takes `<workstream> <file>`, the file's lines being `quote | decided`.");
  const lines = must(parseBatch(readFileSync(file, "utf8")));
  const { records, login } = writer();
  if (words.given("dry-run")) { console.log(`would record ${lines.length} decision(s) of ${workstream}`); return 0; }
  const made: string[] = [];
  for (const line of lines) {
    const one = decisionRecord(records, login, workstream, { words: line.words, decided: line.decided, status: "DECIDED", at: new Date().toISOString(), by: login });
    save(records, "decision", one, login, "decided in batch", { workstream });
    made.push(one.id);
  }
  console.log(`ok · ${made.length} direction(s) decided: ${made.join(", ")}`);
  return 0;
}

const moveRun = (to: "DECIDED" | "PARKED" | "DROPPED") => (args: string[]): number => {
  const words = readWords(args, { decided: VALUE, reason: VALUE });
  const { records, login } = writer();
  const one = read<any>(records, "decision", words.paths[0] ?? "");
  if (!one) throw new UsageFault("needs the id of a decision.");
  const fault = deciderFault(one, ownerOf(records, one.workstreamId), login);
  if (fault) throw new UsageFault(fault);
  if (to === "DECIDED" && !words.value("decided")?.trim()) throw new UsageFault("needs `--decided`: what was decided, in the decider's words.");
  if (to !== "DECIDED" && !words.value("reason")?.trim()) throw new UsageFault("needs `--reason`.");
  const next = { ...one, status: to, decided: to === "DECIDED" ? words.value("decided") : words.value("reason"), at: new Date().toISOString(), by: login };
  save(records, "decision", next, login, to.toLowerCase());
  console.log(`ok · ${one.id} is ${to}`);
  return 0;
};

function supersedeRun(args: string[]): number {
  const words = readWords(args, { by: VALUE });
  const { records, login } = writer();
  const old = read<any>(records, "decision", words.paths[0] ?? "");
  const next = read<any>(records, "decision", words.value("by") ?? "");
  if (!old || !next) throw new UsageFault("takes `<decision-id> --by <new-decision-id>`, both of the dataset.");
  const fault = deciderFault(old, ownerOf(records, old.workstreamId), login);
  if (fault) throw new UsageFault(fault);
  save(records, "decision", { ...old, status: "DROPPED", isActive: false }, login, "superseded", { by: next.id });
  save(records, "decision", { ...next, supersedes: old.id }, login, "supersedes", { old: old.id });
  console.log(`ok · ${next.id} supersedes ${old.id}`);
  return 0;
}

export const actions: Record<string, Action> = {
  write: { describe: "log an engineering call the agent decided, with what settles it and the one line that reverses it", usage: "<workstream>/<arc> --said \"…\" --because rule|book|code|purpose --ref <file[:line]> --reverse \"…\"", run: write },
  add: { describe: "propose a direction, question or suggestion of a DOMAINS workstream", usage: "<workstream> --kind DIRECTION|QUESTION|SUGGESTION --words <text> [--part <id>] [--decider <login>] [--needed-for <text>] [--raised-by agent]", run: addRun },
  batch: { describe: "record every direction of a reply as a DECIDED decision in one write", usage: "<workstream> <file> [--dry-run]", run: batchRun },
  decide: { describe: "decide a decision (only its decider, else the workstream owner)", usage: "<decision-id> --decided <text>", run: moveRun("DECIDED") },
  park: { describe: "park a decision with its reason", usage: "<decision-id> --reason <text>", run: moveRun("PARKED") },
  drop: { describe: "drop a decision with its reason", usage: "<decision-id> --reason <text>", run: moveRun("DROPPED") },
  supersede: { describe: "mark a decision superseded by a newer one", usage: "<decision-id> --by <new-decision-id>", run: supersedeRun },
  show: { describe: "print the calls the agent decided on an arc", usage: "<workstream>/<arc> [--json]", run: show },
};
