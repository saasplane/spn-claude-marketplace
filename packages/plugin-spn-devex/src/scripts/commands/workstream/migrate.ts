// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Two shapes: one reason with its changes, and the arcs before it
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream migrate <workstream> [--plan]
//
// Moves an arc-shaped workstream into the workstreams dataset; `--plan` prints every move and changes nothing.
// A workstream the dataset already holds as a record changes nothing, in both forms.

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { FLAG, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { recordsOf } from "../../lib/order-records.ts";
import { workspaceOf } from "../../lib/workstream.ts";
import { applyMigration, planMigration, type Plan } from "../../lib/workstream-migrate.ts";
import { today, writer } from "../../lib/workstream-records.ts";
import { workstreamNamed } from "./_shared.ts";

export const describe = "move an arc-shaped workstream into the records of the workstreams dataset (--plan prints every move first; one the dataset already holds prints no change; needs the devex dataset)";
export const usage = "<workstream> [--plan]";

/** The dataset id of a record workstream the ref names (`43`, `43-search-module`), or null. */
function recordNamed(records: string, ref: string): string | null {
  const folder = join(records, "workstreams-workstream");
  if (!existsSync(folder)) return null;
  const names = readdirSync(folder).filter((one) => one.endsWith(".json")).map((one) => one.slice(0, -5));
  const norm = ref.replace(/^0+(?=\d)/, "");
  return names.find((one) => one === norm || (/^\d+$/.test(norm) && one.startsWith(`${norm}-`))) ?? null;
}

export function printPlan(plan: Plan): void {
  if (plan.state === "already") { console.log(`no change · ${plan.workstream} is already a record workstream (shape DOMAINS)`); return; }
  console.log(`plan · ${plan.workstream} · ${plan.moves.length} moves`);
  for (const move of plan.moves) console.log(`  ${move.kind} ${move.id} ← ${move.from}${move.note ? ` (${move.note})` : ""}`);
  console.log(`not moved · ${plan.unmoved.length}`);
  for (const line of plan.unmoved) console.log(`  ${line}`);
}

export function run(args: string[]): number {
  const words = readWords(args, { plan: FLAG });
  if (words.paths.length !== 1) throw new UsageFault("takes one workstream: `workstream migrate <workstream> [--plan]`.");
  const [ref] = words.paths;
  const root = workspaceOf();
  const records = root ? recordsOf(root) : null;
  if (!records) throw new UsageFault("finds no `saasplane-workstreams` dataset in the devex repository beside the workspace.");
  const held = recordNamed(records, ref);
  if (held !== null) { printPlan({ state: "already", workstream: held, moves: [], unmoved: [], records: [], facts: [], asset: null }); return 0; }
  const folder = workstreamNamed(ref);
  if (words.given("plan")) {
    // The printed plan never shows the owner, so the plan needs no login: a placeholder stands in until the run reads the signed-in one.
    const plan = planMigration(folder, records, "<the login that runs it>", today());
    if (plan.state === "none") throw new UsageFault(`${folder} holds no arcs; there is nothing to migrate.`);
    printPlan(plan);
    return 0;
  }
  const { records: dir, login } = writer();
  const plan = planMigration(folder, dir, login, today());
  if (plan.state === "none") throw new UsageFault(`${folder} holds no arcs; there is nothing to migrate.`);
  applyMigration(plan, dir, login);
  printPlan(plan);
  console.log(`ok · ${plan.workstream} migrated · read the not-moved lines above`);
  return 0;
}
