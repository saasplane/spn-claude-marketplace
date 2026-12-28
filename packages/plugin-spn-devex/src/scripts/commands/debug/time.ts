// RESTATES: spn-foundation docs/02-constructs/01-devex/01-lifecycle/06-measure.md § Goals, sources and the time ledger
// (RULE.DEVEX.FUNCTION.123). The chapter is the source of truth; a rule change is edited there first, then here.
//
//     spn-devex debug time show <target> [--json]
//
// Where the commands' time went, read from the hooks' `COMMAND` and `TEST` rows alone (each carries its `ms` and its `stage`):
// by lifecycle stage and, inside each, by kind of command (reading, changing, running, bookkeeping). A target is `all`, a
// workstream (its folder name or number), or a window (`window/<session>` or `window/this`). Work with no stage is Outside a stage.
//
// ROWS BEFORE THIS PLUGIN VERSION CARRY THE OLD STAGE TAGGING (a turn took the last skill loaded, and a test script or an unmatched command took the window's stage); the ledger is append-only, so they are not rewritten.

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { type Action, FLAG, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { logFiles, telemetryFolder } from "../../../../../plugin-support-lib/src/lib/debug-store.ts";
import { workspaceRoot } from "../../../../../plugin-support-lib/src/lib/timing.ts";
import { foldersByNumber, workstreamKey } from "../../lib/cost.ts";
import { classOfCommand, type Kind } from "./cost.ts";
import { windowRunning } from "./window.ts";
import { readCommandTimings } from "../../lib/command-timing.ts";

export const describe = "where the commands' time went: a window or a workstream by lifecycle stage and kind of command, from the hooks' rows";

const KINDS: { kind: Kind; label: string }[] = [
  { kind: "reading", label: "Reading" }, { kind: "change", label: "Changing" }, { kind: "proof", label: "Running" }, { kind: "managing", label: "Bookkeeping" },
];
/** The lifecycle stages in order. Bootstrap is no stage: a line tagged `BOOTSTRAP` is counted under IDEATE (`stageLabel`). */
export const STAGES = ["IDEATE", "DESIGN", "BUILD", "TEST", "DELIVER", "MEASURE", "OPERATE"];
/** The stage a telemetry tag counts under. */
export const stageLabel = (stage: string): string => (stage === "BOOTSTRAP" ? "IDEATE" : stage);
const OUTSIDE = "Outside a stage";

export type TimeLine = { stage: string; commands: number; minutes: number; byKind: Record<string, number> };

const word = (v: unknown): string | null => (typeof v === "string" && v ? v : null);

/** The stage lines of a target, in lifecycle order with Outside a stage last. */
export function readTimeByStage(root: string, target: string, session: string | null): TimeLine[] {
  const folders = foldersByNumber(root);
  const named = target === "all" || session ? null : target;
  const lines = new Map<string, TimeLine>();
  for (const file of logFiles(join(telemetryFolder(root), "hooks.jsonl"))) {
    for (const raw of readFileSync(file, "utf8").split("\n")) {
      if (!raw.trim()) continue;
      let one: Record<string, unknown>;
      try { one = JSON.parse(raw) as Record<string, unknown>; } catch { continue; }
      if (one.mtype !== "COMMAND" && one.mtype !== "TEST") continue;
      if (session && one.session !== session) continue;
      if (named) {
        const key = workstreamKey(one.workstream, folders);
        if (!(key === named || (/^\d{3}$/.test(named) && !!key && key.startsWith(`${named}-`)))) continue;
      }
      const ms = typeof one.ms === "number" && one.ms > 0 ? one.ms : 0;
      const tagged = word(one.stage);
      const stage = tagged ? stageLabel(tagged) : OUTSIDE;
      const call = (one.call && typeof one.call === "object" ? one.call : {}) as Record<string, unknown>;
      const kind = one.mtype === "TEST" ? "proof" : classOfCommand(call);
      const held = lines.get(stage) ?? { stage, commands: 0, minutes: 0, byKind: {} };
      held.commands += 1;
      held.minutes += ms / 60000;
      held.byKind[kind] = (held.byKind[kind] ?? 0) + ms / 60000;
      lines.set(stage, held);
    }
  }
  const order = [...STAGES, OUTSIDE];
  return [...lines.values()].sort((a, b) => (order.indexOf(a.stage) + 1 || 99) - (order.indexOf(b.stage) + 1 || 99));
}

const one = (n: number): string => (Math.round(n * 10) / 10).toFixed(1);
const title = (stage: string): string => (stage === OUTSIDE ? stage : stage.charAt(0) + stage.slice(1).toLowerCase());

function show(args: string[]): number {
  const words = readWords(args, { json: FLAG });
  if (words.paths.length !== 1) throw new UsageFault("takes one target: `all`, a workstream, or `window/<session>` or `window/this`.");
  const target = words.paths[0];
  const root = workspaceRoot(resolve(process.env.SPN_WORKSPACE ?? process.cwd()));
  if (!root) throw new UsageFault("finds no workspace above this folder.");
  const session = target.startsWith("window/") ? (target === "window/this" ? windowRunning(root) : target.slice("window/".length)) : null;
  const rows = existsSync(telemetryFolder(root)) ? readTimeByStage(root, target, session) : [];
  if (words.given("json")) { console.log(JSON.stringify({ target, stages: rows, commands: readCommandTimings(root) }, null, 2)); return 0; }
  if (!rows.length) { console.log(`no timed commands for \`${target}\` in ${telemetryFolder(root)}`); return 0; }
  const total = rows.reduce((sum, row) => sum + row.minutes, 0);
  console.log(["Stage".padEnd(18), "Commands".padStart(9), "Minutes".padStart(9), "Share".padStart(7), ...KINDS.map((k) => k.label.padStart(12))].join(""));
  for (const row of rows) {
    console.log([title(row.stage).padEnd(18), String(row.commands).padStart(9), one(row.minutes).padStart(9),
      `${total ? Math.round((row.minutes / total) * 100) : 0}%`.padStart(7), ...KINDS.map((k) => one(row.byKind[k.kind] ?? 0).padStart(12))].join(""));
  }
  const outside = rows.find((row) => row.stage === OUTSIDE);
  console.log(`\n${one(total)} command minutes${outside ? `, ${one(outside.minutes)} of them outside any stage` : ""}.`);
  const slow = readCommandTimings(root).slice(0, 5);
  if (slow.length) console.log(`Slowest commands (p95): ${slow.map((c) => `${c.command} ${c.p95} ms (p50 ${c.p50}, ${c.count} runs)`).join(" · ")}`);
  return 0;
}

export const actions: Record<string, Action> = {
  show: { describe: "a target's command time by lifecycle stage and kind of command", usage: "<target> [--json]", run: show },
};
