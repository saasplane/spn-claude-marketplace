// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream status [<workstream>] [--json]
//   spn-devex workstream status --me [--since <yyyy-mm-dd>]
//
// WHERE EVERYTHING STANDS, READ (RULE.DEVEX.WORKSPACE.790): a change is never made through it. With no option it prints a line for each open and backlog
// workstream of arcs (or the one named; `--json` as data), then the dataset's part below. `--me` and `--since` read the records of the workstreams dataset
// and nothing else (no transcript): what needs the signed-in person (OPEN decisions whose decider they are, or whose workstream
// they own where none is named, oldest first, at most three in full and then "and N more"), what is in flight (the orders running, with their runners and claim expiry, and the
// changes not yet shipped), and the decisions made since a day.

import { FLAG, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { all, writer, decisionName } from "../../lib/workstream-records.ts";
import { everyWorkstream } from "../../lib/record-branch.ts";
import { fetchRecords } from "../../lib/record-share.ts";
import { ordersOf, readOrder } from "../../lib/order-records.ts";
import { showStandings } from "./state.ts";

export const describe = "where everything stands: each workstream's arcs, what needs you, what is in flight and what was decided since";

const SHOWN = 3;

/** The OPEN decisions `login` is to answer: named as decider, or the owner of the workstream where none is named. Oldest first. */
export function needsYou(decisions: readonly any[], ownerOf: (workstream: string) => string | null, login: string): any[] {
  return decisions.filter((one) => one.isActive !== false && one.status === "OPEN" && (one.decider ?? ownerOf(one.workstreamId)) === login)
    .sort((a, b) => String(a.raisedAt).localeCompare(String(b.raisedAt)) || Number(a.id) - Number(b.id));
}

export const usage = "[<workstream>] [--json] | --me [--since <yyyy-mm-dd>]";

export function run(args: string[]): number {
  const words = readWords(args, { me: FLAG, since: VALUE, json: FLAG });
  const since = words.value("since");
  if (words.paths.length > 1) throw new UsageFault("takes one workstream.");
  // THE ARCS' STANDING comes first, unless the person asked for the dataset's part alone (`--me`, `--since`).
  const datasetOnly = words.given("me") || since !== null;
  if (!datasetOnly) {
    showStandings(words.paths[0], words.given("json"));
    if (words.paths.length || words.given("json")) return 0;
  }
  if (since !== null && !/^\d{4}-\d{2}-\d{2}$/.test(since)) throw new UsageFault("`--since` takes a day, as `2026-12-28`.");
  // A workspace with no dataset beside it has only the arcs' standing, already printed.
  let held: ReturnType<typeof writer>;
  try { held = writer(); } catch (thrown) { if (!datasetOnly && thrown instanceof UsageFault) return 0; throw thrown; }
  const { login } = held;
  const stale = fetchRecords(held.records);
  if (stale !== null) console.log(`note: ${stale}`);
  // EACH WORKSTREAM IS READ WHERE IT IS HELD (RULE.DEVEX.WORKSPACE.314): on its own branch, or on `develop` once merged, never from an older copy beside another's.
  const records = everyWorkstream(held.records, login);
  const workstreams = all(records, "workstream") as any[];
  const owner = (id: string): string | null => workstreams.find((one) => one.id === id)?.owner ?? null;
  const decisions = all(records, "decision");
  const mine = words.given("me") || since === null;
  if (mine) {
    const asks = needsYou(decisions, owner, login);
    console.log(`needs you, ${login}: ${asks.length}`);
    for (const one of asks.slice(0, SHOWN)) console.log(`  ${decisionName(one)} · ${one.kind} · ${one.workstreamId} · ${one.title || one.words}`);
    if (asks.length > SHOWN) console.log(`  and ${asks.length - SHOWN} more`);
  }
  const running = workstreams.flatMap((ws) => ordersOf(records, ws.id)).map((id) => readOrder(records, id)).filter((one): one is NonNullable<typeof one> => one !== null && one.status === "RUNNING");
  console.log(`in flight: ${running.length} order(s) running`);
  for (const one of running) console.log(`  ${one.id} · ${one.title} · ${one.runner ?? "no one"}${one.claimedUntil ? ` until ${one.claimedUntil.slice(0, 10)}` : ""}`);
  const open = (all(records, "change") as any[]).filter((one) => one.status !== "SHIPPED" && one.status !== "DROPPED");
  console.log(`  ${open.length} change(s) not yet shipped`);
  if (since !== null) {
    const made = decisions.filter((one: any) => one.status === "ANSWERED" && one.decidedAt && String(one.decidedAt).slice(0, 10) >= since)
      .sort((a: any, b: any) => String(a.decidedAt).localeCompare(String(b.decidedAt)));
    console.log(`decided since ${since}: ${made.length}`);
    for (const one of made) console.log(`  ${String(one.decidedAt).slice(0, 10)} · ${one.id} · ${one.workstreamId} · ${one.answer ?? one.words}${one.decider ? ` · by ${one.decider}` : ""}`);
  }
  return 0;
}
