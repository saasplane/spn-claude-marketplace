// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § What the loop records, and what it shows
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//     spn-devex debug loop show [--work <workstream/arc>] [--since <YYYY-MM-DD>] [--json]
//
// Per step of the loop: how often its checks fired, how many were acted on, and how many mistakes escaped to a developer correction.
// A refusal counts as acted on when a review or a proof follows it in the same window. A refusal the next claim no longer earns writes a
// `fixed` event, which `debug loop show` counts beside the acts. The events the log carries are `cited` (read), `marked`, `card-raised` and
// `panel-verdict` (discuss), `fixed` (write) and the acts of the prove step (push, pr-open, merge, release, serve-start, serve-stop, install).
// The headline is the escape rate for each step. Beside it: what each step cost, and the slip rate of each of the twelve things the agent
// manages. THE COST OF A STEP IS A JOIN BY WINDOW AND TIME: a model reply in `usage.jsonl` belongs to the step of the first event its own
// window records at or after it, within half an hour, because that event is what the reply's work led to; a reply with none is listed as
// no step. It reads `loop.jsonl` and `usage.jsonl` and writes nothing.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type Action, FLAG, VALUE, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { logFiles, telemetryFolder } from "../../../../../plugin-support-lib/src/lib/debug-store.ts";
import { workspaceRoot } from "../../../../../plugin-support-lib/src/lib/timing.ts";
import { LOOP_LOG } from "../../lib/loop-log.ts";
import { THINGS, thingOf } from "../../lib/loop-things.ts";
import { type Line, readLines } from "../../lib/cost.ts";
import { priceOf } from "../../lib/model-prices.ts";

export const describe = "the loop's steps, read, discuss, write and prove: how often each check fired, was acted on, and how many mistakes escaped";

type Row = { ts?: string; window?: string; work?: string; step?: string; event?: string; kind?: string; outcome?: string; ms?: number; thing?: string };
const STEPS = ["read", "discuss", "write", "prove"] as const;

/** The rows of the log (and its rotated file), each kept where it matches the arc and the date. */
export function readLoop(file: string, work?: string | null, since?: string | null): Row[] {
  const rows: Row[] = [];
  for (const one of logFiles(file)) {
    if (!existsSync(one)) continue;
    for (const line of readFileSync(one, "utf8").split("\n")) {
      if (!line) continue;
      try {
        const row = JSON.parse(line) as Row;
        if (work && !(row.work ?? "").startsWith(work)) continue;
        if (since && (row.ts ?? "") < since) continue;
        rows.push(row);
      } catch { /* a torn line is skipped */ }
    }
  }
  return rows.sort((a, b) => (a.ts ?? "").localeCompare(b.ts ?? ""));
}

/** What the rows say for each step: fired, acted on, escaped, and the escape rate. */
export function summarize(rows: readonly Row[]): Record<string, { fired: number; acted: number; escaped: number; rate: number }> {
  const out: Record<string, { fired: number; acted: number; escaped: number; rate: number }> = {};
  for (const step of STEPS) out[step] = { fired: 0, acted: 0, escaped: 0, rate: 0 };
  rows.forEach((row, at) => {
    const step = row.step === "escape" ? (row.kind ?? "") : row.step ?? "";
    if (!out[step]) return;
    if (row.step === "escape") { out[step].escaped += 1; return; }
    out[step].fired += 1;
    if (row.event === "ready-refused" && rows.slice(at + 1).some((later) => later.window === row.window && (later.event === "review" || later.event === "proof")))
      out[step].acted += 1;
  });
  for (const step of STEPS) { const one = out[step]; one.rate = one.fired + one.escaped ? one.escaped / (one.fired + one.escaped) : 0; }
  return out;
}

/** How many times each event kind was recorded, with the busiest first: the whole stream at a glance, `fixed` and the acts among them. */
export function eventCounts(rows: readonly Row[]): Array<{ event: string; step: string; count: number }> {
  const by = new Map<string, { step: string; count: number }>();
  for (const row of rows) {
    if (!row.event || row.step === "escape") continue;
    const held = by.get(row.event) ?? { step: row.step ?? "", count: 0 };
    held.count += 1;
    by.set(row.event, held);
  }
  return [...by].map(([event, held]) => ({ event, ...held })).sort((a, b) => b.count - a.count || a.event.localeCompare(b.event));
}

/** One check's line in the per-check table: how often it fired, its median and slowest-1-in-100 milliseconds, and how often it was acted on or slipped. */
export type CheckLine = { event: string; fired: number; median: number | null; p99: number | null; acted: number; slipped: number };

/**
 * The per-check view: every event the loop log holds, with how often it fired and, from the `ms` each line records, its median and its slowest 1 in 100.
 * A refusal or note counts as acted on when a review or a proof follows it in the same window, and as slipped when none does.
 */
export function perCheck(rows: readonly Row[]): CheckLine[] {
  const by = new Map<string, { ms: number[]; at: number[] }>();
  rows.forEach((row, at) => {
    if (!row.event || row.step === "escape") return;
    const held = by.get(row.event) ?? { ms: [], at: [] };
    if (typeof row.ms === "number") held.ms.push(row.ms);
    held.at.push(at);
    by.set(row.event, held);
  });
  const pick = (sorted: number[], share: number): number | null => (sorted.length ? sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * share) - 1)] : null);
  return [...by].map(([event, held]) => {
    const sorted = [...held.ms].sort((a, b) => a - b);
    const gated = event === "ready-refused" || event === "act-refused" || event === "note";
    const acted = gated ? held.at.filter((at) => rows.slice(at + 1).some((later) => later.window === rows[at].window && (later.event === "review" || later.event === "proof"))).length : 0;
    return { event, fired: held.at.length, median: pick(sorted, 0.5), p99: pick(sorted, 0.99), acted, slipped: gated ? held.at.length - acted : 0 };
  }).sort((a, b) => b.fired - a.fired);
}

/** How long after a reply an event may follow and still be what that reply's work led to. */
const STEP_REACH_MS = 30 * 60 * 1000;

/** One step's cost: the replies that led to it, their tokens, the dollars of those the price table can price, and how many it cannot. */
export type StepCost = { replies: number; tokens: number; money: number; unpriced: number };

/** What each step cost, and the replies no event followed, as `none`. Only the windows the rows name are counted. */
export function stepCosts(rows: readonly Row[], lines: readonly Line[], since?: string | null): Record<string, StepCost> {
  const events = new Map<string, Array<{ at: number; step: string }>>();
  for (const row of rows) {
    if (!row.window || !row.ts || !(STEPS as readonly string[]).includes(row.step ?? "")) continue;
    events.set(row.window, [...(events.get(row.window) ?? []), { at: Date.parse(row.ts), step: row.step! }]);
  }
  const out: Record<string, StepCost> = {};
  for (const step of [...STEPS, "none"]) out[step] = { replies: 0, tokens: 0, money: 0, unpriced: 0 };
  for (const line of lines) {
    const held = line.session ? events.get(line.session) : undefined;
    if (!held || !line.at || (since && line.at < since)) continue;
    const at = Date.parse(line.at);
    const next = held.find((event) => event.at >= at);
    const one = out[next && next.at - at <= STEP_REACH_MS ? next.step : "none"];
    const priced = priceOf(line.model, line);
    one.replies += 1;
    one.tokens += line.input + line.cacheRead + line.cacheWrite + line.output;
    if (priced === null) one.unpriced += 1;
    else one.money += priced;
  }
  return out;
}

/** One thing's acts on the stream, the corrections written against it, and its slip rate: null where no act on it is recorded. */
export type ThingLine = { thing: string; acts: number; slipped: number; rate: number | null };

/** The slip rate of each of the twelve things, in the chapter's order. */
export function slipRates(rows: readonly Row[]): ThingLine[] {
  return THINGS.map((thing) => {
    const acts = rows.filter((row) => row.step !== "escape" && thingOf(row) === thing).length;
    const slipped = rows.filter((row) => row.step === "escape" && row.thing === thing).length;
    return { thing, acts, slipped, rate: acts ? slipped / acts : null };
  });
}

function show(args: string[]): number {
  const words = readWords(args, { work: VALUE, since: VALUE, json: FLAG });
  const root = workspaceRoot(process.cwd());
  const file = root ? join(telemetryFolder(root), LOOP_LOG) : "";
  const rows = file ? readLoop(file, words.value("work"), words.value("since")) : [];
  const sums = summarize(rows);
  const costs = stepCosts(rows, root ? readLines(root) : [], words.value("since"));
  const things = slipRates(rows);
  if (words.given("json")) { console.log(JSON.stringify({ rows: rows.length, steps: sums, costs, things, checks: perCheck(rows), events: eventCounts(rows), reread: rows.filter((row) => row.event === "reread").length }, null, 2)); return 0; }
  if (!rows.length) { console.log("no loop events recorded: telemetry is off, or no check has fired yet"); return 0; }
  console.log(`${rows.length} loop events${words.value("work") ? ` for ${words.value("work")}` : ""}`);
  console.log("step      fired  acted  escaped  escape rate");
  for (const step of STEPS) { const s = sums[step]; console.log(`${step.padEnd(9)} ${String(s.fired).padStart(5)}  ${String(s.acted).padStart(5)}  ${String(s.escaped).padStart(7)}  ${(s.rate * 100).toFixed(0)}%`); }
  console.log("cost      replies       tokens   dollars  unpriced replies");
  for (const step of [...STEPS, "none"]) { const one = costs[step]; console.log(`${(step === "none" ? "no step" : step).padEnd(9)} ${String(one.replies).padStart(7)}  ${String(one.tokens).padStart(11)}  ${one.money.toFixed(2).padStart(8)}  ${String(one.unpriced).padStart(16)}`); }
  console.log("thing       acts  slipped  slip rate");
  for (const one of things) console.log(`${one.thing.padEnd(10)} ${String(one.acts).padStart(5)}  ${String(one.slipped).padStart(7)}  ${one.rate === null ? "-" : `${(one.rate * 100).toFixed(1)}%`}`);
  console.log("check                     fired  median ms  slowest 1 in 100 ms  acted  slipped");
  for (const one of perCheck(rows).slice(0, 25)) console.log(`${one.event.padEnd(24)} ${String(one.fired).padStart(6)}  ${String(one.median ?? "-").padStart(9)}  ${String(one.p99 ?? "-").padStart(19)}  ${String(one.acted).padStart(5)}  ${String(one.slipped).padStart(7)}`);
  console.log(`events    ${eventCounts(rows).map((one) => `${one.event} ${one.count}`).join(" · ")}`);
  const rereads = rows.filter((row) => row.event === "reread").length;
  console.log(`reread    ${rereads} read${rereads === 1 ? "" : "s"} of a file whose recorded fact still held: the fact was to be reused`);
  return 0;
}

export const actions: Record<string, Action> = {
  show: { describe: "per step of the loop: fired, acted on, escaped, the escape rate and the cost; and the slip rate of each thing", usage: "[--work <workstream/arc>] [--since <date>] [--json]", run: show },
};
