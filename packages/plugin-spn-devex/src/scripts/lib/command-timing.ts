// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § What the loop records, and what it shows
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// Per-command timing (042 P39): the 50th and 95th percentile of each command's runs, read from the hooks' `COMMAND` rows (`hooks.jsonl`, with their `ms`).
// One `command-timing` event for each command goes to `loop.jsonl`, written again only when the command's count has grown; the newest line is the reading.
// Counts and milliseconds only, never an argument; the agent's own timing stays machine telemetry, off the reports.
//
//   called by: commands/workstream/order.ts (usage), commands/debug/time.ts

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { logFiles, telemetryFolder } from "../../../../plugin-support-lib/src/lib/debug-store.ts";
import { LOOP_LOG, loopEvent } from "./loop-log.ts";

export type CommandTiming = { command: string; count: number; p50: number; p95: number };

const word = (v: unknown): string => (typeof v === "string" ? v : "");

/** A command's name from a hook row's `call`: program, group and action, never an argument; the empty string where the call names no program. */
export function commandName(call: unknown): string {
  const one = (call && typeof call === "object" ? call : {}) as Record<string, unknown>;
  return [word(one.program), word(one.group), word(one.action)].filter(Boolean).join(" ");
}

/** The p-th percentile (nearest rank) of a list of numbers; 0 for an empty list. */
export function percentile(values: number[], p: number): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1))];
}

/** The timing of each command in the hooks' `COMMAND` rows, slowest p95 first. Rows with no positive `ms` are not runs that were timed. */
export function commandTimings(root: string): CommandTiming[] {
  const byCommand = new Map<string, number[]>();
  for (const file of logFiles(join(telemetryFolder(root), "hooks.jsonl"))) {
    for (const raw of readFileSync(file, "utf8").split("\n")) {
      if (!raw.trim()) continue;
      let row: Record<string, unknown>;
      try { row = JSON.parse(raw) as Record<string, unknown>; } catch { continue; }
      if (row.mtype !== "COMMAND" || typeof row.ms !== "number" || !(row.ms > 0)) continue;
      const name = commandName(row.call);
      if (!name) continue;
      byCommand.set(name, [...(byCommand.get(name) ?? []), row.ms]);
    }
  }
  return [...byCommand].map(([command, ms]) => ({ command, count: ms.length, p50: percentile(ms, 50), p95: percentile(ms, 95) }))
    .sort((a, b) => b.p95 - a.p95 || a.command.localeCompare(b.command));
}

/** The newest `command-timing` line of each command in `loop.jsonl`, slowest p95 first. */
export function readCommandTimings(root: string): CommandTiming[] {
  const file = join(telemetryFolder(root), LOOP_LOG);
  const newest = new Map<string, CommandTiming>();
  if (!existsSync(file)) return [];
  for (const raw of readFileSync(file, "utf8").split("\n")) {
    if (!raw.trim()) continue;
    try {
      const row = JSON.parse(raw) as Record<string, unknown>;
      if (row.event !== "command-timing" || typeof row.kind !== "string") continue;
      newest.set(row.kind, { command: row.kind, count: Number(row.count) || 0, p50: Number(row.p50) || 0, p95: Number(row.p95) || 0 });
    } catch { /* a torn line is a line missing */ }
  }
  return [...newest.values()].sort((a, b) => b.p95 - a.p95 || a.command.localeCompare(b.command));
}

/** Writes a `command-timing` event for each command whose count has grown since its newest line; returns the commands written. */
export function recordCommandTimings(root: string, window?: string): CommandTiming[] {
  if (!existsSync(telemetryFolder(root))) return [];
  const held = new Map(readCommandTimings(root).map((one) => [one.command, one.count]));
  const fresh = commandTimings(root).filter((one) => one.count > (held.get(one.command) ?? 0));
  for (const one of fresh) loopEvent(root, window, "", { step: "prove", event: "command-timing", kind: one.command, count: one.count, p50: one.p50, p95: one.p95 });
  return fresh;
}
