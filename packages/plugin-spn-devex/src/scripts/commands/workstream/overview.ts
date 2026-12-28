// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § An order's `patch/` holds entries (RULE.DEVEX.WORKSPACE.326)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream overview write <workstream> --file <overview.md>
//
// The only writer of a DOMAINS workstream's Overview: Markdown by reference (`workstreams-workstream/<id>/overview.md`), under the six headings the contract names, in
// their order. The workstream's owner writes it; a text that lacks a heading, repeats one, or puts them out of order is refused and nothing is written.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type Action, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { writeWhole } from "../../lib/workstream.ts";
import { shapeFault } from "../../checks/workstream-shape.ts";
import { ownerFault, today, writer } from "../../lib/workstream-records.ts";

export const describe = "a DOMAINS workstream's Overview, written under its six headings to the workstreams dataset";

/** The six headings of an Overview, in the order the contract names them. */
export const OVERVIEW_HEADINGS = ["Why", "What", "How it lands", "Done when", "What we decided and why", "Risks"] as const;

/** What refuses an Overview text: each heading it lacks, repeats or puts out of order, and a heading with no words under it. [] where it stands. */
export function overviewFaults(text: string): string[] {
  const lines = text.split("\n");
  const found: { name: string; at: number }[] = [];
  lines.forEach((line, at) => { const m = /^##\s+(.+?)\s*$/.exec(line); if (m) found.push({ name: m[1], at }); });
  const faults: string[] = [];
  for (const name of OVERVIEW_HEADINGS) {
    const count = found.filter((one) => one.name === name).length;
    if (count === 0) faults.push(`has no \`## ${name}\` heading`);
    else if (count > 1) faults.push(`has \`## ${name}\` ${count} times`);
  }
  if (faults.length) return faults;
  const order = found.filter((one) => (OVERVIEW_HEADINGS as readonly string[]).includes(one.name)).map((one) => one.name);
  if (order.join("|") !== OVERVIEW_HEADINGS.join("|")) return [`has its headings out of order: ${OVERVIEW_HEADINGS.join(", ")}`];
  found.forEach((one, i) => {
    const end = i + 1 < found.length ? found[i + 1].at : lines.length;
    if (lines.slice(one.at + 1, end).every((line) => line.trim() === "")) faults.push(`says nothing under \`## ${one.name}\``);
  });
  return faults;
}

function write(args: string[]): number {
  const words = readWords(args, { file: VALUE });
  const workstream = words.paths[0];
  const file = words.value("file");
  if (!workstream) throw new UsageFault("needs a workstream, as its dataset id.");
  if (!file || !existsSync(file)) throw new UsageFault("needs `--file`, the Overview as a Markdown file.");
  const { records, login } = writer();
  const fault = ownerFault(records, workstream, login, "the Overview");
  if (fault) throw new UsageFault(fault);
  const text = readFileSync(file, "utf8");
  const faults = overviewFaults(text);
  const shape = shapeFault(text, "Overview");
  if (shape) throw new UsageFault(`writes no Overview: the text ${shape}.`);
  if (faults.length) throw new UsageFault(`writes no Overview: the text ${faults.join("; ")}.`);
  const record = join(records, "workstreams-workstream", `${workstream}.json`);
  const held = JSON.parse(readFileSync(record, "utf8"));
  writeWhole(join(records, "workstreams-workstream", workstream, "overview.md"), text.endsWith("\n") ? text : `${text}\n`);
  writeWhole(record, `${JSON.stringify({ ...held, overview: `${workstream}/overview.md`, updatedAt: today() }, null, 2)}\n`);
  appendFileSync(join(records, "workstreams-workstream", workstream, "events.jsonl"), `${JSON.stringify({ at: new Date().toISOString(), by: login, what: "overview write" })}\n`);
  console.log(`ok · ${workstream} Overview written`);
  return 0;
}

export const actions: Record<string, Action> = {
  write: { describe: "write the Overview under its six headings (the owner's)", usage: "<workstream> --file <overview.md>", run: write },
};
