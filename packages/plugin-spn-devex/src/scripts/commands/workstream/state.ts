// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § The commands
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream state set <workstream> OPEN|PAUSED|BACKLOG --words "…"   move a workstream of the dataset
//   spn-devex workstream state check [<workstream>] [--facts] [--json]  whether each open and backlog workstream is whole
//
// WHERE THINGS STAND IS READ BY `workstream status`, never by this command (RULE.DEVEX.WORKSPACE.790): change and read are kept apart: `set` changes
// a workstream of the dataset, and `check` reads.
// `check` exits 1 on a finding. `--facts` also names each fact whose source moved since its pin, as a
// note that never fails the check.

import { readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { type Action, FLAG, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { TERMINAL } from "../../checks/arc-status.ts";
import { checkWorkstream, staleFacts } from "../../checks/workstream-state.ts";
import {
  arcIdsOf, arcStatus, doneOf, logFileOf, markdownArcsOf, notesDirOf, readArc, readJsonl, readQuestions, stateOfRow, suggestionsFileOf, workspaceOf, workstreamsOf, writeOpenBlocks,
} from "../../lib/workstream.ts";
import { type ArcData, type LogLine, type Suggestion } from "../../lib/workstream-schema.ts";
import { WORKSTREAM_STATUS, oneOf, ownerFault, save, today, workstreamOf, writer } from "../../lib/workstream-records.ts";
import { workstreamNamed } from "./_shared.ts";
import { correctionsOf, type Corrections } from "./correction.ts";
import { decisionsOf } from "./decision.ts";

export const describe = "a workstream's state: set it, or check that the workstream is whole";

export type Standing = {
  workstream: string; moved: boolean;
  arcs: Array<{ arc: string; status: string; reason: string | null; done: number; total: number; running: string[];
    orders: number; tokens: number; rework: { missed: number; fromAnswers: number } }>;
  openCards: string[]; suggestions: Record<string, number>;
  /** What the developer corrected that something already answered, by what answered it, and the calls the agent decided with their reversal. */
  corrections: Corrections; decisions: Array<{ said: string; reverse: string }>;
};

/** The briefs of an arc's orders: `notes/N<nnn>/orders/*.md`, never the `.report.md` files. */
function ordersOf(ws: string, arc: string): number {
  try { return readdirSync(join(notesDirOf(ws, arc), "orders")).filter((name) => name.endsWith(".md") && !name.endsWith(".report.md")).length; }
  catch { return 0; }
}

/** The rows added after the arc's go, split into what ideation missed and what a card answered after the go asked for. */
function reworkOf(ws: string, data: ArcData): { missed: number; fromAnswers: number } {
  const log = readJsonl(logFileOf(ws, data.arc)) as LogLine[];
  const go = log.find((line) => line?.kind === "status" && typeof line.note === "string" && line.note.startsWith("PROPOSED → DECIDED"));
  if (!go) return { missed: 0, fromAnswers: 0 };
  const after = new Set(log.filter((line) => line?.kind === "added" && line.row && Date.parse(line.at) > Date.parse(go.at)).map((line) => line.row as string));
  const late = new Set(readQuestions(ws).filter((one) => one.state === "answered" && one.answer && Date.parse(one.answer.at) > Date.parse(go.at)).map((one) => one.id));
  let missed = 0, fromAnswers = 0;
  for (const row of data.rows.filter((one) => after.has(one.id))) {
    const cited = (row.decisions ?? []).join(" ").match(/\bq\d+\b/gi) ?? [];
    if (cited.some((id) => late.has(id.toLowerCase()))) fromAnswers += 1; else missed += 1;
  }
  return { missed, fromAnswers };
}

/** One workstream's standing, read from its data. */
export function standingOf(ws: string): Standing {
  const name = basename(ws);
  if (markdownArcsOf(ws).length) return { workstream: name, moved: false, arcs: [], openCards: [], suggestions: {}, corrections: { total: 0, book: 0, code: 0, review: 0, none: 0 }, decisions: [] };
  const arcs = arcIdsOf(ws).map((arc) => readArc(ws, arc)).filter((data) => data !== null).map((data) => ({
    arc: data!.arc, status: arcStatus(data!), reason: data!.wait ? `wait: ${data!.wait}` : data!.reason, ...doneOf(data!),
    orders: ordersOf(ws, data!.arc), tokens: data!.rows.reduce((sum, row) => sum + (row.cost?.tokens ?? 0), 0), rework: reworkOf(ws, data!),
    running: data!.rows.filter((row) => ["running", "stopped"].includes(stateOfRow(data!.rows, row)) && !data!.rows.some((one) => one.parent === row.id))
      .map((row) => `${row.id} ${stateOfRow(data!.rows, row)}`),
  }));
  const suggestions: Record<string, number> = {};
  for (const line of readJsonl(suggestionsFileOf(ws)) as Suggestion[])
    if (line && typeof line.state === "string") suggestions[line.state] = (suggestions[line.state] ?? 0) + 1;
  return { workstream: name, moved: true, arcs, openCards: readQuestions(ws).filter((one) => one.state === "open").map((one) => one.id), suggestions,
    corrections: correctionsOf(ws), decisions: decisionsOf(ws).map((line) => ({ said: String(line.note), reverse: String(line.reverse) })) };
}

/** The standing as the one line `show` prints: `025 · N007 18/19 · 57b running · N010 proposed · 0 open cards · 1 suggestion shaped`. */
export function standingLine(standing: Standing): string {
  const number = standing.workstream.slice(0, 3);
  if (!standing.moved) return `${number} · keeps its arcs as Markdown — not moved to the data layout yet`;
  const parts = [number];
  const closed = standing.arcs.filter((arc) => TERMINAL.has(arc.status));
  for (const arc of standing.arcs.filter((one) => !TERMINAL.has(one.status))) {
    if (arc.status === "RUNNING") {
      parts.push(`${arc.arc} ${arc.done}/${arc.total}`);
      if (arc.orders) parts.push(`${arc.orders} orders`);
      if (arc.tokens) parts.push(`${Math.max(1, Math.round(arc.tokens / 1000))}k tokens`);
      const { missed, fromAnswers } = arc.rework;
      if (missed + fromAnswers)
        parts.push(`rework ${missed + fromAnswers}: ${[missed ? `${missed} missed` : "", fromAnswers ? `${fromAnswers} from your answers` : ""].filter(Boolean).join(", ")}`);
      parts.push(...arc.running);
    }
    else parts.push(`${arc.arc} ${arc.status.toLowerCase()}${arc.reason ? ` (${arc.reason})` : ""}`);
  }
  if (closed.length) parts.push(`${closed.length} arc(s) closed`);
  parts.push(`${standing.openCards.length} open card${standing.openCards.length === 1 ? "" : "s"}`);
  for (const state of ["raised", "shaped"])
    if (standing.suggestions[state]) parts.push(`${standing.suggestions[state]} suggestion${standing.suggestions[state] === 1 ? "" : "s"} ${state}`);
  const { corrections } = standing;
  if (corrections.total) parts.push(`corrections ${corrections.total} (${(["book", "code", "review"] as const).filter((by) => corrections[by]).map((by) => `${by} ${corrections[by]}`).join(", ")})`);
  if (standing.decisions.length) parts.push(`${standing.decisions.length} call${standing.decisions.length === 1 ? "" : "s"} decided by the agent`);
  return parts.join(" · ");
}

export function chosen(target: string | undefined): string[] {
  if (target) return [workstreamNamed(target)];
  const root = workspaceOf();
  if (!root) throw new UsageFault("needs a workstream here, because the folder it is run from is in no workspace.");
  return workstreamsOf(root);
}

/** `workstream status`' reading of the arc-shaped workstreams: a line each (or `--json`), and the calls the agent decided under it. */
export function showStandings(target: string | undefined, json: boolean): void {
  const standings = chosen(target).map(standingOf);
  if (json) console.log(JSON.stringify(standings, null, 2));
  else for (const standing of standings) {
    console.log(standingLine(standing));
    for (const call of standing.decisions) console.log(`  decided: ${call.said} (reverse: ${call.reverse})`);
  }
}

function check(args: string[]): number {
  const words = readWords(args, { json: FLAG, facts: FLAG });
  if (words.paths.length > 1) throw new UsageFault("takes one workstream.");
  const folders = chosen(words.paths[0]);
  // a page's Open block is drawn from the cards, so the findings read what the cards say; a closed workstream keeps what it closed with
  for (const ws of folders) if (basename(dirname(ws)) !== "closed") writeOpenBlocks(ws);
  const findings = folders.flatMap(checkWorkstream);
  const root = workspaceOf() ?? "";
  const notes = words.given("facts") ? folders.flatMap((ws) => arcIdsOf(ws).flatMap((arc) => staleFacts(ws, arc, root).map((line) => `${basename(ws)} ${line}`))) : [];
  if (words.given("json")) console.log(JSON.stringify({ findings, facts: notes }, null, 2));
  else {
    for (const finding of findings)
      console.log(`${finding.workstream}${finding.arc ? ` ${finding.arc}` : ""} [${finding.check}] ${finding.message}`);
    for (const note of notes) console.log(`note ${note}`);
    console.log(findings.length ? `${findings.length} finding(s) in ${new Set(findings.map((one) => one.workstream)).size} workstream(s)`
      : `ok · ${folders.length} workstream(s) whole`);
  }
  return findings.length ? 1 : 0;
}

/** `state set`: a workstream of the dataset moves between OPEN, PAUSED and BACKLOG by its owner's word; CLOSED is the close gate's alone. */
function set(args: string[]): number {
  const words = readWords(args, { words: VALUE });
  const [workstream, to] = words.paths;
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  const { records, login } = writer();
  const fault = ownerFault(records, workstream, login, "its state");
  if (fault) throw new UsageFault(fault);
  const status = oneOf(to ?? null, WORKSTREAM_STATUS.filter((one) => one !== "CLOSED"), "a state");
  if (!words.value("words")?.trim()) throw new UsageFault("needs `--words`: why it moves, in the words it was asked in.");
  const held = workstreamOf(records, workstream);
  if (held.status === "CLOSED" || held.status === status) throw new UsageFault(`${workstream} is already ${held.status}.`);
  save(records, "workstream", { ...held, status, updatedAt: today() }, login, "state set", { from: held.status, to: status, words: words.value("words")!.trim() });
  console.log(`ok · ${workstream} is ${status}`);
  return 0;
}

export const actions: Record<string, Action> = {
  set: { describe: "move a workstream of the dataset (the owner's) between OPEN, PAUSED and BACKLOG, with the words that say why; `workstream close` closes one", usage: "<workstream> OPEN|PAUSED|BACKLOG --words \"…\"", run: set },
  check: { describe: "whether each open and backlog workstream is whole: its data, previews, samples, notes folders, stamps, cards and step files", usage: "[<workstream>] [--facts] [--json]", run: check },
};
