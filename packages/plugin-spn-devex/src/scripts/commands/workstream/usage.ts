// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § A workstream says what it is for (RULE.DEVEX.WORKSPACE.623)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream usage roll <workstream>
//
// Rolls this machine's `usage.jsonl` up into day rows in the devex repository (the repository whose `spn.devex.repo.json` says `DEVEX`, `<org>-devex`):
//
//   <devex>/workstreams/<number>-<subject>/usage.json   { "rows": [ { "on", "person", "arc", "stages", "tokens", "costInr" } ] }   the workstream's lines; no workstream field, the folder says which
//   <devex>/usage/<person>.json                          { "rows": [ { "on", "stages", "tokens", "costInr" } ] }                   lines with no workstream, all in stages.NONE; no person, no arc, the file name says whose
//
// With `usage.recordPerson` false the workstream rows say `person: null` and the other rows go in `usage/workspace.json`; so they do where no Git email is set.
// This is the arc-shaped workstream's roll-up: a workstream of the dataset has its usage lines appended by `workstream order usage`, cut by workstream, deliverable and
// stage, and its totals show on the Insights site only, so `roll` refuses one. A workstream row is keyed by day, person and arc. The command writes or replaces only its own person's rows and file, and never touches another person's.
// `stages` holds hours of model time, to 2 decimals (IDEATE, BUILD, TEST, DELIVER, NONE). `tokens` is input + output + cache writes; cache reads stay out of it and are still priced into `costInr`. `costInr` is the priced cost times `usage.inrPerUsd` of `.spndevex/state.json`, and null
// where the setting or a price is missing. The local log itself holds no person.

import { existsSync, readFileSync } from "node:fs";
import { recordsOf } from "../../lib/order-records.ts";
import { basename, join } from "node:path";
import { type Action, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { WORKSTREAMS } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { readLines } from "../../lib/cost.ts";
import { priceOf } from "../../lib/model-prices.ts";
import { devexRepoOf } from "../../lib/kpis.ts";
import { currentPerson, recordsPerson } from "../../lib/person.ts";
import { workspaceOf, writeWhole } from "../../lib/workstream.ts";
import { workstreamNamed } from "./_shared.ts";

export const describe = "a workstream's shared usage: this machine's lines rolled up into day rows, per person";

const STAGES = ["IDEATE", "BUILD", "TEST", "DELIVER", "NONE"] as const;
type Row = { on: string; person: string | null; arc: string | null; stages: Record<string, number>; tokens: number; costInr: number | null };

const json = (path: string): any => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; }; };

/** The day a stamp falls on in the developer's timezone (`developer.timezone`), else UTC. */
function dayOf(at: string, zone: string | null): string {
  const when = new Date(at);
  try { return new Intl.DateTimeFormat("en-CA", { timeZone: zone ?? "UTC", year: "numeric", month: "2-digit", day: "2-digit" }).format(when); }
  catch { return when.toISOString().slice(0, 10); }
}

/** The day rows of the lines of one workstream, for one person. Pure. */
export function rowsOf(lines: ReturnType<typeof readLines>, workstream: string, person: string | null, zone: string | null, inrPerUsd: number | null): Row[] {
  const rows = new Map<string, Row & { usd: number | null }>();
  for (const one of lines) {
    if (!one.at || !one.workstream || (one.workstream !== workstream && !workstream.startsWith(`${one.workstream}-`))) continue;
    const on = dayOf(one.at, zone);
    const key = `${on}|${one.arc ?? ""}`;
    const row = rows.get(key) ?? { on, person, arc: one.arc, stages: Object.fromEntries(STAGES.map((name) => [name, 0])), tokens: 0, costInr: null, usd: 0 };
    const stage = (STAGES as readonly string[]).includes((one.stage ?? "").toUpperCase()) ? (one.stage as string).toUpperCase() : "NONE";
    row.stages[stage] += one.ms / 3600000;
    row.tokens += one.input + one.output + one.cacheWrite;
    const priced = priceOf(one.model, one);
    row.usd = row.usd === null || priced === null ? null : row.usd + priced;
    rows.set(key, row);
  }
  return [...rows.values()].map(({ usd, ...row }) => ({ ...row,
    stages: Object.fromEntries(Object.entries(row.stages).map(([name, hours]) => [name, Math.round(hours * 100) / 100])),
    costInr: usd === null || inrPerUsd === null ? null : Math.round(usd * inrPerUsd * 100) / 100 }));
}

function roll(args: string[]): number {
  const words = readWords(args);
  if (words.paths.length > 1) throw new UsageFault("takes one workstream.");
  const held = (() => { const at = workspaceOf(); const records = at ? recordsOf(at) : null; return records !== null && /^[1-9]\d*$/.test(words.paths[0] ?? "") && existsSync(join(records, "workstreams-workstream", `${words.paths[0]}.json`)); })();
  if (held) throw new UsageFault(`rolls no usage for workstream ${words.paths[0]} of the dataset: its lines are appended by \`workstream order usage\`, and its totals show on the Insights site only.`);
  const ws = workstreamNamed(words.paths[0]);
  const root = workspaceOf();
  if (!root) throw new UsageFault("runs inside a workspace.");
  const devex = devexRepoOf(root);
  if (!devex) throw new UsageFault("finds no devex repository (a folder whose `spn.devex.repo.json` says `DEVEX`) beside the workspace.");
  const state = json(join(root, ".spndevex", "state.json"));
  const rate = typeof state?.usage?.inrPerUsd === "number" ? state.usage.inrPerUsd : null;
  const zone = state?.developer?.timezone ?? null;
  const person = currentPerson(root);
  if (person === null) console.log(recordsPerson(root)
    ? "No person is set (git config user.email is empty), so these rows are written without one."
    : "The workspace sets usage.recordPerson to false, so these rows are written without a person.");
  const lines = readLines(root);
  const merge = (file: string, fresh: any[], same: (a: any, b: any) => boolean): number => {
    const held = (json(file)?.rows ?? []) as any[];
    const rows = [...held.filter((one) => !fresh.some((now) => same(one, now))), ...fresh].sort((a, b) => a.on.localeCompare(b.on) || String(a.person).localeCompare(String(b.person)) || String(a.arc).localeCompare(String(b.arc)));
    writeWhole(file, `${JSON.stringify({ rows }, null, 2)}\n`);
    return rows.length;
  };
  const name = basename(ws);
  const own = rowsOf(lines, name, person, zone, rate);
  merge(join(devex, WORKSTREAMS, name, "usage.json"), own, (a, b) => a.on === b.on && a.person === b.person && a.arc === b.arc);
  const loose = rowsOf(lines.filter((one) => !one.workstream).map((one) => ({ ...one, workstream: "-", stage: null, arc: null })), "-", null, zone, rate)
    .map(({ on, stages, tokens, costInr }) => ({ on, stages, tokens, costInr }));
  const kept = join(devex, "usage", `${person ?? "workspace"}.json`);
  if (loose.length) merge(kept, loose, (a, b) => a.on === b.on);
  console.log(`ok · ${name} · ${own.length} row(s) rolled for ${person ?? "no person"} into ${join(devex, WORKSTREAMS, name, "usage.json")}${loose.length ? ` · ${loose.length} unattributed day(s) into ${kept}` : ""}${rate === null ? " · costInr null: no usage.inrPerUsd" : ""}`);
  return 0;
}

export const actions: Record<string, Action> = {
  roll: { describe: "roll this machine's usage into the workstream's day rows for the Git user, leaving every other person's rows", usage: "<workstream>", run: roll },
};
