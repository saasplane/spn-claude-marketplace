// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Workstream KPIs (RULE.DEVEX.WORKSPACE.623)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex workstream overview write <workstream> [--goal "…"] [--done-when "…"] [--description "…"] [--summary "…"] [--keywords a,b] [--file <body.md>]
//                                       [--kpis <CODE>,… --how <CODE>="A … so …" [--expected <CODE>=<n> | --expected-text <CODE>="…"] [--basis <CODE>="…"] | --no-kpi "<why none>"]
//
// The one writer of a workstream's Overview (`WORKSTREAMS_OVERVIEW`, under the workstream's own id) and of its Measures (`WORKSTREAMS_MEASURE`, one for each KPI it
// expects to move, its code checked against the workspace's catalogue). The workstream's owner writes it, through the dataset command; its body is written under
// Why, What, How and Risks, in that order, each with words under it; the tree How may hold under `### What changes where` is a `tree` fence of folders only
// (`lib/workstream-trees.ts`), and a repository the pages name and it misses is a note. A KPI the Overview no longer names keeps its Measure, taken out of use.

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { type Action, VALUE, UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { shapeFault } from "../../checks/workstream-shape.ts";
import { assertKpis } from "../../lib/workstream-value.ts";
import { all, nextId, ownerFault, read, save, today, workstreamOf, writer } from "../../lib/workstream-records.ts";
import { missingNote, whatChangesWhereFaults } from "../../lib/workstream-trees.ts";
import { overviewNote } from "../../lib/page-notes.ts";
import { WORKSTREAM_TEMPLATES, keptNote } from "../../lib/page-template.ts";
import { kpiLinesFrom, listOf, productFault } from "./_shared.ts";

export const describe = "a workstream's Overview: its goal, done when, the KPIs it moves or why none, and its body under Why, What, How and Risks";

/** The four headings of an Overview's body, in the order the template names them. */
export const OVERVIEW_HEADINGS = ["Why", "What", "How", "Risks"] as const;

/** What refuses a body under `headings`: each heading it lacks, repeats or puts out of order, and a heading with no words under it. [] where it stands. */
export function headingFaults(text: string, headings: readonly string[]): string[] {
  const lines = text.split("\n");
  const found: { name: string; at: number }[] = [];
  lines.forEach((line, at) => { const m = /^##\s+(.+?)\s*(?:<!--.*-->\s*)?$/.exec(line); if (m) found.push({ name: m[1], at }); });
  const faults: string[] = [];
  for (const name of headings) {
    const count = found.filter((one) => one.name === name).length;
    if (count === 0) faults.push(`has no \`## ${name}\` heading`);
    else if (count > 1) faults.push(`has \`## ${name}\` ${count} times`);
  }
  if (faults.length) return faults;
  const order = found.filter((one) => headings.includes(one.name)).map((one) => one.name);
  if (order.join("|") !== headings.join("|")) return [`has its headings out of order: ${headings.join(", ")}`];
  found.forEach((one, i) => {
    const end = i + 1 < found.length ? found[i + 1].at : lines.length;
    if (lines.slice(one.at + 1, end).every((line) => line.trim() === "" || /^\s*<!--.*-->\s*$/.test(line))) faults.push(`says nothing under \`## ${one.name}\``);
  });
  return faults;
}

export const overviewFaults = (text: string): string[] => [...headingFaults(text, OVERVIEW_HEADINGS), ...whatChangesWhereFaults(text)];

/** A Markdown body read from `--file` and checked against its headings; its absolute path, which the dataset command takes as `@<path>`. */
export function bodyFile(file: string, label: string, faultsOf: (text: string) => string[]): string {
  const path = resolve(file);
  if (!existsSync(path)) throw new UsageFault(`finds no file \`${file}\` for \`--file\`.`);
  const text = readFileSync(path, "utf8");
  const shape = shapeFault(text, label);
  if (shape) throw new UsageFault(`writes no ${label}: the text ${shape}.`);
  const faults = faultsOf(text);
  if (faults.length) throw new UsageFault(`writes no ${label}: the text ${faults.join("; ")}.`);
  return path;
}

/** The notes a written Overview earns, which refuse nothing: a repository its tree misses, a subject told in one sentence, a domain with a page and no word here, and what was kept of the template or its sample. */
const notesOf = (records: string, workstream: string, text: string): string =>
  `${missingNote(records, workstream)}${overviewNote(text, all<any>(records, "page").filter((one) => one.workstreamId === workstream && one.isActive !== false).map((one) => one.domain))}${keptNote(WORKSTREAM_TEMPLATES.OVERVIEW, text)}`;

/**
 * Writes the Overview and its Measures for a workstream the dataset holds; `opening` is the Overview `workstream open` writes with the workstream, which has no body
 * yet and no owner check beyond the opener's own record. Returns the line it prints.
 */
export function writeOverview(records: string, root: string, login: string, workstream: string, words: ReturnType<typeof readWords>): string {
  const kpis = listOf(words, "kpis");
  const noKpi = words.given("no-kpi") ? words.value("no-kpi")!.trim() : null;
  if (kpis !== null && noKpi !== null) throw new UsageFault("takes `--kpis` or `--no-kpi`, not both: a workstream moves a KPI, or says why it moves none.");
  const held = read<any>(records, "overview", workstream);
  const goal = words.value("goal")?.trim() ?? held?.goal ?? "";
  const doneWhen = words.value("done-when")?.trim() ?? held?.doneWhen ?? "";
  if (!goal) throw new UsageFault("needs `--goal \"<one sentence>\"`: an Overview says what the workstream is for.");
  if (!doneWhen) throw new UsageFault("needs `--done-when \"<how we know>\"`.");
  if (held === null && kpis === null && noKpi === null) throw new UsageFault("needs `--kpis <CODE>,…` or `--no-kpi \"<why none>\"`: a workstream moves a KPI, or says why it moves none.");
  const lines = kpis === null ? null : kpiLinesFrom(words, kpis);
  if (lines !== null) {
    try { assertKpis(root, kpis ?? []); } catch (thrown) { throw new UsageFault(`${(thrown as Error).message}.`); }
    const missing = lines.filter((line) => !line.how.trim()).map((line) => line.kpi);
    if (missing.length) throw new UsageFault(`needs \`--how ${missing[0]}="A … so …"\` for each KPI it names.`);
  }
  const products = words.given("products") ? listOf(words, "products") ?? [] : null;
  const unknownProduct = productFault(root, products ?? []);
  if (unknownProduct) throw new UsageFault(`${unknownProduct}.`);
  const file = words.value("file");
  const body = file ? bodyFile(file, "Overview", overviewFaults) : null;
  const overview = { id: workstream, isActive: true, goal, doneWhen, noKpi: lines !== null ? null : noKpi ?? held?.noKpi ?? null };
  save(records, "overview", overview, login, held ? "overview write" : "overview open", {}, body ? { body } : {});
  if (lines !== null) {
    const measures = all<any>(records, "measure").filter((one) => one.workstreamId === workstream);
    for (const one of measures) if (one.isActive !== false && !lines.some((line) => line.kpi === one.kpiId)) save(records, "measure", { ...one, isActive: false }, login, "measure dropped");
    for (const line of lines) {
      const old = measures.find((one) => one.kpiId === line.kpi);
      save(records, "measure", { id: old?.id ?? nextId(records, "measure"), isActive: true, workstreamId: workstream, kpiId: line.kpi, how: line.how,
        expected: line.expected ?? null, expectedText: line.expectedText ?? null, basis: line.basis ?? null }, login, old ? "measure write" : "measure add");
    }
  }
  // The Overview's head draws the workstream's own title, description, summary, keywords and products, so they are written here.
  const one = workstreamOf(records, workstream);
  const head = { ...(words.given("description") ? { description: words.value("description")?.trim() || null } : {}), ...(words.given("summary") ? { summary: words.value("summary")?.trim() || null } : {}),
    ...(words.given("keywords") ? { keywords: listOf(words, "keywords") ?? [] } : {}), ...(products !== null ? { productIds: products } : {}) };
  if (one && (held || Object.keys(head).length)) save(records, "workstream", { ...one, ...head, updatedAt: today() }, login, "overview write");
  return `ok · ${workstream} Overview written${body ? " with its body" : ""} · ${lines !== null ? (lines.length ? lines.map((line) => line.kpi).join(", ") : "no measure") : overview.noKpi ? `no KPI: ${overview.noKpi}` : "measures kept"}${body ? notesOf(records, workstream, readFileSync(body, "utf8")) : ""}`;
}

function write(args: string[]): number {
  const words = readWords(args, { description: VALUE, summary: VALUE, keywords: VALUE, products: VALUE, file: VALUE, goal: VALUE, "done-when": VALUE, kpis: VALUE, how: VALUE, expected: VALUE, "expected-text": VALUE, basis: VALUE, "no-kpi": VALUE });
  const [workstream, ...more] = words.paths;
  if (!workstream || more.length) throw new UsageFault("needs one workstream, as its dataset id.");
  const { root, records, login } = writer();
  const fault = ownerFault(records, workstream, login, "the Overview");
  if (fault) throw new UsageFault(fault);
  console.log(writeOverview(records, root, login, workstream, words));
  return 0;
}

export const actions: Record<string, Action> = {
  write: {
    describe: "write the Overview (the owner's): its head's description, summary, keywords and the products it is for, its goal, done when, the KPIs it moves as Measures or why none, and its body under Why, What, How and Risks",
    usage: "<workstream> [--goal <text>] [--done-when <text>] [--description <text>] [--summary <text>] [--keywords <word>,…] [--products <id>,…] [--file <body.md>] [--kpis <CODE>,… --how <CODE>=\"A … so …\" [--expected <CODE>=<n> | --expected-text <CODE>=\"…\"] [--basis <CODE>=\"…\"] | --no-kpi \"…\"]",
    run: write,
  },
};
